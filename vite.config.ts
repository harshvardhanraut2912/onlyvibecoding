import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const APP_INDEX = '/demo/restaurant/index.html';

export default defineConfig({
  plugins: [
    {
      name: 'demo-rewrite-middleware',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = req.url ? req.url.split('?')[0] : '';
          const query = req.url && req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';

          // Restaurant subdomain (e.g. royalspice.localhost:5173) -> serve the restaurant app, not the vibecoding homepage.
          const host = (req.headers.host || '').split(':')[0].toLowerCase();
          const isRestaurantHost = host.endsWith('.localhost') && host.split('.')[0] !== 'www';
          const isInternal = url.startsWith('/api') || url.startsWith('/@') || url.startsWith('/node_modules') || url.startsWith('/__');
          if (isRestaurantHost && !isInternal) {
            const clean = decodeURIComponent(url);
            const inRoot = clean !== '/' && fs.existsSync(path.join(root, clean)) && fs.statSync(path.join(root, clean)).isFile();
            const inApp = clean !== '/' && fs.existsSync(path.join(root, 'demo/restaurant', clean)) && fs.statSync(path.join(root, 'demo/restaurant', clean)).isFile();
            if (inRoot) {
              // real static file (assets, icons...) -> leave as is
            } else if (inApp) {
              req.url = '/demo/restaurant' + clean + query;
            } else {
              req.url = APP_INDEX + query; // "/", /s/login, /s/manager, /u/... -> React app
            }
            return next();
          }

          // Xerox demo is a standalone static page (demo/xerox/index.html) -> must not fall into the restaurant React app.
          const lower = url.toLowerCase();
          if (lower === '/demo/xerox' || lower === '/demo/xerox/' || lower === '/demo/xerox/index.html') {
            req.url = '/demo/xerox/index.html' + query;
            return next();
          }
          if (lower.startsWith('/demo/xerox/')) {
            return next(); // vendor/pdf.min.js etc. served as real static files
          }

          if (url === '/demo' || url === '/demo/restaurant' || url.startsWith('/demo/')) {
            req.url = '/demo/restaurant/index.html';
          }
          next();
        });
      }
    }
  ],
  server: {
    port: 5173,
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: false
      }
    }
  }
});