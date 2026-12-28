import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'portfolio-sharing',
    transformIndexHtml(html) {
      const host = process.env.VERCEL_ENV === 'production' ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
      const site = process.env.VITE_SITE_URL || (host ? 'https://' + host : '');
      return html.replaceAll('__SITE__', site.replace(/\/$/, ''));
    },
  }],
})
