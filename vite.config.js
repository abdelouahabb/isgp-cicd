import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const INLINE_SVG_FAVICON_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='4' fill='%230969da'/%3E%3Cpath d='M7 8l4 4-4 4m6 0h4' stroke='%23fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E";

function inlineFaviconPlugin() {
  return {
    name: 'bootcamp-inline-svg-favicon',
    transformIndexHtml(html) {
      if (/<link\s+[^>]*rel=["'](?:shortcut\s+)?icon["']/i.test(html)) {
        return html;
      }
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'icon',
            type: 'image/svg+xml',
            href: INLINE_SVG_FAVICON_DATA_URI,
          },
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), inlineFaviconPlugin()],
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons-vendor';
          }
          if (id.includes('/src/curriculumFr.js')) {
            return 'curriculum-data';
          }
          if (id.includes('/src/practicalDataFr.js') || id.includes('/src/quizDataFr.js')) {
            return 'labs-quiz-data';
          }
          if (
            id.includes('/src/addendumDataFr.js') ||
            id.includes('/src/onpremTutorialsFr.js') ||
            id.includes('/src/iacSqlDataFr.js')
          ) {
            return 'addendum-data';
          }
          if (
            id.includes('/src/capstoneDataFr.js') ||
            id.includes('/src/warRoomDataFr.js') ||
            id.includes('/src/oralTrainerDataFr.js')
          ) {
            return 'capstone-warroom-data';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
});
