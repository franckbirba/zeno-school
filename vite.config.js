import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Portal subdomains — when detected, skip Astro landing and redirect to React SPA
const PORTAL_SUBDOMAINS = ['etudiant', 'parent', 'alumni', 'partenaire', 'candidat', 'staff']

function isPortalSubdomain(host) {
  if (!host) return false
  const hostname = host.split(':')[0] // strip port
  const subdomain = hostname.split('.')[0]
  return PORTAL_SUBDOMAINS.includes(subdomain)
}

// Plugin: serve the Astro-built landing page at / in dev mode
// On portal subdomains (etudiant.localhost, etc.), redirect to /app/ instead
function landingPagePlugin() {
  const landingDist = resolve(__dirname, 'landing/dist')

  const mimeTypes = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
    gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon',
    webmanifest: 'application/manifest+json', json: 'application/json',
    html: 'text/html; charset=utf-8', md: 'text/plain; charset=utf-8',
    txt: 'text/plain; charset=utf-8', css: 'text/css', js: 'application/javascript',
    woff: 'font/woff', woff2: 'font/woff2',
  }

  function tryServeFile(req, res, filePath) {
    if (existsSync(filePath)) {
      const ext = filePath.split('.').pop()
      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream')
      res.end(readFileSync(filePath))
      return true
    }
    return false
  }

  return {
    name: 'landing-page',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0] // strip query params

        // Skip /app/ routes — let Vite handle the React SPA
        if (url.startsWith('/app') || url.startsWith('/src') || url.startsWith('/@') || url.startsWith('/node_modules')) {
          return next()
        }

        // ── Portal subdomains: redirect to React SPA ──
        // On etudiant.localhost, parent.localhost, etc., all non-asset routes
        // should be served by the React app which detects the subdomain.
        if (isPortalSubdomain(req.headers.host)) {
          // Let through shared static assets (images, screens, Astro assets)
          if (url.startsWith('/_astro/') || url.startsWith('/screens/') || url.startsWith('/images/') || url.startsWith('/data/')) {
            // Try serving from landing dist (shared assets)
            const filePath = resolve(landingDist, url.slice(1))
            if (tryServeFile(req, res, filePath)) return
          }
          // Everything else on portal subdomains → redirect to /app/ (React SPA)
          if (url === '/' || url === '/index.html') {
            res.writeHead(302, { Location: '/app/' })
            res.end()
            return
          }
          // /login, /signup etc. → redirect to /app/login, /app/signup
          if (!url.startsWith('/app')) {
            res.writeHead(302, { Location: `/app${url}` })
            res.end()
            return
          }
          return next()
        }

        // ── Main domain: serve Astro landing as before ──

        // Serve landing page at exactly /
        if (url === '/' || url === '/index.html') {
          const filePath = resolve(landingDist, 'index.html')
          if (tryServeFile(req, res, filePath)) return
        }

        // Serve /tech → landing/dist/tech/index.html
        if (url === '/tech' || url === '/tech/') {
          const filePath = resolve(landingDist, 'tech/index.html')
          if (tryServeFile(req, res, filePath)) return
        }

        // Serve Astro hashed assets (/_astro/*)
        if (url.startsWith('/_astro/')) {
          const filePath = resolve(landingDist, url.slice(1))
          if (tryServeFile(req, res, filePath)) return
        }

        // Serve landing static assets (screens/, images/, data/)
        if (url.startsWith('/screens/') || url.startsWith('/images/') || url.startsWith('/data/')) {
          const filePath = resolve(landingDist, url.slice(1))
          if (tryServeFile(req, res, filePath)) return
          // Fallback: serve from docs/ (source location)
          const docsPath = resolve(__dirname, 'docs', url.slice(1))
          if (tryServeFile(req, res, docsPath)) return
        }

        // Serve markdown docs (raw text, fetched by md-viewer)
        if (url.startsWith('/docs/')) {
          const filePath = resolve(__dirname, url.slice(1))
          if (tryServeFile(req, res, filePath)) return
        }

        // Serve static HTML pages (md-viewer with or without .html, with or without query params)
        const urlPath = url.split('?')[0];
        if (urlPath === '/md-viewer.html' || urlPath === '/md-viewer') {
          const filePath = resolve(__dirname, 'docs/design/md-viewer.html')
          if (tryServeFile(req, res, filePath)) return
        }

        // Fallback: try serving any file from landing/dist
        if (!url.startsWith('/app')) {
          const filePath = resolve(landingDist, url.slice(1))
          if (tryServeFile(req, res, filePath)) return
        }

        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/app/',
  plugins: [landingPagePlugin(), react()],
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
    // Allow subdomain access for multi-portal architecture
    // *.localhost works natively in Chrome 78+
    // *.lvh.me is a fallback (resolves to 127.0.0.1 via public DNS)
    allowedHosts: [
      'localhost',
      '.localhost',      // *.localhost (etudiant.localhost, parent.localhost, etc.)
      '.lvh.me',         // *.lvh.me fallback for Safari/Firefox
      '.epitech.africa', // production subdomains
      '.epitools.bj',    // preproduction subdomains
    ],
    proxy: {
      // Proxy pour DocuSeal API - Résout les problèmes CORS en dev
      '/api/docuseal': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/docuseal/, '/api'),
      },
      // Proxy API docs (Swagger) to backend
      '/api/docs': {
        target: 'http://127.0.0.1:3002',
        changeOrigin: true,
      },
      // Proxy static files (avatars) to backend
      '/avatars': {
        target: 'http://127.0.0.1:3002',
        changeOrigin: true,
      },
    },
  },
})
