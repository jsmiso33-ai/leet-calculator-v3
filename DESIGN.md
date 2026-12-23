---
name: LEET 표준점수 계산기
description: LEET 원점수를 표준점수·백분위·표점합으로 환산하고 25개 로스쿨을 비교하는 무료 도구
colors:
  gamcheong: "#1D3F8F"
  gamcheong-hover: "#16306E"
  gamcheong-press: "#122859"
  gamcheong-weak: "#ECF1FA"
  gamcheong-soft: "#6E87C4"
  gamcheong-faint: "#A9BADF"
  cheongnok: "#0A8393"
  cheongnok-ink: "#06707E"
  cheongnok-weak: "#E5F6F9"
  cheongnok-line: "#A9D7E0"
  desk-gray: "#F2F4F7"
  paper-white: "#FFFFFF"
  sunken-gray: "#F5F6F8"
  hairline: "#EAEDF1"
  control-line: "#E1E5EA"
  ink: "#181C22"
  ink-soft: "#3F4651"
  ink-muted: "#5F6875"
  ink-faint: "#646D7A"
  ink-disabled: "#A2AAB5"
  safe-green: "#157A4A"
  safe-green-weak: "#E5F4EC"
  reach-amber: "#A8530A"
  reach-amber-weak: "#FCF0E2"
  error-red: "#C2312C"
  error-red-weak: "#FCEBEA"
  neutral-slate: "#4A5260"
  neutral-weak: "#EEF0F3"
  ink-dock: "#181C22"
typography:
  display:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontFeature: "tnum"
  headline:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  data:
    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
rounded:
  xs: "6px"
  sm: "8px"
  control: "10px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  7: "32px"
  8: "56px"
components:
  button-primary:
    backgroundColor: "{colors.gamcheong}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.gamcheong-hover}"
  button-primary-lg:
    backgroundColor: "{colors.gamcheong}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "0 22px"
    height: "52px"
  button-weak:
    backgroundColor: "{colors.gamcheong-weak}"
    textColor: "{colors.gamcheong}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
  button-sm:
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  input-field:
    backgroundColor: "{colors.sunken-gray}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "48px"
  score-field:
    backgroundColor: "{colors.sunken-gray}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 22px"
    height: "84px"
  card:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
    padding: "24px"
  chip-selected:
    backgroundColor: "{colors.gamcheong-weak}"
    textColor: "{colors.gamcheong}"
    rounded: "{rounded.pill}"
    height: "34px"
  badge-safe:
    backgroundColor: "{colors.safe-green-weak}"
    textColor: "{colors.safe-green}"
    rounded: "{rounded.xs}"
    height: "24px"
  badge-match:
    backgroundColor: "{colors.gamcheong-weak}"
    textColor: "{colors.gamcheong}"
    rounded: "{rounded.xs}"
    height: "24px"
  badge-reach:
    backgroundColor: "{colors.reach-amber-weak}"
    textColor: "{colors.reach-amber}"
    rounded: "{rounded.xs}"
    height: "24px"
  badge-hard:
    backgroundColor: "{colors.neutral-weak}"
    textColor: "{colors.neutral-slate}"
    rounded: "{rounded.xs}"
    height: "24px"
  ref-tag:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.gamcheong}"
    rounded: "{rounded.xs}"
    padding: "0 6px"
    height: "20px"
  conv-hit-row-chu:
    backgroundColor: "{colors.cheongnok-weak}"
    textColor: "{colors.cheongnok-ink}"
---

# Design System: LEET 표준점수 계산기

## Overview

**Creative North Star: "조용한 책상 (The Quiet Desk)"**

