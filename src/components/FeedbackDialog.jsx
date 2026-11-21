import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getSupabase } from '../lib/supabase.js';
import { toast } from '../lib/ui.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog.jsx';
import '../styles/dialogs.css';

// 의견 보내기 대화상자. 상단 바 버튼을 처음 누를 때 불러온다(Radix Dialog를 첫 화면 번들에서 제외).
const MAX_LEN = 2000;
const CATEGORIES = [
  { value: 'general', label: '일반 의견' },
  { value: 'bug', label: '버그 신고' },
  { value: 'feature', label: '기능 제안' },
  { value: 'data', label: '데이터 오류' },
];

export default function FeedbackDialog({ open, setOpen }) {
  const { user } = useAuth();
  const [category, setCategory] = useState('general');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && user?.email) setEmail((prev) => prev || user.email);
  }, [open, user?.email]);

  const submit = async (event) => {
    event?.preventDefault();
    const msg = message.trim();
    const em = email.trim();
    if (msg.length < 5) { toast('내용을 5자 이상 적어주세요.', { type: 'error' }); return; }
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { toast('이메일 형식이 올바르지 않아요.', { type: 'error' }); return; }
    setSubmitting(true);
    try {
      const supabase = await getSupabase();
      const { error } = await supabase.from('feedback').insert({
        category, message: msg, email: em || null,
        user_id: user?.id ?? null, page: location.pathname,
        user_agent: navigator.userAgent.slice(0, 500),
      });
      if (error) throw error;
      setMessage(''); setOpen(false);
      toast('의견을 보냈어요. 직접 읽고 반영할게요.', { type: 'success' });
    } catch (e) {
      console.error('feedback submit error:', e);
      toast('전송에 실패했어요. 잠시 후 다시 시도해주세요.', { type: 'error' });
    } finally { setSubmitting(false); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="feedback-dialog">
        <DialogHeader>
          <DialogTitle>의견 보내기</DialogTitle>
          <DialogDescription>불편한 점, 잘못된 데이터, 추가했으면 하는 기능을 남겨주세요.</DialogDescription>
        </DialogHeader>

        <form className="feedback-form" onSubmit={submit}>
          <fieldset className="field">
            <legend className="field-label">분류</legend>
            <div className="seg seg-block feedback-seg" role="radiogroup" aria-label="분류">
              {CATEGORIES.map((c) => (
                <label key={c.value} className={'seg-item' + (category === c.value ? ' on' : '')}>
                  <input type="radio" name="fb-category" value={c.value} checked={category === c.value} onChange={() => setCategory(c.value)} />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label className="field-label" htmlFor="fbMessage">내용</label>
            <textarea id="fbMessage" className="textarea" rows="5" maxLength={MAX_LEN} value={message} onChange={(e) => setMessage(e.target.value)} autoFocus />
            <span className="feedback-count">{message.length} / {MAX_LEN}</span>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="fbEmail">답변 받을 이메일 <span className="muted">(선택)</span></label>
            <input type="email" id="fbEmail" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <DialogFooter>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>취소</button>
            <button type="submit" className="btn btn-primary" disabled={submitting} aria-busy={submitting}>{submitting ? '보내는 중…' : '보내기'}</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
