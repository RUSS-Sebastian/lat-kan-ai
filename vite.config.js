import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for lightweight mobile-first static SPA + Vercel /api proxy compatibility
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
