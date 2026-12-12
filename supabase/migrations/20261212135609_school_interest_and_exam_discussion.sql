-- 2027학년도 관심 학교 설문. 가입자 식별자는 내부 테이블에만 둔다.
create schema leet_community;
revoke all on schema leet_community from public, anon, authenticated;
grant usage on schema leet_community to anon, authenticated;

create function leet_community.schools() returns text[]
language sql immutable set search_path = '' as $$
  select array['서울대','고려대','연세대','성균관대','한양대','이화여대','경희대','한국외대','서강대',
               '중앙대','서울시립대','건국대','아주대','인하대','부산대','경북대','전남대','전북대',
               '충남대','충북대','강원대','제주대','동아대','원광대','영남대']
$$;

create table leet_community.interests (
  member uuid primary key references auth.users(id) on delete cascade,
  band integer not null check (band between 0 and 195 and band % 5 = 0),
  schools text[] not null check (cardinality(schools) between 1 and 3 and schools <@ leet_community.schools())
);

create table leet_community.votes (
  topic text not null,
  member uuid not null references auth.users(id) on delete cascade,
  choice text not null check (choice in ('hard','fair','time')),
  primary key (topic, member)
);
create index votes_member_idx on leet_community.votes (member);

create table leet_community.posts (
  id bigint generated always as identity primary key,
  topic text not null,
  member uuid not null references auth.users(id) on delete cascade,
  alias_no integer not null,
  kind text not null check (kind in ('question','tip','reply')),
  parent_id bigint references leet_community.posts(id) on delete set null,
  body text check (length(body) between 1 and 600),
  created_at timestamptz not null default now(),
  hidden boolean not null default false
);
create index posts_topic_id_idx on leet_community.posts (topic, id desc);
create index posts_recent_idx on leet_community.posts (split_part(topic, ':', 1), id desc)
  where not hidden and body is not null;
create index posts_member_time_idx on leet_community.posts (member, created_at desc);
create index posts_parent_idx on leet_community.posts (parent_id);

create table leet_community.reports (
  post_id bigint not null references leet_community.posts(id) on delete cascade,
  member uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, member)
);
create index reports_member_idx on leet_community.reports (member);

alter table leet_community.interests enable row level security;
alter table leet_community.votes enable row level security;
alter table leet_community.posts enable row level security;
alter table leet_community.reports enable row level security;
revoke all on all tables in schema leet_community from public, anon, authenticated;
revoke all on all sequences in schema leet_community from public, anon, authenticated;

-- Return all publishable bands together. Even a read request need not disclose a visitor's score.
create function leet_community.interest() returns jsonb
language sql stable security definer set search_path = '' as $$
  with cohorts as (
    select band, count(*) as people from leet_community.interests
    group by band having count(*) >= 10
  ), ranked as (
    select i.band, c.people, school, count(*) as n
    from leet_community.interests i join cohorts c using (band)
    cross join lateral unnest(i.schools) as s(school)
    group by i.band, c.people, school having count(*) >= 3
  ), stats as (
    select band, people, jsonb_agg(jsonb_build_object('name',school,'count',n) order by n desc, school) as schools
    from ranked group by band, people
  )
  select jsonb_build_object(
    'mine', (select jsonb_build_object('band',band,'schools',schools)
             from leet_community.interests where member = auth.uid()),
    'bands', coalesce((select jsonb_object_agg(band, jsonb_build_object('people',people,'schools',schools)) from stats), '{}'::jsonb)
  )
$$;

