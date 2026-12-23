// 정적 페이지의 상단 바·하단 탭 바·푸터를 앱과 같게 채운다.
// 각 HTML의 <!--shell:top 탭id--> … <!--/shell:top-->, <!--shell:bottom 탭id--> … <!--/shell:bottom--> 사이를 다시 쓴다.
// 메뉴나 푸터를 바꾸면: node tools/page-shell.mjs   (학교 페이지까지 다시 만들려면: npm run pages)
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Calculator, ChartColumn, FileText, NotebookPen, School } from 'lucide-react';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// 앱의 탭 순서(src/App.jsx)와 아이콘(src/components/TabNav.jsx). /#id는 AppContext가 읽어 그 탭을 연다.
const TABS = [
  { id: 'calc', label: '계산기', href: '/', Icon: Calculator },
  { id: 'exams', label: '기출문제', href: '/#exams', Icon: FileText },
  { id: 'log', label: '풀이 기록', href: '/#log', Icon: NotebookPen },
  { id: 'schools', label: '학교별 환산', href: '/#schools', Icon: School },
  { id: 'admission', label: '입시결과', href: '/#admission', Icon: ChartColumn },
];
const icon = (Icon) => renderToStaticMarkup(createElement(Icon, { 'aria-hidden': true }));

function top(active) {
  const links = TABS.map((t) => `      <a class="top-tab" href="${t.href}"${t.id === active ? ' aria-current="true"' : ''}>${t.label}</a>`).join('\n');
  return `<a class="skip-link" href="#main">본문으로 건너뛰기</a>
<header class="app-header">
  <div class="app-header-inner">
    <a class="brand" href="/"><span class="brand-mark" aria-hidden="true">L</span><span>LEET 표준점수 계산기</span></a>
    <nav class="top-tabs" aria-label="메뉴">
${links}
    </nav>
  </div>
</header>`;
}

function bottom(active) {
  const links = TABS.map((t) => `  <a class="bottom-nav-item" href="${t.href}"${t.id === active ? ' aria-current="true"' : ''}>${icon(t.Icon)}<span>${t.label}</span></a>`).join('\n');
  return `<footer class="app-footer">
  <div class="footer-inner">
    <nav class="footer-links" aria-label="가이드">
      <strong>가이드</strong>
      <a href="/guide/standard-score/">LEET 표준점수 계산법 정리</a>
      <a href="/guide/conversion-formulas/">25개 로스쿨 환산식 정리</a>
      <a href="/schools/">학교별 환산점수·커트라인</a>
      <a href="/faq/">자주 묻는 질문</a>
    </nav>
    <p class="footer-legal"><span>LEET 표준점수 계산기 · 개인이 운영하는 무료 서비스</span></p>
  </div>
</footer>
<nav class="bottom-nav" aria-label="메뉴" style="--n:${TABS.length}">
${links}
</nav>`;
}

const RENDER = { top, bottom };

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

let count = 0;
for (const dir of ['schools', 'guide', 'faq', 'exams']) {
  for await (const path of htmlFiles(resolve(root, dir))) {
    const html = await readFile(path, 'utf8');
    let found = 0;
    const next = html.replace(/<!--shell:(top|bottom) ?(\w*)-->[\s\S]*?<!--\/shell:\1-->/g, (_, part, active) => {
      found++;
      const open = `<!--shell:${part}${active ? ' ' + active : ''}-->`;
      const block = `${open}\n${RENDER[part](active)}\n<!--/shell:${part}-->`;
      return html.includes('\r\n') ? block.replaceAll('\n', '\r\n') : block;
    });
    if (found !== 2) throw new Error(`${path}: shell 표시가 ${found}개입니다(top·bottom 하나씩 필요).`);
    if (next !== html) await writeFile(path, next, 'utf8');
    count++;
  }
}
console.log(`[page-shell] 정적 페이지 ${count}개의 메뉴·푸터를 맞췄습니다.`);
