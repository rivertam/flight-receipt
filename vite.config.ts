import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Multi-page: hub at /, flights at /are/planes/, meat at /is/meat/.
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        hub: resolve(__dirname, 'index.html'),
        planes: resolve(__dirname, 'are/planes/index.html'),
        meat: resolve(__dirname, 'is/meat/index.html'),
      },
    },
  },
})
