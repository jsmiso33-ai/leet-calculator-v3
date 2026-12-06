import { ADMISSION_2026, LAW_SCHOOLS } from '../../data/schools.js';
import { gradeFromCutoffs } from './admGrade.js';

// app.js 입시결과(admission) 로직 이식 — 전역 상태를 파라미터(ui)로 받도록 재구성

export const ADM_COMPARE_LIMIT = 3;
const ADM_GRADE_LONG_LABEL = { safe: '안정권', match: '적정권', reach: '도전권', hard: '위험권' };

export function stripHtml(value) {
  return String(value ?? '').replace(/<[^>]*>/g, '');
}
// 자체 환산점수 학교는 소수점 둘째 자리, 표점합 학교는 첫째 자리로 보여준다
const admDigits = (converted) => (converted ? 2 : 1);
export function formatAdmSignedDiff(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '-';
  const eps = 0.5 / 10 ** digits;
  if (value > eps) return `+${value.toFixed(digits)}`;
  if (value < -eps) return `-${Math.abs(value).toFixed(digits)}`;
  return `±${(0).toFixed(digits)}`;
}
export function getAdmGradeLabel(grade) {
  return ADM_GRADE_LONG_LABEL[grade] || '판단 대기';
}
function formatAdmValue(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '입력 필요';
  return `${Number(value).toFixed(digits)}`;
}
// 50%선 대비 차이의 색 역할(스타일은 admission.css의 .is-plus/.is-minus/.is-even)
function getAdmDiffTone(cls) {
  if (cls === 'plus') return 'is-plus';
  if (cls === 'minus') return 'is-minus';
  return 'is-even';
}

const schoolByName = (name) => LAW_SCHOOLS.find((s) => s.name === name);

// 합격등급: 'safe' | 'match' | 'reach' | 'hard' | null
function classifyAdm(school, ad, leetSum, calc) {
  if (!ad.leet || ad.leet.val === null) return null;
  let myLeet;
  if (ad.leet.max !== null) {
    const c = calc(school);
    if (c.leet === null || c.leet === undefined) return null;
    myLeet = c.leet;
  } else {
    if (leetSum === null) return null;
    myLeet = leetSum;
  }
  const leet75 = (ad.leet75 && ad.leet75.val !== null) ? ad.leet75.val : null;
  return gradeFromCutoffs(myLeet, ad.leet.val, leet75);
}

function getMyCompareValue(row, leetSum, calc) {
  if (!row) return null;
  if (row.leet50IsConverted) {
    const c = calc(row.school);
    return c && c.leet !== null && c.leet !== undefined ? c.leet : null;
  }
  return leetSum;
}

