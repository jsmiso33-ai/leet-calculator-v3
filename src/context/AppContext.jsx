import { createContext, useContext, useEffect, useState } from 'react';
import { takeCommunityReturn } from '../lib/community.js';

const AppContext = createContext(null);

// 정적 페이지(학교·가이드·FAQ·기출)의 메뉴가 /#schools 처럼 탭을 지정해 들어온다.
// 열고 나면 주소에서 지운다: 다른 탭으로 옮긴 뒤 새로고침해도 처음 탭으로 되돌아가지 않게.
const LINKABLE_TABS = ['calc', 'exams', 'log', 'schools', 'admission'];
function takeTabFromHash() {
  const id = location.hash.slice(1);
  if (!LINKABLE_TABS.includes(id)) return null;
  history.replaceState(history.state, '', location.pathname + location.search);
  return id;
}

export function AppProvider({ children }) {
  const [communityReturn, setCommunityReturn] = useState(takeCommunityReturn);
  const [activeTab, setActiveTab] = useState(() => communityReturn?.tab ?? takeTabFromHash() ?? 'calc');
  // 이미 열려 있는 화면에서 주소만 /#schools 로 바뀐 경우
  useEffect(() => {
    const onHashChange = () => {
      const id = takeTabFromHash();
      if (id) setActiveTab(id);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  // 관리자 모드: URL ?admin=1 진입 (admin.js setupAdminAccess 이식)
  const [isAdmin, setIsAdmin] = useState(() => {
    try { return new URLSearchParams(location.search).get('admin') === '1'; } catch { return false; }
  });
  const [user, setUser] = useState(null);
  // 계산기 → 학교 환산 탭으로 점수 넘기기용 공유 상태 (schools 탭 작업 시 사용)
  const [sharedScore, setSharedScore] = useState(null);

  const value = {
    activeTab, setActiveTab,
    communityReturn, setCommunityReturn,
    isAdmin, setIsAdmin,
    user, setUser,
    sharedScore, setSharedScore,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
