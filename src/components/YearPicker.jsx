import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { LEET } from '../../data/leet.js';
import { ALL_YEARS } from '../lib/score.js';
import { useAnimatedToggle } from '../lib/useAnimatedDisclosure.js';

const NEW_YEARS = ALL_YEARS.filter((y) => LEET[y].era === 'new');
const OLD_YEARS = ALL_YEARS.filter((y) => LEET[y].era === 'old');

function summary(set) {
  const years = [...set].filter((y) => LEET[y]).sort((a, b) => b - a);
  if (!years.length) return '선택 없음';
  if (years.length === 1) return `${years[0]}학년도`;
  if (years[0] - years.at(-1) === years.length - 1) return `${years.at(-1)}–${years[0]}`;
  return years.length === 2 ? years.join(', ') : `${years.length}개 선택`;
}

// 비교할 학년도 선택: 버튼을 누르면 아래로 학년도 칩 판이 열린다(바깥 클릭·Esc로 닫힘).
// 원래 사이트처럼 판이 위에서부터 열리고 칩이 차례로 떠오르며(촤르륵), 닫을 때는 칩이 먼저 가라앉는다.
export default function YearPicker({ selected, onToggle, onQuick }) {
  const picker = useAnimatedToggle(260);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const { expanded, hide } = picker;

  useEffect(() => {
    if (!expanded) return undefined;
    const onDoc = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) hide(); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      hide(() => triggerRef.current?.focus());
    };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [expanded, hide]);

  // 판 안의 모든 항목에 등장 순번을 매긴다(위에서 아래, 왼쪽에서 오른쪽)
  let order = 0;
  const next = () => ({ '--i': order++ });

  const group = (label, years) => (
    <div className="year-group">
      <p className="year-group-label stagger" style={next()}>{label}</p>
      <div className="year-grid">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            className="chip year-chip stagger"
            style={next()}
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
        className={'year-trigger' + (expanded ? ' is-open' : '')}
        aria-expanded={expanded}
        aria-controls="year-popover"
        onClick={picker.toggle}
      >
        <span className="year-trigger-label">비교할 학년도</span>
        <span className="year-trigger-value">{summary(selected)}</span>
        <ChevronDown className="year-trigger-chevron" aria-hidden="true" />
      </button>
      {picker.open && (
        <div className={'popover year-popover' + (picker.closing ? ' is-closing' : '')} id="year-popover" role="group" aria-label="비교할 학년도 선택">
          {group(`신리트 ${NEW_YEARS[0]}–${NEW_YEARS[NEW_YEARS.length - 1]}`, NEW_YEARS)}
          {group(`구리트 ${OLD_YEARS[0]}–${OLD_YEARS[OLD_YEARS.length - 1]}`, OLD_YEARS)}
          <div className="year-popover-foot">
            <div className="year-quick">
              <button type="button" className="link-btn stagger" style={next()} onClick={() => onQuick('recent')}>최근 5개년</button>
              <button type="button" className="link-btn stagger" style={next()} onClick={() => onQuick('new')}>신리트만</button>
              <button type="button" className="link-btn stagger" style={next()} onClick={() => onQuick('all')}>전체</button>
              <button type="button" className="link-btn stagger" style={next()} onClick={() => onQuick('clear')}>선택 해제</button>
            </div>
            <button type="button" className="btn btn-weak btn-sm stagger" style={next()} onClick={() => hide(() => triggerRef.current?.focus())}>완료</button>
          </div>
        </div>
      )}
    </div>
  );
}
