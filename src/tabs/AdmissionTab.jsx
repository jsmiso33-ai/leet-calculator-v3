import { useState } from 'react';
import { ArrowRight, Check, Plus, Star } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useSchoolInput } from '../context/SchoolInputContext.jsx';
import { calcSchool } from '../lib/schoolCalc.js';
import { buildModel, ADM_COMPARE_LIMIT, totalSchoolCount, admSchoolNames, admGroupOf } from '../lib/admission.js';
import { toast } from '../lib/ui.js';
import { track } from '../lib/analytics.js';
import PageHeader from '../components/PageHeader.jsx';
import { SchoolFilterButton, SchoolFilterPanel } from '../components/SchoolFilter.jsx';
import { useAnimatedToggle } from '../lib/useAnimatedDisclosure.js';
import '../styles/schools.css';
import '../styles/admission.css';

const GRADE_LABEL = { all: '전체', safe: '안정', match: '적정', reach: '도전', hard: '위험' };
const GRADES = ['safe', 'match', 'reach', 'hard'];
const SORT_LABEL = {
  grade: '지원권 순',
  'leet-cut': 'LEET 표점합 높은 순',
  enrolled: '등록인원 많은 순',
  alpha: '학교명 가나다순',
};
const SEPARATOR_TEXT = '이하 자체 환산점수 학교 · 표점합과 직접 비교할 수 없음';

function cx(...parts) { return parts.filter(Boolean).join(' '); }

function GradeBadge({ grade, label }) {
  return <span className={cx('badge', grade ? `badge-${grade}` : 'badge-pending')}>{label}</span>;
}

