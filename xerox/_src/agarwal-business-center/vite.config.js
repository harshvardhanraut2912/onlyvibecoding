import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: '/xerox/demo/agarwal-business-center/',
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../../_shared'),
      '@': path.resolve(__dirname, './src'),
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
      'pdfjs-dist': path.resolve(__dirname, 'node_modules/pdfjs-dist/build/pdf.mjs'),
      'pdf-lib': path.resolve(__dirname, 'node_modules/pdf-lib'),
      'canvas-confetti': path.resolve(__dirname, 'node_modules/canvas-confetti'),
      'react': path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
      'react-router-dom': path.resolve(__dirname, 'node_modules/react-router-dom')
    }
  },
  build: {
    outDir: '../../demo/agarwal-business-center',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000
  }
});
