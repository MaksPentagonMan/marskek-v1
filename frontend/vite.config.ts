import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

process.loadEnvFile(new URL('../.env', import.meta.url));
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.FRONTEND_PORT),
    proxy: {
      '/api': `http://127.0.0.1:${process.env.BACKEND_PORT}`,
    },
  },
});
