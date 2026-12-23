import { Download } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Discussion from '../components/Discussion.jsx';
import '../styles/exams.css';

// 기출문제 다운로드 (App.jsx의 EXAMS_TAB_ENABLED로 켜고 끔)
// 한 학년도가 한 줄. 표준점수 체계가 갈리는 2020학년도를 기준으로 표 두 개로 나눈다.
const range = (from, to) => Array.from({ length: from - to + 1 }, (_, i) => from - i);
const ERAS = [
  { id: 'new', title: '신리트', meta: '2020–2027학년도', years: range(2027, 2020) },
  { id: 'old', title: '구리트', meta: '2009–2019학년도', years: range(2019, 2009) },
];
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
      <div className="exam-lists">
        {ERAS.map((era) => (
          <section key={era.id} className="card" aria-labelledby={`exam-${era.id}`}>
            <div className="card-head">
              <h2 className="card-title" id={`exam-${era.id}`}>{era.title}</h2>
              <span className="card-meta">{era.meta}</span>
            </div>
            <table className="table exam-table">
              <thead>
                <tr>
                  <th scope="col">학년도</th>
                  {SUBJECTS.map(([id, subj]) => (
                    <th key={id} scope="col"><span className={`dot-label tone-${id}`}>{subj}</span></th>
                  ))}
                  <th scope="col"><span className="sr-only">문항 토론</span></th>
                </tr>
              </thead>
              <tbody>
                {era.years.map((y) => (
                  <tr key={y}>
                    <th scope="row"><a className="exam-year" href={`exams/${y}/`}>{y}</a></th>
                    {SUBJECTS.map(([id, subj]) => (
                      <td key={id}>
                        <span className="exam-links">
                          <ExamLink year={y} subj={subj} />
                          <ExamLink year={y} subj={subj} answer />
                        </span>
                      </td>
                    ))}
                    <td className="exam-talk"><Discussion year={y} archive /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </div>
  );
}
