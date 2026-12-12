# 커뮤니티 운영 메모

## 범위와 공개 기준

- 2027학년도 관심 학교 설문은 계정마다 응답 하나를 받습니다. 5점 단위 구간과 학교 1~3곳을 저장하며, 학년도별 기출 환산값을 포함해 사용자가 선택한 점수에 기반합니다. 점수를 수정해도 직접 응답을 변경하기 전까지는 기존 구간을 유지합니다.
- 같은 구간에 10명 이상 참여했을 때 3명 이상 선택한 학교만 공개합니다. 분모는 해당 구간 전체 참여자 수이며 중복 선택으로 비율의 합이 100%를 넘을 수 있습니다. 다음 입시 연도 설문을 열 때는 기존 응답과 분리하세요.
- 토론은 학교마다, 기출은 학년도·영역·문항마다 구분됩니다. 문항별 투표는 계정별 한 표이며 같은 항목을 다시 선택하면 취소됩니다.
- 누구나 글을 읽을 수 있습니다. 작성자는 대화별 익명 번호로 표시되고 작성자와 투표자의 계정 ID는 비공개 테이블에서 소유권을 확인할 때 사용됩니다. 본인 삭제 시 본문이 지워지고, 답글과 작성 제한을 위해 글 번호와 작성 이력은 남습니다.
- 글은 5초에 한 건, 한 시간에 최대 20건입니다. 글과 답글 모두 공백을 정리한 뒤 600자까지입니다.

## 신고 확인

신고한 사용자에게는 즉시 숨겨지며 서로 다른 계정 세 개가 신고하면 전체에 숨겨집니다. 관리자 화면의 URL만으로 새 권한을 부여하지 않습니다. 관리자는 Supabase SQL Editor에서 신고 목록을 검토할 수 있습니다.

```sql
select p.id, p.topic, p.body, p.hidden, count(*) as reports, max(r.created_at) as last_report
from leet_community.posts p
join leet_community.reports r on r.post_id = p.id
where p.body is not null
group by p.id
order by last_report desc;
```

검토 후 문제가 있는 글의 `hidden`을 `true`로 설정하면 즉시 비공개 처리됩니다. 오신고라면 해당 글의 신고 내역을 검토한 뒤 `hidden`을 `false`로 바꾸세요. 신고자의 화면에서는 해당 신고가 남아 있는 동안 계속 보이지 않습니다.

## 배포와 검증

- `20261212135609_school_interest_and_exam_discussion.sql`은 기존 Supabase 프로젝트에 적용됐습니다. 같은 프로젝트에 중복 적용하지 마세요. 이 저장소의 마이그레이션은 커뮤니티 변경만 담고 있습니다.
- `leet_community` 스키마는 Data API에 노출하지 않습니다. 앱은 `public.community_*` RPC만 사용합니다. 네 테이블은 클라이언트 직접 접근을 전부 차단하므로 [RLS 정책 없음 안내](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)가 의도된 상태입니다. [미사용 인덱스 안내](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index)는 서비스 사용량이 쌓인 뒤 확인하세요.
- `npm test`는 PGlite의 메모리 DB에서 합성 계정으로 집계·권한·투표·신고를 검증합니다. 실제 사용자 데이터나 운영 DB 연결은 필요하지 않습니다. 학교명이나 기출 연도가 바뀔 때 SQL 허용 목록도 함께 갱신하세요.
