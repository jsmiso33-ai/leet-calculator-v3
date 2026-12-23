import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { LEET } from '../../data/leet.js';
import { calcForYear, comparisonYears, ALL_YEARS } from '../lib/score.js';
import { schoolScoresFromResult } from '../lib/schoolCalc.js';
import { useApp } from '../context/AppContext.jsx';
import { useSchoolInput } from '../context/SchoolInputContext.jsx';
import { track } from '../lib/analytics.js';
import { validateRawInput } from '../lib/rawInput.js';
import { FIRST_YEAR, LATEST_YEAR } from '../../data/site.js';
import PageHeader from '../components/PageHeader.jsx';
import YearPicker from '../components/YearPicker.jsx';
import TimerCard from '../components/TimerCard.jsx';
import DisclosurePanel from '../components/DisclosurePanel.jsx';
import { useAnimatedDisclosure } from '../lib/useAnimatedDisclosure.js';

const TrendChart = lazy(() => import('../components/TrendChart.jsx'));

// 추이 차트(모션 라이브러리 포함, 압축 약 95KB)는 화면 근처까지 스크롤했을 때만 불러온다.
function WhenNearViewport({ children, fallback }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return near ? children : <div ref={ref}>{fallback}</div>;
}

const STORAGE_KEY = 'leet_calculator_state_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

