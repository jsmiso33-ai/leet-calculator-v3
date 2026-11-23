import { useMemo, useState } from 'react';
import { Cloud, Timer, Trash2 } from 'lucide-react';
import { LEET } from '../../data/leet.js';
import { getStdScore } from '../lib/score.js';
import { useLogs } from '../lib/useLogs.js';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from '../lib/ui.js';
import LogChart from '../components/LogChart.jsx';
import QGrade from '../components/QGrade.jsx';
import { formatTimer, useTimer } from '../context/TimerContext.jsx';
import LazySignIn from '../components/LazySignIn.jsx';
import PageHeader from '../components/PageHeader.jsx';
import '../styles/log.css';

const YEARS_DESC = Object.keys(LEET).map(Number).sort((a, b) => b - a);

function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const parseRaw = (v) => (v === '' || isNaN(parseInt(v, 10))) ? null : parseInt(v, 10);

export default function LogTab() {
  const { user } = useAuth();
  const { entries, syncStatus, addEntry, deleteEntry } = useLogs();
  const { timer, dismiss } = useTimer();

  const [mode, setMode] = useState('total'); // 'total' | 'per-question'
  const [logYear, setLogYear] = useState(YEARS_DESC[0]);
  const [logDate, setLogDate] = useState(todayStr);
  const [logEon, setLogEon] = useState('');
  const [logChu, setLogChu] = useState('');
  const [logMemo, setLogMemo] = useState('');
  const [dateError, setDateError] = useState('');
  const [adding, setAdding] = useState(false);

  const d = LEET[logYear];
  const eonRaw = parseRaw(logEon);
  const chuRaw = parseRaw(logChu);

  // 미리보기
  const prevEonR = eonRaw !== null ? getStdScore(logYear, 'eon', eonRaw) : null;
  const prevChuR = chuRaw !== null ? getStdScore(logYear, 'chu', chuRaw) : null;
  const showPreview = eonRaw !== null || chuRaw !== null;
  const prevTotal = (prevEonR && prevChuR) ? (prevEonR.std + prevChuR.std) : null;

  const handleAdd = async (event) => {
    event?.preventDefault();
    if (adding) return;
    if (!logDate) { setDateError('날짜를 입력해주세요.'); return; }
    if (eonRaw === null && chuRaw === null) {
      toast('언어 또는 추리 점수 중 하나는 입력해주세요.', { type: 'warning' });
      return;
    }
    setAdding(true);
    try {
      const ok = await addEntry({ year: parseInt(logYear, 10), date: logDate, eon: eonRaw, chu: chuRaw, memo: logMemo.trim() });
      if (ok) { setLogEon(''); setLogChu(''); setLogMemo(''); }
    } finally { setAdding(false); }
  };

  // 기록 환산 + 통계
  const enriched = useMemo(() => entries.map((e) => {
    const eon = e.eon !== null && e.eon !== undefined ? getStdScore(e.year, 'eon', e.eon) : null;
    const chu = e.chu !== null && e.chu !== undefined ? getStdScore(e.year, 'chu', e.chu) : null;
    const total = (eon && chu) ? eon.std + chu.std : null;
    return { ...e, eonStd: eon?.std ?? null, chuStd: chu?.std ?? null, total };
  }), [entries]);

  const validTotals = enriched.filter((e) => e.total !== null).map((e) => e.total);
  const sortedByDate = useMemo(() => [...enriched].sort((a, b) => a.date.localeCompare(b.date)), [enriched]);
  const sortedDesc = useMemo(() => [...enriched].sort((a, b) => b.date.localeCompare(a.date)), [enriched]);
  const recent = sortedByDate.length ? sortedByDate[sortedByDate.length - 1] : null;
  const avg = validTotals.length ? (validTotals.reduce((a, b) => a + b, 0) / validTotals.length) : null;
  const finishedTimer = timer.status === 'finished';

  const applyTimerToLog = () => {
    if (!finishedTimer) return;
    setLogYear(timer.year);
    setMode('total');
    setLogMemo((prev) => [prev, `${timer.subject} 실전 타이머 ${formatTimer(timer.elapsedSeconds)} 사용`].filter(Boolean).join(' · '));
    dismiss();
  };

  const meta = user
    ? `기록 ${enriched.length}개 · 계정에 동기화`
    : `기록 ${enriched.length}개 · 이 브라우저에 저장`;

  return (
    <div className="stack">
      <PageHeader title="기출 풀이 기록" meta={meta}>
        <div className="seg" role="radiogroup" aria-label="입력 방식">
          <button type="button" role="radio" className="seg-item" data-grade-mode="total" aria-checked={mode === 'total'} onClick={() => setMode('total')}>점수 입력</button>
          <button type="button" role="radio" className="seg-item" data-grade-mode="per-question" aria-checked={mode === 'per-question'} onClick={() => setMode('per-question')}>문항별 채점</button>
        </div>
      </PageHeader>

      {!user && (
        <div className="notice" id="loginNudgeCard">
          <span className="notice-icon"><Cloud aria-hidden="true" /></span>
          <div className="notice-copy">
            <strong className="notice-title">
              {entries.length === 0 ? '로그인하면 기록이 계정에 저장돼요' : <>지금까지 만든 기록 {entries.length}개를 계정에 보관하세요</>}
            </strong>
            <span className="notice-text">다른 기기에서도 그대로 이어집니다</span>
          </div>
          <LazySignIn trigger={<button className="btn btn-weak btn-sm" type="button">로그인</button>} />
        </div>
      )}

      {finishedTimer && (
        <div className="notice notice-accent" aria-live="polite">
          <span className="notice-icon"><Timer aria-hidden="true" /></span>
          <div className="notice-copy">
            <strong className="notice-title">{timer.year}학년도 {timer.subject} 타이머 종료</strong>
            <span className="notice-text">사용 시간 {formatTimer(timer.elapsedSeconds)}</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={applyTimerToLog}>기록 입력에 반영</button>
        </div>
      )}

      {mode === 'total' ? (
        <section className="card" id="modeTotal" aria-labelledby="log-form-title">
          <div className="card-head">
            <h2 className="card-title" id="log-form-title">새 기록</h2>
            <span className="card-meta">표준점수 자동 환산</span>
          </div>
          <form className="card-body log-form" onSubmit={handleAdd}>
            <div className="log-grid">
              <div className="field">
                <label className="field-label" htmlFor="log-year">학년도 기출</label>
                <select id="log-year" className="select" value={logYear} onChange={(e) => setLogYear(Number(e.target.value))}>
                  {YEARS_DESC.map((y) => <option key={y} value={y}>{y}학년도 (제{y - 2008}회)</option>)}
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="log-date">푼 날짜</label>
                <input id="log-date" className="input" type="date" value={logDate} aria-invalid={!!dateError} onChange={(e) => { setLogDate(e.target.value); setDateError(''); }} />
                {dateError && <p className="field-error" role="alert">{dateError}</p>}
              </div>
              <div className="field tone-eon">
                <label className="field-label" htmlFor="log-eon"><span className="dot-label">언어이해</span> 원점수 <span className="muted">/ {d ? d.items_eon : 30}</span></label>
                <input id="log-eon" className="input log-num" type="number" inputMode="numeric" pattern="[0-9]*" min="0" max={d ? d.items_eon : 40} step="1" value={logEon} onChange={(e) => setLogEon(e.target.value)} />
              </div>
              <div className="field tone-chu">
                <label className="field-label" htmlFor="log-chu"><span className="dot-label">추리논증</span> 원점수 <span className="muted">/ {d ? d.items_chu : 40}</span></label>
                <input id="log-chu" className="input log-num" type="number" inputMode="numeric" pattern="[0-9]*" min="0" max={d ? d.items_chu : 40} step="1" value={logChu} onChange={(e) => setLogChu(e.target.value)} />
              </div>
              <div className="field log-memo">
                <label className="field-label" htmlFor="log-memo">메모 <span className="muted">(선택)</span></label>
                <input id="log-memo" className="input" type="text" placeholder="예: 추리 후반 시간 부족" value={logMemo} onChange={(e) => setLogMemo(e.target.value)} />
              </div>
            </div>

            <div className="log-form-foot">
              <dl className={'log-preview' + (showPreview ? '' : ' is-empty')} id="logPreview" aria-live="polite">
                <div><dt className="dot-label tone-eon">언어이해</dt><dd>{prevEonR ? prevEonR.std.toFixed(1) : '—'}</dd></div>
                <div><dt className="dot-label tone-chu">추리논증</dt><dd>{prevChuR ? prevChuR.std.toFixed(1) : '—'}</dd></div>
                <div className="is-total"><dt>합계</dt><dd>{prevTotal !== null ? prevTotal.toFixed(1) : '—'}</dd></div>
              </dl>
              <button className="btn btn-primary" type="submit" disabled={adding} aria-busy={adding}>{adding ? '저장 중…' : '기록 추가'}</button>
            </div>
          </form>
        </section>
      ) : (
        <QGrade onSave={addEntry} />
      )}

      {validTotals.length > 0 && (
        <section className="card log-stats" id="logStats" aria-label="기록 요약">
          <dl className="metrics metrics-4">
            <div className="metric"><dt className="metric-label">총 풀이 기록</dt><dd className="metric-value">{enriched.length}</dd></div>
            <div className="metric"><dt className="metric-label">평균 합계</dt><dd className="metric-value">{avg !== null ? avg.toFixed(1) : '—'}</dd></div>
            <div className="metric"><dt className="metric-label">최고 합계</dt><dd className="metric-value">{Math.max(...validTotals).toFixed(1)}</dd></div>
            <div className="metric"><dt className="metric-label">최근 합계</dt><dd className="metric-value">{recent && recent.total !== null ? recent.total.toFixed(1) : '—'}</dd></div>
          </dl>
        </section>
      )}

      {validTotals.length >= 2 && (
        <section className="card" id="logChartCard" aria-labelledby="log-chart-title">
          <div className="card-head">
            <h2 className="card-title" id="log-chart-title">표준점수 합계 추이</h2>
            <span className="card-meta">푼 날짜 순</span>
          </div>
          <div className="card-body">
            <LogChart rows={sortedByDate} />
          </div>
        </section>
      )}

      <section className="card" aria-labelledby="log-list-title">
        <div className="card-head">
          <h2 className="card-title" id="log-list-title">기록 목록</h2>
          {user && syncStatus && (
            <span className={'sync-status is-' + syncStatus.status} id="syncIndicator">
              <span className="sync-dot" aria-hidden="true" />
              <span id="syncText">{syncStatus.text}</span>
            </span>
          )}
        </div>
        {sortedDesc.length === 0 ? (
          <div className="empty">
            <strong>아직 기록이 없습니다</strong>
            <span>위에서 첫 기출 풀이 기록을 추가해보세요.</span>
          </div>
        ) : (
          <ul className="log-list" id="logList">
            {sortedDesc.map((e) => {
              const eonText = e.eon !== null && e.eon !== undefined ? `언어 ${e.eon} → ${e.eonStd !== null ? e.eonStd.toFixed(1) : '—'}` : '';
              const chuText = e.chu !== null && e.chu !== undefined ? `추리 ${e.chu} → ${e.chuStd !== null ? e.chuStd.toFixed(1) : '—'}` : '';
              return (
                <li key={e.id} className="log-row">
                  <span className="log-date">{e.date.replace(/-/g, '.')}</span>
                  <div className="log-info">
                    <strong>{e.year}학년도 기출</strong>
                    <span className="log-detail">
                      {eonText && <span className="dot-label tone-eon">{eonText}</span>}
                      {chuText && <span className="dot-label tone-chu">{chuText}</span>}
                    </span>
                    {e.memo && <span className="log-memo-text">{e.memo}</span>}
                  </div>
                  <div className="log-total">
                    <strong>{e.total !== null ? e.total.toFixed(1) : '—'}</strong>
                    <span>표점 합계</span>
                  </div>
                  <button className="btn btn-ghost btn-icon btn-sm log-delete" type="button" onClick={() => deleteEntry(e.id)} aria-label={`${e.date} ${e.year}학년도 기록 삭제`} title="삭제">
                    <Trash2 aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
