import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, Pause, Play, X } from 'lucide-react';
import { formatTimer, useTimer } from '../context/TimerContext.jsx';

// 실전 타이머. 시작하면 화면 가운데 큰 시계(집중 화면)로 열리고,
// '작게 보기'나 바깥을 누르면 오른쪽 아래 작은 막대로 접힌다.
export default function TimerDock({ onOpenLog }) {
  const { timer, elapsedSeconds, pause, resume, finish, dismiss } = useTimer();
  const [expanded, setExpanded] = useState(false);
  const primaryRef = useRef(null);
  const prevStatusRef = useRef(timer.status);

  // 새로 시작했거나 방금 끝났을 때만 크게 연다(새로고침 후 진행 중이면 접힌 채로 둔다)
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = timer.status;
    if (prev === 'idle' && timer.status === 'running') setExpanded(true);
    if (prev !== 'finished' && timer.status === 'finished') setExpanded(true);
  }, [timer.status]);

  const open = timer.status !== 'idle';
  const showFocus = open && expanded;

  // 집중 화면이 열린 동안 뒤쪽 페이지는 조작되지 않게 한다
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return undefined;
    root.inert = showFocus;
    if (showFocus) requestAnimationFrame(() => primaryRef.current?.focus());
    return () => { root.inert = false; };
  }, [showFocus]);

  useEffect(() => {
    if (!showFocus) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showFocus]);

  if (!open) return null;

  const finished = timer.status === 'finished';
  const paused = timer.status === 'paused';
  const subject = timer.subject || '실전';
  const tone = subject === '언어이해' ? 'eon' : subject === '추리논증' ? 'chu' : null;
  const label = finished ? '타이머 종료' : `${timer.year}학년도 ${subject}${paused ? ' · 일시정지' : ''}`;
  const time = formatTimer(elapsedSeconds);

  const openLog = () => { setExpanded(false); onOpenLog(); };

  if (showFocus) {
    return createPortal(
      <>
        <div className="timer-scrim" onClick={() => setExpanded(false)} aria-hidden="true" />
        <section
          className={'timer-focus' + (paused ? ' is-paused' : '') + (finished ? ' is-finished' : '')}
          role="dialog"
          aria-modal="true"
          aria-label="실전 타이머"
        >
          <button type="button" className="btn btn-ghost btn-icon timer-focus-min" aria-label="작게 보기" onClick={() => setExpanded(false)}>
            <Minimize2 aria-hidden="true" />
          </button>
          <p className={'timer-focus-label' + (tone ? ` dot-label tone-${tone}` : '')}>{finished ? `${timer.year}학년도 ${subject} · 타이머 종료` : label}</p>
          <p className="timer-focus-time" aria-live="off">{time}</p>
          {finished && <p className="sr-only" aria-live="polite">타이머가 종료되었습니다. 사용 시간 {time}</p>}
          <div className="timer-focus-actions">
            {timer.status === 'running' && (
              <button ref={primaryRef} type="button" className="btn btn-weak btn-lg" onClick={pause}><Pause aria-hidden="true" />일시정지</button>
            )}
            {paused && (
              <button ref={primaryRef} type="button" className="btn btn-weak btn-lg" onClick={resume}><Play aria-hidden="true" />재개</button>
            )}
            {!finished && (
              <button type="button" className="btn btn-primary btn-lg" onClick={finish}>종료</button>
            )}
            {finished && (
              <>
                <button type="button" className="btn btn-secondary btn-lg" onClick={dismiss}>닫기</button>
                <button ref={primaryRef} type="button" className="btn btn-primary btn-lg" onClick={openLog}>기록 입력</button>
              </>
            )}
          </div>
        </section>
      </>,
      document.body
    );
  }

  return (
    <aside className={'timer-dock' + (finished ? ' is-finished' : '')} aria-label="실전 타이머">
      <div className="timer-dock-copy">
        <span className="timer-dock-label">{label}</span>
        <strong className="timer-dock-time">{time}</strong>
      </div>
      <div className="timer-dock-actions">
        {timer.status === 'running' && <button type="button" className="timer-dock-btn" aria-label="일시정지" onClick={pause}><Pause aria-hidden="true" /></button>}
        {paused && <button type="button" className="timer-dock-btn" aria-label="재개" onClick={resume}><Play aria-hidden="true" /></button>}
        {!finished && <button type="button" className="timer-dock-btn" onClick={finish}>종료</button>}
        {finished && <button type="button" className="timer-dock-btn is-primary" onClick={openLog}>기록 입력</button>}
        {!finished && <button type="button" className="timer-dock-btn" aria-label="크게 보기" onClick={() => setExpanded(true)}><Maximize2 aria-hidden="true" /></button>}
        {finished && <button type="button" className="timer-dock-btn" aria-label="타이머 닫기" onClick={dismiss}><X aria-hidden="true" /></button>}
      </div>
    </aside>
  );
}
