import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { resolveAliasRedirect } from './src/lib/aliases.ts'

function aliasRedirectPlugin(): Plugin {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url) return next()
    const url = new URL(req.url, 'http://local')
    const location = resolveAliasRedirect(url.pathname, url.search)
    if (!location) return next()
    res.statusCode = 302
    res.setHeader('Location', location)
    res.end()
  }

  return {
    name: 'path-alias-redirects',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

// Multi-page: hub at /, flights at /are/planes/, meat at /is/meat/.
export default defineConfig({
  base: '/',
  plugins: [react(), aliasRedirectPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        hub: resolve(__dirname, 'index.html'),
        planes: resolve(__dirname, 'are/planes/index.html'),
        meat: resolve(__dirname, 'is/meat/index.html'),
        planesReceipt: resolve(__dirname, 'are/planes/receipt/index.html'),
        meatReceipt: resolve(__dirname, 'is/meat/receipt/index.html'),
      },
    },
  },
})