// 입시결과 비교 — 점수(schState)는 학교별 환산 탭과 공유하고, 보기 상태는 이 화면에만 둔다
export default function AdmissionTab() {
  const { setActiveTab } = useApp();
  const { input, favSet, getFavoriteSchoolNames, toggleFavorite } = useSchoolInput();
  const [sortKey, setSortKey] = useState('grade');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [selectedSchools, setSelectedSchools] = useState(null);
  const [compareSchools, setCompareSchools] = useState([]);
  const filter = useAnimatedToggle();

  const leetSum = (input.eonStd !== null && input.chuStd !== null) ? input.eonStd + input.chuStd : null;
  const gpaPct = input.gpaPct;
  const calc = (school) => calcSchool(school, input);
  const isFav = (name) => favSet.has(name);
  const total = totalSchoolCount();

  const model = buildModel({ leetSum, gpaPct, calc, isFav, sortKey, gradeFilter, selectedSchools, compareSchools });

  const setGrade = (grade) => { setGradeFilter(grade || 'all'); if (window.track) track('admission_grade_filter', { grade: grade || 'all' }); };
  const setSort = (sort) => { setSortKey(sort || 'grade'); if (window.track) track('admission_sort', { sort: sort || 'grade' }); };
  const toggleSchool = (name) => {
    const cur = selectedSchools === null ? new Set(admSchoolNames()) : new Set(selectedSchools);
    if (cur.has(name)) cur.delete(name); else cur.add(name);
    setSelectedSchools(cur.size === total ? null : [...cur]);
  };
  const quickSelect = (action) => {
    if (action === 'all') setSelectedSchools(null);
    else if (action === 'favorites') { const names = new Set(admSchoolNames()); setSelectedSchools(getFavoriteSchoolNames().filter((n) => names.has(n))); }
    else if (action === 'clear') setSelectedSchools([]);
    else if (action === 'seoul') setSelectedSchools(admSchoolNames().filter((n) => admGroupOf(n) === '서울'));
    else if (action === 'metro') setSelectedSchools(admSchoolNames().filter((n) => { const g = admGroupOf(n); return g === '서울' || g === '경기/인천'; }));
  };
  const toggleCompare = (name) => {
    setCompareSchools((prev) => {
      const wasSelected = prev.includes(name);
      let next, replaced = null;
      if (wasSelected) next = prev.filter((n) => n !== name);
      else { next = [...prev, name]; if (next.length > ADM_COMPARE_LIMIT) { replaced = next[0]; next = next.slice(1); } }
      if (window.track) track('school_compare', { school: name, action: wasSelected ? 'remove' : 'add' });
      toast(wasSelected ? `${name} 비교에서 뺐어요` : `${name} 비교에 추가${replaced ? ` · ${replaced} 제외` : ''}`, { type: 'success', duration: 1600 });
      return next;
    });
  };
  const clearCompare = () => setCompareSchools((prev) => { if (prev.length && window.track) track('school_compare_clear'); return []; });

  const filterCount = selectedSchools === null ? `${total}/${total}` : `${selectedSchools.length}/${total}`;
  const rows = model.shortlistRows;
  const separatorIndex = sortKey === 'leet-cut'
    ? rows.findIndex((r, i) => i > 0 && r.converted && !rows[i - 1].converted)
    : -1;

  return (
    <div className="stack">
      <PageHeader title="입시결과 비교" meta="2026학년도 합격자 50%·75%선 · 점수는 학교별 환산점수와 공유" />

      <Verdict model={model} onGoSchools={() => { setActiveTab('schools'); window.scrollTo({ top: 0 }); }} />

      <ComparePanel model={model} onClear={clearCompare} />

      <section className="card adm-list" aria-labelledby="adm-list-title">
        <div className="card-head">
          <h2 className="card-title" id="adm-list-title">학교별 입시결과</h2>
          <span className="card-meta">{model.shortlistMeta}</span>
        </div>

        <div className="adm-toolbar">
          <div className="seg adm-grade-seg" role="tablist" aria-label="지원권 필터">
            {['all', 'safe', 'match', 'reach', 'hard'].map((grade) => (
              <button
                key={grade}
                type="button"
                role="tab"
                className="seg-item"
                aria-selected={model.gradeFilter === grade}
                onClick={() => setGrade(grade)}
              >
                {GRADE_LABEL[grade]}<span className="seg-count">{grade === 'all' ? model.totalRows : model.gradeCounts[grade] || 0}</span>
              </button>
            ))}
          </div>
          <div className="adm-toolbar-right">
            <label className="sr-only" htmlFor="adm-sort">정렬</label>
            <select id="adm-sort" className="select select-sm adm-sort" value={model.sortKey} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(SORT_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <SchoolFilterButton open={filter.expanded} onClick={filter.toggle} countText={filterCount} controls="adm-filter" />
          </div>
        </div>

        {filter.open && (
          <SchoolFilterPanel id="adm-filter" frame="inline" groups={model.filterGroups} onToggle={toggleSchool} onQuick={quickSelect} closing={filter.closing} />
        )}

        {rows.length === 0 ? (
          <div className="empty">
            <strong>표시할 학교가 없습니다</strong>
            <span>지원권 필터나 학교 선택을 바꾸면 다시 나타납니다.</span>
          </div>
        ) : (
          <>
            <div className="table-scroll hide-mobile">
              <table className="table adm-table">
                <thead>
                  <tr>
                    <th scope="col" className="col-fav"><span className="sr-only">즐겨찾기</span></th>
                    <th scope="col">학교</th>
                    <th scope="col">지원권</th>
                    <th scope="col" className="num">내 점수</th>
                    <th scope="col" className="num">50%선</th>
                    <th scope="col" className="num">75%선</th>
                    <th scope="col" className="num">50%선 대비</th>
                    <th scope="col" className="num">학점 50%</th>
                    <th scope="col" className="num">영어 50%</th>
                    <th scope="col" className="num">등록</th>
                    <th scope="col" className="center">비교</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <TableRow
                      key={row.name}
                      row={row}
                      separator={i === separatorIndex}
                      selected={model.compareSelected.includes(row.name)}
                      onFavorite={() => toggleFavorite(row.name)}
                      onCompare={() => toggleCompare(row.name)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="adm-items show-mobile">
              {rows.map((row, i) => (
                <MobileItem
                  key={row.name}
                  row={row}
                  separator={i === separatorIndex}
                  selected={model.compareSelected.includes(row.name)}
                  onFavorite={() => toggleFavorite(row.name)}
                  onCompare={() => toggleCompare(row.name)}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

function Verdict({ model, onGoSchools }) {
  const missing = model.readinessText.startsWith('입력 필요');
  return (
    <section className="card adm-verdict" aria-labelledby="adm-verdict-title">
      <div className="adm-verdict-copy">
        <h2 className="adm-verdict-title" id="adm-verdict-title">{model.recTitle}</h2>
        <p className="adm-verdict-text">{model.recCopy}</p>
        {missing && <p className="adm-verdict-missing">{model.readinessText}</p>}
        {model.leetSum === null && (
          <button type="button" className="btn btn-weak adm-verdict-go" onClick={onGoSchools}>
            학교별 환산점수에서 입력<ArrowRight aria-hidden="true" />
          </button>
        )}
      </div>
      <dl className="metrics adm-verdict-stats">
        <div className="metric">
          <dt className="metric-label">LEET 표점합</dt>
          <dd className={cx('metric-value', model.leetSum === null && 'is-empty')}>{model.leetSum === null ? '입력 필요' : model.leetSum.toFixed(1)}</dd>
        </div>
        <div className="metric">
          <dt className="metric-label">학점 백분위</dt>
          <dd className={cx('metric-value', model.gpaPct === null && 'is-empty')}>{model.gpaPct === null ? '입력 필요' : `${model.gpaPct.toFixed(1)}%`}</dd>
        </div>
        <div className="metric">
          <dt className="metric-label">지원권 분포{model.totalGraded > 0 ? ` · ${model.totalGraded}개교` : ''}</dt>
          <dd className="adm-distrib">
            {model.totalGraded > 0 ? (
              <>
                <span className="adm-distrib-bar" aria-hidden="true">
                  {GRADES.filter((g) => model.gradeCounts[g] > 0).map((g) => (
                    <span key={g} className={`tone-${g}`} style={{ flexGrow: model.gradeCounts[g] }} />
                  ))}
                </span>
                <span className="adm-distrib-legend">
                  {GRADES.map((g) => (
                    <span key={g} className={`dot-label tone-${g}`}>{GRADE_LABEL[g]} <strong>{model.gradeCounts[g] || 0}</strong></span>
                  ))}
                </span>
              </>
            ) : <span className="metric-value is-empty">{model.leetSum === null ? 'LEET 입력 필요' : '데이터 없음'}</span>}
          </dd>
        </div>
      </dl>
    </section>
  );
}

const COMPARE_ROWS = [
  ['지원권', (row) => <GradeBadge grade={row.grade} label={row.gradeLabel} />],
  ['내 기준점수', (row) => row.myValue],
  ['LEET 50%', (row) => row.leet50],
  ['LEET 75%', (row) => row.leet75],
  ['50%선 대비', (row) => <span className={cx('adm-diff', row.diffTone)}>{row.diffDisplay || '—'}</span>],
  ['학점 50%', (row) => row.gpa50],
  ['내 학점', (row, model) => model.myGpaLabel],
  ['영어 50%', (row) => row.eng50],
  ['등록인원', (row) => `${row.enrolled}명`],
  ['권역', (row) => row.regionText],
];

function ComparePanel({ model, onClear }) {
  const rows = model.compareRows;
  const picked = model.compareSelected.length > 0;
  // 고른 학교가 3곳보다 적으면 남은 자리를 비워 둔다(표 폭이 한 학교에 늘어나지 않게)
  const slots = Array.from({ length: Math.max(rows.length, model.compareLimit) }, (_, i) => rows[i] || null);
  return (
    <section className="card adm-compare" aria-labelledby="adm-compare-title">
      <div className="card-head">
        <h2 className="card-title" id="adm-compare-title">{picked ? '선택한 학교 비교' : '50%선과 가까운 학교'}</h2>
        <div className="adm-compare-actions">
          <span className="card-meta" aria-live="polite">{picked ? model.compareStatus : `최대 ${model.compareLimit}곳 · 아래 목록에서 직접 고를 수 있어요`}</span>
          {picked && <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>선택 초기화</button>}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="empty">비교할 학교가 없습니다. 아래 목록에서 학교를 고르면 나란히 보여드려요.</p>
      ) : (
        <div className="table-scroll">
          <table className="table adm-compare-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">항목</span></th>
                {slots.map((row, i) => (row
                  ? <th key={row.name} scope="col" className="adm-compare-school adm-compare-cell">{row.name}</th>
                  : <th key={`empty-${i}`} scope="col" className="adm-compare-empty">빈 자리</th>))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map(([label, get]) => (
                <tr key={label}>
                  <th scope="row" className="muted">{label}</th>
                  {slots.map((row, i) => (row
                    ? <td key={row.name} className="num-left adm-compare-cell">{get(row, model)}</td>
                    : <td key={`empty-${i}`} className="adm-compare-blank"><span className="dash">—</span></td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function FavButton({ row, onFavorite }) {
  const label = row.favorite ? '즐겨찾기 해제' : '즐겨찾기 추가';
  return (
    <button type="button" className={cx('fav-btn', row.favorite && 'is-on')} aria-pressed={row.favorite} aria-label={`${row.name} ${label}`} title={label} onClick={onFavorite}>
      <Star aria-hidden="true" />
    </button>
  );
}

function CompareToggle({ row, selected, onCompare, compact }) {
  return (
    <button
      type="button"
      className={cx('compare-toggle', selected && 'is-on', compact && 'is-compact')}
      aria-pressed={selected}
      aria-label={`${row.name} ${selected ? '비교에서 빼기' : '비교에 추가'}`}
      onClick={onCompare}
    >
      {selected ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      {!compact && <span>{selected ? '비교 중' : '비교'}</span>}
    </button>
  );
}

function TableRow({ row, separator, selected, onFavorite, onCompare }) {
  return (
    <>
      {separator && (
        <tr className="group-row"><td colSpan={11}>{SEPARATOR_TEXT}</td></tr>
      )}
      <tr className={cx(selected && 'is-selected')} data-grade={row.grade || ''}>
        <td className="col-fav"><FavButton row={row} onFavorite={onFavorite} /></td>
        <th scope="row" className="adm-school">
          <span className="adm-school-name">{row.name}</span>
          <span className="adm-school-sub">{row.regionText}{row.subText ? ` · ${row.subText}` : ''}</span>
        </th>
        <td><GradeBadge grade={row.grade} label={row.gradeLabel} /></td>
        <td className="num strong">{row.myValue}</td>
        <td className="num">{row.leet50}</td>
        <td className="num muted">{row.leet75}</td>
        <td className={cx('num adm-diff', row.diffTone)}>{row.diffDisplay || row.diffText}</td>
        <td className="num muted">{row.gpa50}</td>
        <td className="num muted">{row.eng50}</td>
        <td className="num muted">{row.enrolled}명</td>
        <td className="center"><CompareToggle row={row} selected={selected} onCompare={onCompare} /></td>
      </tr>
    </>
  );
}

function MobileItem({ row, separator, selected, onFavorite, onCompare }) {
  return (
    <>
      {separator && <li className="adm-items-sep">{SEPARATOR_TEXT}</li>}
      <li className={cx('adm-item', selected && 'is-selected')}>
        <div className="adm-item-top">
          <FavButton row={row} onFavorite={onFavorite} />
          <div className="adm-item-title">
            <strong>{row.name}</strong>
            <span>{row.regionText} · {row.enrolled}명</span>
          </div>
          <GradeBadge grade={row.grade} label={row.gradeLabel} />
        </div>
        <dl className="adm-item-stats">
          <div><dt>내 점수</dt><dd>{row.myValue}</dd></div>
          <div><dt>50%선</dt><dd>{row.leet50}</dd></div>
          <div><dt>대비</dt><dd className={cx('adm-diff', row.diffTone)}>{row.diffDisplay || row.diffText}</dd></div>
        </dl>
        <div className="adm-item-foot">
          <span>75%선 {row.leet75} · 학점 50% {row.gpa50} · 영어 {row.eng50}</span>
          <CompareToggle row={row} selected={selected} onCompare={onCompare} compact />
        </div>
        {row.subText && <p className="adm-item-note">{row.subText}</p>}
      </li>
    </>
  );
}
