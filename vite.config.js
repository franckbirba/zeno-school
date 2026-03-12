import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
      mangle: true,
    },
    cssMinify: true,
    sourcemap: false,
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      // Proxy pour DocuSeal API - Résout les problèmes CORS en dev
      '/api/docuseal': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/docuseal/, '/api'),
      },
    },
  },
})
