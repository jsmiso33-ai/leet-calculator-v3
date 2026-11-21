import { CloudCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import LazySignIn from './LazySignIn.jsx';
import Feedback from './Feedback.jsx';
import { TopTabs } from './TabNav.jsx';

// 상단 바: 이름(처음 화면으로) · 탭 · 의견 보내기 · 로그인 상태
export default function AppHeader({ tabs, activeTab, onSelect }) {
  const { user, signOut } = useAuth();
  const email = user?.email || '';

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <a
          className="brand"
          href="/"
          onClick={(e) => { e.preventDefault(); onSelect('calc'); }}
        >
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>LEET 표준점수 계산기</span>
        </a>

        <TopTabs tabs={tabs} activeTab={activeTab} onSelect={onSelect} />

        <div className="header-actions">
          {user && (
            <span className="header-account" id="authInfo" title={email ? `${email} · 모든 기기에서 동기화됨` : '모든 기기에서 동기화됨'}>
              <CloudCheck aria-hidden="true" />
              <span>{email || '동기화됨'}</span>
            </span>
          )}
          <Feedback />
          {user ? (
            <button className="btn btn-ghost btn-sm" id="authBtn" type="button" onClick={() => signOut()}>로그아웃</button>
          ) : (
            <LazySignIn trigger={<button className="btn btn-weak btn-sm" id="authBtn" type="button">로그인</button>} />
          )}
        </div>
      </div>
    </header>
  );
}
