# -*- coding: utf-8 -*-
"""
학교별 환산점수 정적 페이지 생성기.

data/schools.js 의 LAW_SCHOOLS 메타데이터와 ADMISSION_2026 입시결과를 그대로 옮겨와,
검색 유입용 정적 페이지(schools/<slug>/index.html) 25개 + 허브(schools/index.html)를
찍어내고 sitemap.xml 을 다시 생성한다.

data/schools.js 가 바뀌면 아래 SCHOOLS 표를 함께 갱신할 것. (Node 부재로 직접 import 대신 미러링)

실행:  npm run pages   (이 스크립트 + 메뉴·푸터를 채우는 tools/page-shell.mjs)
"""
import os
import html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://leet-calculator.site"
TODAY = "2026-08-02"
# 일괄 갱신(TODAY) 뒤에 내용을 따로 고친 쪽의 날짜. 다음 일괄 갱신 때 비운다.
UPDATED = {k: "2026-12-24" for k in ("/", "/schools/korea/", "/guide/standard-score/", "/guide/conversion-formulas/", "/faq/")}
FORMULA_YEAR = "2027"  # 반영비율·환산식 기준 학년도 (adm 필드는 별개로 실제 2026학년도 합격자 결과)

# ---------------------------------------------------------------------------
# 입력 데이터 (data/schools.js 미러)
# ---------------------------------------------------------------------------
# adm 필드: enrolled, leet(val,max,label,unit), leet75, leet25(opt), gpa(val,max,label,note),
#           eng(opt: val,max,label,note), ref(opt)
SCHOOLS = [
    {"name":"서울대","slug":"seoul","full":"서울대학교","group":"서울","ratio":30.0,
     "leetMax":60,"gpaMax":60,"engMax":None,"engType":"pf","totalMax":200,
     "note":"LEET는 백분위 기반 (표점 아님). 정성평가 80점은 별도.",
     "engPF":{"toeic":None,"teps":387,"toefl":107},
     "adm":{"enrolled":152,"leet":{"v":58.83,"max":60,"label":"LEET 환산","unit":"/ 60"},
            "leet75":58.33,"gpa":{"v":58.86,"max":60,"label":"학부 환산","unit":"/ 60"}}},
    {"name":"고려대","slug":"korea","full":"고려대학교","group":"서울","ratio":41.74,
     "leetMax":200,"gpaMax":150,"engMax":None,"engType":"pf","totalMax":500,
     "note":None,"engPF":{"toeic":815,"teps":316,"toefl":94},
     "adm":{"enrolled":124,"leet":{"v":140.9,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":137.8,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"96.8%"},
            "ref":"언어 백분위 50%=96.2, 추리 백분위 50%=97.3"}},
    {"name":"연세대","slug":"yonsei","full":"연세대학교","group":"서울","ratio":35.7,
     "leetMax":150,"gpaMax":150,"engMax":None,"engType":"pf","totalMax":400,
     "note":None,"engPF":{"toeic":850,"teps":338,"toefl":99},
     "adm":{"enrolled":132,"leet":{"v":140.70,"max":150,"label":"LEET 환산","unit":"/ 150"},
            "leet75":139.70,"gpa":{"v":148.40,"max":150,"label":"학부 환산","unit":"/ 150"}}},
    {"name":"성균관대","slug":"skku","full":"성균관대학교","group":"서울","ratio":35.3,
     "leetMax":30,"gpaMax":25,"engMax":None,"engType":"pf","totalMax":85,
     "note":None,"engPF":{"toeic":830,"teps":325,"toefl":96},
     "adm":{"enrolled":132,"leet":{"v":136.6,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":134.0,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"96.4%"}}},
    {"name":"한양대","slug":"hanyang","full":"한양대학교","group":"서울","ratio":50.0,
     "leetMax":40,"gpaMax":20,"engMax":None,"engType":"pf","totalMax":80,
     "note":"LEET 환산 분모(당해연도 언어·추리 표준점수 최상위 급간 상한)는 법학전문대학원협의회가 매년 시험 후 발표합니다. 2027학년도 값은 언어 71.5점, 추리 93.7점입니다.",
     "engPF":{"toeic":800,"teps":309,"toefl":91},
     "adm":{"enrolled":105,"leet":{"v":31.710,"max":40,"label":"LEET 환산","unit":"/ 40"},
            "leet75":31.070,"gpa":{"v":18.751,"max":20,"label":"학부 환산","unit":"/ 20"}}},
    {"name":"이화여대","slug":"ewha","full":"이화여자대학교","group":"서울","ratio":35.0,
     "leetMax":70,"gpaMax":40,"engMax":20,"engType":"score","totalMax":200,
     "note":None,"engPF":None,
     "adm":{"enrolled":106,"leet":{"v":62.33,"max":70,"label":"LEET 환산","unit":"/ 70"},
            "leet75":60.70,"gpa":{"v":38.14,"max":40,"label":"학부 환산","unit":"/ 40"},
            "eng":{"v":20,"max":20,"label":"영어 환산","unit":"/ 20"}}},
    {"name":"경희대","slug":"kyunghee","full":"경희대학교","group":"서울","ratio":55.0,
     "leetMax":100,"gpaMax":100,"engMax":None,"engType":"pf","totalMax":400,
     "note":None,"engPF":{"toeic":800,"teps":309,"toefl":90},
     "adm":{"enrolled":65,"leet":{"v":135.3,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":131.2,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"97.97%"}}},
    {"name":"한국외대","slug":"hufs","full":"한국외국어대학교","group":"서울","ratio":45.8,
     "leetMax":100,"gpaMax":100,"engMax":100,"engType":"score","totalMax":450,
     "note":None,"engPF":None,
     "adm":{"enrolled":55,"leet":{"v":131.8,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":128.8,"gpa":{"v":100,"max":100,"label":"학부 환산","unit":"/ 100","note":"GPA 4.0이상=100"},
            "eng":{"v":100,"max":100,"label":"영어 환산","unit":"/ 100"}}},
    {"name":"서강대","slug":"sogang","full":"서강대학교","group":"서울","ratio":50.0,
     "leetMax":30,"gpaMax":20,"engMax":None,"engType":"pf","totalMax":70,
     "note":None,"engPF":{"toeic":700,"teps":300,"toefl":79},
     "adm":{"enrolled":42,"leet":{"v":125.6,"max":None,"label":"LEET 가군 (표점합)","unit":""},
            "leet75":121.8,"gpa":{"v":None,"max":None,"label":"학점","unit":"","note":"93.8%"},
            "ref":"나군 LEET 50%=123.2 · 학점 나군 96.1%"}},
    {"name":"중앙대","slug":"cau","full":"중앙대학교","group":"서울","ratio":38.4,
     "leetMax":100,"gpaMax":100,"engMax":100,"engType":"score","totalMax":400,
     "note":None,"engPF":None,
     "adm":{"enrolled":55,"leet":{"v":99,"max":100,"label":"LEET 환산","unit":"/ 100"},
            "leet75":99,"gpa":{"v":100,"max":100,"label":"학부 환산","unit":"/ 100","note":"환산 만점 몰림, 변별력 낮음"},
            "eng":{"v":100,"max":100,"label":"영어 환산","unit":"/ 100"}}},
    {"name":"서울시립대","slug":"uos","full":"서울시립대학교","group":"서울","ratio":50.0,
     "leetMax":35,"gpaMax":15,"engMax":10,"engType":"score","totalMax":80,
     "note":None,"engPF":None,
     "adm":{"enrolled":55,"leet":{"v":132.0,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":128.2,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"97.4%"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"TOEIC 960"}}},
    {"name":"건국대","slug":"konkuk","full":"건국대학교","group":"서울","ratio":34.97,
     "leetMax":200,"gpaMax":200,"engMax":None,"engType":"pf","totalMax":600,
     "note":None,"engPF":{"toeic":800,"teps":310,"toefl":91},
     "adm":{"enrolled":44,"leet":{"v":129.7,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":131.9,"leet25":131.8,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"97.7%"},
            "ref":"언어 55.5 + 추리 74.2"}},
    {"name":"아주대","slug":"ajou","full":"아주대학교","group":"경기/인천","ratio":47.9,
     "leetMax":30,"gpaMax":20,"engMax":20,"engType":"score","totalMax":80,
     "note":None,"engPF":None,
     "adm":{"enrolled":55,"leet":{"v":134.0,"max":None,"label":"LEET 가군 (표점합)","unit":""},
            "leet75":129.7,"leet25":129.8,"gpa":{"v":None,"max":None,"label":"학점","unit":"","note":"97.8%"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"890"},
            "ref":"나군 LEET 50%=129.7 · 학점 나군 96.0% · 영어 나군 955"}},
    {"name":"인하대","slug":"inha","full":"인하대학교","group":"경기/인천","ratio":35.0,
     "leetMax":250,"gpaMax":200,"engMax":100,"engType":"score","totalMax":750,
     "note":None,"engPF":None,
     "adm":{"enrolled":54,"leet":{"v":125.2,"max":None,"label":"LEET 가군 (표점합)","unit":""},
            "leet75":122.9,"leet25":127.8,"gpa":{"v":None,"max":None,"label":"학점 GPA","unit":"","note":"4.01 / 4.5"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"970"},
            "ref":"나군 LEET 50%=125.5 · 학점 나군 4.23 · 영어 나군 975"}},
    {"name":"부산대","slug":"pusan","full":"부산대학교","group":"지방","ratio":40.0,
     "leetMax":30,"gpaMax":30,"engMax":None,"engType":"pf","totalMax":80,
     "note":None,"engPF":{"toeic":700,"teps":285,"toefl":80},
     "adm":{"enrolled":132,"leet":{"v":19.74,"max":30,"label":"LEET 가군 환산","unit":"/ 30"},
            "leet75":19.53,"leet25":20.15,"gpa":{"v":29.45,"max":30,"label":"학부 가군 환산","unit":"/ 30"},
            "ref":"나군 LEET 50%=19.67, 학점 50%=29.50"}},
    {"name":"경북대","slug":"knu","full":"경북대학교","group":"지방","ratio":46.4,
     "leetMax":150,"gpaMax":100,"engMax":None,"engType":"pf","totalMax":300,
     "note":"분모는 매년 협의회가 발표하는 언어/추리 표점 최상위 급간 상한의 합. 2027학년도 값은 71.5+93.7=165.2입니다.",
     "engPF":{"toeic":800,"teps":310,"toefl":91},
     "adm":{"enrolled":132,"leet":{"v":127.5,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":125.2,"leet25":129.7,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"96.7%"}}},
    {"name":"전남대","slug":"jnu","full":"전남대학교","group":"지방","ratio":42.6,
     "leetMax":150,"gpaMax":150,"engMax":None,"engType":"pf","totalMax":500,
     "note":None,"engPF":{"toeic":750,"teps":285,"toefl":85},
     "adm":{"enrolled":126,"leet":{"v":125.2,"max":None,"label":"LEET 나군 (표점합)","unit":""},
            "leet75":123.2,"leet25":127.5,"gpa":{"v":None,"max":None,"label":"학점","unit":"","note":"97.8%"},
            "ref":"가군일반 LEET 50%=125.5 · 학점 가군 97.0%"}},
    {"name":"전북대","slug":"jbnu","full":"전북대학교","group":"지방","ratio":53.3,
     "leetMax":40,"gpaMax":15,"engMax":None,"engType":"pf","totalMax":75,
     "note":"LEET 환산이 시그모이드 함수","engPF":{"toeic":700,"teps":265,"toefl":80},
     "adm":{"enrolled":88,"leet":{"v":123.1,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":122.6,"leet25":125.1,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"96.6%"}}},
    {"name":"충남대","slug":"cnu","full":"충남대학교","group":"지방","ratio":69.77,
     "leetMax":120,"gpaMax":100,"engMax":100,"engType":"score","totalMax":350,
     "note":None,"engPF":None,
     "adm":{"enrolled":110,"leet":{"v":66.24,"max":120,"label":"LEET 환산","unit":"/ 120"},
            "leet75":64.63,"leet25":67.78,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"98.1%"},
            "eng":{"v":100,"max":100,"label":"영어 환산","unit":"/ 100"}}},
    {"name":"충북대","slug":"cbnu","full":"충북대학교","group":"지방","ratio":89.3,
     "leetMax":200,"gpaMax":100,"engMax":None,"engType":"pf","totalMax":330,
     "note":"학부 백분율 81.00 미만 지원 불가","engPF":{"toeic":750,"teps":286,"toefl":85},
     "adm":{"enrolled":77,"leet":{"v":168.61,"max":200,"label":"LEET 환산","unit":"/ 200"},
            "leet75":167.75,"leet25":171.47,"gpa":{"v":None,"max":None,"label":"학부","unit":"","note":"98.0%"}}},
    {"name":"강원대","slug":"kangwon","full":"강원대학교","group":"지방","ratio":44.0,
     "leetMax":150,"gpaMax":100,"engMax":None,"engType":"pf","totalMax":350,
     "note":None,"engPF":{"toeic":720,"teps":272,"toefl":81},
     "adm":{"enrolled":41,"leet":{"v":125.4,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":125.0,"leet25":127.4,"gpa":{"v":None,"max":None,"label":"학점","unit":"","note":"95.9%"}}},
    {"name":"제주대","slug":"jeju","full":"제주대학교","group":"지방","ratio":66.7,
     "leetMax":40,"gpaMax":20,"engMax":None,"engType":"pf","totalMax":60,
     "note":None,"engPF":{"toeic":710,"teps":268,"toefl":80},
     "adm":{"enrolled":44,"leet":{"v":25.096,"max":40,"label":"LEET 가군 환산","unit":"/ 40"},
            "leet75":24.744,"leet25":25.496,"gpa":{"v":19.220,"max":20,"label":"학부 가군 환산","unit":"/ 20"},
            "ref":"나군 LEET 50%=25.096, 학점 50%=19.219"}},
    {"name":"동아대","slug":"donga","full":"동아대학교","group":"지방","ratio":51.3,
     "leetMax":300,"gpaMax":100,"engMax":200,"engType":"score","totalMax":800,
     "note":"영어 명목 200점이지만 실질 0점 (사실상 P/F)","engPF":None,
     "adm":{"enrolled":86,"leet":{"v":120.9,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":118.5,"leet25":123.5,"gpa":{"v":None,"max":None,"label":"학부 GPA","unit":"","note":"4.03 / 4.5"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"TOEIC 900"}}},
    {"name":"원광대","slug":"wonkwang","full":"원광대학교","group":"지방","ratio":54.5,
     "leetMax":40,"gpaMax":20,"engMax":20,"engType":"score","totalMax":100,
     "note":None,"engPF":None,
     "adm":{"enrolled":62,"leet":{"v":116.2,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":112.0,"leet25":120.4,"gpa":{"v":None,"max":None,"label":"학부 GPA","unit":"","note":"4.12 / 4.5"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"TOEIC 935"}}},
    {"name":"영남대","slug":"yeungnam","full":"영남대학교","group":"지방","ratio":58.8,
     "leetMax":300,"gpaMax":100,"engMax":100,"engType":"score","totalMax":700,
     "note":None,"engPF":None,
     "adm":{"enrolled":76,"leet":{"v":120.5,"max":None,"label":"LEET (표점합)","unit":""},
            "leet75":116.2,"leet25":122.8,"gpa":{"v":None,"max":None,"label":"학부 GPA","unit":"","note":"4.18 / 4.5"},
            "eng":{"v":None,"max":None,"label":"영어","unit":"","note":"TOEIC 965"}}},
]

GROUP_ORDER = ["서울", "경기/인천", "지방"]

# 스타일은 앱과 함께 쓰는 /pages.css(src/styles/pages.css), 메뉴·푸터는 tools/page-shell.mjs가 표시 사이를 채운다.
HEAD_ASSETS = """<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css" />
<link rel="stylesheet" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css" media="print" onload="this.media='all'" />
<noscript><link rel="stylesheet" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css" /></noscript>
<meta name="theme-color" content="#1D3F8F" />
<link rel="stylesheet" href="/pages.css" />"""
SHELL_TOP = "<!--shell:top schools--><!--/shell:top-->"
SHELL_BOTTOM = "<!--shell:bottom schools--><!--/shell:bottom-->"
# lucide arrow-right
ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>'


def esc(s):
    return html.escape(str(s), quote=True)


def fmt(v):
    """숫자 표시: 정수면 정수로, 소수면 불필요한 0 제거."""
    if v is None:
        return "—"
    if isinstance(v, float):
        if v == int(v):
            return str(int(v))
        return ("%.3f" % v).rstrip("0").rstrip(".")
    return str(v)


def disp(v, unit):
    """값 + 단위(예 '/ 60')를 보기 좋게 결합. 단위 없으면 값만."""
    if unit:
        return (fmt(v) + " " + unit).strip()
    return fmt(v)


def eng_text(s):
    """영어 반영 방식 문장."""
    if s["engType"] == "score":
        mx = s["engMax"]
        if s["name"] == "동아대":
            return "공인영어를 명목상 점수로 반영하지만 실질 변별력은 거의 없습니다(사실상 P/F)."
        return f"공인영어를 <strong>{mx}점 만점</strong>으로 점수 반영합니다."
    pf = s.get("engPF") or {}
    parts = []
    if pf.get("toeic"):
        parts.append(f"TOEIC {pf['toeic']}")
    if pf.get("teps"):
        parts.append(f"TEPS {pf['teps']}")
    if pf.get("toefl"):
        parts.append(f"TOEFL {pf['toefl']}")
    crit = " · ".join(parts)
    if crit:
        return f"공인영어는 <strong>P/F(통과/미달)</strong> 방식이며, {crit} 이상이면 통과입니다."
    return "공인영어는 P/F(통과/미달) 방식입니다."


def leet_method_text(s):
    label = s["adm"]["leet"]["label"]
    if s["name"] == "서울대":
        base = "서울대는 LEET를 표준점수가 아닌 <strong>백분위</strong>로 반영합니다(언어이해 40% + 추리논증 60% 가중)."
    elif s["name"] == "고려대":
        base = "고려대는 LEET를 표준점수가 아닌 <strong>백분위</strong>로 반영합니다. 언어이해·추리논증 백분위를 각각 모집요강 환산표에 대입해 더합니다(언어이해 80점 + 추리논증 120점, 만점 200점)."
    elif "표점합" in label:
        if s["leetMax"]:
            base = f"언어이해·추리논증 <strong>표준점수의 합(표점합)</strong>을 환산표에 대입해 LEET 환산점수(만점 {s['leetMax']}점)를 산출합니다."
        else:
            base = "언어이해·추리논증 <strong>표준점수의 합(표점합)</strong>을 그대로 반영하거나 환산표에 대입합니다."
    else:
        base = f"언어이해·추리논증 표준점수를 모집요강 환산식에 대입해 LEET 환산점수(만점 {s['leetMax']}점)를 산출합니다."
    return base


def page_html(s, others_same_group):
    name, full, slug = s["name"], s["full"], s["slug"]
    adm = s["adm"]
    leet = adm["leet"]
    ratio = fmt(s["ratio"])
    title = f"{name} 로스쿨 LEET 환산점수·커트라인 ({FORMULA_YEAR}학년도) · LEET 표준점수 계산기"
    desc = (f"{full} 법학전문대학원의 LEET 반영 비율 {ratio}%, 환산 방식, "
            f"2026학년도 합격자 LEET 커트라인(상위 50% {disp(leet['v'], leet['unit'])}), "
            f"학점·영어 반영까지 한 페이지에 정리.")
    keywords = (f"{name} 로스쿨,{name} 환산점수,{name} 로스쿨 커트라인,{full} 법학전문대학원,"
                f"{name} LEET,{name} 로스쿨 입결,로스쿨 환산점수,LEET 환산")
    url = f"{SITE}/schools/{slug}/"
    updated = UPDATED.get(f"/schools/{slug}/", TODAY)

    # 핵심 지표 카드
    leet50_disp = f'{fmt(leet["v"])}<span class="unit">{esc(leet["unit"])}</span>' if leet["unit"] else fmt(leet["v"])
    stats = f"""
      <dl class="card metrics doc-stats">
        <div class="metric"><dt class="metric-label">LEET 반영 비율</dt><dd class="metric-value">{ratio}<span class="unit">%</span></dd></div>
        <div class="metric"><dt class="metric-label">2026 등록 인원</dt><dd class="metric-value">{adm['enrolled']}<span class="unit">명</span></dd></div>
        <div class="metric"><dt class="metric-label">LEET 상위 50% (중위)</dt><dd class="metric-value">{leet50_disp}</dd></div>
      </dl>"""

    # 입시결과 테이블
    rows = []
    rows.append(f'<tr><th scope="row">등록 인원</th><td class="num">{adm["enrolled"]}명</td></tr>')
    rows.append(f'<tr><th scope="row">{esc(leet["label"])} · 상위 50%</th><td class="num">{esc(disp(leet["v"], leet["unit"]))}</td></tr>')
    if adm.get("leet25") is not None:
        rows.append(f'<tr><th scope="row">LEET · 상위 25%</th><td class="num">{esc(disp(adm["leet25"], leet["unit"]))}</td></tr>')
    if adm.get("leet75") is not None:
        rows.append(f'<tr><th scope="row">LEET · 상위 75%</th><td class="num">{esc(disp(adm["leet75"], leet["unit"]))}</td></tr>')
    g = adm["gpa"]
    gpa_val = (esc(disp(g["v"], g["unit"])) if g["v"] is not None else esc(g.get("note", "—")))
    rows.append(f'<tr><th scope="row">{esc(g["label"])} · 상위 50%</th><td class="num">{gpa_val}</td></tr>')
    if adm.get("eng"):
        e = adm["eng"]
        eng_val = (esc(disp(e["v"], e["unit"])) if e["v"] is not None else esc(e.get("note", "—")))
        rows.append(f'<tr><th scope="row">{esc(e["label"])} · 상위 50%</th><td class="num">{eng_val}</td></tr>')
    adm_table = '<table class="table"><tbody>' + "".join(rows) + "</tbody></table>"
    ref_html = f'<p class="source">참고: {esc(adm["ref"])}</p>' if adm.get("ref") else ""

    note_html = ""
    if s.get("note"):
        note_html = f'<div class="callout"><div class="callout-label">참고</div><p>{esc(s["note"])}</p></div>'

    # 관련 학교 칩
    chips = "".join(
        f'<a class="chip" href="/schools/{o["slug"]}/">{esc(o["name"])} 로스쿨</a>'
        for o in others_same_group
    )

    # FAQ
    faq_q1 = f"{name} 로스쿨은 LEET를 어떻게 반영하나요?"
    faq_a1 = f'{leet_method_text(s)} 정량 전형에서 LEET가 차지하는 비중은 약 {ratio}%입니다.'
    faq_q2 = f"2026학년도 {name} 로스쿨 LEET 커트라인은 얼마였나요?"
    faq_a2 = (f'2026학년도 합격자 상위 50%(중위) 기준 {esc(leet["label"])} 점수는 {esc(disp(leet["v"], leet["unit"]))}, '
              f'등록 인원은 {adm["enrolled"]}명이었습니다. 상위 75% 기준은 {esc(disp(adm.get("leet75"), leet["unit"]))}입니다.')
    faq_q3 = f"{name} 로스쿨 공인영어 기준은 어떻게 되나요?"
    faq_a3 = eng_text(s)
    faq_plain_a1 = re.sub("<[^>]+>", "", faq_a1)
    faq_plain_a2 = re.sub("<[^>]+>", "", faq_a2)
    faq_plain_a3 = re.sub("<[^>]+>", "", faq_a3)

    faq_ld = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": faq_q1, "acceptedAnswer": {"@type": "Answer", "text": faq_plain_a1}},
            {"@type": "Question", "name": faq_q2, "acceptedAnswer": {"@type": "Answer", "text": faq_plain_a2}},
            {"@type": "Question", "name": faq_q3, "acceptedAnswer": {"@type": "Answer", "text": faq_plain_a3}},
        ],
    }
    breadcrumb_ld = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "LEET 표준점수 계산기", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "학교별 환산점수", "item": SITE + "/schools/"},
            {"@type": "ListItem", "position": 3, "name": f"{name} 로스쿨", "item": url},
        ],
    }
    article_ld = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": f"{name} 로스쿨 LEET 환산점수·커트라인 ({FORMULA_YEAR}학년도)",
        "description": desc, "datePublished": "2026-05-30", "dateModified": updated,
        "author": {"@type": "Organization", "name": "LEET 표준점수 계산기"},
        "publisher": {"@type": "Organization", "name": "LEET 표준점수 계산기", "url": SITE + "/"},
        "mainEntityOfPage": url, "image": SITE + "/og-image.png", "inLanguage": "ko",
    }

    import json
    ld_blocks = "\n".join(
        '<script type="application/ld+json">' + json.dumps(b, ensure_ascii=False) + "</script>"
        for b in (article_ld, faq_ld, breadcrumb_ld)
    )

    method_intro = leet_method_text(s)
    eng_intro = eng_text(s)
    gpa_max_txt = f'학부 성적(학점)은 {s["gpaMax"]}점 만점으로 반영합니다.'

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}" />
<meta name="keywords" content="{esc(keywords)}" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="{url}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="{esc(name)} 로스쿨 LEET 환산점수·커트라인 ({FORMULA_YEAR})" />
<meta property="og:description" content="{esc(desc)}" />
<meta property="og:url" content="{url}" />
<meta property="og:site_name" content="LEET 표준점수 계산기" />
<meta property="og:locale" content="ko_KR" />
<meta property="og:image" content="{SITE}/og-image.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{esc(name)} 로스쿨 LEET 환산점수·커트라인 ({FORMULA_YEAR})" />
<meta name="twitter:description" content="{esc(desc)}" />
<meta name="twitter:image" content="{SITE}/og-image.png" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png" />
{ld_blocks}
{HEAD_ASSETS}
</head>
<body>
{SHELL_TOP}
<main class="app-main" id="main" tabindex="-1">
  <nav class="crumbs" aria-label="현재 위치"><a href="/">계산기</a><a href="/schools/">학교별 환산점수</a><span aria-current="page">{esc(name)} 로스쿨</span></nav>
  <div class="page-head">
    <div>
      <h1 class="page-title">{esc(name)} 로스쿨 LEET 환산점수 · 커트라인</h1>
      <p class="page-lede">{esc(full)} 법학전문대학원의 1단계(정량) 전형에서 LEET·학점·영어가 어떻게 환산되는지, 그리고 2026학년도 합격자 점수가 어디서 형성됐는지 정리했습니다.</p>
      <p class="page-meta">{FORMULA_YEAR}학년도 · {esc(s["group"])} 권역 · 최종 업데이트: {updated}</p>
    </div>
  </div>
  <div class="doc">
    <div class="doc-main stack">{stats}
      <section class="card doc-section">
        <h2>{esc(name)} 로스쿨 환산 방식</h2>
        <div class="prose">
          <p>{method_intro}</p>
          <p>{gpa_max_txt} {eng_intro}</p>
          <p>정량 전형 총점은 <strong>{s["totalMax"]}점 만점</strong>이며, 이 중 LEET 비중이 약 <strong>{ratio}%</strong>로 가장 큰 축을 차지합니다. (실제 합격은 1단계 정량 통과 후 서류·면접 등 정성평가가 더해져 결정됩니다.)</p>
          {note_html}
        </div>
      </section>
      <section class="card doc-section">
        <h2>2026학년도 {esc(name)} 로스쿨 입시결과</h2>
        <div class="prose">
          <p>2026학년도 합격자 상위 50%(중위값) 기준입니다. 본인 점수와 비교하려면 메인 계산기의 ‘학교별 환산점수’·‘입시결과 비교’ 탭을 이용하세요.</p>
          {adm_table}
          {ref_html}
        </div>
      </section>
      <section class="card doc-section">
        <h2>자주 묻는 질문</h2>
        <div class="prose">
          <div class="qa"><h3 class="qa-q">{esc(faq_q1)}</h3><p class="qa-a">{faq_a1}</p></div>
          <div class="qa"><h3 class="qa-q">{esc(faq_q2)}</h3><p class="qa-a">{faq_a2}</p></div>
          <div class="qa"><h3 class="qa-q">{esc(faq_q3)}</h3><p class="qa-a">{faq_a3}</p></div>
        </div>
      </section>
      <p class="source">본 페이지는 {esc(full)} {FORMULA_YEAR}학년도 모집요강과 2026학년도 공개 입시결과를 기반으로 작성되었습니다. 정확한 기준은 해당 학교 입학처 공식 자료를 확인하세요.</p>
    </div>
    <aside class="doc-side stack">
      <section class="card doc-cta">
        <h2 class="card-title">내 점수로 {esc(name)} 환산점수 계산하기</h2>
        <p>LEET 표준점수·학점·영어를 입력하면 {esc(name)}를 포함한 25개 로스쿨 환산점수가 한 번에 계산됩니다.</p>
        <a class="btn btn-primary btn-lg btn-block" href="/#schools">계산기로 이동{ARROW}</a>
      </section>
      <nav class="card" aria-label="같은 권역 로스쿨">
        <h2 class="card-title">같은 권역 로스쿨</h2>
        <div class="chip-row side-chips">{chips}</div>
      </nav>
      <nav class="card" aria-label="함께 볼 페이지">
        <ul class="doc-links is-bare">
          <li><a href="/schools/">전체 25개 로스쿨 환산점수 보기</a></li>
          <li><a href="/guide/conversion-formulas/">환산식 총정리 가이드</a></li>
        </ul>
      </nav>
    </aside>
  </div>
</main>
{SHELL_BOTTOM}
</body>
</html>
"""


def hub_html():
    title = f"로스쿨 환산점수·커트라인 25개교 정리 ({FORMULA_YEAR}) · LEET 표준점수 계산기"
    desc = ("전국 25개 로스쿨(법학전문대학원)의 LEET 반영 비율, 환산 방식, 2026학년도 합격자 "
            "커트라인을 학교별로 정리했습니다. 서울대·고려대·연세대부터 지방 로스쿨까지.")
    url = f"{SITE}/schools/"
    def group_card(grp):
        rows = "".join(
            f'<tr><th scope="row"><a href="/schools/{s["slug"]}/">{esc(s["name"])} 로스쿨</a></th>'
            f'<td class="num">{fmt(s["ratio"])}%</td>'
            f'<td class="num">{esc(disp(s["adm"]["leet"]["v"], s["adm"]["leet"]["unit"]))}</td></tr>'
            for s in SCHOOLS if s["group"] == grp
        )
        return (f'<section class="card"><div class="card-head"><h2 class="card-title">{esc(grp)}</h2></div>'
                f'<table class="table hub-table"><thead><tr><th scope="col">학교</th>'
                f'<th scope="col" class="num">LEET 반영</th><th scope="col" class="num">50%선</th></tr></thead>'
                f'<tbody>{rows}</tbody></table></section>')
    # 넓은 화면은 두 단: 서울 / 경기·인천 + 지방
    columns = "".join(
        f'<div class="stack">{"".join(group_card(g) for g in col)}</div>' for col in (GROUP_ORDER[:1], GROUP_ORDER[1:])
    )
    import json
    breadcrumb_ld = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "LEET 표준점수 계산기", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "학교별 환산점수", "item": url},
        ],
    }
    item_ld = {
        "@context": "https://schema.org", "@type": "ItemList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": f'{s["name"]} 로스쿨',
             "url": f'{SITE}/schools/{s["slug"]}/'}
            for i, s in enumerate(SCHOOLS)
        ],
    }
    ld = "\n".join('<script type="application/ld+json">' + json.dumps(b, ensure_ascii=False) + "</script>"
                   for b in (breadcrumb_ld, item_ld))
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}" />
<meta name="keywords" content="로스쿨 환산점수,로스쿨 커트라인,로스쿨 입결,LEET 환산,법학전문대학원 환산점수,로스쿨 순위" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="{url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="로스쿨 환산점수·커트라인 25개교 정리 ({FORMULA_YEAR})" />
<meta property="og:description" content="{esc(desc)}" />
<meta property="og:url" content="{url}" />
<meta property="og:site_name" content="LEET 표준점수 계산기" />
<meta property="og:locale" content="ko_KR" />
<meta property="og:image" content="{SITE}/og-image.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="{SITE}/og-image.png" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png" />
{ld}
{HEAD_ASSETS}
</head>
<body>
{SHELL_TOP}
<main class="app-main" id="main" tabindex="-1">
  <div class="page-head">
    <div>
      <h1 class="page-title">전국 25개 로스쿨 환산점수 · 커트라인</h1>
      <p class="page-lede">학교마다 LEET를 반영하는 방식과 비중이 다릅니다. 지원할 로스쿨을 골라 환산 방식과 2026학년도 합격자 커트라인을 확인하세요.</p>
      <p class="page-meta">로스쿨 환산점수 · {FORMULA_YEAR}학년도</p>
    </div>
  </div>
  <div class="notice notice-accent">
    <div class="notice-copy"><p class="notice-title">내 점수로 25개 학교 한 번에 비교</p><p class="notice-text">LEET 표준점수·학점·영어를 입력하면 모든 로스쿨 환산점수가 자동 계산됩니다.</p></div>
    <a class="btn btn-primary" href="/#schools">계산기로 이동{ARROW}</a>
  </div>
  <div class="hub">{columns}</div>
  <p class="source">{FORMULA_YEAR}학년도 모집요강과 2026학년도 공개 입시결과 기반. 정확한 기준은 각 학교 입학처 공식 자료를 확인하세요.</p>
</main>
{SHELL_BOTTOM}
</body>
</html>
"""


def build_sitemap():
    urls = []
    def add(loc, freq, pri):
        mod = UPDATED.get(loc.removeprefix(SITE), TODAY)
        urls.append(f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{mod}</lastmod>\n    <changefreq>{freq}</changefreq>\n    <priority>{pri}</priority>\n  </url>")
    add(f"{SITE}/", "weekly", "1.0")
    add(f"{SITE}/schools/", "monthly", "0.9")
    for s in SCHOOLS:
        add(f"{SITE}/schools/{s['slug']}/", "monthly", "0.8")
    add(f"{SITE}/guide/standard-score/", "monthly", "0.8")
    add(f"{SITE}/guide/conversion-formulas/", "monthly", "0.8")
    add(f"{SITE}/faq/", "monthly", "0.8")
    for y in range(2009, 2028):
        add(f"{SITE}/exams/{y}/", "yearly", "0.6")
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n"


import re  # noqa: E402 (leet_method 등에서 사용)


def main():
    n = 0
    for s in SCHOOLS:
        others = [o for o in SCHOOLS if o["group"] == s["group"] and o["slug"] != s["slug"]]
        out_dir = os.path.join(ROOT, "schools", s["slug"])
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page_html(s, others))
        n += 1
    with open(os.path.join(ROOT, "schools", "index.html"), "w", encoding="utf-8") as f:
        f.write(hub_html())
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(build_sitemap())
    print(f"생성 완료: 학교 페이지 {n}개 + 허브 1개 + sitemap.xml")


if __name__ == "__main__":
    main()
