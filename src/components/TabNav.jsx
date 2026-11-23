import { useEffect, useLayoutEffect, useRef } from 'react';
import { BookOpen, Calculator, ChartColumn, FileText, NotebookPen, School, Settings } from 'lucide-react';

const ICONS = {
  calc: Calculator,
  daily: BookOpen,
  exams: FileText,
  log: NotebookPen,
  schools: School,
  admission: ChartColumn,
  admin: Settings,
};

// 데스크톱 상단 탭(role=tablist, 화살표·Home·End 이동, 감청 밑줄 인디케이터)
export function TopTabs({ tabs, activeTab, onSelect }) {
  const listRef = useRef(null);
  const indicatorRef = useRef(null);
  const btnRefs = useRef({});

  const placeIndicator = () => {
    const btn = btnRefs.current[activeTab];
    const indicator = indicatorRef.current;
    if (!btn || !indicator) return;
    indicator.style.setProperty('--ix', `${btn.offsetLeft + 8}px`);
    indicator.style.setProperty('--iw', String(Math.max(0, btn.offsetWidth - 16)));
  };

  useLayoutEffect(placeIndicator);
  useEffect(() => {
    window.addEventListener('resize', placeIndicator);
    document.fonts?.ready?.then(placeIndicator).catch(() => {});
    return () => window.removeEventListener('resize', placeIndicator);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, tabs.length]);

  const onKeyDown = (e, idx) => {
    const n = tabs.length;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % n;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next === -1) return;
    e.preventDefault();
    onSelect(tabs[next].id);
    btnRefs.current[tabs[next].id]?.focus();
  };

  return (
    <div className="top-tabs" role="tablist" aria-label="메뉴" ref={listRef}>
      {tabs.map((t, idx) => {
        const active = t.id === activeTab;
        return (
          <button
            key={t.id}
            ref={(el) => { btnRefs.current[t.id] = el; }}
            type="button"
            className="top-tab"
            role="tab"
            id={'tab-btn-' + t.id}
            data-tab={t.id}
            aria-controls={'tab-' + t.id}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(t.id)}
            onKeyDown={(e) => onKeyDown(e, idx)}
          >
            {t.short}
            {t.badge && <span className="top-tab-badge" aria-label="새 기능">{t.badge}</span>}
          </button>
        );
      })}
      <span className="top-tabs-indicator" aria-hidden="true" ref={indicatorRef} />
    </div>
  );
}

// 휴대폰 하단 탭 바 — 엄지가 닿는 곳에서 네 도구를 오간다. 현재 칸 위의 램프가 미끄러져 옮겨 간다.
export function BottomNav({ tabs, activeTab, onSelect }) {
  const activeIndex = tabs.findIndex((t) => t.id === activeTab);
  return (
    <nav className="bottom-nav" aria-label="메뉴" style={{ '--n': tabs.length }}>
      {activeIndex >= 0 && <span className="bottom-nav-indicator" aria-hidden="true" style={{ '--i': activeIndex }} />}
      {tabs.map((t) => {
        const Icon = ICONS[t.id] || Calculator;
        const active = t.id === activeTab;
        return (
          <button
            key={t.id}
            type="button"
            className="bottom-nav-item"
            data-tab={t.id}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(t.id)}
          >
            <Icon aria-hidden="true" />
            <span>{t.short}</span>
          </button>
        );
      })}
    </nav>
  );
}
