// 제자리에서 펼쳐지는 판의 겉(높이 애니메이션)과 속(넘침 가림).
// 안의 칩·항목에 className="stagger"와 style={{ '--i': 순번 }}을 주면 차례로 떠오른다.
export default function DisclosurePanel({ closing, className, children }) {
  return (
    <div className={'disclosure-panel' + (closing ? ' is-closing' : '') + (className ? ` ${className}` : '')}>
      <div className="disclosure-panel-inner">{children}</div>
    </div>
  );
}
