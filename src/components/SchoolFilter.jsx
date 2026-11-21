import { ChevronDown, SlidersHorizontal } from 'lucide-react';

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
export function SchoolFilterPanel({ id, groups, onToggle, onQuick }) {
  return (
    <div className="card filter-panel" id={id}>
      <div className="filter-quick">
        {QUICK.map(([key, label]) => (
          <button key={key} type="button" className="link-btn" onClick={() => onQuick(key)}>{label}</button>
        ))}
      </div>
      <div className="filter-groups">
        {groups.map((g) => (
          <div key={g.name} className="filter-group" role="group" aria-label={g.name}>
            <p className="filter-group-label">{g.name}</p>
            <div className="chip-row">
              {g.schools.map((s) => (
                <button key={s.name} type="button" className="chip" aria-pressed={s.selected} onClick={() => onToggle(s.name)}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
