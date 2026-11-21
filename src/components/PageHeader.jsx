// 화면 제목 + 한 줄 메타(+오른쪽 동작). 모든 탭이 같은 머리 구조를 쓴다.
export default function PageHeader({ title, meta, children }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {meta && <p className="page-meta">{meta}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
