import { useRef, useState } from 'react';
import { Check, MessageCircle, RefreshCw } from 'lucide-react';
import { LEET } from '../../data/leet.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { POLL, SUBJECTS, questionLabel } from '../lib/community.js';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog.jsx';
import { JoinButton, PanelStatus, useCommunity } from './CommunityPanel.jsx';

export default function Discussion({ school, year, subject = 'eon', number, archive = false }) {
  const { communityReturn, setCommunityReturn } = useApp();
  const label = school ? `${school} 학교 토론` : `${year}학년도 ${number ? SUBJECTS[subject] + ' ' + number + '번' : '문항'} 토론`;
  const initial = school ? `school:${school}` : `${year}:${subject}:${number ?? 1}`;
  const resume = school ? communityReturn?.topic === initial : archive && communityReturn?.topic.startsWith(year + ':');
  return (
    <Dialog defaultOpen={!!resume} onOpenChange={(open) => { if (!open && resume) setCommunityReturn(null); }}>
      <DialogTrigger asChild>
        <button type="button" className={number ? 'wrong-topic' : 'discussion-link'} aria-label={label} title={label}>
          {number ? `${number}번` : <><MessageCircle aria-hidden="true" />{school ? '토론' : '문항 토론'}</>}
        </button>
      </DialogTrigger>
      <DialogContent className="community-dialog">
        <DiscussionBody initial={resume ? communityReturn.topic : initial} />
      </DialogContent>
    </Dialog>
  );
}

function DiscussionBody({ initial }) {
  const { ready, user } = useAuth();
  const [topic, setTopic] = useState(initial);
  const [year, subject, number] = topic.split(':');
  const isExam = year !== 'school';
  const titleRef = useRef(null);
  const changeTopic = (next) => {
    setTopic(next);
    titleRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle><span ref={titleRef}>{isExam ? `${year}학년도 문항 토론` : `${subject} 토론`}</span></DialogTitle>
        <DialogDescription>
          {isExam ? '직접 푼 뒤 읽어 보세요. 토론에 정답이 포함될 수 있어요.' : '지원 준비에 관한 질문과 경험을 나눠 보세요. 모집 요건은 학교 공지를 확인하세요.'}
        </DialogDescription>
      </DialogHeader>
      {isExam && (
        <div className="discussion-picker">
          <div role="group" aria-label="영역" className="seg seg-block">
            {Object.entries(SUBJECTS).map(([key, name]) => (
              <button type="button" key={key} aria-pressed={subject === key} className="seg-item"
                onClick={() => { if (key !== subject) changeTopic(`${year}:${key}:1`); }}>{name}</button>
            ))}
          </div>
          <select className="select" aria-label="문항 번호" value={number}
            onChange={(e) => changeTopic(`${year}:${subject}:${e.target.value}`)}>
            {Array.from({ length: LEET[year][`items_${subject}`] }, (_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}번</option>
            ))}
          </select>
        </div>
      )}
      {ready && <Thread key={topic + (user?.id || 'guest')} topic={topic} isExam={isExam} user={user} onTopic={changeTopic} />}
    </>
  );
}

function DifficultyPoll({ data, busy, user, onVote }) {
  const total = Object.values(data.votes).reduce((sum, n) => sum + n, 0);
  return (
    <section className="community-section">
      <div className="community-row">
        <h3>어떻게 느꼈나요?</h3>
        <span className="community-meta" aria-live="polite">{total ? `${total}명 참여` : '첫 투표를 기다리고 있어요'}</span>
      </div>
      <div className="difficulty-poll">
        {Object.entries(POLL).map(([id, name]) => {
          const chosen = data.mine === id;
          const count = data.votes[id] || 0;
          const pct = total ? Math.round(count / total * 100) : 0;
          return (
            <button type="button" key={id} aria-pressed={chosen} disabled={busy || !user}
              onClick={() => onVote(chosen ? null : id)}>
              <span>{chosen && <Check aria-hidden="true" />}{name}</span>
              <strong>{total ? `${pct}%` : '—'}</strong>
              <span className="poll-bar" style={{ width: `${pct}%` }} />
            </button>
          );
        })}
      </div>
      {data.mine && <p className="community-meta">다시 누르면 투표를 취소할 수 있어요.</p>}
    </section>
  );
}

