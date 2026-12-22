import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Gom toàn bộ React thành một file app.js đặt trong project Web Forms
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../AHTech.Web/Scripts/app',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main.jsx',
      output: { entryFileNames: 'app.js' },
    },
  },
});
