import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { LEET } from '../../data/leet.js';
import { ALL_YEARS } from '../lib/score.js';

const NEW_YEARS = ALL_YEARS.filter((y) => LEET[y].era === 'new');
const OLD_YEARS = ALL_YEARS.filter((y) => LEET[y].era === 'old');

function summary(set) {
  const years = [...set].filter((y) => LEET[y]).sort((a, b) => b - a);
  if (!years.length) return '선택 없음';
  if (years.length === 1) return `${years[0]}학년도`;
  if (years.length <= 3) return years.join(', ');
  return `${years.length}개 · 최신 ${years[0]}`;
}

// 비교할 학년도 선택: 버튼을 누르면 아래로 학년도 칩 판이 열린다(바깥 클릭·Esc로 닫힘)
export default function YearPicker({ selected, onToggle, onQuick }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const group = (label, years) => (
    <div className="year-group">
      <p className="year-group-label">{label}</p>
      <div className="year-grid">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            className="chip year-chip"
            aria-pressed={selected.has(y)}
            onClick={() => onToggle(y)}
          >
            {y}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="year-picker" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={'year-trigger' + (open ? ' is-open' : '')}
        aria-expanded={open}
        aria-controls="year-popover"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="year-trigger-label">비교할 학년도</span>
        <span className="year-trigger-value">{summary(selected)}</span>
        <ChevronDown className="year-trigger-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="popover year-popover" id="year-popover" role="group" aria-label="비교할 학년도 선택">
          {group(`신리트 ${NEW_YEARS[0]}–${NEW_YEARS[NEW_YEARS.length - 1]}`, NEW_YEARS)}
          {group(`구리트 ${OLD_YEARS[0]}–${OLD_YEARS[OLD_YEARS.length - 1]}`, OLD_YEARS)}
          <div className="year-popover-foot">
            <div className="year-quick">
              <button type="button" className="link-btn" onClick={() => onQuick('recent')}>최근 5개년</button>
              <button type="button" className="link-btn" onClick={() => onQuick('new')}>신리트만</button>
              <button type="button" className="link-btn" onClick={() => onQuick('all')}>전체</button>
              <button type="button" className="link-btn" onClick={() => onQuick('clear')}>선택 해제</button>
            </div>
            <button type="button" className="btn btn-weak btn-sm" onClick={() => { setOpen(false); triggerRef.current?.focus(); }}>완료</button>
          </div>
        </div>
      )}
    </div>
  );
}