function Thread({ topic, isExam, user, onTopic }) {
  const request = useCommunity(topic);
  const { data, busy, participate } = request;
  const [kind, setKind] = useState('question');
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [notice, setNotice] = useState('');
  const inputRef = useRef(null);
  const sectionRef = useRef(null);
  const labels = { question: '질문', tip: isExam ? '풀이' : '경험', reply: '답글' };
  const placeholder = isExam
    ? (kind === 'question' ? '어떤 선지나 조건이 헷갈렸나요?' : '결정적인 단서나 풀이 순서를 알려 주세요.')
    : (kind === 'question' ? '이 학교에 대해 궁금한 점을 적어 주세요.' : '지원 준비 과정에서 알게 된 점을 나눠 주세요.');

  const write = async (e) => {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    if (await participate(reply ? 'reply' : kind, draft.trim(), reply?.id)) {
      setDraft('');
      setReply(null);
      setNotice('익명으로 등록했어요.');
    }
  };

  const moderate = async (post) => {
    if (await participate(post.mine ? 'delete' : 'report', null, post.id)) {
      setConfirm(null);
      if (reply?.id === post.id) setReply(null);
      setNotice(post.mine ? '내 글을 삭제했어요.' : '신고를 접수하고 내 화면에서 숨겼어요.');
      sectionRef.current?.scrollIntoView({ block: 'nearest' });
    }
  };

  if (!data) return <PanelStatus request={request} />;
  return (
    <>
      {isExam && <DifficultyPoll user={user} busy={busy} data={data} onVote={(choice) => participate('vote', choice)} />}
      <section className="community-section discussion-main" ref={sectionRef}>
        <div className="community-row">
          <h3>{isExam ? questionLabel(topic) : '익명'} 토론 <span className="community-count">{data.count}</span></h3>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="토론 새로고침" disabled={busy} onClick={request.reload}>
            <RefreshCw aria-hidden="true" />
          </button>
        </div>
        <PanelStatus request={request} />
        {user ? (
          <form className="discussion-form" onSubmit={write}>
            {reply ? (
              <div className="reply-preview">
                <span>익명 {reply.author}에게 답글 · {reply.body}</span>
                <button type="button" className="link-btn" onClick={() => setReply(null)}>취소</button>
              </div>
            ) : (
              <div className="chip-row" role="group" aria-label="게시물 종류">
                {['question','tip'].map((value) => (
                  <button key={value} type="button" className="chip" aria-pressed={kind === value}
                    onClick={() => setKind(value)}>{labels[value]}{value === 'tip' ? ' 공유' : '하기'}</button>
                ))}
              </div>
            )}
            <textarea className="textarea" ref={inputRef} rows="2" maxLength="600" value={draft} disabled={busy}
              aria-label={reply ? '답글 작성' : labels[kind] + ' 작성'} placeholder={reply ? '답글을 남겨 주세요.' : placeholder}
              onChange={(e) => { setDraft(e.target.value); setNotice(''); }} />
            <div className="community-row">
              <span className="community-meta">{draft.length}/600 · 개인 정보{isExam && '와 문제 원문'}는 빼 주세요.</span>
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !draft.trim()}>익명 등록</button>
            </div>
          </form>
        ) : (
          <JoinButton returnTo={{ topic }}>{isExam ? '로그인하고 투표·토론하기' : '로그인하고 토론하기'}</JoinButton>
        )}
        {notice && <p className="community-notice" role="status">{notice}</p>}
        {!data.count && <p className="community-meta">{isExam ? '헷갈린 선지나 더 빠른 풀이가 있다면 첫 글을 남겨 주세요.' : '궁금한 점이 있다면 첫 질문을 남겨 주세요.'}</p>}
        {data.posts.map((post) => (
          <article className="discussion-post" key={post.id}>
            <div className="post-meta">
              <span className="community-count">{labels[post.kind]}</span>
              <strong>익명 {post.author}{post.mine && ' (나)'}</strong>
              <time dateTime={post.created}>{new Date(post.created).toLocaleString('ko-KR', {
                month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
              })}</time>
            </div>
            {post.kind === 'reply' && <blockquote>{post.parent || '원글을 볼 수 없어요.'}</blockquote>}
            <p>{post.body}</p>
            {user && (confirm === post.id ? (
              <div className="community-row">
                <span>{post.mine ? '이 글을 삭제할까요?' : '신고하고 이 글을 숨길까요?'}</span>
                <button type="button" className="link-btn" onClick={() => setConfirm(null)}>취소</button>
                <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={() => moderate(post)}>{post.mine ? '삭제 확인' : '신고 확인'}</button>
              </div>
            ) : (
              <div className="post-actions">
                <button type="button" className="link-btn" disabled={busy} onClick={() => {
                  setReply(post); setNotice(''); setConfirm(null);
                  inputRef.current?.focus();
                }}>답글</button>
                <button type="button" className="link-btn" disabled={busy} onClick={() => setConfirm(post.id)}>{post.mine ? '삭제' : '신고'}</button>
              </div>
            ))}
          </article>
        ))}
        {data.more && <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={request.loadMore}>이전 글 더 보기</button>}
      </section>
      {data.recent.length > 0 && (
        <div className="community-section">
          <h3>{isExam ? '이 학년도에 새 글이 올라온 문항' : '최근 대화가 있는 학교'}</h3>
          <div className="chip-row">
            {data.recent.map((id) => <button className="chip" key={id} type="button" onClick={() => onTopic(id)}>{questionLabel(id)}</button>)}
          </div>
        </div>
      )}
    </>
  );
}
