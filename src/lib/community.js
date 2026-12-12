// 환산에 쓰는 점수는 브라우저에 남기고 설문에는 5점 단위 구간만 전달한다.
export function interestBand({ eonStd, chuStd }) {
  if (![eonStd, chuStd].every((v) => Number.isFinite(v) && v >= 0 && v <= 100)) return null;
  const total = Number((eonStd + chuStd).toFixed(1));
  return Math.min(195, Math.floor(total / 5) * 5);
}

export function bandLabel(band) {
  return band === 195 ? '195~200점' : `${band}~${band + 4}.9점`;
}

export const SUBJECTS = { eon: '언어이해', chu: '추리논증' };
export const POLL = { hard: '어려웠어요', fair: '풀 만했어요', time: '시간 부족' };

export function questionLabel(topic) {
  const [year, subject, no] = topic.split(':');
  return year === 'school' ? subject : `${SUBJECTS[subject]} ${no}번`;
}

// 외부 로그인 직후에만 복원한다. 점수, 답안, 작성 중인 글은 보관하지 않는다.
const RETURN_KEY = 'leet_community_return';
export function rememberCommunity(target) {
  try {
    if (target) sessionStorage.setItem(RETURN_KEY, JSON.stringify(target));
    else sessionStorage.removeItem(RETURN_KEY);
  } catch { /* 세션 저장을 막아 둔 브라우저에서도 로그인은 계속한다. */ }
}

export function takeCommunityReturn() {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    if (!raw || !/(^|[#&])access_token=/.test(location.hash)) return null;
    const { topic, schools } = JSON.parse(raw);
    if (topic === 'interest') return { tab: 'schools', topic, schools };
    if (typeof topic !== 'string') return null;
    if (/^school:[가-힣]+$/.test(topic)) return { tab: 'schools', topic };
    if (/^(2009|201\d|202[0-7]):(eon|chu):[1-9]\d?$/.test(topic)) return { tab: 'exams', topic };
  } catch { /* 복원할 내용이 없으면 계산기를 연다. */ }
  return null;
}
