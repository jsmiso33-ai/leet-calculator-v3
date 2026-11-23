import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import DisclosurePanel from './DisclosurePanel.jsx';

const QUICK = [
  ['all', '전체'],
  ['favorites', '즐겨찾기'],
  ['seoul', '서울권'],
  ['metro', '서울·경기·인천'],
  ['clear', '선택 해제'],
];

// 툴바의 '학교 선택' 버튼. 펼치면 아래에 SchoolFilterPanel이 열린다.
export function SchoolFilterButton({ open, onClick, countText, controls }) {
  return (
    <button type="button" className={'btn btn-secondary filter-btn' + (open ? ' is-open' : '')} aria-expanded={open} aria-controls={controls} onClick={onClick}>
      <SlidersHorizontal aria-hidden="true" />
      <span>학교 선택</span>
      <span className="filter-count">{countText}</span>
      <ChevronDown className="filter-chevron" aria-hidden="true" />
    </button>
  );
}

// 권역별 학교 칩 + 빠른 선택. groups: [{ name, schools: [{ name, selected }] }]
// animated: 원래 사이트처럼 판이 제자리에서 펼쳐지고 칩이 차례로 떠오른다(입시결과).
//   끄면 리디자인의 조용한 등장 — 카드가 6px 떠오르며 나타나고 닫으면 바로 사라진다(학교별 환산).
// frame: 'card'(목록 위에 따로 놓이는 카드) | 'inline'(입시결과 카드 안, 위쪽 구분선)
export function SchoolFilterPanel({ id, groups, onToggle, onQuick, closing, frame = 'card', animated = true }) {
  let order = 0;
  const stagger = animated ? ' stagger' : '';
  const next = () => (animated ? { '--i': order++ } : undefined);
  const panel = (
    <div className={'filter-panel' + (frame === 'card' ? ' card' : '') + (animated ? '' : ' is-plain')} id={id}>
      <div className="filter-quick">
        {QUICK.map(([key, label]) => (
          <button key={key} type="button" className={'link-btn' + stagger} style={next()} onClick={() => onQuick(key)}>{label}</button>
        ))}
      </div>
      <div className="filter-groups">
        {groups.map((g) => (
          <div key={g.name} className="filter-group" role="group" aria-label={g.name}>
            <p className={'filter-group-label' + stagger} style={next()}>{g.name}</p>
            <div className="chip-row">
              {g.schools.map((s) => (
                <button key={s.name} type="button" className={'chip' + stagger} style={next()} aria-pressed={s.selected} onClick={() => onToggle(s.name)}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  const body = frame === 'inline' ? <div className="adm-filter-wrap">{panel}</div> : panel;
  if (!animated) return body;
  return (
    <DisclosurePanel closing={closing} className={'filter-disclosure' + (frame === 'inline' ? ' is-inline' : '')}>
      {body}
    </DisclosurePanel>
  );
}