// 25개교 행 빌드 (renderAdmission 1358-1492 이식)
function buildRows({ selectedSchools, leetSum, calc, isFav }) {
  const admFilter = selectedSchools === null ? null : new Set(selectedSchools);
  const rows = [];
  for (const [name, ad] of Object.entries(ADMISSION_2026)) {
    if (admFilter && !admFilter.has(name)) continue;
    const school = schoolByName(name);
    if (!school) continue;

    let leet50Text = '—', leet50Val = null, leet50IsConverted = false;
    if (ad.leet && ad.leet.val !== null) {
      leet50Val = ad.leet.val;
      if (ad.leet.max !== null) { leet50Text = `${ad.leet.val.toFixed(2)} <span class="sub">/ ${ad.leet.max}</span>`; leet50IsConverted = true; }
      else leet50Text = `${ad.leet.val.toFixed(1)}`;
    }

    let leet75Text = '—';
    if (ad.leet75 && ad.leet75.val !== null) {
      leet75Text = ad.leet75.max !== null ? `${ad.leet75.val.toFixed(2)} <span class="sub">/ ${ad.leet75.max}</span>` : `${ad.leet75.val.toFixed(1)}`;
    }

    let leetDiffText = '', leetDiffClass = 'na', leetDiffVal = null;
    if (ad.leet && ad.leet.val !== null && ad.leet.max !== null) {
      const c = calc(school);
      if (c.leet !== null) {
        const diff = c.leet - ad.leet.val;
        leetDiffVal = diff;
        if (diff > 0.005) { leetDiffClass = 'plus'; leetDiffText = `▲ ${diff.toFixed(2)}`; }
        else if (diff < -0.005) { leetDiffClass = 'minus'; leetDiffText = `▼ ${Math.abs(diff).toFixed(2)}`; }
        else { leetDiffClass = 'even'; leetDiffText = '±0.00'; }
      } else leetDiffText = '—';
    } else if (ad.leet && ad.leet.val !== null && ad.leet.max === null && leetSum !== null) {
      const diff = leetSum - ad.leet.val;
      leetDiffVal = diff;
      if (diff > 0.05) { leetDiffClass = 'plus'; leetDiffText = `▲ ${diff.toFixed(1)}`; }
      else if (diff < -0.05) { leetDiffClass = 'minus'; leetDiffText = `▼ ${Math.abs(diff).toFixed(1)}`; }
      else { leetDiffClass = 'even'; leetDiffText = '±0.0'; }
    } else leetDiffText = '—';

    let gpa50Text = '—';
    if (ad.gpa && ad.gpa.val !== null && ad.gpa.max !== null) {
      gpa50Text = `${ad.gpa.val.toFixed(1)} <span class="sub">/ ${ad.gpa.max}</span>`;
    } else if (ad.gpa && ad.gpa.note) {
      const pctMatch = ad.gpa.note.match(/([\d.]+)%/);
      if (pctMatch) gpa50Text = `${pctMatch[1]}%`;
      else if (ad.gpa.note.match(/GPA\s*([\d.]+)/i)) {
        const gpaMatch = ad.gpa.note.match(/([\d.]+)\s*\/\s*([\d.]+)/);
        gpa50Text = gpaMatch ? `${gpaMatch[1]} <span class="sub">/ ${gpaMatch[2]}</span>` : ad.gpa.note;
      } else gpa50Text = ad.gpa.note.length > 12 ? ad.gpa.note.slice(0, 12) + '…' : ad.gpa.note;
    }

    let eng50Text = '—';
    if (school.engType === 'pf') eng50Text = 'P/F';
    else if (ad.eng && ad.eng.val !== null && ad.eng.max !== null) eng50Text = `${ad.eng.val.toFixed(0)} <span class="sub">/ ${ad.eng.max}</span>`;
    else if (ad.eng && ad.eng.note) {
      const toeicMatch = ad.eng.note.match(/TOEIC\s*([\d]+)/i);
      eng50Text = toeicMatch ? toeicMatch[1] : (ad.eng.note.length > 10 ? ad.eng.note.slice(0, 10) + '…' : ad.eng.note);
    }

    const subParts = [];
    if (ad.ref) subParts.push(ad.ref);
    if (ad.gpa && ad.gpa.note && ad.gpa.note.includes('/')) subParts.push('학부: ' + ad.gpa.note);
    if (ad.eng && ad.eng.note && ad.eng.note.includes('/')) subParts.push('영어: ' + ad.eng.note);

    const regionCls = school.group === '서울' ? 'seoul' : (school.group === '경기/인천' ? 'metro' : 'local');

    rows.push({
      name, enrolled: ad.enrolled, school, ad,
      leet50Val, leet50Text, leet50IsConverted,
      leet50Max: (ad.leet && ad.leet.max) ? ad.leet.max : null,
      leet75Text, leetDiffVal, leetDiffText, leetDiffClass,
      gpa50Text, eng50Text, subText: subParts.join(' · '),
      regionCls, regionText: school.group,
      favorite: isFav(name),
    });
  }
  return rows;
}

function getPlainRow(row, leetSum, gpaPct, calc) {
  const myValue = getMyCompareValue(row, leetSum, calc);
  const digits = admDigits(row.leet50IsConverted);
  const myGpaLabel = gpaPct !== null ? `${gpaPct.toFixed(1)}%` : '입력 필요';
  const diffTone = getAdmDiffTone(row.leetDiffClass);
  const leetLabel = row.leet50IsConverted ? '자체환산 50%' : 'LEET 50%';
  return {
    name: row.name, enrolled: row.enrolled, grade: row.grade,
    gradeLabel: getAdmGradeLabel(row.grade), initial: row.name.slice(0, 1),
    regionText: row.regionText, regionCls: row.regionCls, favorite: row.favorite,
    subText: stripHtml(row.subText || ''),
    leet50: stripHtml(row.leet50Text), leet75: stripHtml(row.leet75Text),
    gpa50: stripHtml(row.gpa50Text), eng50: stripHtml(row.eng50Text),
    diffClass: row.leetDiffClass, diffText: row.leetDiffText, diffDisplay: row.leetDiffDisplay,
    diffTone, converted: row.leet50IsConverted, leetLabel,
    myValue: formatAdmValue(myValue, digits),
    lines: [
      { label: '내 기준점수', value: formatAdmValue(myValue, digits) },
      { label: leetLabel, value: stripHtml(row.leet50Text) },
      { label: '학점 50%', value: stripHtml(row.gpa50Text) },
      { label: '내 학점', value: myGpaLabel },
      { label: '50%선 대비', value: row.leetDiffDisplay || '-', tone: diffTone },
    ],
    tone: row.grade || 'pending',
  };
}

