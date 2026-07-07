import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The flight app is served under howbadare.com/flights, so it builds with a
// /flights/ base and emits into dist/flights/. The hub landing page (copied to
// dist/index.html by the build script) is served at the domain root.
// https://vite.dev/config/
export default defineConfig({
  base: '/flights/',
  plugins: [react()],
  build: {
    outDir: 'dist/flights',
    emptyOutDir: true,
  },
})
