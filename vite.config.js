import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { YEAR_RANGE, LATEST_YEAR } from './data/site.js';
import { buildPagesCss } from './tools/pages-css.mjs';

// LEET Calculator — React SPA (Vite)
// 정적 SEO 페이지(schools/, sitemap.xml 등)와 데이터/파비콘은 빌드 태스크에서 산출물로 복사한다.
// @tailwindcss/vite: shadcn/ui용 프리픽스 없는 Tailwind 처리(src/shadcn.css). 기존 tw: 프리픽스 site-tailwind.css와 공존.
export default defineConfig({
  plugins: [
    react(), tailwindcss(),
    {
      name: 'leet-year-metadata',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html
          .replaceAll('%LEET_YEAR_RANGE%', YEAR_RANGE)
          .replaceAll('%LEET_LATEST_YEAR%', String(LATEST_YEAR)),
      },
    },
    {
      // 정적 페이지의 /pages.css: 개발 서버에서는 요청 때마다 원본(src/styles)에서 만든다. 배포본은 copy-static.mjs.
      name: 'leet-pages-css',
      configureServer(server) {
        server.middlewares.use('/pages.css', async (_req, res, next) => {
          try {
            const css = await buildPagesCss();
            res.setHeader('Content-Type', 'text/css; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(css);
          } catch (err) { next(err); }
        });
      },
    },
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173, host: true },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