function filterGroupsForReact(selectedSchools) {
  const selected = selectedSchools === null ? new Set(Object.keys(ADMISSION_2026)) : new Set(selectedSchools);
  const groups = { '서울': [], '경기/인천': [], '지방': [] };
  for (const name of Object.keys(ADMISSION_2026)) {
    const school = schoolByName(name);
    if (!school) continue;
    const group = school.group || '지방';
    if (!groups[group]) groups[group] = [];
    groups[group].push({ name, selected: selected.has(name) });
  }
  return Object.entries(groups).filter(([, schools]) => schools.length).map(([name, schools]) => ({ name, schools }));
}

function filterCountText(selectedSchools) {
  const total = Object.keys(ADMISSION_2026).length;
  if (selectedSchools === null) return `전체 ${total}개 표시 중`;
  return `${selectedSchools.length} / ${total}개 표시 중`;
}

function getCompareRows(allRows, shortlistRows, compareSchools) {
  const byName = new Map(allRows.map((row) => [row.name, row]));
  let rows = compareSchools.map((name) => byName.get(name)).filter(Boolean);
  if (rows.length === 0) {
    // 아무것도 직접 고르지 않았으면, 정렬 순서(기본은 컷 높은 순)가 아니라
    // 사용자 점수와 50%선 차이가 가장 작은(=지금 판단이 갈리는) 학교부터 보여준다.
    // 그래야 "추천 상위 3개"가 실제로 가장 어려운 학교 3곳이 아니라 경계선 학교가 된다.
    const withDiff = shortlistRows.filter((r) => r.leetDiffVal !== null && r.leetDiffVal !== undefined);
    rows = withDiff.length
      ? [...withDiff].sort((a, b) => Math.abs(a.leetDiffVal) - Math.abs(b.leetDiffVal)).slice(0, ADM_COMPARE_LIMIT)
      : shortlistRows.slice(0, ADM_COMPARE_LIMIT);
  }
  return rows.slice(0, ADM_COMPARE_LIMIT);
}

export function totalSchoolCount() { return Object.keys(ADMISSION_2026).length; }
export function admSchoolNames() { return Object.keys(ADMISSION_2026); }
export function admGroupOf(name) { const s = schoolByName(name); return s ? s.group : null; }