회색 책상 위에 흰 종이 몇 장, 그리고 펜 두 자루 — 감청과 청록. 이 시스템은 수험생이 점수를 들고 마주 앉는 책상을 그대로 옮긴다. 바탕은 차분한 회색(#F2F4F7), 일은 그림자 없는 흰 면 위에서 일어나고, 지금 눌러야 할 곳과 지금 고른 것에는 감청이 켜진다. 두 영역은 각자의 펜으로 쓴다: 언어이해는 감청, 추리논증은 청록. 같은 날 운영자가 "색을 하나 더 넣어 디테일을 더하자"고 해서 청록이 들어왔고, 장식이 아니라 영역을 가리키는 표지로만 쓴다. 2026-11-22 운영자가 '표준'을 골랐다: 은유적인 새 세계 대신 이 분야 사람들이 이미 아는 배치 — 상단 탭, 입력 카드와 결과 카드가 나란히, 큰 숫자 — 를 최고 완성도로 만든다. 마감의 기준은 토스(입력에서 결과로 가는 흐름, 큰 숫자, 넉넉한 여백)와 Stripe 대시보드(표·지표·차트의 정렬과 밀도)다.

밀도는 화면의 일에 맞춘다. 계산과 판정은 넉넉하고 가운데 정렬된 큰 숫자로, 학년도별 표·25개교 목록·비교표는 Stripe처럼 촘촘하고 오른쪽 정렬된 숫자로. 글자는 Pretendard 한 벌이 제목부터 표의 숫자까지 모두 맡고, 숫자는 언제나 tabular라 자릿수가 바뀌어도 열이 흔들리지 않는다. 장식은 상태를 알리는 정도까지만 쓴다 — 그라데이션, 펄스, 유리, 장식용 칩, 왼쪽 컬러 띠는 없다.

**Key Characteristics:**
- 회색 바탕 + 그림자 없는 흰 면(16px), 깊이는 그림자가 아니라 바탕 대비로
- 감청은 주요 버튼·선택 상태·포커스·차트 선, 청록은 추리논증의 영역색(언어이해는 감청) — 점·괄호·막대·입력 숫자로만
- Pretendard 한 벌, 모든 숫자 tabular, 결과 숫자 56px(휴대폰 48px)
- 판정·결과·요약 블록은 가운데 정렬, 표·목록은 왼쪽 라벨 + 오른쪽 숫자
- 휴대폰은 하단 탭 바, 대화상자는 아래에서 올라오는 시트

## Colors

차가운 회색 계단 위에 펜 두 자루(감청·청록), 판정에만 쓰는 기능색 넷.

### Primary
- **감청 (Gamcheong)** (#1D3F8F): 화면마다 가장 중요한 한 동작(‘이 점수로 25개교 환산하기’, ‘기록 추가’, 로그인 대화상자의 ‘이메일로 로그인’), 선택된 탭의 밑줄, 하단 탭의 현재 위치, 포커스 테두리·링, 차트의 합계 선, 강조된 표 행의 학년도·합계 숫자, 그리고 언어이해의 영역색. hover #16306E, press #122859.
- **옅은 감청 (Gamcheong Weak)** (#ECF1FA): 선택된 칩·학년도, 강조 행 바탕(현재 기준 학년도, 비교 중인 학교), 보조 버튼(상단 바 ‘로그인’, 타이머 ‘시작’), 안내 배너 바탕. 테두리는 #B9C8E8.
- **감청 단계 (Soft / Faint)** (#6E87C4 / #A9BADF): 학교 카드 막대의 학점·영어. 한 총점을 이루는 부분들이라 같은 색의 농도로 나눈다.

### Secondary
- **청록 (Cheongnok)** (#0A8393, oklch 0.56 0.095 210): 추리논증의 영역색이자 두 번째 데이터 계열. 라벨 앞 점, 결과표의 열 묶음 괄호(2px), 유형별 정답률 막대, 추리 입력칸의 포커스 테두리·링(22%)과 캐럿, 차트 툴팁의 추리 점, 타이머 영역 선택 칸의 점. 흰 면 4.5:1. 초록(안정)과는 색상각 54°·밝기로 떨어져 있다.
- **청록 먹 (Cheongnok Ink)** (#06707E): 청록이 글자가 될 때 — 추리 입력칸에 직접 쓴 숫자, 전체 환산표에서 내 원점수 행의 숫자, 약점 순위 원의 바탕(흰 숫자). 흰 면 5.8:1, 옅은 청록 위 5.2:1.
- **옅은 청록 (Cheongnok Weak)** (#E5F6F9, hover #DAF2F6, 테두리 #A9D7E0): 전체 환산표의 추리 표에서 내 원점수 행.

### Neutral
- **책상 회색 (Desk Gray)** (#F2F4F7): 페이지 바탕. 세그먼트 컨트롤의 바탕도 같은 값.
- **종이 흰색 (Paper White)** (#FFFFFF): 카드·대화상자·상단 바·하단 탭 바.
- **오목한 회색 (Sunken Gray)** (#F5F6F8): 입력칸 채움, 표의 묶음 머리 행, 학교 카드 안내 상자.
- **실선 (Hairline / Control Line)** (#EAEDF1 / #E1E5EA): 표 행 구분·카드 안 구분선 / 보조 버튼·칩 테두리·입력 hover.
- **먹 (Ink)** (#181C22): 본문·숫자. **Ink Soft** (#3F4651) 표 안 본문, **Ink Muted** (#5F6875) 라벨·메타·비활성 탭, **Ink Faint** (#646D7A) 캡션·placeholder·단위, **Ink Disabled** (#A2AAB5) 빈 값 대시(—)에만.
- **먹색 독 (Ink Dock)** (#181C22): 화면 위에 떠 있는 토스트·타이머 막대의 바탕. 그 위 상태 점은 밝은 틴트(#6FDC9F·#FF8A80·#FFC266·#8FA6D8).

### 판정 색 (지원권·차이)
- **안정 초록** (#157A4A, 바탕 #E5F4EC): 안정권, 50%선 대비 +.
- **적정 감청**: 적정권은 Primary를 그대로 쓴다.
- **도전 호박** (#A8530A, 바탕 #FCF0E2): 도전권, 주의.
- **위험 회색** (#4A5260, 바탕 #EEF0F3): 위험권은 경고색이 아니라 중립 — 겁주지 않는다.
- **오류 빨강** (#C2312C, 바탕 #FCEBEA): 입력 오류, 50%선 대비 −, 삭제.

### Named Rules
**The One Pen Rule.** 감청은 동작의 펜이다. 한 화면에서 채워진 감청 버튼은 하나, 나머지 감청은 선택·포커스·현재 위치·언어이해 표지로만 쓴다. 장식으로 번지는 순간 신호가 사라진다.

**The Two Subjects Rule.** 언어이해 = 감청, 추리논증 = 청록. 두 영역이 나오는 곳이면 어디서나 같은 색이 따라다닌다 — 라벨 앞 점, 열 묶음 괄호, 막대, 환산표의 내 원점수 행, 입력칸의 포커스와 직접 쓴 숫자. 쓴 것은 펜, 계산된 것은 먹: 표준점수·합계·백분위 같은 결과 숫자와 본문은 먹색 그대로 둔다. 두 영역이 섞인 값(합계 차트, 난이도별 막대)에는 영역색 대신 감청 선이나 회색(#7E8794) 막대를 쓴다. 청록은 버튼·링크·선택 상태가 되지 않고, 색만으로 영역을 알리지 않는다(이름이 늘 함께 있다).

**The Single Source Rule.** 색 값은 `src/styles/tokens.css`의 `:root`에만 있다. 컴포넌트는 역할 이름(`--text-3`, `--surface-sunken`, `--accent-weak`)만 쓰고, 반투명은 채널 토큰으로 만든다(`rgb(var(--accent-rgb) / 0.2)`). 영역색·판정색은 `.tone-eon`·`.tone-chu`·`.tone-mixed`·`.tone-safe` 등이 `--tone`(점·선·막대·테두리), `--tone-ink`(글자), `--tone-weak`(옅은 바탕), `--tone-ring`(포커스 링)으로 내려 주고, 점은 `.dot-label` 하나로 그린다. 차트 키트와 Tailwind 유틸(`src/shadcn.css`)도 값을 따로 갖지 않고 이 토큰을 가리킨다.

**The Readable Gray Rule.** 글자에 쓰는 회색은 흰 면과 오목한 회색 위에서 모두 4.5:1 이상이다(#646D7A까지). #A2AAB5는 빈 값 대시에만 쓰고, ‘환산값 없음’ 같은 말은 Ink Muted로 쓴다.

## Typography

**Display Font:** Pretendard (with -apple-system, Apple SD Gothic Neo, Malgun Gothic, system-ui)
**Body Font:** Pretendard
**Label/Mono Font:** Pretendard — 별도 모노 글꼴 없음, 숫자는 `font-variant-numeric: tabular-nums`

**Character:** 한 벌의 고딕이 굵기와 크기만으로 위계를 만든다. 큰 숫자는 촘촘하게(−0.035em), 한글 제목은 살짝 좁게(−0.01~−0.03em), 본문과 라벨은 기본 자간.

**폰트 로딩:** Pretendard dynamic subset(jsDelivr, v1.3.9)을 비동기로 받는다(`index.html`의 media=print → onload). 다른 웹폰트는 받지 않는다.

### Hierarchy
- **Display** (700, 56px / 휴대폰 48px, line-height 1, −0.035em, tabular): 계산 결과의 표점합 하나. 입력 큰 숫자는 36px(휴대폰 30px), 실전 타이머 집중 화면은 120px(휴대폰 72px).
- **Headline** (700, 28px / 휴대폰 24px, 1.25, −0.03em): 화면 제목(표준점수 계산·기출 풀이 기록·학교별 환산점수·입시결과 비교)과 입시 판정 문장.
- **Title** (700, 17px, 1.35, −0.01em): 카드 제목, 학교 이름. 대화상자 제목은 20px.
- **Body** (400–500, 15px, 1.5): 본문·안내. 표 안은 14px.
- **Label** (600, 13–14px): 입력 라벨·지표 라벨·탭. 캡션 12px이 최저.
- **Data** (14–20px, 600–700, tabular): 표 숫자 14px, 지표 값 20px, 학교 카드 총점 24px.

### Named Rules
**The Tabular Rule.** 사용자가 믿어야 하는 숫자 — 표준점수·백분위·합계·커트라인·타이머 — 는 모두 tabular-nums. 표에서는 오른쪽 정렬, 판정 블록에서는 가운데 정렬.

**The Hangul Floor Rule.** 한글은 최소 12px(‘NEW’ 같은 라틴 배지만 11px). 한글에 자간 확대·대문자 변환·이탤릭을 쓰지 않는다.

**The One Family Rule.** 글꼴은 Pretendard 한 벌. 세리프 제목이나 모노 숫자를 다시 들이지 않는다 — 한국어 웹폰트는 한 벌마다 로딩 비용이 크고, 이 도구의 개성은 글꼴이 아니라 정렬과 숫자에서 나온다.

## Layout

콘텐츠 최대 폭 1120px(좌우 여백 24px, 휴대폰 16px)을 가운데 둔다. 상단 바 64px(휴대폰 56px)는 위에 붙어 있고, 899px 이하에서는 상단 탭이 사라지고 60px 하단 탭 바(안전 영역 포함)가 생긴다.

각 화면은 같은 머리로 시작한다: 제목(28px) + 한 줄 메타, 오른쪽에 그 화면의 전환 컨트롤(예: 점수 입력 / 문항별 채점). 그 아래로 카드가 16px 간격으로 쌓인다. 계산 화면의 첫 줄은 7:5 두 열(입력 카드 | 결과 카드), 899px 이하에서 한 열.

간격 리듬은 4·8·12·16·20·24·32·56px. 카드 안쪽 여백 24px(휴대폰 20px), 표의 첫·끝 칸은 카드 여백과 맞춰 24px.

**같은 내용, 폭에 맞는 형태:** 학년도별 결과 표는 휴대폰에서 백분위를 숫자 아래로 접은 4열 표로, 입시결과 목록은 데스크톱 표 / 휴대폰 학교별 묶음으로 바뀐다(`.hide-mobile` / `.show-mobile`). 학교 카드는 3열 → 2열(1023px) → 1열(639px).

## Elevation & Depth

평평하다. 카드는 그림자 없이 흰 면과 회색 바탕의 대비로만 떠 보인다. 그림자는 실제로 화면 위에 떠 있는 것 — 팝오버, 대화상자, 토스트, 타이머 막대 — 에만 쓴다.

### Shadow Vocabulary
- **raised** (`box-shadow: 0 1px 2px rgb(24 28 34 / .08), 0 0 0 1px rgb(24 28 34 / .04)`): 세그먼트 컨트롤의 선택된 칸.
- **pop** (`box-shadow: 0 12px 32px -10px rgb(24 28 34 / .22), 0 2px 8px -2px rgb(24 28 34 / .08), 0 0 0 1px rgb(24 28 34 / .05)`): 학년도 선택·기록 불러오기 팝오버, 차트 툴팁.
- **float** (`box-shadow: 0 20px 48px -16px rgb(24 28 34 / .38), 0 4px 12px -4px rgb(24 28 34 / .12)`): 대화상자·시트, 토스트, 타이머 집중 화면과 막대.
- **lift** (`box-shadow: 0 8px 22px rgb(24 28 34 / .07)`, 감청 24% 1px 테두리와 함께): 마우스를 올린 학교 카드가 2px 떠오르는 동안만. **button lift** (`0 2px 8px rgb(29 63 143 / .24)`): 마우스를 올린 감청 버튼이 1px 떠오르는 동안만.

### Named Rules
**The Flat Desk Rule.** 책상 위 종이에는 그림자가 없다. 카드를 더 띄우고 싶으면 그림자 대신 바탕 대비나 간격을 조정한다. 예외는 원래 사이트에서 이어 온 '떠오름' 하나 — 마우스를 올린 동안 학교 카드(2px)·감청 버튼·로그인·비교 버튼·관리 칸(1px)이 떠오르며 옅은 그림자를 얻고, 손을 떼면 다시 평평해진다. 손가락 입력과 모션 감소에서는 떠오르지 않는다.

## Shapes

부드럽지만 단정한 모서리. 카드 16px, 입력·버튼 12px, 작은 버튼·아이콘 버튼 10px, 배지 6px, 칩·막대·점은 완전한 알약(999px). 대화상자는 20px, 휴대폰 시트는 위쪽 두 모서리만 20px. 세그먼트 안쪽 칸은 바깥 반경에서 안쪽 여백을 뺀 반경(12 − 3 = 9px)으로 동심원을 맞춘다.

테두리는 1px 중성 회색뿐이고, 컬러 테두리는 포커스·선택(감청, 추리 칸의 포커스는 청록)과 오류(빨강)에서만 나타난다.

**The No-Stripe Rule.** 카드·목록·안내 상자의 좌우에 컬러 띠를 두지 않는다. 분류는 글자가 담긴 배지(안정·적정·도전·위험)로 전한다. 예외: 운영자 메타데이터 편집 격자의 셀 아래 3px 유형 색 띠.

## Components

### Buttons
- **Shape:** 12px 모서리, 높이 44px(작은 버튼 36px·10px, 큰 버튼 52px). 손가락 입력에서는 작은 버튼도 44px.
- **Primary:** 감청 바탕 + 흰 글씨, 15px/600. 화면의 가장 중요한 한 동작.
- **Weak:** 옅은 감청 바탕 + 감청 글씨. 같은 화면의 두 번째 동작(상단 바와 안내 배너의 ‘로그인’, 타이머 ‘시작’, ‘완료’).
- **Secondary:** 흰 바탕 + 1px 실선 테두리. 취소·초기화·다운로드.
- **Ghost:** 바탕 없음, hover 시 옅은 먹 5%. 상단 바의 ‘의견 보내기’·‘로그아웃’, 삭제 아이콘.
- **Hover / Press:** 색이 한 단계 진해진다. 감청(Primary) 버튼은 원래 사이트처럼 마우스를 올리면 1px 떠오르며 감청 그림자를 얻고, 누르면 제자리로 내려온다. 계산 결과의 ‘이 점수로 25개교 환산하기’는 떠오르지 않고 누르면 1px 내려앉는다. 나머지 버튼은 누르는 순간 98%로 살짝 눌린다. 모션 감소 시 떠오름·눌림 없음.

### Chips
- **Style:** 흰 바탕 + 1px 실선 테두리의 알약, 14px.
- **State:** 선택되면 옅은 감청 바탕 + 감청 테두리·글씨. 학년도 선택, 학교 선택, 환산표 학년도에 쓴다.

### Segmented control
- 책상 회색 바탕 위에 칸들이 놓이고, 선택된 칸만 흰 면 + raised 그림자. 정렬 기준, 입력 방식, 만점 기준, 시험 종류, 지원권 필터(칸 옆에 개수).

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** 흰 면.
- **Shadow Strategy:** 없음(Elevation & Depth 참고).
- **Internal Padding:** 24px(휴대폰 20px). 머리 줄은 왼쪽 제목 + 오른쪽 메타(13px).
- 카드 안에 카드를 넣지 않는다. 안쪽 구획은 1px 구분선이나 오목한 회색 상자로 나눈다.

### Inputs / Fields
- **Style:** 오목한 회색 채움, 1px 투명 테두리, 12px, 높이 48px, 16px 글씨(iOS 확대 방지). 라벨은 위에 14px/600.
- **Hover:** 실선 테두리가 드러난다.
- **Focus:** 흰 바탕으로 바뀌고 감청 테두리 + 3px 감청 링(20%). 영역 칸(`.tone-*` 안)은 그 영역색 테두리·링·캐럿 — 추리논증 칸은 청록.
- **영역 칸의 숫자:** 언어이해·추리논증 칸(원점수, 표준점수·백분위, 답안)에 직접 써 넣는 숫자는 영역 먹색(감청 #1D3F8F / 청록 먹 #06707E). 학점·영어처럼 영역이 없는 칸은 먹색.
- **Error / Disabled:** 빨간 테두리 + 아래 13px 오류 문장(무엇이 틀렸고 어떻게 고칠지). 비활성은 반투명.
- **점수 칸:** 원점수는 84px 높이의 큰 칸(데스크톱은 라벨 왼쪽·숫자 오른쪽 36px, 휴대폰은 라벨 위·숫자 아래 30px, 단위 ‘/ 30’은 칸 안). 라벨 앞에 8px 영역색 점, 숫자는 영역 먹색. 정량 점수는 52px 칸에 ‘표준점수’·‘백분위’ 같은 접두와 ‘%’·‘/ 4.5’ 같은 단위를 칸 안에 붙이고 숫자는 가운데.

### Tables
- 12px/600 회색 머리글, 숫자 열 오른쪽 정렬, 행 48px, 1px 구분선, hover 시 아주 옅은 회색. 첫·끝 칸 여백 24px.
- 강조 행(현재 기준 학년도, 비교 중인 학교)은 옅은 감청 바탕. 결과 카드가 기준으로 삼은 학년도 옆에는 흰 바탕·감청 테두리의 ‘기준’ 꼬리표(20px, 12px/600)를 붙여 왜 강조됐는지 밝힌다.
- 언어이해·추리논증 열 묶음 머리 아래에는 두 열을 감싸는 2px 영역색 괄호(감청 / 청록). 휴대폰의 한 열짜리 머리는 영역색 점.
- 전체 환산표에서 내 원점수 행은 그 표의 영역색으로: 언어이해 옅은 감청 + 감청 숫자, 추리논증 옅은 청록 + 청록 먹 숫자.
- 신리트/구리트, 자체 환산점수 학교처럼 성격이 다른 묶음은 오목한 회색의 얇은 묶음 머리 행으로 나눈다.

### Badges
- 24px 높이, 6px 모서리, 12px/700. 지원권 4단: 안정(초록)·적정(감청)·도전(호박)·위험(회색), 판단 대기는 테두리만.
- 입시 판정 블록의 지원권 분포는 배지 대신 네 칸 막대(8px, 최대 240px, 칸 너비 = 학교 수, 칸 사이 2px)와 그 아래 색 점 범례(‘안정 13’처럼 이름 + 굵은 숫자). 막대는 장식이 아니라 25개교가 어떻게 나뉘는지의 그림이고, 숫자는 범례가 맡는다.

### Navigation
- **데스크톱:** 상단 바 안의 텍스트 탭(15px/600, 비활성 Ink Muted, 활성 Ink). 활성 탭 아래 2px 감청 밑줄이 원래 사이트의 탭 램프처럼 320ms(`--ease-out-soft`)에 미끄러져 옮겨 간다. 탭을 누르는 순간 96%로 눌린다. role=tablist, 화살표·Home·End 이동.
- **휴대폰:** 하단 탭 바, 아이콘(lucide, 22px) + 12px 라벨, 현재 위치는 감청. 현재 칸 위 가장자리의 28×3px 감청 램프가 탭을 바꿀 때 320ms에 미끄러져 옮겨 가고(원래 사이트의 탭 램프), 화면은 맨 위로 부드럽게 올라간다.

### 환산 결과 블록 (Signature)
계산 화면의 오른쪽 카드. 머리 줄 ‘환산 결과 · N학년도 기준’, 가운데 정렬된 56px 표점합(값이 바뀌면 원래 사이트와 같은 480ms easeOutCubic 카운트업, 빈 회색에서 먹색으로 220ms 색 전환, 모션 감소 시 즉시), 그 아래 1px 선과 3열 지표(영역색 점이 붙은 언어이해·추리논증, 추정 백분위), 맨 아래 전폭 감청 버튼 ‘이 점수로 25개교 환산하기’. 입력 전에는 회색 대시와 ‘두 영역 원점수를 입력하세요’.

입력 전에도 안내 줄과 버튼(비활성) 자리를 잡아 두어 카드 높이가 바뀌지 않는다. 점수를 치는 동안 왼쪽 입력칸이 위아래로 움직이면 안 된다.

### 기출문제 목록
신리트·구리트로 나누지 않고 최근 학년도부터(2026-12-24 운영자 요청). 컴퓨터·태블릿은 학년도별 카드(최소 240px, 자동 열): 학년도·문항 토론 줄, 영역마다 문제·정답 버튼 줄. 599px 이하 휴대폰은 한 학년도가 한 줄(52px), 버튼 테두리를 걷어 글자만 남긴다(누르는 칸 44px). 마크업은 하나, 배치만 `exams.css`에서 바뀐다.

### 정적 페이지 (학교·가이드·FAQ·학년도별 기출)
앱과 같은 토큰·상단 바·하단 탭·푸터를 쓴다. 스타일은 `src/styles/pages.css` 한 파일(배포 때 `/pages.css`로 묶임), 메뉴·푸터는 `tools/page-shell.mjs`가 48개 HTML에 채운다. 학교 페이지 틀은 `tools/gen_school_pages.py`. 고친 뒤 `npm run pages`. 메뉴는 `/#schools`처럼 앱의 탭을 바로 연다.

### 실전 타이머 (Signature)
계산 화면의 띠에서 학년도·영역을 고른다(영역 칸 안 왼쪽에 고른 영역의 색 점). 시작하면 화면 가운데(휴대폰은 아래 시트) 흰 집중 화면에 영역색 점이 붙은 라벨과 120px 시각이 뜨고 뒤쪽은 어두워져 조작되지 않는다. ‘작게 보기’나 바깥을 누르면 오른쪽 아래(휴대폰은 하단 탭 위) 먹색 막대로 접힌다. 종료하면 시각이 초록으로 바뀌고 ‘기록 입력’으로 풀이 기록에 넘어간다.

### Dialogs, toasts, confirm
- 대화상자: 흰 면 20px, float 그림자, 오른쪽 위 40px 닫기. 뒤 막은 180ms에 어두워지고, 대화상자는 98%에서 제 크기로 260ms(`--ease-dialog`). 599px 이하에서는 아래에서 올라오는 시트(위 모서리 20px, 하단 안전 영역 여백, 320ms).
- 토스트: 먹색 알약, 왼쪽 8px 상태 점, 하단 가운데(휴대폰은 하단 탭 위). 20px 아래에서 320ms에 올라오고, 사라질 때는 150ms에 20px 내려간다.
- 확인창: 400px, 취소(회색)·확인(감청) 또는 위험(빨강) 두 버튼이 반반. 뒤 막 150ms 페이드, 창은 94%에서 320ms에 커진다.

### Motion
움직임은 리디자인 전 라이브 사이트의 것을 그대로 잇는다(2026-11-23 운영자 요청 "원래 애니메이션은 최대한 살리자"). 모양은 새 디자인, 속도·곡선·순서는 원래 사이트.

- **토큰:** `--dur-1` 150ms(hover·칩·눌림) / `--dur-2` 220ms(기본 상태 변화) / `--dur-3` 320ms(탭 전환·카드·토스트 등장) / `--dur-4` 480ms(숫자·데이터 변화). 곡선은 `--ease-out` `cubic-bezier(0.32, 0.72, 0.27, 1)`(부드러운 도달), 등장용 `--ease-out-soft` `cubic-bezier(0.16, 1, 0.3, 1)`, 대화상자 `--ease-dialog` `cubic-bezier(0.2, 0.8, 0.2, 1)`. 튕기는 이징 없음.
- **처음 열 때:** 상단 바·본문·푸터가 320ms에 페이드(pageFadeIn).
- **탭 전환:** 새 화면이 8px 아래에서 320ms에 떠오른다(tabFadeIn). 밑줄·램프가 같은 속도로 미끄러진다.
- **펼침 판 (서명 동작):** 학년도 선택·학교 선택(학교별 환산·입시결과)·전체 환산표는 판이 260ms에 펼쳐지고(떠 있는 학년도 판은 위에서부터 열리고, 제자리 판은 아래 내용을 밀며), 안의 칩·항목이 16ms 간격(+60ms)으로 6px 아래·96%에서 차례로 떠오른다(촤르륵). 닫을 때는 칩이 먼저 140ms에 가라앉고 40ms 뒤 판이 220ms에 접힌다 — 여는 것보다 짧게. `useAnimatedDisclosure` / `useAnimatedToggle`가 닫힘 260ms 동안 판을 남겨 둔다.
- **막대:** 학교 카드·유형별 정답률·관리 진행 막대는 값이 바뀌면 320ms에 늘거나 준다(너비 대신 `clip-path`로, 다시 배치하지 않고).
- **비교:** 비교에 학교가 들어오면 그 열이 8px 아래에서 260ms에 떠오른다(admCardIn).
- **떠오름:** The Flat Desk Rule의 예외 참고. 학교 카드 2px, 버튼·관리 칸 1px, 마우스 입력에서만.
- **모션 감소:** 이동(미끄러짐·떠오름·눌림·확대)은 같은 이름의 페이드로 다시 정의해 바꾸고(`base.css` 끝), 차례 등장의 지연은 0으로, 램프는 미끄러지지 않고 새 자리에서 켜진다. 무엇이 바뀌었는지 알리는 페이드와 색 전환은 남긴다.

## Do's and Don'ts

### Do:
- **Do** 화면마다 채워진 감청 버튼은 하나만 둔다(The One Pen Rule).
- **Do** 언어이해·추리논증이 나오면 영역색을 붙인다 — 라벨 앞 점, 열 묶음 괄호, 막대, 입력 숫자(The Two Subjects Rule).
- **Do** 판정·결과·요약 블록(계산 결과, 입시 판정)은 가운데 정렬한다 — 운영자가 왼쪽 정렬을 두 번 되돌렸다.
- **Do** 설명은 짧은 라벨과 한 줄 메타로 끝낸다. 긴 안내는 ‘입력 방법 안내’처럼 접어 둔다.
- **Do** 신뢰해야 하는 숫자는 tabular-nums, 표에서는 오른쪽 정렬로 둔다.
- **Do** 새 색이 필요하면 먼저 `tokens.css`의 역할 토큰으로 표현할 수 있는지 확인하고, 새 값은 그 파일에만 추가한다.
- **Do** 빈 상태에는 무엇을 하면 채워지는지 한 문장으로 쓴다(‘원점수를 입력하면 선택한 학년도별 결과가 표시됩니다.’).
- **Do** 새 움직임을 넣으면 모션 감소용 페이드도 함께 넣는다.

### Don't:
- **Don't** 카드에 그림자를 주지 않는다. 그림자는 떠 있는 것(팝오버·대화상자·토스트·타이머)과 마우스를 올린 동안의 떠오름에만.
- **Don't** 원래 사이트에서 이어 온 움직임(탭 전환, 펼침 판의 차례 등장, 480ms 카운트업, 떠오름)의 속도·순서를 임의로 줄이거나 빼지 않는다. 바꾸려면 운영자에게 먼저 묻는다.
- **Don't** 그라데이션·펄스·유리 효과·장식용 칩을 넣지 않는다 — 2026-10 ‘AI 티’ 정리에서 걷어낸 것들이다.
- **Don't** 같은 숫자를 여러 벌의 표·카드로 반복하지 않는다. 한 정보는 한 곳에서, 폭에 따라 형태만 바꾼다.
- **Don't** 세리프 제목·모노 숫자 등 새 글꼴을 들이지 않는다(The One Family Rule).
- **Don't** 제목 위에 작은 라벨(키커)을 얹지 않는다. 메타는 제목 아래 한 줄로.
- **Don't** 별·×·▲ 같은 문자로 아이콘을 대신하지 않는다. 아이콘은 lucide 한 벌.
- **Don't** 한글에 11px 이하·자간 확대·대문자 변환·이탤릭을 쓰지 않는다.
- **Don't** 위험권을 빨강으로 칠하지 않는다. 빨강은 입력 오류와 ‘50%선 대비 −’ 숫자에만.
- **Don't** 청록을 버튼·링크·선택 상태·장식에 쓰지 않는다. 청록은 추리논증을 가리킬 때만 켠다.
- **Don't** 계산된 숫자(표준점수·합계·백분위)를 영역색으로 칠하지 않는다. 색은 표지에, 숫자는 먹에.
- **Don't** 학교 카드 막대(LEET·학점·영어)에 청록을 쓰지 않는다. 같은 화면의 추리논증 표지와 겹친다.
