import { Download } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Discussion from '../components/Discussion.jsx';
import '../styles/legacy-daily.css';

// 기출문제 다운로드 (App.jsx의 EXAMS_TAB_ENABLED로 켜고 끔)
const YEARS = [];
for (let y = 2027; y >= 2009; y--) YEARS.push(y);

function ExamLink({ year, subj, answer }) {
  const name = answer ? `${year}학년도 ${subj} 정답.pdf` : `${year}학년도 ${subj}.pdf`;
  return (
    <a className="btn btn-secondary btn-sm" href={encodeURI(`exams/${name}`)} download={name}>
      <Download aria-hidden="true" />{answer ? '정답' : '문제'}
    </a>
  );
}

export default function ExamsTab() {
  return (
    <div className="stack">
      <PageHeader title="기출문제" meta="2009–2027학년도 문제·정답 PDF · 저작권과 출판권은 법학전문대학원협의회에 있습니다" />
      <section className="exams-grid">
        {YEARS.map((y) => (
          <article key={y} className="card exam-card">
            <div className="exam-card-head">
              <a className="exam-year" href={`exams/${y}/`}>{y}학년도</a>
              <Discussion year={y} archive />
            </div>
            {['언어이해', '추리논증'].map((subj) => (
              <div key={subj} className="exam-row">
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
