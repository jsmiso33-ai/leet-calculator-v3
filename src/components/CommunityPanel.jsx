import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getSupabase, withTimeout } from '../lib/supabase.js';
import LazySignIn from './LazySignIn.jsx';
import '../styles/community.css';

const messages = {
  login_required: '다시 로그인해 주세요.',
  slow_down: '글은 5초에 한 번, 한 시간에 20개까지 쓸 수 있어요.',
  post_unavailable: '삭제됐거나 볼 수 없는 글이에요. 새로고침해 주세요.',
  invalid_body: '공백을 제외한 내용이 있어야 하며 600자까지 쓸 수 있어요.',
};

// 컴포넌트는 주제나 로그인 계정이 바뀔 때 key로 교체한다.
export function useCommunity(topic) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const pending = useRef(null);

  async function run(method, params, append = false) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      const client = await getSupabase();
      const response = await withTimeout(client.rpc(method, params).abortSignal(controller.signal), 12000, '커뮤니티');
      if (controller.signal.aborted) return;
      if (response.error) throw response.error;
      const result = response.data;
      setData((prev) => append ? { ...result, posts: [...prev.posts, ...result.posts] } : result);
      return result;
    } catch (err) {
      if (!controller.signal.aborted) {
        controller.abort();
        setError(messages[err.message] || (err.code === '42501' ? messages.login_required :
          '연결을 확인하고 새로고침해 주세요. 요청이 이미 반영됐을 수 있어요.'));
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const reload = () => topic ? run('community_thread', { p_topic: topic }) : run('community_interest', {});
  useEffect(() => {
    reload();
    return () => { pending.current?.abort(); pending.current = null; };
  }, [topic]);

  return {
    data, error, busy, reload,
    loadMore: () => run('community_thread', { p_topic: topic, p_before: data.posts.at(-1).id }, true),
    participate: (action, text = null, post = null) => run('community_participate', {
      p_topic: topic, p_action: action, p_text: text, p_post: post,
    }),
    saveInterest: (band, schools) => run('community_set_interest', { p_band: band, p_schools: schools }),
  };
}

export function PanelStatus({ request }) {
  if (request.error) return (
    <div className="community-error" role="alert">
      <span>{request.error}</span>
      <button type="button" className="link-btn" onClick={request.reload}><RefreshCw aria-hidden="true" />새로고침</button>
    </div>
  );
  return !request.data ? <p role="status" className="community-meta">불러오는 중…</p> : null;
}

export function JoinButton({ children, returnTo }) {
  return <LazySignIn returnTo={returnTo} trigger={<button type="button" className="btn btn-weak btn-block">{children}</button>} />;
}
