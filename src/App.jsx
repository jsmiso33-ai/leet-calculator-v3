import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { useApp } from './context/AppContext.jsx';
import { track } from './lib/analytics.js';
import AppHeader from './components/AppHeader.jsx';
import { BottomNav } from './components/TabNav.jsx';
import Footer from './components/Footer.jsx';
import TimerDock from './components/TimerDock.jsx';
import CalcTab from './tabs/CalcTab.jsx';
const ExamsTab = lazy(() => import('./tabs/ExamsTab.jsx'));
const LogTab = lazy(() => import('./tabs/LogTab.jsx'));
const SchoolsTab = lazy(() => import('./tabs/SchoolsTab.jsx'));
const AdmissionTab = lazy(() => import('./tabs/AdmissionTab.jsx'));
const AdminTab = lazy(() => import('./tabs/AdminTab.jsx'));
const DailyTab = lazy(() => import('./tabs/DailyTab.jsx'));

class TabErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return (
      <div className="tab-load-state" role="alert">
        <p>화면을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.location.reload()}>새로고침</button>
      </div>
    );
    return this.props.children;
  }
}

const ALL_TABS = [
  { id: 'calc', label: '표준점수 계산기', short: '계산기', Comp: CalcTab },
  { id: 'daily', label: '오늘의 지문', short: '오늘의 지문', Comp: DailyTab },
  { id: 'exams', label: '기출문제', short: '기출문제', Comp: ExamsTab },
  { id: 'log', label: '기출 풀이 기록', short: '풀이 기록', Comp: LogTab },
  { id: 'schools', label: '학교별 환산점수', short: '학교별 환산', Comp: SchoolsTab },
  { id: 'admission', label: '입시결과 비교', short: '입시결과', Comp: AdmissionTab },
  { id: 'admin', label: '메타데이터 관리', short: '관리', Comp: AdminTab, adminOnly: true },
];

// 새 기능 홍보: daily 탭에 한 번 들어가기 전까지 탭 버튼에 NEW 배지 표시
const DAILY_SEEN_KEY = 'leet_daily_seen_v1';

// 오늘의 지문: 7/15 이후 발행이 멈춰 일단 비활성화(2026-09-14). 다시 열려면 true로 바꾸고
// GitHub Actions "Generate daily passage" 워크플로도 다시 켤 것(gh workflow enable).
const DAILY_PASSAGE_ENABLED = false;

// 기출문제 탭: 2026-10-07 비활성화 → 2026-12-11 다시 켬. 끄려면 false로 바꿀 것.
const EXAMS_TAB_ENABLED = true;

export default function App() {
  const { activeTab, setActiveTab, isAdmin } = useApp();
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));
  const [dailySeen, setDailySeen] = useState(() => {
    try { return !!localStorage.getItem(DAILY_SEEN_KEY); } catch { return true; }
  });
  const tabs = ALL_TABS
    .filter((t) => DAILY_PASSAGE_ENABLED || t.id !== 'daily')
    .filter((t) => EXAMS_TAB_ENABLED || t.id !== 'exams')
    .filter((t) => !t.adminOnly || isAdmin)
    .map((t) => (t.id === 'daily' && !dailySeen ? { ...t, badge: 'NEW' } : t));

  // 꺼 둔 탭을 가리키는 링크(/#exams 등)로 들어오면 계산기를 연다
  useEffect(() => { if (!tabs.some((t) => t.id === activeTab)) setActiveTab('calc'); }, [activeTab]);

  useEffect(() => { track('page_view', { title: document.title }); }, []);

  useEffect(() => {
    setVisitedTabs((previous) => previous.has(activeTab) ? previous : new Set([...previous, activeTab]));
    track('tab_view', { tab: activeTab });
    if (activeTab === 'daily') {
      track('daily_view', {});
      setDailySeen(true);
      try { localStorage.setItem(DAILY_SEEN_KEY, '1'); } catch { /* ignore */ }
    }
  }, [activeTab]);

  // 탭을 바꾸면 새 화면의 제목부터 보이게 맨 위로 올린다(이미 위쪽이면 그대로)
  const onSelect = (id) => {
    // 휴대폰에서는 원래 사이트처럼 새 화면 맨 위로 부드럽게 올라간다(모션 감소 시 바로)
    if (id !== activeTab && window.scrollY > 0) {
      const smooth = window.matchMedia?.('(max-width: 899px)').matches
        && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    }
    setActiveTab(id);
  };

  return (
    <>
      <a className="skip-link" href="#main">본문으로 건너뛰기</a>
      <AppHeader tabs={tabs} activeTab={activeTab} onSelect={onSelect} />
      <main className="app-main" id="main" tabIndex={-1}>
        {tabs.map((t) => (
          <section
            key={t.id}
            className="tab-panel"
            id={'tab-' + t.id}
            role="tabpanel"
            aria-labelledby={'tab-btn-' + t.id}
            hidden={t.id !== activeTab}
          >
            {(visitedTabs.has(t.id) || t.id === activeTab) && (
              <TabErrorBoundary>
                <Suspense fallback={<p className="tab-load-state" role="status">{t.label} 불러오는 중…</p>}>
                  <t.Comp />
                </Suspense>
              </TabErrorBoundary>
            )}
          </section>
        ))}
      </main>
      <Footer />
      <BottomNav tabs={tabs} activeTab={activeTab} onSelect={onSelect} />
      <TimerDock onOpenLog={() => onSelect('log')} />
    </>
  );
}
