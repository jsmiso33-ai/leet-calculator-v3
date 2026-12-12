import { LAW_SCHOOLS } from '../../data/schools.js';

export const SCH_STORAGE_KEY = 'leet_schools_input_v1';
export const ENG_MAX = { toeic: 990, teps: 600, toefl: 120 };

export const DEFAULT_SCHOOL_STATE = {
  leetYear: null,
  eonStd: null, chuStd: null, eonPct: null, chuPct: null,
  gpaPct: null, gpaScore: null, gpaScale: '4.5',
  engType: 'toeic', engScore: null,
  sortBy: 'leet', selectedSchools: null, favoriteSchools: [],
};

// 다른 회차를 가져올 때 백분위가 없는 영역도 명시적으로 비운다.
export function schoolScoresFromResult({ year, eon, chu }) {
  const round = (value) => value == null ? null : Number(value.toFixed(1));
  return {
    leetYear: year,
    eonStd: round(eon.std), chuStd: round(chu.std),
    eonPct: round(eon.pct), chuPct: round(chu.pct),
  };
}

export function normalizeFavoriteSchools(names) {
  if (!Array.isArray(names)) return [];
  const valid = new Set(LAW_SCHOOLS.map((s) => s.name));
  const seen = new Set();
  return names.filter((name) => {
    if (!valid.has(name) || seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

// app.js calcSchool 이식 — 학교별 정량 환산점수
export function calcSchool(school, input) {
  const r = school.calc(input);
  const leet = r.leet, gpa = r.gpa, eng = r.eng;
  let totalDenom = school.leetMax + school.gpaMax;
  if (school.engType === 'score' && school.engMax) totalDenom += school.engMax;
  const parts = [leet, gpa];
  if (school.engType === 'score') parts.push(eng);
  let totalSum = 0, totalValid = true;
  for (const p of parts) {
    if (p === null || p === undefined) { totalValid = false; break; }
    totalSum += p;
  }
  return {
    leet, gpa, eng,
    total: totalValid ? totalSum : null,
    totalDenom, leetDenom: school.leetMax, gpaDenom: school.gpaMax, engDenom: school.engMax,
  };
}

// 입력 중인 값은 유지하되 오류가 있는 점수는 환산 완료 수와 학교별 결과에 사용하지 않는다.
export function validateSchoolInput(state) {
  const limits = {
    eonStd: 100, chuStd: 100, eonPct: 100, chuPct: 100,
    gpaPct: 100, gpaScore: Number(state.gpaScale), engScore: ENG_MAX[state.engType],
  };
  const input = { gpaScale: state.gpaScale, engType: state.engType };
  const inputErrors = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = state[key];
    if (value != null && (!Number.isFinite(value) || value < 0 || value > max)) {
      inputErrors[key] = `0~${max} 사이로 입력하세요`;
      input[key] = null;
    } else {
      input[key] = value ?? null;
    }
  }
  return { input, inputErrors };
}
