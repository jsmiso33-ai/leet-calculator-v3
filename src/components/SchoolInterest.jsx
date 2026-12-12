import { useRef, useState } from 'react';
import { ChartNoAxesColumn, Check, Star } from 'lucide-react';
import { LAW_SCHOOLS } from '../../data/schools.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useSchoolInput } from '../context/SchoolInputContext.jsx';
import { normalizeFavoriteSchools } from '../lib/schoolCalc.js';
import { bandLabel, interestBand } from '../lib/community.js';
import { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog.jsx';
import { JoinButton, PanelStatus, useCommunity } from './CommunityPanel.jsx';

const groups = ['서울', '경기/인천', '지방'].map((group) => ({
  group, names: LAW_SCHOOLS.filter((s) => s.group === group).map((s) => s.name),
}));

export default function SchoolInterest() {
  const { ready, user } = useAuth();
  const { communityReturn, setCommunityReturn } = useApp();
  const focusAfterClose = useRef(null);
  const resume = communityReturn?.topic === 'interest';
  const [guestPicks, setGuestPicks] = useState(() => normalizeFavoriteSchools(communityReturn?.schools).slice(0, 3));
  return (
    <Dialog defaultOpen={resume} onOpenChange={(open) => {
      if (!open) {
        setGuestPicks([]);
        if (resume) setCommunityReturn(null);
      }
    }}>
      <DialogTrigger asChild>
        <button className="btn btn-secondary btn-sm interest-open" type="button" aria-label="내 점수대 관심 학교">
          <ChartNoAxesColumn aria-hidden="true" /><span><span className="interest-prefix">내 점수대 </span>관심 학교</span>
        </button>
      </DialogTrigger>
      <DialogContent className="community-dialog" onCloseAutoFocus={(event) => {
        if (focusAfterClose.current) {
          event.preventDefault();
          focusAfterClose.current.focus();
          focusAfterClose.current = null;
        }
      }}>
        <DialogHeader>
          <DialogTitle>내 점수대 관심 학교</DialogTitle>
          <DialogDescription>2027학년도 관심 학교를 최대 3곳까지 골라 보세요. 실제 지원율과 다를 수 있어요.</DialogDescription>
        </DialogHeader>
        {ready && <Survey key={user?.id || 'guest'} user={user} guestPicks={guestPicks} setGuestPicks={setGuestPicks} focusAfterClose={focusAfterClose} />}
      </DialogContent>
    </Dialog>
  );
}

function Survey({ user, guestPicks, setGuestPicks, focusAfterClose }) {
  const { input, getFavoriteSchoolNames } = useSchoolInput();
  const band = interestBand(input);
  const favorites = getFavoriteSchoolNames();
  const request = useCommunity();
  const { data, busy, saveInterest } = request;
  const mine = data?.mine;
  const [draft, setDraft] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const editing = !mine || draft !== null;
  const selected = draft ?? mine?.schools ?? guestPicks;
  const showBand = band ?? mine?.band;
  const stats = data?.bands[showBand];

  async function save(withdraw) {
    const saved = await saveInterest(withdraw ? null : band, withdraw ? [] : selected);
    if (!saved) return;
    setNotice(withdraw ? '참여를 취소하고 선택한 학교와 점수대를 삭제했어요.' : '관심 학교를 집계에 반영했어요.');
    setDraft(null);
    setGuestPicks([]);
    setConfirming(false);
  }

  const pick = (name) => {
    setNotice('');
    const next = selected.includes(name) ? selected.filter((s) => s !== name) : [...selected, name];
    if (user) setDraft(next);
    else setGuestPicks(next);
  };

  return (
    <>
      <PanelStatus request={request} />
      {data && (
        <>
          <section className="interest-stats">
            <div className="community-row">
              <h3>{showBand == null ? 'LEET 표준점수 합계' : `LEET ${bandLabel(showBand)}`}</h3>
              {stats && <span className="community-meta">{stats.people}명 참여 · 복수 선택</span>}
            </div>
            {showBand == null ? (
              <>
                <p>언어이해와 추리논증 표준점수를 입력하면 내 점수대를 볼 수 있어요.</p>
                <DialogClose asChild>
                  <button type="button" className="btn btn-weak" onClick={() => {
                    const id = input.eonStd == null ? 'sch-eon-std' : 'sch-chu-std';
                    focusAfterClose.current = document.getElementById(id);
                  }}>표준점수 입력하기</button>
                </DialogClose>
              </>
            ) : stats ? (
              <div className="interest-ranks">
                {stats.schools.map(({ name, count }) => {
                  const percent = Math.round(count / stats.people * 100);
                  return (
                    <div key={name} className="interest-rank">
                      <span>{name}</span>
                      <span className="interest-bar"><span style={{ width: `${percent}%` }} /></span>
                      <strong>{percent}%</strong>
                    </div>
                  );
                })}
              </div>
            ) : <p>아직 공개할 만큼 응답이 모이지 않았어요.</p>}
            {showBand != null && <p className="community-meta">점수대별로 10명 이상 참여하면 3명 이상이 고른 학교만 표시해요.</p>}
          </section>

          {notice && <p className="community-notice" role="status">{notice}</p>}
          {mine && !editing && (
            <div className="community-section">
              <h3>내가 선택한 학교 · {bandLabel(mine.band)}</h3>
              <p>{mine.schools.join(' · ')}</p>
              {band !== mine.band && <p className="community-meta">{band == null ? '표준점수를 입력하면 선택을 변경할 수 있어요.' : '점수대가 달라졌어요. 직접 변경할 때만 새 점수대를 반영해요.'}</p>}
              {confirming ? (
                <div className="community-row">
                  <strong>응답을 삭제할까요?</strong>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => setConfirming(false)}>돌아가기</button>
                  <button className="btn btn-danger btn-sm" type="button" disabled={busy} onClick={() => save(true)}>응답 삭제</button>
                </div>
              ) : (
                <div className="community-row">
                  <button className="link-btn" type="button" onClick={() => { setNotice(''); setConfirming(true); }}>참여 취소</button>
                  <button className="btn btn-weak btn-sm" type="button" disabled={band == null} onClick={() => { setNotice(''); setDraft(mine.schools); }}>선택 변경</button>
                </div>
              )}
            </div>
          )}
          {editing && band != null && (
            <div className="community-section">
              <div className="community-row">
                <h3>관심 학교 <span className="community-count">{selected.length}/3</span></h3>
                {favorites.length > 0 && favorites.length <= 3 && (
                  <button type="button" className="link-btn" onClick={() => user ? setDraft(favorites) : setGuestPicks(favorites)} disabled={busy}>
                    <Star aria-hidden="true" />즐겨찾기 불러오기
                  </button>
                )}
              </div>
              {groups.map(({ group, names }) => (
                <div key={group} className="interest-group" role="group" aria-label={group}>
                  <span className="community-meta">{group}</span>
                  <div className="chip-row">
                    {names.map((name) => (
                      <button type="button" key={name} className="chip" onClick={() => pick(name)}
                        aria-pressed={selected.includes(name)} disabled={busy || (selected.length >= 3 && !selected.includes(name))}>
                        {favorites.includes(name) && <Star aria-label="즐겨찾기" size={13} />}{name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="community-meta">계정에 {bandLabel(band)} 구간과 선택한 학교만 저장해요. 언제든 참여를 취소할 수 있어요.</p>
              {user ? (
                <div className="community-row">
                  {mine && <button className="btn btn-secondary" type="button" disabled={busy} onClick={() => setDraft(null)}>취소</button>}
                  <button className="btn btn-primary community-grow" type="button" disabled={busy || !selected.length} onClick={() => save(false)}>
                    <Check aria-hidden="true" />{mine ? '선택 변경 저장' : '동의하고 집계에 참여'}
                  </button>
                </div>
              ) : <JoinButton returnTo={{ topic: 'interest', schools: selected }}>로그인하고 참여하기</JoinButton>}
            </div>
          )}
        </>
      )}
    </>
  );
}
