import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const source = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');
const load = async (path) => import('data:text/javascript;base64,' + Buffer.from(await source(path)).toString('base64'));
const { interestBand, bandLabel, questionLabel } = await load('src/lib/community.js');
const { LAW_SCHOOLS } = await load('data/schools.js');
const { LEET } = await load('data/leet.js');

// The actual migration runs in an in-memory PostgreSQL instance with synthetic identities.
const db = new PGlite();
const member = (n) => n ? '00000000-0000-4000-8000-' + String(n).padStart(12, '0') : '';

before(async () => {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    insert into auth.users values ${Array.from({ length: 32 }, (_, i) => "('" + member(i + 1) + "')").join(',')};
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('test.member',true),'')::uuid
    $$;
    create function auth.jwt() returns jsonb language sql as $$ select '{}'::jsonb $$;
  `);
  await db.exec(await source('supabase/migrations/20261212135609_school_interest_and_exam_discussion.sql'));
});
after(() => db.close());

function asUser(id, sql, params = []) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${id ? 'authenticated' : 'anon'}; set local test.member='${member(id)}';`);
    const { rows } = await tx.query(sql, params);
    return rows[0]?.value;
  });
}

const survey = (id) => asUser(id, 'select public.community_interest() as value');
const submit = (id, band, names) => asUser(id, 'select public.community_set_interest($1,$2) as value', [band, names]);
const topic = '2026:chu:23';
const school = 'school:고려대';
const read = (id, target = topic, beforeId = null) =>
  asUser(id, 'select public.community_thread($1,$2) as value', [target, beforeId]);
const act = (id, action, text = null, post = null, target = topic) =>
  asUser(id, 'select public.community_participate($1,$2,$3,$4) as value', [target, action, text, post]);

test('only valid scores produce a five-point band', () => {
  const band = (eonStd, chuStd) => interestBand({ eonStd, chuStd });
  assert.equal(band(null, 70), null);
  assert.equal(band(101, 0), null);
  assert.equal(band(49.7, 80.2), 125);
  assert.equal(band(49.7, 80.3), 130);
  assert.equal(bandLabel(band(49.7, 81.2)), '130~134.9점');
  assert.equal(bandLabel(band(100, 100)), '195~200점');
  assert.equal(questionLabel(topic), '추리논증 23번');
});

test('school allowlist and question boundaries match the site data', async () => {
  const { rows } = await db.query('select unnest(leet_community.schools()) as name');
  assert.deepEqual(rows.map((r) => r.name).sort(), LAW_SCHOOLS.map((s) => s.name).sort());
  for (const [year, exam] of Object.entries(LEET)) {
    for (const section of ['eon', 'chu']) {
      const last = exam['items_' + section];
      const prefix = year + ':' + section + ':';
      assert.equal((await read(0, prefix + last)).count, 0);
      await assert.rejects(read(0, prefix + (last + 1)), /invalid_topic/);
    }
  }
  for (const invalid of [null, '2027:eon:0', 'school:없는학교', '2025:etc:8']) {
    await assert.rejects(read(0, invalid), /invalid_topic/);
  }
});

test('raw data and writes are inaccessible to guests, tables are also private for members', async () => {
  for (const role of [0, 1]) {
    for (const table of ['interests', 'votes', 'posts', 'reports']) {
      await assert.rejects(asUser(role, 'select * from leet_community.' + table), /permission denied/);
    }
  }
  await assert.rejects(submit(0, 130, ['서울대']), /permission denied/);
  await assert.rejects(act(0, 'question', '테스트'), /permission denied/);
  await assert.rejects(act(0, 'vote', 'fair'), /permission denied/);
});

test('one opt-in per account, small groups suppressed, changing and withdrawing reaggregate', async () => {
  await assert.rejects(submit(1, 131, ['연세대']));
  for (const invalid of [[], ['없는학교'], ['서울대','서울대'], ['서울대',null], ['서울대','고려대','연세대','한양대']]) {
    await assert.rejects(submit(1, 130, invalid));
  }
  for (let i = 1; i <= 9; i++) await submit(i, 130, i <= 2 ? ['연세대'] : ['고려대','서울대']);
  assert.deepEqual((await survey(0)).bands, {});
  const saved = await submit(10, 130, ['서울대']);
  assert.deepEqual(saved.bands[130], { people: 10, schools: [{ name: '서울대', count: 8 }, { name: '고려대', count: 7 }] });
  assert.equal((await survey(0)).mine, null);
  assert.deepEqual((await survey(1)).mine, { band: 130, schools: ['연세대'] });
  assert.deepEqual((await submit(10, 125, ['고려대'])).bands, {});
  await submit(10, 130, ['고려대']);
  assert.deepEqual(await submit(10, null, []), { mine: null, bands: {} });
});

test('one editable, retractable vote per account and item', async () => {
  await assert.rejects(act(1, 'vote', 'fair', null, school), /invalid_action/);
  await assert.rejects(act(1, 'vote', 'other'));
  assert.equal((await act(1, 'vote', 'fair')).mine, 'fair');
  assert.deepEqual((await act(1, 'vote', 'hard')).votes, { hard: 1 });
  assert.deepEqual((await act(2, 'vote', 'hard')).votes, { hard: 2 });
  assert.equal((await read(0)).mine, null);
  assert.deepEqual((await read(1, '2026:eon:23')).votes, {});
  assert.deepEqual((await act(1, 'vote')).votes, { hard: 1 });
});

test('posts, replies, masking, deletion, reporting and rate limits', async () => {
  await assert.rejects(act(1, 'question', '   \n '), /invalid_body/);
  await assert.rejects(act(1, 'tip', '가'.repeat(601)), /invalid_body/);
  const [post] = (await act(1, 'question', '  질문  ')).posts;
  assert.equal(post.body, '질문');
  assert.ok(post.mine);
  await assert.rejects(act(1, 'question', '중복'), /slow_down/);
  await assert.rejects(act(2, 'reply', '잘못된 문항', post.id, school), /post_unavailable/);
  await assert.rejects(act(2, 'delete', null, post.id), /post_unavailable/);
  const reply = await act(2, 'reply', '풀이', post.id);
  assert.equal(reply.posts[0].parent, '질문');
  assert.notEqual(reply.posts[0].author, post.author);
  assert.ok(!JSON.stringify(reply).includes(member(1)));
  await act(3, 'report', null, post.id);
  await act(3, 'report', null, post.id);
  assert.equal((await read(3)).count, 1);
  await act(4, 'report', null, post.id);
  assert.equal((await read(0)).count, 2);
  await act(5, 'report', null, post.id);
  const masked = await read(0);
  assert.equal(masked.count, 1);
  assert.equal(masked.posts[0].parent, null);
  await act(2, 'delete', null, reply.posts[0].id);
  assert.equal((await read(0)).count, 0);
});

test('school threads paginate and only suggest other schools', async () => {
  for (let id = 6; id < 28; id++) await act(id, 'tip', '경험 공유', null, school);
  const first = await read(0, school);
  assert.equal(first.posts.length, 20);
  assert.ok(first.more);
  const second = await read(0, school, first.posts.at(-1).id);
  assert.equal(second.posts.length, 2);
  assert.equal(second.more, false);
  assert.deepEqual((await read(0, 'school:서울대')).recent, [school]);
  assert.deepEqual((await read(0)).recent, []);
});