// renderAdmission + buildAdmissionReactModel 통합
export function buildModel({ leetSum, gpaPct, calc, isFav, sortKey, gradeFilter, selectedSchools, compareSchools }) {
  const rows = buildRows({ selectedSchools, leetSum, calc, isFav });

  // 등급 분류 + 집계
  const gradeCounts = { safe: 0, match: 0, reach: 0, hard: 0 };
  let bestSafeName = null, bestSafeCut = -Infinity, bestMatchName = null, bestMatchCut = -Infinity;
  for (const r of rows) {
    r.grade = classifyAdm(r.school, r.ad, leetSum, calc);
    r.gradeLabel = getAdmGradeLabel(r.grade);
    r.leetDiffDisplay = formatAdmSignedDiff(r.leetDiffVal, admDigits(r.leet50IsConverted));
    r.meterPct = r.leetDiffVal === null ? 12 : Math.max(8, Math.min(100, 54 + (r.leetDiffVal * 6)));
    if (r.grade) gradeCounts[r.grade]++;
    if (!r.leet50IsConverted && r.leet50Val !== null) {
      if (r.grade === 'safe' && r.leet50Val > bestSafeCut) { bestSafeCut = r.leet50Val; bestSafeName = r.name; }
      else if (r.grade === 'match' && r.leet50Val > bestMatchCut) { bestMatchCut = r.leet50Val; bestMatchName = r.name; }
    }
  }
  const totalGraded = gradeCounts.safe + gradeCounts.match + gradeCounts.reach + gradeCounts.hard;

  const missingInputs = [];
  if (leetSum === null) missingInputs.push('LEET');
  if (gpaPct === null) missingInputs.push('학점');
  let recTitle, recCopy;
  if (leetSum === null) {
    recTitle = 'LEET 표준점수를 먼저 입력하세요';
    recCopy = '학교별 환산점수 탭에서 LEET와 학점 정보를 입력하면 지원권이 자동 분류됩니다.';
  } else if (bestSafeName) {
    recTitle = `${bestSafeName}까지 안정권`;
    recCopy = `2026학년도 합격자 LEET 50%선 이상 ${gradeCounts.safe}곳(안정), 75%선 이상 ${gradeCounts.match}곳(적정)입니다.\n학점·정성평가는 반영하지 않은 LEET 기준입니다.`;
  } else if (bestMatchName) {
    recTitle = `${bestMatchName}가 가장 가까운 적정권`;
    recCopy = `LEET 50%선을 넘는 학교는 없지만 75%선 이상인 적정권이 ${gradeCounts.match}곳 있습니다.\n50%선과의 차이를 같이 확인하세요.`;
  } else {
    recTitle = '현재는 도전권 이하 중심';
    recCopy = 'LEET 50%선 대비 차이가 큰 학교부터 확인하고 지원 조합을 보수적으로 잡는 편이 좋습니다.';
  }

  // 정렬
  const byLeetCut = (a, b) => {
    if (!a.leet50IsConverted && !b.leet50IsConverted) return (b.leet50Val ?? -999) - (a.leet50Val ?? -999);
    if (!a.leet50IsConverted && b.leet50IsConverted) return -1;
    if (a.leet50IsConverted && !b.leet50IsConverted) return 1;
    return a.name.localeCompare(b.name, 'ko');
  };
  if (sortKey === 'grade') {
    // 지원권 순: 안정 → 적정 → 도전 → 위험 → 판정 불가, 같은 지원권 안에서는 LEET 50%선 높은 순
    const gradeRank = { safe: 0, match: 1, reach: 2, hard: 3 };
    rows.sort((a, b) => (gradeRank[a.grade] ?? 4) - (gradeRank[b.grade] ?? 4) || byLeetCut(a, b));
  } else if (sortKey === 'leet-cut') {
    rows.sort(byLeetCut);
  } else if (sortKey === 'enrolled') {
    rows.sort((a, b) => b.enrolled - a.enrolled);
  } else if (sortKey === 'alpha') {
    rows.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }

  const cardRows = gradeFilter === 'all' ? rows : rows.filter((r) => r.grade === gradeFilter);
  const compareRows = getCompareRows(rows, cardRows, compareSchools);
  const filterLabel = gradeFilter === 'all' ? '전체' : getAdmGradeLabel(gradeFilter);

  const tableRows = rows.map((row, index) => {
    const plain = getPlainRow(row, leetSum, gpaPct, calc);
    plain.separatorBefore = sortKey === 'leet-cut' && index > 0 && !rows[index - 1].leet50IsConverted && row.leet50IsConverted;
    return plain;
  });

  return {
    leetSum, gpaPct,
    myGpaLabel: gpaPct !== null ? `${gpaPct.toFixed(1)}%` : '입력 필요',
    recTitle, recCopy,
    readinessText: missingInputs.length ? `입력 필요: ${missingInputs.join(', ')}` : '필수 입력값 반영 완료',
    gradeCounts, totalGraded, totalRows: rows.length,
    gradeFilter, sortKey,
    filterGroups: filterGroupsForReact(selectedSchools),
    filterCountText: filterCountText(selectedSchools),
    shortlistRows: cardRows.map((row) => getPlainRow(row, leetSum, gpaPct, calc)),
    shortlistMeta: `${filterLabel} ${cardRows.length}개 표시 중`,
    compareRows: compareRows.map((row) => getPlainRow(row, leetSum, gpaPct, calc)),
    compareSelected: [...compareSchools],
    compareLimit: ADM_COMPARE_LIMIT,
    compareStatus: compareSchools.length ? `비교 선택 ${compareRows.length}/${ADM_COMPARE_LIMIT}` : '50%선과 가까운 3곳 자동 표시',
    tableRows,
    tableMeta: `${filterLabel} 카드 ${cardRows.length}개 · 상세 표 ${rows.length}개`,
  };
}
