import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SchoolInputProvider } from './context/SchoolInputContext.jsx';
import { TimerProvider } from './context/TimerContext.jsx';

// window.track / trackDebounced 전역 노출 (가드된 호출 호환)
import './lib/analytics.js';

// 디자인 시스템: 토큰 → 기본값 → 공용 컴포넌트 → 앱 틀 → 첫 화면(계산기).
// 나머지 탭의 CSS는 각 탭 청크가 불러온다. shadcn.css는 차트 키트의 Tailwind 유틸 전용.
import './styles/tokens.css';
import './styles/base.css';
import './shadcn.css';
import './styles/components.css';
import './styles/shell.css';
import './styles/calc.css';

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <AppProvider>
      <TimerProvider>
        <SchoolInputProvider>
          <App />
        </SchoolInputProvider>
      </TimerProvider>
    </AppProvider>
  </AuthProvider>
);
