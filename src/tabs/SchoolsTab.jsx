import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, Check, Info, Search, Star, X } from 'lucide-react';
import { LAW_SCHOOLS } from '../../data/schools.js';
import { calcSchool, ENG_MAX, schoolScoresFromResult } from '../lib/schoolCalc.js';
import { calcForYear } from '../lib/score.js';
import { loadLocalLog } from '../lib/useLogs.js';
import { useSchoolInput } from '../context/SchoolInputContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { withTimeout } from '../lib/supabase.js';
import { track } from '../lib/analytics.js';
import PageHeader from '../components/PageHeader.jsx';
import SchoolInterest from '../components/SchoolInterest.jsx';
import Discussion from '../components/Discussion.jsx';
import { SchoolFilterButton, SchoolFilterPanel } from '../components/SchoolFilter.jsx';
import { useAnimatedToggle } from '../lib/useAnimatedDisclosure.js';
import '../styles/schools.css';

const SORTS = [
  ['leet', 'LEET 비중순'],
  ['alpha', '가나다순'],
  ['myscore', '내 점수율순'],
];

// ── 기출 풀이 기록에서 LEET 점수 불러오기 ─────────────────────────────────
// 게스트면 localStorage, 로그인 상태면 클라우드(leet_logs)에서 기록을 읽는다.
function ImportLogRow({ onApply }) {
  const { user, supabase } = useAuth();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState(null); // null = 로딩 중
  const [appliedYear, setAppliedYear] = useState(null);
  const rowRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (rowRef.current && !rowRef.current.contains(e.target)) setOpen(false);
    };
    const onEscape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onDocClick);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!appliedYear) return undefined;
    const t = setTimeout(() => setAppliedYear(null), 3000);
    return () => clearTimeout(t);
  }, [appliedYear]);

  const toggle = async () => {
    if (open) { setOpen(false); return; }
    setOpen(true);
    setEntries(null);
    let list = [];
    if (user) {
      try {
        const { data, error } = await withTimeout(
          supabase.from('leet_logs').select('*'), 30000, '기록 불러오기'
        );
        if (!error && data) {
          list = data.map((row) => ({
            year: row.year, date: row.date, eon: row.eon, chu: row.chu,
            memo: row.memo || '', createdAt: row.created_at,
          }));
        }
      } catch { /* 빈 목록으로 처리 */ }
    } else {
      list = loadLocalLog();
    }
    list.sort((a, b) => {
      if (a.date && b.date) return b.date.localeCompare(a.date);
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    setEntries(list);
  };

  const items = (entries || [])
    .map((entry) => ({ entry, result: calcForYear(entry.year, entry.eon, entry.chu) }))
    .filter(({ result }) => result && result.eon && result.chu);

  const fmt = (v) => (v !== null && v !== undefined ? v.toFixed(1) : '—');

  return (
    <div className="import-log" ref={rowRef}>
      <button ref={triggerRef} type="button" className="link-btn" onClick={toggle} aria-expanded={open} aria-controls="qs-import-list">
        <ArrowDownToLine aria-hidden="true" />기출 풀이 기록에서 불러오기
      </button>
      {appliedYear && <span className="import-applied" role="status"><Check aria-hidden="true" />{appliedYear}학년도 적용됨</span>}
      {open && (
        <div className="popover import-popover" id="qs-import-list">
          {entries === null && <p className="import-empty" role="status">불러오는 중…</p>}
          {entries !== null && entries.length === 0 && (
            <p className="import-empty">아직 풀이 기록이 없습니다. 풀이 기록 탭에서 먼저 점수를 기록하세요.</p>
          )}
          {entries !== null && entries.length > 0 && items.length === 0 && (
            <p className="import-empty">점수가 있는 기록이 없습니다.</p>
          )}
          {items.length > 0 && (
            <ul className="import-list">
              {items.map(({ entry, result }, idx) => (
                <li key={entry.id || idx}>
                  <button
                    type="button"
                    className="import-item"
                    onClick={() => { onApply(result); setAppliedYear(entry.year); setOpen(false); track('school_import_log', { year: entry.year }); }}
                  >
                    <span className="import-year">{entry.year}학년도</span>
                    <span className="import-scores">
                      언어 {fmt(result.eon.std)} · 추리 {fmt(result.chu.std)}
                      <span> 백분위 {fmt(result.eon.pct)} · {fmt(result.chu.pct)}</span>
                    </span>
                    <span className="import-date">{entry.date ? entry.date.replaceAll('-', '.') : ''}{entry.memo ? ` · ${entry.memo}` : ''}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

const ENG_SCORE_SCHOOLS = LAW_SCHOOLS.filter((s) => s.engType === 'score').length;

function SchoolProgress({ rows, year, input, inputErrors }) {
  const { setActiveTab } = useApp();
  const complete = rows.filter(({ calc }) => calc.total !== null).length;
  const needsGpa = rows.filter(({ calc }) => calc.gpa === null).length;
  const needsEng = rows.filter(({ school, calc }) => school.engType === 'score' && calc.eng === null).length;
  const needsLeet = rows.filter(({ calc }) => calc.leet === null).length;
  const hasStd = input.eonStd !== null && input.chuStd !== null;
  const pctLabel = [input.eonPct === null && '언어', input.chuPct === null && '추리'].filter(Boolean).join('·');
  const missing = [
    needsLeet > 0 && `${hasStd ? pctLabel + ' 백분위' : 'LEET'} 필요 ${needsLeet}곳`,
    needsGpa > 0 && `${input.gpaScore !== null ? '학부 백분위' : '학점'} 필요 ${needsGpa}곳`,
    needsEng > 0 && `영어 필요 ${needsEng}곳`,
  ].filter(Boolean);
  const hint = Object.keys(inputErrors).length ? '오류가 표시된 점수를 확인해 주세요' : missing.join(' · ');

  const changeScore = () => {
    setActiveTab('calc');
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="card school-progress" aria-label="학교별 환산 진행 상황">
      <div className="school-source">
        <span>{year ? `${year}학년도 LEET` : 'LEET 표준점수 합계'}</span>
        <strong>{hasStd ? `${(input.eonStd + input.chuStd).toFixed(1)}점` : '입력 필요'}</strong>
        <button type="button" className="link-btn" aria-label="계산기에서 LEET 점수 변경" onClick={changeScore}>변경</button>
      </div>
      <div className="school-progress-data" role="status">
        <progress max={rows.length} value={complete} aria-label="환산 완료 학교 수" />
        <span className="school-progress-count">
          <strong>{complete}/{rows.length}개교</strong> 환산 완료
          {complete === rows.length && <Check aria-hidden="true" />}
        </span>
        {hint && <p className="school-progress-hint">{hint}</p>}
      </div>
    </section>
  );
}

// 숫자 입력칸: 단위/만점은 칸 안쪽에 붙이고, 범위를 벗어나면 바로 알려준다
function NumField({ id, label, value, onChange, prefix, suffix, error, tone, step = '0.1', inputMode = 'decimal' }) {
  const filled = value !== null && value !== undefined;
  return (
    <div className={'qs-num' + (tone ? ` tone-${tone}` : '') + (error ? ' is-invalid' : filled ? ' is-filled' : '')}>
      <div className={'qs-num-box' + (prefix ? ' has-prefix' : '')}>
        {prefix && <span className="qs-affix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode={inputMode}
          step={step}
          aria-label={label}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={value ?? ''}
          onChange={onChange}
          data-qs-input=""
        />
        {suffix && <span className="qs-affix" aria-hidden="true">{suffix}</span>}
        {/* 접두가 있는 칸은 단위가 없어도 오른쪽 자리를 비워 둬 숫자 위치를 맞춘다 */}
        {prefix && !suffix && <span className="qs-affix" aria-hidden="true" />}
      </div>
      {error && <span className="field-error" id={`${id}-error`} aria-live="polite">{error}</span>}
    </div>
  );
}

function Segmented({ value, onChange, options, label, name }) {
  return (
    <div className="seg seg-block" role="radiogroup" aria-label={label}>
      {options.map(([key, text]) => (
        <label key={key} className={'seg-item' + (value === key ? ' on' : '')}>
          <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} />
          {text}
        </label>
      ))}
    </div>
  );
}

function GroupState({ error, missing, missingText = '필요' }) {
  if (error) return <span className="badge badge-danger">점수 확인</span>;
  if (missing) return <span className="badge badge-outline">{missingText}</span>;
  return null;
}

export default function SchoolsTab() {
  const { schState, patch, input, inputErrors, favSet, getFavoriteSchoolNames, toggleFavorite, handoff } = useSchoolInput();
  const [searchQuery, setSearchQuery] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const filter = useAnimatedToggle();

  const gpaMissing = schState.gpaPct === null && schState.gpaScore === null;
  const engMissing = schState.engScore === null;

  // 휴대폰에서는 키보드가 진행 상황을 가리지 않도록 사용자가 직접 입력칸을 연다.
  const handledHandoffRef = useRef(null);
  useEffect(() => {
    if (!handoff || handledHandoffRef.current === handoff.at) return undefined;
    handledHandoffRef.current = handoff.at;
    if (window.matchMedia('(max-width: 899px)').matches) return undefined;
    const frame = requestAnimationFrame(() => {
      const nextId = gpaMissing ? 'sch-gpa-pct' : (engMissing ? 'sch-eng-score' : null);
      const el = nextId ? document.getElementById(nextId) : null;
      if (!el) return;
      el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handoff]);

  const applyLogResult = (result) => patch(schoolScoresFromResult(result));

  const numChange = (key) => (e) => {
    const v = e.target.value;
    const isLeet = ['eonStd', 'chuStd', 'eonPct', 'chuPct'].includes(key);
    patch({ [key]: v === '' ? null : Number(v), ...(isLeet && { leetYear: null }) });
    if (window.trackDebounced) window.trackDebounced('school_calc_input', { field: key }, { key: 'school_calc_input', delay: 1500 });
  };

  const leetError = inputErrors.eonStd || inputErrors.chuStd || inputErrors.eonPct || inputErrors.chuPct;
  const gpaError = inputErrors.gpaScore || inputErrors.gpaPct;
  const leetDone = schState.eonStd !== null && schState.chuStd !== null && !leetError;
  const gpaDone = !gpaMissing && !gpaError;
  const engDone = !engMissing && !inputErrors.engScore;

  // Enter를 누르면 다음 입력칸으로 이동
  const focusNextOnEnter = (e) => {
    if (e.key !== 'Enter' || !e.target.matches('input[data-qs-input]')) return;
    e.preventDefault();
    const fields = [...e.currentTarget.querySelectorAll('input[data-qs-input]')];
    const next = fields[fields.indexOf(e.target) + 1];
    if (next) next.focus(); else e.target.blur();
  };

  // 진행 상황은 검색과 필터에 관계없이 전체 학교의 실제 환산 결과를 집계한다.
  const allRows = LAW_SCHOOLS.map((school) => ({ school, calc: calcSchool(school, input) }));
  const selected = Array.isArray(schState.selectedSchools) ? new Set(schState.selectedSchools) : null;
  const q = searchQuery.trim().toLowerCase();
  const schools = allRows.filter(({ school }) =>
    (!selected || selected.has(school.name)) && school.name.toLowerCase().includes(q)
  );

  // 정렬
  if (schState.sortBy === 'leet') schools.sort((a, b) => b.school.leetRatio - a.school.leetRatio);
  else if (schState.sortBy === 'alpha') schools.sort((a, b) => a.school.name.localeCompare(b.school.name, 'ko'));
  else if (schState.sortBy === 'myscore') schools.sort((a, b) => {
    const ar = a.calc.total !== null ? a.calc.total / a.calc.totalDenom : -1;
    const br = b.calc.total !== null ? b.calc.total / b.calc.totalDenom : -1;
    return br - ar;
  });
  if (favSet.size > 0) schools.sort((a, b) => Number(favSet.has(b.school.name)) - Number(favSet.has(a.school.name)));

  const filterCount = !Array.isArray(schState.selectedSchools) ? `${LAW_SCHOOLS.length}/${LAW_SCHOOLS.length}` : `${schState.selectedSchools.length}/${LAW_SCHOOLS.length}`;
  const resultText = q ? `‘${searchQuery.trim()}’ ${schools.length}개교` : `${schools.length}개교`;

  const selSetForChips = selected ?? new Set(LAW_SCHOOLS.map((s) => s.name));
  const groupMap = { '서울': [], '경기/인천': [], '지방': [] };
  LAW_SCHOOLS.forEach((s) => { const g = s.group || '지방'; (groupMap[g] || (groupMap[g] = [])).push({ name: s.name, selected: selSetForChips.has(s.name) }); });
  const groups = Object.entries(groupMap).filter(([, list]) => list.length).map(([name, list]) => ({ name, schools: list }));

  const toggleChip = (name) => {
    const cur = schState.selectedSchools === null
      ? new Set(LAW_SCHOOLS.map((x) => x.name))
      : new Set(schState.selectedSchools);
    if (cur.has(name)) cur.delete(name); else cur.add(name);
    patch({ selectedSchools: cur.size === LAW_SCHOOLS.length ? null : [...cur] });
  };
  const quickSelect = (a) => {
    if (a === 'all') patch({ selectedSchools: null });
    else if (a === 'favorites') patch({ selectedSchools: getFavoriteSchoolNames() });
    else if (a === 'clear') patch({ selectedSchools: [] });
    else if (a === 'seoul') patch({ selectedSchools: LAW_SCHOOLS.filter((s) => s.group === '서울').map((s) => s.name) });
    else if (a === 'metro') patch({ selectedSchools: LAW_SCHOOLS.filter((s) => s.group === '서울' || s.group === '경기/인천').map((s) => s.name) });
  };
  const setSort = (sort) => { patch({ sortBy: sort }); if (window.track) track('school_sort', { sort }); };

  return (
    <div className="stack">
      <PageHeader title="학교별 환산점수" meta={`2027학년도 모집요강 기준 · ${LAW_SCHOOLS.length}개교 정량 환산`}>
        <SchoolInterest />
      </PageHeader>

      <section className="card qs-panel" aria-labelledby="qs-title">
        <div className="card-head">
          <h2 className="card-title" id="qs-title">내 정량 점수</h2>
          <span className="save-note"><Check aria-hidden="true" />자동 저장</span>
        </div>

        <div className="qs-grid" onKeyDown={focusNextOnEnter}>
          <fieldset className="qs-group">
            <legend className="qs-group-head">
              <span className={'qs-group-name' + (leetDone ? ' is-done' : '')}>LEET</span>
              <GroupState error={leetError} missing={!leetDone} />
            </legend>
            <div className="qs-cols qs-cols-2"><label htmlFor="sch-eon-std" className="dot-label tone-eon">언어이해</label><label htmlFor="sch-chu-std" className="dot-label tone-chu">추리논증</label></div>
            <div className="qs-row qs-row-2">
              <NumField id="sch-eon-std" tone="eon" prefix="표준점수" label="언어이해 표준점수" value={schState.eonStd} onChange={numChange('eonStd')} error={inputErrors.eonStd} />
              <NumField id="sch-chu-std" tone="chu" prefix="표준점수" label="추리논증 표준점수" value={schState.chuStd} onChange={numChange('chuStd')} error={inputErrors.chuStd} />
            </div>
            <div className="qs-row qs-row-2">
              <NumField id="sch-eon-pct" tone="eon" prefix="백분위" suffix="%" label="언어이해 백분위 (%)" value={schState.eonPct} onChange={numChange('eonPct')} error={inputErrors.eonPct} />
              <NumField id="sch-chu-pct" tone="chu" prefix="백분위" suffix="%" label="추리논증 백분위 (%)" value={schState.chuPct} onChange={numChange('chuPct')} error={inputErrors.chuPct} />
            </div>
          </fieldset>

          <fieldset className="qs-group">
            <legend className="qs-group-head">
              <span className={'qs-group-name' + (gpaDone ? ' is-done' : '')}>학부 성적</span>
              <GroupState error={gpaError} missing={gpaMissing} />
            </legend>
            <div className="qs-cols qs-cols-2"><label htmlFor="sch-gpa-score">평점</label><label htmlFor="sch-gpa-pct">백분위</label></div>
            <div className="qs-row qs-row-2">
              <NumField id="sch-gpa-score" label={`학부 평점 (${schState.gpaScale} 만점)`} value={schState.gpaScore} onChange={numChange('gpaScore')} step="0.01" suffix={`/ ${schState.gpaScale}`} error={inputErrors.gpaScore} />
              <NumField id="sch-gpa-pct" label="학부 성적 백분위 (%)" value={schState.gpaPct} onChange={numChange('gpaPct')} step="0.01" suffix="%" error={inputErrors.gpaPct} />
            </div>
            <div className="qs-row">
              <Segmented label="평점 만점 기준" name="gpa-scale" value={schState.gpaScale} onChange={(v) => patch({ gpaScale: v })}
                options={[['4.5', '4.5 만점'], ['4.3', '4.3 만점'], ['4.0', '4.0 만점']]} />
            </div>
          </fieldset>

          <fieldset className="qs-group">
            <legend className="qs-group-head">
              <span className={'qs-group-name' + (engDone ? ' is-done' : '')}>공인영어</span>
              <GroupState error={inputErrors.engScore} missing={engMissing} missingText={`${ENG_SCORE_SCHOOLS}개교 반영`} />
            </legend>
            <div className="qs-cols"><label htmlFor="sch-eng-score">점수</label></div>
            <div className="qs-row">
              <NumField id="sch-eng-score" label={`공인영어 점수 (${ENG_MAX[schState.engType]} 만점)`} value={schState.engScore} onChange={numChange('engScore')} step="1" inputMode="numeric" suffix={`/ ${ENG_MAX[schState.engType]}`} error={inputErrors.engScore} />
            </div>
            <div className="qs-row">
              <Segmented label="공인영어 시험 종류" name="eng-type" value={schState.engType} onChange={(v) => patch({ engType: v })}
                options={[['toeic', 'TOEIC'], ['teps', 'TEPS'], ['toefl', 'TOEFL iBT']]} />
            </div>
          </fieldset>
        </div>

        <div className="qs-foot">
          <ImportLogRow onApply={applyLogResult} />
          <button type="button" className="link-btn" aria-expanded={guideOpen} aria-controls="qs-guide" onClick={() => setGuideOpen((v) => !v)}>
            <Info aria-hidden="true" />입력 방법 안내
          </button>
        </div>
        {guideOpen && (
          <ul className="qs-guide" id="qs-guide">
            <li><strong>LEET 표준점수·백분위</strong> 표준점수는 거의 모든 학교가 쓰고, 백분위는 서울대·고려대·아주대·부산대 등이 추가로 씁니다. 표준점수만 넣어도 대부분 학교가 계산됩니다.</li>
            <li><strong>학부 백분위</strong> 학교마다 환산식이 달라 본인 학교에서 받은 백분위(또는 같은 학과 안 위치)를 넣으세요. 성적증명서나 학적팀에서 확인할 수 있습니다.</li>
            <li><strong>학부 평점</strong> 한국외대·중앙대·영남대·동아대·원광대·인하대 등은 평점 자체를 환산표에 씁니다. 백분위만 넣으면 추정 평점으로 계산하니 가능하면 둘 다 넣으세요.</li>
            <li><strong>영어</strong> {ENG_SCORE_SCHOOLS}개교만 점수를 반영하고 나머지는 P/F입니다(학교 카드에 표시). TEPS는 뉴텝스 기준입니다.</li>
            <li>실제 입시는 서류·면접 같은 정성평가가 더해지므로 이 도구는 <strong>정량 영역 비교용</strong>으로만 쓰세요.</li>
          </ul>
        )}
      </section>

      <SchoolProgress rows={allRows} year={schState.leetYear} input={input} inputErrors={inputErrors} />

      {/* 도구 막대와 학교 선택 판을 한 덩어리로: 판이 펼쳐질 때 간격까지 함께 늘어나 아래 목록이 한 번에 밀린다 */}
      <div className="list-head">
        <div className="list-toolbar">
          <div className="search-box">
            <Search className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input search-input"
              placeholder="학교 이름 검색"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="학교 이름 검색"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button type="button" className="btn btn-ghost btn-icon btn-sm search-clear" aria-label="검색어 지우기" onClick={() => setSearchQuery('')}>
                <X aria-hidden="true" />
              </button>
            )}
          </div>
          <SchoolFilterButton open={filter.expanded} onClick={filter.toggle} countText={filterCount} controls="schools-filter" />
          <div className="seg toolbar-seg" role="group" aria-label="정렬 기준">
            {SORTS.map(([key, label]) => (
              <button key={key} type="button" className="seg-item" aria-pressed={schState.sortBy === key} data-sort={key} onClick={() => setSort(key)}>{label}</button>
            ))}
          </div>
        </div>
        {filter.open && <SchoolFilterPanel id="schools-filter" groups={groups} onToggle={toggleChip} onQuick={quickSelect} closing={filter.closing} />}
      </div>

      <p className="list-count" aria-live="polite">{resultText}{favSet.size > 0 && ' · 즐겨찾기 먼저'}</p>

      <section className="school-grid" aria-label="학교별 환산점수">
        {schools.length === 0 ? (
          <div className="card empty school-empty">
            {q ? <><strong>‘{searchQuery.trim()}’ 검색 결과가 없습니다</strong><span>다른 학교 이름으로 검색해 보세요.</span></>
              : <><strong>선택된 학교가 없습니다</strong><span>학교 선택에서 하나 이상 고르세요.</span></>}
          </div>
        ) : schools.map(({ school: s, calc: c }) => (
          <SchoolCard key={s.name} s={s} c={c} isFavorite={favSet.has(s.name)} onToggleFavorite={() => toggleFavorite(s.name)} />
        ))}
      </section>
    </div>
  );
}

function ScoreRow({ area, tone, value, denom, pf }) {
  const pct = value !== null && value !== undefined && denom ? Math.max(0, Math.min(100, (value / denom) * 100)) : 0;
  return (
    <div className="sc-row">
      <span className="sc-area">{area}</span>
      {pf ? <span className="sc-bar is-pf" aria-hidden="true" /> : (
        <span className="sc-bar" aria-hidden="true"><span className={'sc-fill ' + tone} style={{ '--w': `${pct}%` }} /></span>
      )}
      <span className="sc-val">
        {pf ? <span className="sc-pf">P/F</span>
          : value === null || value === undefined ? <span className="dash">—</span>
            : <>{value.toFixed(2)}<span className="denom"> / {denom}</span></>}
      </span>
    </div>
  );
}

function SchoolCard({ s, c, isFavorite, onToggleFavorite }) {
  // 총점이 비어 있으면 무엇이 빠졌는지 알려준다
  const missingParts = [];
  if (c.leet === null) missingParts.push('LEET');
  if (c.gpa === null) missingParts.push('학점');
  if (s.engType === 'score' && c.eng === null) missingParts.push('영어');
  const favoriteLabel = isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가';

  return (
    <article className="card school-card">
      <div className="sc-head">
        <div className="sc-title">
          <h3 className="sc-name">{s.name}</h3>
          <p className="sc-ratio">LEET 실질반영 <strong>{s.leetRatio.toFixed(1)}%</strong></p>
        </div>
        <Discussion school={s.name} />
        <button
          className={'fav-btn' + (isFavorite ? ' is-on' : '')}
          type="button" aria-pressed={isFavorite} aria-label={`${s.name} ${favoriteLabel}`} title={favoriteLabel} onClick={onToggleFavorite}
        >
          <Star aria-hidden="true" />
        </button>
      </div>
      <div className="sc-total">
        <span className="sc-total-label">정량 환산점수</span>
        {c.total !== null
          ? <span className="sc-total-val">{c.total.toFixed(2)}<span className="denom"> / {c.totalDenom}</span></span>
          : <span className="sc-total-missing">{missingParts.length ? `${missingParts.join('·')} 입력 필요` : '점수 입력 필요'}</span>}
      </div>
      <div className="sc-rows">
        <ScoreRow area="LEET" tone="is-leet" value={c.leet} denom={c.leetDenom} />
        <ScoreRow area="학점" tone="is-gpa" value={c.gpa} denom={c.gpaDenom} />
        {s.engType === 'pf'
          ? <ScoreRow area="영어" pf />
          : <ScoreRow area="영어" tone="is-eng" value={c.eng} denom={c.engDenom} />}
      </div>
      {s.note && <p className="sc-note">{s.note}</p>}
    </article>
  );
}
