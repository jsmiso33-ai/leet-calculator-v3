import { Download } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Discussion from '../components/Discussion.jsx';
import '../styles/exams.css';

// 기출문제 다운로드 (App.jsx의 EXAMS_TAB_ENABLED로 켜고 끔)
// 컴퓨터는 학년도별 카드, 휴대폰은 한 학년도가 한 줄(exams.css가 같은 마크업을 다르게 놓는다).
// 토론 대화상자가 두 번 뜨지 않도록 화면별로 따로 그리지 않는다.
const YEARS = Array.from({ length: 2027 - 2009 + 1 }, (_, i) => 2027 - i);
const SUBJECTS = [['eon', '언어이해'], ['chu', '추리논증']];

function ExamLink({ year, subj, answer }) {
  const name = answer ? `${year}학년도 ${subj} 정답.pdf` : `${year}학년도 ${subj}.pdf`;
  const kind = answer ? '정답' : '문제';
  return (
    <a className="btn btn-secondary btn-sm exam-link" href={encodeURI(`exams/${name}`)} download={name}
      aria-label={`${year}학년도 ${subj} ${kind} PDF`}>
      <Download aria-hidden="true" />{kind}
    </a>
  );
}

export default function ExamsTab() {
  return (
    <div className="stack">
      <PageHeader title="기출문제" meta="2009–2027학년도 문제·정답 PDF · 저작권과 출판권은 법학전문대학원협의회에 있습니다" />
      <section className="exams-grid">
        <div className="exam-cols" aria-hidden="true">
          <span>학년도</span>
          {SUBJECTS.map(([id, subj]) => <span key={id} className={`dot-label tone-${id}`}>{subj}</span>)}
        </div>
        {YEARS.map((y) => (
          <article key={y} className="card exam-card">
            <div className="exam-card-head">
              <a className="exam-year" href={`exams/${y}/`}>{y}<span className="exam-year-unit">학년도</span></a>
              <Discussion year={y} archive />
            </div>
            {SUBJECTS.map(([id, subj]) => (
              <div key={id} className="exam-row">
                <span className="exam-subj">{subj}</span>
                <ExamLink year={y} subj={subj} />
                <ExamLink year={y} subj={subj} answer />
              </div>
            ))}
          </article>
        ))}
      </section>
    </div>
  );
}
