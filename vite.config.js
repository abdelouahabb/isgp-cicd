import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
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
          if (id.includes('/src/addendumDataFr.js') || id.includes('/src/onpremTutorialsFr.js')) {
            return 'addendum-data';
          }
          if (id.includes('/src/capstoneDataFr.js') || id.includes('/src/warRoomDataFr.js')) {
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