create function leet_community.set_interest(p_band integer, p_schools text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then
    raise exception 'login_required';
  end if;
  if p_band is null and cardinality(p_schools) = 0 then
    delete from leet_community.interests where member = actor;
  else
    if p_band is null or p_schools is null or array_ndims(p_schools) is distinct from 1
       or cardinality(p_schools) not between 1 and 3
       or (select count(distinct name) from unnest(p_schools) s(name)) <> cardinality(p_schools) then
      raise exception 'invalid_interest';
    end if;
    insert into leet_community.interests(member,band,schools) values (actor,p_band,p_schools)
    on conflict (member) do update set band = excluded.band, schools = excluded.schools;
  end if;
  return leet_community.interest();
end
$$;

-- Only actual exam items and the 25 schools are valid discussion targets.
create function leet_community.valid_topic(t text) returns boolean
language sql immutable set search_path = '' as $$
  select case
    when t like 'school:%' then substr(t,8) = any(leet_community.schools())
    when t ~ '^(2009|201[0-9]|202[0-7]):(eon|chu):[1-9][0-9]?$'
    then split_part(t,':',3)::integer <= case
      when left(t,4) = '2009' then 40
      when left(t,4)::int < 2019 then 35
      when split_part(t,':',2) = 'eon' then 30 else 40 end
    else false end
$$;

create function leet_community.thread(p_topic text, p_before bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  result jsonb;
begin
  if not leet_community.valid_topic(p_topic) then raise exception 'invalid_topic'; end if;
  with visible as (
    select p.* from leet_community.posts p
    where p.topic = p_topic and not p.hidden and p.body is not null
      and not exists (select from leet_community.reports r where r.post_id=p.id and r.member=actor)
  ), page as (
    select * from visible where p_before is null or id < p_before order by id desc limit 20
  ), counts as (
    select choice, count(*) as n from leet_community.votes where topic=p_topic group by choice
  ), recent as (
    select p.topic, max(p.id) as latest from leet_community.posts p
    where split_part(p.topic,':',1)=split_part(p_topic,':',1) and p.topic<>p_topic
      and not p.hidden and p.body is not null
      and not exists (select from leet_community.reports r where r.post_id=p.id and r.member=actor)
    group by p.topic order by latest desc limit 4
  )
  select jsonb_build_object(
    'recent', coalesce((select jsonb_agg(topic order by latest desc) from recent),'[]'::jsonb),
    'votes', coalesce((select jsonb_object_agg(choice,n) from counts),'{}'::jsonb),
    'mine', (select choice from leet_community.votes where topic=p_topic and member=actor),
    'count', (select count(*) from visible),
    'more', exists(select from visible where id < (select min(id) from page)),
    'posts', coalesce((select jsonb_agg(jsonb_build_object(
      'id', p.id, 'author', p.alias_no, 'mine', p.member=actor, 'kind', p.kind,
      'body', p.body, 'created', p.created_at, 'parent', left(parent.body,80)
    ) order by p.id desc) from page p left join visible parent on parent.id=p.parent_id),'[]'::jsonb)
  ) into result;
  return result;
end
$$;

create function leet_community.participate(p_topic text, p_action text, p_text text, p_post bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  alias_id integer;
  message text;
begin
  if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then
    raise exception 'login_required';
  end if;
  if not leet_community.valid_topic(p_topic) then raise exception 'invalid_topic'; end if;
  if p_action='vote' and p_topic not like 'school:%' then
    if p_text is null then
      delete from leet_community.votes where topic=p_topic and member=actor;
    else
      insert into leet_community.votes(topic,member,choice) values (p_topic,actor,p_text)
      on conflict (topic,member) do update set choice=excluded.choice;
    end if;
  elsif p_action in ('question','tip','reply') then
    message := regexp_replace(p_text, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    if message is null or length(message) not between 1 and 600 then raise exception 'invalid_body'; end if;
    if p_action='reply' then
      perform from leet_community.posts where id=p_post and topic=p_topic and body is not null and not hidden for share;
      if not found then raise exception 'post_unavailable'; end if;
    elsif p_post is not null then raise exception 'invalid_parent';
    end if;
    perform pg_advisory_xact_lock(1001,hashtext(actor::text));
    if exists (select from leet_community.posts where member=actor and created_at>now()-interval '5 seconds')
        or (select count(*) from leet_community.posts where member=actor and created_at>now()-interval '1 hour') >= 20 then
      raise exception 'slow_down';
    end if;
    -- Numbers are local to each discussion. Never return the member ID or email.
    perform pg_advisory_xact_lock(1002,hashtext(p_topic));
    select coalesce(max(alias_no) filter (where member=actor), max(alias_no)+1, 1)
      into alias_id from leet_community.posts where topic=p_topic;
    insert into leet_community.posts(topic,member,alias_no,kind,parent_id,body)
      values(p_topic,actor,alias_id,p_action,p_post,message);
  elsif p_action='delete' then
    update leet_community.posts set body=null where id=p_post and topic=p_topic and member=actor;
    if not found then raise exception 'post_unavailable'; end if;
  elsif p_action='report' then
    perform from leet_community.posts where id=p_post and topic=p_topic and member<>actor and body is not null for update;
    if not found then raise exception 'post_unavailable'; end if;
    insert into leet_community.reports(post_id,member) values(p_post,actor) on conflict do nothing;
    if (select count(*) from leet_community.reports where post_id=p_post) >= 3 then
      update leet_community.posts set hidden=true where id=p_post;
    end if;
  else
    raise exception 'invalid_action';
  end if;
  return leet_community.thread(p_topic,null);
end
$$;

-- Only invoker wrappers are exposed through PostgREST.
create function public.community_interest() returns jsonb
language sql stable security invoker set search_path = '' as $$ select leet_community.interest() $$;
create function public.community_set_interest(p_band integer,p_schools text[]) returns jsonb
language sql security invoker set search_path = '' as $$ select leet_community.set_interest(p_band,p_schools) $$;
create function public.community_thread(p_topic text,p_before bigint default null) returns jsonb
language sql stable security invoker set search_path = '' as $$ select leet_community.thread(p_topic,p_before) $$;
create function public.community_participate(p_topic text,p_action text,p_text text default null,p_post bigint default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select leet_community.participate(p_topic,p_action,p_text,p_post)
$$;

revoke execute on all functions in schema leet_community from public, anon, authenticated;
revoke execute on function public.community_interest(), public.community_thread(text,bigint),
  public.community_set_interest(integer,text[]), public.community_participate(text,text,text,bigint)
  from public, anon, authenticated;
grant execute on function public.community_interest(), public.community_thread(text,bigint),
  leet_community.interest(), leet_community.thread(text,bigint) to anon, authenticated;
grant execute on function public.community_set_interest(integer,text[]), public.community_participate(text,text,text,bigint),
  leet_community.set_interest(integer,text[]), leet_community.participate(text,text,text,bigint) to authenticated;
