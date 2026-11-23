import { useState } from 'react';
import { Play } from 'lucide-react';
import { useTimer } from '../context/TimerContext.jsx';
import { LATEST_YEAR, SUPPORTED_YEARS } from '../../data/site.js';

const YEARS = [...SUPPORTED_YEARS].reverse();
const SUBJECTS = ['언어이해', '추리논증'];

// 계산기 화면의 실전 타이머 띠. 진행 중일 때는 타이머 독이 대신 보인다.
export default function TimerCard() {
  const { timer, start } = useTimer();
  const [year, setYear] = useState(LATEST_YEAR);
  const [subject, setSubject] = useState('추리논증');
  if (timer.status !== 'idle') return null;

  return (
    <section className="card timer-card" aria-labelledby="timer-card-title">
      <h2 className="timer-card-title" id="timer-card-title">실전 타이머</h2>
      <div className="timer-card-controls">
        <label className="sr-only" htmlFor="timer-year">학년도</label>
        <select id="timer-year" className="select select-sm" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {YEARS.map((value) => <option key={value} value={value}>{value}학년도</option>)}
        </select>
        <label className="sr-only" htmlFor="timer-subject">영역</label>
        <span className={`select-dot tone-${subject === '언어이해' ? 'eon' : 'chu'}`}>
          <select id="timer-subject" className="select select-sm" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </span>
        <button type="button" className="btn btn-weak btn-sm" onClick={() => start({ year, subject })}>
          <Play aria-hidden="true" />시작
        </button>
      </div>
    </section>
  );
}
