import { useEffect, useState } from 'react';
import { LEET } from '../../data/leet.js';
import { gradeSection, computeWeakness, countFilled, hasMeta, loadQgState, saveQgState, LEET_TAXONOMY } from '../lib/qg.js';
import { toast, confirmAsync } from '../lib/ui.js';
import Discussion from './Discussion.jsx';

const YEARS_DESC = Object.keys(LEET).map(Number).sort((a, b) => b - a);
function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const EMPTY_SESSION = { eon: {}, chu: {}, memo: '', bulk: {} };

// 문항별 채점 — 고른 답을 순서대로 넣으면 정답과 비교해 채점하고, 유형·난이도별 약점을 보여준다
export default function QGrade({ onSave }) {
  const [qgState, setQgState] = useState(loadQgState);
  const [year, setYear] = useState(YEARS_DESC.includes(2026) ? 2026 : YEARS_DESC[0]);
  const [date, setDate] = useState(todayStr);
  const [saving, setSaving] = useState(false);

  useEffect(() => { saveQgState(qgState); }, [qgState]);

  const key = `${year}_${date}`;
  const session = qgState[key] || EMPTY_SESSION;
  const bulkEon = session.bulk?.eon || '';
  const bulkChu = session.bulk?.chu || '';
  const d = LEET[year];

  const setBulk = (sec, text) => {
    const g = gradeSection(year, sec, text);
    setQgState((prev) => {
      const s = prev[key] || EMPTY_SESSION;
      return { ...prev, [key]: { ...s, bulk: { ...s.bulk, [sec]: text }, [sec]: g.ok ? g.marks : {} } };
    });
  };
  const setMemo = (text) => setQgState((prev) => {
    const s = prev[key] || EMPTY_SESSION;
    return { ...prev, [key]: { ...s, memo: text } };
  });

  const eonGrade = gradeSection(year, 'eon', bulkEon);
  const chuGrade = gradeSection(year, 'chu', bulkChu);
  const eonCnt = countFilled(bulkEon, d ? d.items_eon : 30);
  const chuCnt = countFilled(bulkChu, d ? d.items_chu : 40);

  // 채점 요약: 영역별 결과는 영역색 점과 함께, 오류는 점 없이 문장으로
  const resultParts = [];
  let hasError = false;
  if (bulkEon.trim()) {
    if (eonGrade.ok) resultParts.push({ tone: 'eon', text: `언어 ${eonGrade.correct}/${eonGrade.total - eonGrade.blank}` });
    else { resultParts.push({ text: `언어: ${eonGrade.msg}` }); hasError = true; }
  }
  if (bulkChu.trim()) {
    if (chuGrade.ok) resultParts.push({ tone: 'chu', text: `추리 ${chuGrade.correct}/${chuGrade.total - chuGrade.blank}` });
    else { resultParts.push({ text: `추리: ${chuGrade.msg}` }); hasError = true; }
  }
  if (eonGrade.ok && chuGrade.ok && (bulkEon.trim() || bulkChu.trim())) {
    const totalCorrect = eonGrade.correct + chuGrade.correct;
    const totalGraded = (eonGrade.total - eonGrade.blank) + (chuGrade.total - chuGrade.blank);
    if (totalGraded > 0) resultParts.push({ total: true, text: `전체 ${totalCorrect}/${totalGraded} (${(totalCorrect / totalGraded * 100).toFixed(1)}%)` });
  }
  const showResult = (bulkEon.trim() || bulkChu.trim()) && resultParts.length > 0;

  const wrongNums = (g) => (g.ok ? Object.keys(g.marks).filter((n) => g.marks[n] === 'incorrect').map(Number).sort((a, b) => a - b) : []);
  const eonWrong = bulkEon.trim() ? wrongNums(eonGrade) : [];
  const chuWrong = bulkChu.trim() ? wrongNums(chuGrade) : [];

  const handleSave = async () => {
    if (saving) return;
    if (!date) { toast('풀이 날짜를 입력해주세요.', { type: 'warning' }); return; }
    const eonCorrect = Object.values(session.eon).filter((v) => v === 'correct').length;
    const chuCorrect = Object.values(session.chu).filter((v) => v === 'correct').length;
    if (eonCorrect === 0 && chuCorrect === 0) { toast('정답으로 표시된 문항이 없습니다.', { type: 'warning' }); return; }
    setSaving(true);
    try {
      const ok = await onSave({ year: parseInt(year, 10), date, eon: eonCorrect, chu: chuCorrect, memo: session.memo || '' });
      if (ok) toast(`저장 완료 · 언어 ${eonCorrect}/${d.items_eon}, 추리 ${chuCorrect}/${d.items_chu}`, { type: 'success', duration: 4000 });
    } finally { setSaving(false); }
  };

  const handleReset = async () => {
    const ok = await confirmAsync('이 회차의 모든 채점을 초기화하시겠습니까?', { title: '채점 초기화', okLabel: '초기화', danger: true });
    if (!ok) return;
    setQgState((prev) => { const n = { ...prev }; delete n[key]; return n; });
  };

  const bulkField = (sec, label, value, cnt, rows) => (
    <div className={`field qg-bulk tone-${sec}`}>
      <div className="qg-bulk-head">
        <label className="field-label dot-label" htmlFor={`qg-${sec}`}>{label}</label>
        <span className={'badge' + (cnt.over ? ' badge-danger' : cnt.filled === cnt.max ? ' badge-safe' : ' badge-outline')}>{cnt.filled}/{cnt.max}</span>
        <button type="button" className="link-btn qg-clear" onClick={() => setBulk(sec, '')}>지우기</button>
      </div>
      <textarea id={`qg-${sec}`} className="textarea qg-input" rows={rows} spellCheck={false} value={value} onChange={(e) => setBulk(sec, e.target.value)} />
    </div>
  );

  return (
    <>
      <section className="card" id="modePerQuestion" aria-labelledby="qg-title">
        <div className="card-head">
          <h2 className="card-title" id="qg-title">문항별 채점</h2>
          <Discussion year={year} />
          <span className="card-meta">고른 답을 순서대로 · 구분자 자유 · 안 푼 문항은 - 또는 0</span>
        </div>
        <div className="card-body qg-body">
          <div className="log-grid qg-controls">
            <div className="field">
              <label className="field-label" htmlFor="qg-year">학년도 기출</label>
              <select id="qg-year" className="select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {YEARS_DESC.map((y) => <option key={y} value={y}>{y}학년도</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="qg-date">푼 날짜</label>
              <input id="qg-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field log-memo">
              <label className="field-label" htmlFor="qg-memo">메모 <span className="muted">(선택)</span></label>
              <input id="qg-memo" type="text" className="input" placeholder="예: 추리 후반부 시간 부족" value={session.memo || ''} onChange={(e) => setMemo(e.target.value)} />
            </div>
          </div>

          {bulkField('eon', '언어이해', bulkEon, eonCnt, 2)}
          {bulkField('chu', '추리논증', bulkChu, chuCnt, 3)}

          {showResult && (
            <div className={'qg-result' + (hasError ? ' has-error' : '')} id="qgBulkResult" aria-live="polite">
              <p className="qg-result-main">
                {resultParts.map((part) => (
                  <span key={part.text} className={part.tone ? `dot-label tone-${part.tone}` : part.total ? 'qg-result-total' : undefined}>{part.text}</span>
                ))}
              </p>
              {(eonWrong.length > 0 || chuWrong.length > 0) && (
                <div className="qg-wrong">
                  <p>오답 번호를 누르면 난이도 투표와 풀이 토론이 열려요.</p>
                  {[['eon', '언어', eonWrong], ['chu', '추리', chuWrong]].map(([sec, label, nums]) => nums.length > 0 && (
                    <div className="wrong-numbers" key={sec}>
                      <strong>{label} 오답 {nums.length}</strong>
                      {nums.map((n) => <Discussion key={n} year={year} subject={sec} number={n} />)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="qg-actions">
            <button type="button" className="btn btn-secondary" onClick={handleReset}>전체 초기화</button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving} aria-busy={saving}>{saving ? '저장 중…' : '채점 결과 저장'}</button>
          </div>
        </div>
      </section>

      <QStats year={year} session={session} />
    </>
  );
}

function StatsShell({ summary, children }) {
  return (
    <section className="card" id="qstatsSection" aria-labelledby="qstats-title">
      <div className="card-head">
        <h2 className="card-title" id="qstats-title">유형별 정답률</h2>
        {summary && <span className="card-meta">{summary}</span>}
      </div>
      {children}
    </section>
  );
}

function QStats({ year, session }) {
  if (!hasMeta(year)) {
    return (
      <StatsShell>
        <p className="empty">{year}학년도 정답·유형 데이터가 아직 없습니다.</p>
      </StatsShell>
    );
  }
  const totalGraded = Object.keys(session.eon).length + Object.keys(session.chu).length;
  if (totalGraded === 0) {
    return (
      <StatsShell>
        <p className="empty">답안을 입력하면 유형·난이도별 정답률이 표시됩니다.</p>
      </StatsShell>
    );
  }

  const wk = computeWeakness(year, session);
  const top3 = Object.values(wk.categories).filter((c) => c.total >= 2).sort((a, b) => b.weaknessScore - a.weaknessScore).slice(0, 3).filter((c) => c.weaknessScore > 0.05);

  const allCorrect = Object.values(session.eon).filter((v) => v === 'correct').length + Object.values(session.chu).filter((v) => v === 'correct').length;
  const allGraded = Object.keys(session.eon).length + Object.keys(session.chu).length;
  const summaryText = allGraded > 0 ? `채점 ${allGraded}문항 · 정답 ${allCorrect}개 (${(allCorrect / allGraded * 100).toFixed(1)}%)` : '';

  const fmtN = (n) => n.toFixed(n % 1 === 0 ? 0 : 1);
  // 막대 색은 감싸는 블록의 영역색(tone-*)을 따르고, tone을 주면 그 막대만 바꾼다
  const Bar = ({ label, actualPct, expectedPct, correct, total, tone }) => {
    const gap = expectedPct !== null && expectedPct !== undefined ? Math.round(actualPct - expectedPct) : null;
    return (
      <div className={'qs-stat' + (tone ? ` tone-${tone}` : '')}>
        <span className="qs-stat-label">{label}</span>
        <span className="qs-stat-bar" aria-hidden="true">
          <span className="qs-stat-fill" style={{ '--w': `${actualPct}%` }} />
          {expectedPct !== null && expectedPct !== undefined && <span className="qs-stat-expected" style={{ left: `${expectedPct}%` }} />}
        </span>
        <span className="qs-stat-val">
          {gap !== null && <span className={gap >= 0 ? 'is-plus' : 'is-minus'}>{gap >= 0 ? '+' : ''}{gap}</span>}
          {fmtN(correct)}/{total}
        </span>
      </div>
    );
  };

  const sectionRows = ['eon', 'chu'].filter((s) => wk.sections[s]).map((s) => {
    const sec = wk.sections[s];
    const actualPct = sec.total > 0 ? sec.correct / sec.total * 100 : 0;
    const expectedPct = sec.expectedCount > 0 ? sec.expectedSum / sec.expectedCount * 100 : null;
    return <Bar key={s} tone={s} label={<span className="dot-label">{LEET_TAXONOMY[s].name}</span>} actualPct={actualPct} expectedPct={expectedPct} correct={sec.correct} total={sec.total} />;
  });

  const catBlocks = ['eon', 'chu'].map((sec) => {
    const cats = Object.values(wk.categories).filter((c) => c.sec === sec);
    if (cats.length === 0) return null;
    cats.sort((a, b) => b.weaknessScore - a.weaknessScore);
    return (
      <div key={sec} className={`qs-block tone-${sec}`}>
        <h3 className="qs-block-title"><span className="dot-label">{LEET_TAXONOMY[sec].name}</span> 유형별</h3>
        {cats.map((c) => (
          <Bar key={c.category} label={c.name} actualPct={c.actualRate * 100} expectedPct={c.expectedRate !== null ? c.expectedRate * 100 : null} correct={c.correct} total={c.total} />
        ))}
      </div>
    );
  }).filter(Boolean);

  const diffRows = ['하', '중하', '중', '중상', '상'].filter((dl) => wk.byDifficulty[dl]).map((dl) => {
    const s = wk.byDifficulty[dl];
    const actualPct = s.total > 0 ? (s.correct / s.total * 100) : 0;
    return <Bar key={dl} label={dl} actualPct={actualPct} expectedPct={s.expected * 100} correct={s.correct} total={s.total} />;
  });

  return (
    <StatsShell summary={summaryText}>
      <div className="card-body qs-body">
        {top3.length > 0 && (
          <div className="weak-list">
            <h3 className="qs-block-title">집중할 유형</h3>
            <ol>
              {top3.map((c, i) => {
                const sectionName = c.sec === 'eon' ? '언어' : '추리';
                const actualPct = (c.actualRate * 100).toFixed(0);
                const expectedPct = c.expectedRate !== null ? (c.expectedRate * 100).toFixed(0) : null;
                let detailText = `정답률 ${actualPct}%`;
                if (expectedPct !== null) {
                  const gap = Math.round((c.actualRate - c.expectedRate) * 100);
                  detailText += ` · 예상 ${expectedPct}% (${gap >= 0 ? '+' : ''}${gap}%p)`;
                }
                detailText += ` · ${c.correct}/${c.total}문항`;
                return (
                  <li key={c.category} className={`weak-item tone-${c.sec}`}>
                    <span className="weak-rank">{i + 1}</span>
                    <div className="weak-copy">
                      <strong>{sectionName} · {c.name}</strong>
                      <span>{detailText}</span>
                    </div>
                    <div className="weak-score"><span>약점 점수</span><strong>{(c.weaknessScore * 100).toFixed(0)}</strong></div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        <div className="qs-columns">
          {sectionRows.length > 0 && (
            <div className="qs-block">
              <h3 className="qs-block-title">영역별</h3>
              {sectionRows}
            </div>
          )}
          {catBlocks}
          {diffRows.length > 0 && (
            <div className="qs-block tone-mixed">
              <h3 className="qs-block-title">난이도별</h3>
              {diffRows}
            </div>
          )}
        </div>
        <p className="qs-legend"><span className="qs-legend-mark" aria-hidden="true" />세로선은 난이도로 본 예상 정답률 · 숫자는 예상 대비 차이(%p)</p>
      </div>
    </StatsShell>
  );
}