// 숫자 카운트업: target이 바뀌면 이전 값에서 부드럽게 바뀐다(원래 사이트와 같은 480ms easeOutCubic).
// null이면 애니메이션 없이 null.
function useCountUp(target, duration = 480) {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target ?? 0);
  const rafRef = useRef(0);
  useEffect(() => {
    if (target == null) { setDisplay(null); return undefined; }
    const from = fromRef.current ?? target;
    if (prefersReducedMotion() || from === target) {
      fromRef.current = target;
      setDisplay(target);
      return undefined;
    }
    let start;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (ts) => {
      if (start === undefined) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      setDisplay(from + (target - from) * ease(p));
      if (p < 1) { rafRef.current = requestAnimationFrame(step); }
      else { fromRef.current = target; setDisplay(target); }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);
  return display;
}

const fmt = (v) => (v == null ? '—' : v.toFixed(1));

export default function CalcTab() {
  const { setActiveTab } = useApp();
  const { patch: patchSchoolInput, markHandoff } = useSchoolInput();
  const saved = useMemo(loadState, []);
  const [eonInput, setEonInput] = useState(String(saved?.eonRaw ?? ''));
  const [chuInput, setChuInput] = useState(String(saved?.chuRaw ?? ''));
  const [{ selectedYears, heroYear }, setYears] = useState(() =>
    comparisonYears(Array.isArray(saved?.selectedYears) ? saved.selectedYears : ALL_YEARS.slice(-4), saved?.heroYear)
  );

  const heroData = LEET[heroYear ?? LATEST_YEAR];
  const eonValidation = validateRawInput(eonInput, heroData.items_eon, '언어이해');
  const chuValidation = validateRawInput(chuInput, heroData.items_chu, '추리논증');
  const eonRaw = eonValidation.raw;
  const chuRaw = chuValidation.raw;
  const inputError = eonValidation.error || chuValidation.error;

  // 자동 저장: 기존 키를 유지하고 입력 중인 텍스트도 보존
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        eonRaw: eonInput === '' ? null : eonInput,
        chuRaw: chuInput === '' ? null : chuInput,
        selectedYears: [...selectedYears],
        heroYear,
      }));
    } catch { /* localStorage 비활성 환경 무시 */ }
  }, [eonInput, chuInput, selectedYears, heroYear]);

  const results = useMemo(
    () => [...selectedYears].sort((a, b) => b - a).map((y) => calcForYear(y, eonRaw, chuRaw)).filter(Boolean),
    [selectedYears, eonRaw, chuRaw]
  );

  const heroResult = results.find((r) => r.year === heroYear);
  const eonStd = heroResult?.eon?.std ?? null;
  const chuStd = heroResult?.chu?.std ?? null;
  const hasYears = selectedYears.size > 0;
  const hasHero = hasYears && eonRaw !== null && chuRaw !== null && eonStd !== null && chuStd !== null;
  const heroTotal = hasHero ? eonStd + chuStd : null;
  const missingPct = [heroResult?.eon?.pct == null && '언어', heroResult?.chu?.pct == null && '추리'].filter(Boolean).join('·');
  const heroEstimated = hasHero && (heroResult.eon.estimated || heroResult.chu.estimated);

  const animTotal = useCountUp(hasHero ? heroTotal : null);

  const continueToSchools = () => {
    if (!hasHero) return;
    patchSchoolInput(schoolScoresFromResult(heroResult));
    markHandoff({ year: heroYear });
    track('calc_continue_to_schools', { year: heroYear });
    setActiveTab('schools');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const toggleYear = (y) => setYears((prev) => {
    const n = new Set(prev.selectedYears);
    if (n.has(y)) n.delete(y); else n.add(y);
    return comparisonYears([...n], prev.heroYear);
  });
  const quick = (which) => {
    const presets = {
      all: ALL_YEARS,
      new: ALL_YEARS.filter((y) => LEET[y].era === 'new'),
      recent: ALL_YEARS.slice(-5),
      clear: [],
    };
    setYears(comparisonYears(presets[which], heroYear));
  };

  const prompt = inputError
    ? '입력한 원점수를 확인하세요'
    : !hasYears ? '비교할 학년도를 선택하세요' : '두 영역 원점수를 입력하세요';

  return (
    <div className="stack">
      <PageHeader title="표준점수 계산" meta={`${FIRST_YEAR}–${LATEST_YEAR}학년도 환산표 · 원점수 → 표준점수·백분위`} />

      <div className="calc-hero">
        <section className="card calc-input" aria-labelledby="calc-input-title">
          <div className="calc-input-head">
            <h2 className="card-title" id="calc-input-title">원점수</h2>
            <span className="save-note"><Check aria-hidden="true" />자동 저장</span>
          </div>

          <YearPicker selected={selectedYears} onToggle={toggleYear} onQuick={quick} />

          <div className="score-fields">
            <ScoreField id="eon" label="언어이해" max={heroData.items_eon} value={eonInput} onChange={setEonInput} error={eonValidation.error} />
            <ScoreField id="chu" label="추리논증" max={heroData.items_chu} value={chuInput} onChange={setChuInput} error={chuValidation.error} />
          </div>
        </section>

        <section className="card calc-result" aria-labelledby="calc-result-title">
          <div className="calc-result-head">
            <h2 className="card-title" id="calc-result-title">환산 결과</h2>
            <span className="card-meta">{hasHero ? `원점수 · 언어 ${eonRaw} / 추리 ${chuRaw}` : '기준 학년도'}</span>
          </div>

          {hasYears && (
            <ReferenceYears years={results.map((r) => r.year)} value={heroYear}
              onChange={(year) => setYears({ selectedYears, heroYear: year })} />
          )}
          <div className="calc-total-block">
            <p className="calc-total-label">
              {hasHero ? `${heroYear}학년도 표준점수 합계` : prompt}
              {heroEstimated && <span className="calc-total-est"> · *는 추정값</span>}
            </p>
            <p className={'calc-total' + (hasHero ? '' : ' is-empty')} aria-hidden="true">
              {hasHero && animTotal != null ? animTotal.toFixed(1) : '—'}
              {heroEstimated && <span className="calc-total-mark">*</span>}
            </p>
            <p className="sr-only" role="status">
              {hasHero ? `${heroYear}학년도 표준점수 합계 ${fmt(heroTotal)}점${heroEstimated ? ', 추정값 포함' : ''}` : prompt}
            </p>
          </div>

          <dl className="metrics calc-metrics">
            <SubjectResult tone="eon" label="언어이해" score={heroResult?.eon} />
            <SubjectResult tone="chu" label="추리논증" score={heroResult?.chu} />
          </dl>

          {/* 입력 전에도 자리를 잡아 둔다: 치는 동안 카드가 커지면 왼쪽 입력칸이 함께 밀린다 */}
          <p className="calc-hint">{hasHero && missingPct ? `${missingPct} 백분위가 필요한 학교는 환산 보류` : '두 영역의 표준점수와 백분위를 사용해요'}</p>
          <button type="button" className="btn btn-primary btn-lg btn-block calc-cta" disabled={!hasHero} onClick={continueToSchools}>
            {heroYear ? `${heroYear}학년도 점수로 학교별 환산` : '학교별 환산'}<ArrowRight aria-hidden="true" />
          </button>
        </section>
        <TimerCard />
      </div>

      <ResultsCard results={results} eonRaw={eonRaw} chuRaw={chuRaw} heroYear={heroYear} hasYears={hasYears} />

      <section className="card" aria-labelledby="trend-title">
        <div className="card-head">
          <h2 className="card-title" id="trend-title">학년도별 표준점수 합계</h2>
          <span className="card-meta">같은 원점수 기준</span>
        </div>
        <div className="card-body">
          {results.some((r) => r.eon?.std != null && r.chu?.std != null) ? (
            <WhenNearViewport fallback={<div className="chart-placeholder" role="status">차트 불러오는 중…</div>}>
              <Suspense fallback={<div className="chart-placeholder" role="status">차트 불러오는 중…</div>}>
                <TrendChart results={results} />
              </Suspense>
            </WhenNearViewport>
          ) : (
            <p className="empty">두 영역 원점수를 입력하면 학년도별 추이가 표시됩니다.</p>
          )}
        </div>
      </section>

      <ConversionTables eonRaw={eonRaw} chuRaw={chuRaw} />
    </div>
  );
}

