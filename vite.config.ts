import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    {
      name: 'demo-rewrite-middleware',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ? req.url.split('?')[0] : '';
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

