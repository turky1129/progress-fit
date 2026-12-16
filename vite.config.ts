import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages: https://turky1129.github.io/progress-fit/
export default defineConfig({
  base: '/progress-fit/',
  plugins: [react()],
});