function ReferenceYears({ years, value, onChange }) {
  const more = years.length > 4 ? years.slice(3) : [];
  const inMore = more.includes(value);
  return (
    <div className="seg seg-block calc-years" role="group" aria-label="기준 학년도">
      {years.slice(0, more.length ? 3 : 4).map((year) => (
        <button type="button" key={year} className="seg-item" aria-pressed={year === value} onClick={() => onChange(year)}>
          {year}
        </button>
      ))}
      {more.length > 0 && (
        <label className={'seg-item calc-years-more' + (inMore ? ' on' : '')}>
          {inMore ? value : '이전'}<ChevronDown aria-hidden="true" />
          <select aria-label="이전 기준 학년도" value={inMore ? value : ''} onChange={(e) => onChange(Number(e.target.value))}>
            <option value="" disabled>이전 학년도</option>
            {more.map((year) => <option key={year} value={year}>{year}학년도</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

function SubjectResult({ tone, label, score }) {
  return (
    <div className="metric">
      <dt className="metric-label"><span className={'dot-label tone-' + tone}>{label}</span></dt>
      <dd className={'metric-value' + (score ? '' : ' is-empty')}>
        <span className="sr-only">표준점수 </span>{fmt(score?.std)}{score?.estimated && <span className="est">*</span>}
      </dd>
      <dd className="metric-sub">백분위 {score && score.pct == null ? '자료 없음' : fmt(score?.pct)}</dd>
    </div>
  );
}

function ScoreField({ id, label, max, value, onChange, error }) {
  return (
    <div className={`score-field tone-${id}`}>
      <label className={'score-box' + (error ? ' is-invalid' : '')} htmlFor={`raw-${id}`}>
        <span className="score-label dot-label">{label}</span>
        <input
          id={`raw-${id}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={error ? `raw-${id}-error` : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="score-max" aria-hidden="true">/ {max}</span>
      </label>
      {error && <p className="field-error" id={`raw-${id}-error`} role="status">{error}</p>}
    </div>
  );
}

// 학년도별 결과: 언어이해·추리논증 표준점수/백분위와 합계를 한 표에. 휴대폰에서는 백분위를 숫자 아래로 접는다.
function cellFor(r, key, raw) {
  const v = r[key];
  if (v && v.std !== null) return { std: v.std, pct: v.pct, est: v.estimated };
  if (raw === null) return { missing: '—' };
  const items = LEET[r.year][key === 'eon' ? 'items_eon' : 'items_chu'];
  return { missing: raw > items ? `${items}문항 초과` : '환산값 없음' };
}

function ResultsCard({ results, eonRaw, chuRaw, heroYear, hasYears }) {
  const ready = hasYears && (eonRaw !== null || chuRaw !== null) && results.length > 0;
  const rows = results.map((r) => {
    const eon = cellFor(r, 'eon', eonRaw);
    const chu = cellFor(r, 'chu', chuRaw);
    const both = eon.std != null && chu.std != null;
    const total = both ? eon.std + chu.std : null;
    const combined = both && eon.pct != null && chu.pct != null ? Math.sqrt(eon.pct * chu.pct) : null;
    return { year: r.year, era: r.era, eon, chu, total, totalEst: both && (eon.est || chu.est), combined };
  });
  const eras = new Set(rows.map((r) => r.era));
  const grouped = eras.size > 1;

  const stdCell = (c) => (c.std != null
    ? <>{c.std.toFixed(1)}{c.est && <span className="est" title="추정값">*</span>}</>
    : <span className={c.missing === '—' ? 'dash' : 'na'}>{c.missing}</span>);
  const pctText = (c) => (c.std != null && c.pct != null ? c.pct.toFixed(1) : '—');

  const renderRows = (compact) => {
    const out = [];
    let lastEra = null;
    rows.forEach((r) => {
      if (grouped && r.era !== lastEra) {
        lastEra = r.era;
        out.push(
          <tr key={`g-${r.era}`} className="group-row">
            <td colSpan={compact ? 4 : 7}>{r.era === 'new' ? '신리트 (2020~)' : '구리트 (2009–2019)'}</td>
          </tr>
        );
      }
      const hero = r.year === heroYear;
      out.push(compact ? (
        <tr key={r.year} className={hero ? 'is-hero' : undefined}>
          <th scope="row" className="year-cell">{r.year}{hero && <span className="ref-tag">기준</span>}</th>
          <td className="num">{stdCell(r.eon)}<span className="sub">{pctText(r.eon)}</span></td>
          <td className="num">{stdCell(r.chu)}<span className="sub">{pctText(r.chu)}</span></td>
          <td className="num strong">{r.total == null ? <span className="dash">—</span> : <>{r.total.toFixed(1)}{r.totalEst && <span className="est">*</span>}</>}<span className="sub">{r.combined == null ? '—' : `${r.combined.toFixed(1)}%`}</span></td>
        </tr>
      ) : (
        <tr key={r.year} className={hero ? 'is-hero' : undefined}>
          <th scope="row" className="year-cell">{r.year}{hero && <span className="ref-tag">기준</span>}</th>
          <td className="num">{stdCell(r.eon)}</td>
          <td className="num muted">{pctText(r.eon)}</td>
          <td className="num">{stdCell(r.chu)}</td>
          <td className="num muted">{pctText(r.chu)}</td>
          <td className="num strong total-cell">{r.total == null ? <span className="dash">—</span> : <>{r.total.toFixed(1)}{r.totalEst && <span className="est">*</span>}</>}</td>
          <td className="num muted">{r.combined == null ? '—' : `${r.combined.toFixed(1)}%`}</td>
        </tr>
      ));
    });
    return out;
  };

  return (
    <section className="card" aria-labelledby="results-title">
      <div className="card-head">
        <h2 className="card-title" id="results-title">학년도별 환산 결과</h2>
        {ready && <span className="card-meta">원점수 언어이해 {eonRaw ?? '—'} · 추리논증 {chuRaw ?? '—'}</span>}
      </div>
      {!ready ? (
        <p className="empty">{hasYears ? '원점수를 입력하면 선택한 학년도별 결과가 표시됩니다.' : '비교할 학년도를 하나 이상 선택하세요.'}</p>
      ) : (
        <>
          <div className="table-scroll hide-mobile">
            <table className="table results-table">
              <thead>
                <tr>
                  <th rowSpan={2} scope="col">학년도</th>
                  <th colSpan={2} scope="colgroup" className="th-group tone-eon">언어이해</th>
                  <th colSpan={2} scope="colgroup" className="th-group tone-chu">추리논증</th>
                  <th rowSpan={2} scope="col" className="num">합계</th>
                  <th rowSpan={2} scope="col" className="num">추정 백분위</th>
                </tr>
                <tr>
                  <th scope="col" className="num">표준점수</th>
                  <th scope="col" className="num">백분위</th>
                  <th scope="col" className="num">표준점수</th>
                  <th scope="col" className="num">백분위</th>
                </tr>
              </thead>
              <tbody>{renderRows(false)}</tbody>
            </table>
          </div>
          <table className="table results-table results-compact show-mobile">
            <thead>
              <tr>
                <th scope="col">학년도</th>
                <th scope="col" className="num"><span className="dot-label tone-eon">언어이해</span></th>
                <th scope="col" className="num"><span className="dot-label tone-chu">추리논증</span></th>
                <th scope="col" className="num">합계</th>
              </tr>
            </thead>
            <tbody>{renderRows(true)}</tbody>
          </table>
          <p className="card-foot results-foot">
            <span>* 표에 없는 구간을 보정한 추정 표준점수</span>
            <span>추정 백분위: 두 영역 백분위의 기하평균으로 계산한 참고값이며 실제 합계 백분위나 등수가 아닙니다</span>
            <span className="show-mobile-inline">작은 숫자는 백분위</span>
          </p>
        </>
      )}
    </section>
  );
}

// 전체 환산표: 접힌 채로 두었다가 열 때만 표를 그린다(학년도당 70행).
// 원래 사이트처럼 판이 제자리에서 펼쳐지고 학년도 칩·표가 차례로 떠오르며, 닫을 때는 거꾸로.
function ConversionTables({ eonRaw, chuRaw }) {
  const disclosure = useAnimatedDisclosure();
  const open = disclosure.open;
  const [year, setYear] = useState(LATEST_YEAR);
  const bodyRef = useRef(null);
  const detail = LEET[year];

  // 내 원점수 행이 보이도록 각 표의 스크롤을 맞춘다
  useEffect(() => {
    if (!open || !bodyRef.current) return;
    bodyRef.current.querySelectorAll('.conv-scroll').forEach((box) => {
      const hit = box.querySelector('.is-hit');
      if (!hit) { box.scrollTop = 0; return; }
      box.scrollTop = Math.max(0, hit.offsetTop - box.clientHeight / 2 + hit.offsetHeight / 2);
    });
  }, [open, year, eonRaw, chuRaw]);

  const renderTable = (subject) => {
    const table = subject === 'eon' ? detail.eon : detail.chu;
    const est = subject === 'eon' ? detail.eon_est : detail.chu_est;
    const items = subject === 'eon' ? detail.items_eon : detail.items_chu;
    const userRaw = subject === 'eon' ? eonRaw : chuRaw;
    const name = subject === 'eon' ? '언어이해' : '추리논증';
    const keys = Object.keys(table).map(Number).sort((a, b) => b - a);
    return (
      <div className={`conv-col tone-${subject}`} key={subject}>
        <p className="conv-title"><span className="dot-label">{name}</span><span className="conv-count">{items}문항</span></p>
        <div className="conv-scroll">
          <table className="table conv-table">
            <thead>
              <tr><th scope="col">원점수</th><th scope="col" className="num">표준점수</th><th scope="col" className="num">백분위</th></tr>
            </thead>
            <tbody>
              {keys.map((k) => {
                const [s, p] = table[k];
                const isEst = Array.isArray(est) && est.includes(k);
                const isHit = userRaw !== null && userRaw === k;
                return (
                  <tr key={k} className={isHit ? 'is-hit' : undefined}>
                    <td>{k}</td>
                    <td className="num">{s !== null ? s.toFixed(1) : '—'}{isEst && s !== null && <span className="est">*</span>}</td>
                    <td className="num muted">{p !== null ? p.toFixed(1) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const years = [...ALL_YEARS].reverse();
  return (
    <details className={'card disclosure' + (disclosure.closing ? ' is-closing' : '')} open={open}>
      <summary onClick={disclosure.onSummaryClick}>
        <span className="card-title">전체 환산표</span>
        <span className="card-meta">학년도별 원점수 → 표준점수·백분위</span>
        <ChevronDown className="disclosure-chevron" aria-hidden="true" />
      </summary>
      {open && (
        <DisclosurePanel>
          <div className="disclosure-body" ref={bodyRef}>
            <div className="conv-years" role="group" aria-label="환산표 학년도">
              {years.map((y, i) => (
                <button key={y} type="button" className="chip stagger" style={{ '--i': i }} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>
              ))}
            </div>
            <div className="stagger" style={{ '--i': years.length }}>
              {detail.isFullyEstimated ? (
                <p className="empty">
                  {year}학년도는 공식 환산표가 아직 정리되지 않았습니다. 법률저널 발표 데이터(언어 평균 {detail.eon_mean}·만점 표점 {detail.eon_top} / 추리 평균 {detail.chu_mean}·만점 표점 {detail.chu_top})로 추정 계산만 합니다.
                </p>
              ) : (
                <div className="conv-grid">
                  {renderTable('eon')}
                  {renderTable('chu')}
                </div>
              )}
              <p className="conv-note">* 표 범위 밖이라 평균·표준편차로 보정한 값{(eonRaw !== null || chuRaw !== null) ? ' · 강조한 행은 내 원점수' : ''}</p>
            </div>
          </div>
        </DisclosurePanel>
      )}
    </details>
  );
}
