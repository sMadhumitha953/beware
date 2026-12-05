import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const apiUrl = (env.VITE_API_URL ?? '').trim();

  // Guard production builds on Vercel: without a real backend URL the site would deploy
  // but every check would fail. Fail the build loudly instead.
  if (command === 'build' && env.VERCEL) {
    if (!apiUrl) {
      throw new Error(
        'VITE_API_URL is not set. In Vercel → Project (frontend) → Settings → Environment Variables, ' +
          'set VITE_API_URL to your backend URL, e.g. https://beware-api.vercel.app, then redeploy.',
      );
    }
    if (/localhost|127\.0\.0\.1/.test(apiUrl) || !apiUrl.startsWith('https://')) {
      throw new Error(`VITE_API_URL must be your deployed https backend URL, not "${apiUrl}".`);
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Local development only: /api requests are forwarded to the FastAPI backend.
      proxy: {
        '/api': { target: 'http://localhost:8000', changeOrigin: true },
      },
    },
  };
});
