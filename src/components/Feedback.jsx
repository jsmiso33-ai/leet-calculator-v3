import { lazy, Suspense, useState } from 'react';
import { MessageSquare } from 'lucide-react';

const FeedbackDialog = lazy(() => import('./FeedbackDialog.jsx'));

// 상단 바의 '의견 보내기'. 대화상자는 처음 누를 때 불러온다.
export default function Feedback() {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  return (
    <>
      <button
        className="btn btn-ghost btn-sm header-feedback"
        type="button"
        aria-label="의견 보내기"
        onClick={() => { setRequested(true); setOpen(true); }}
      >
        <MessageSquare aria-hidden="true" />
        <span className="header-feedback-label">의견 보내기</span>
      </button>
      {requested && (
        <Suspense fallback={null}>
          <FeedbackDialog open={open} setOpen={setOpen} />
        </Suspense>
      )}
    </>
  );
}
