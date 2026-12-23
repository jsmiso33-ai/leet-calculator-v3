// 정적 페이지(schools·guide·faq·exams)가 함께 쓰는 /pages.css를 앱과 같은 스타일 원본에서 만든다.
// 개발 서버는 vite.config.js가 요청 때마다, 배포 빌드는 copy-static.mjs가 dist/pages.css로 쓴다.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

export async function buildPagesCss() {
  const result = await build({
    entryPoints: [fileURLToPath(new URL('../src/styles/pages.css', import.meta.url))],
    bundle: true,
    minify: true,
    write: false,
    charset: 'utf8',
  });
  return result.outputFiles[0].text;
}
