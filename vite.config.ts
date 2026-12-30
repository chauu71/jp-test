import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Use relative base so the app works both locally (npm run dev) and on GitHub Pages (/jp-test/)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'data-jt4y-listening', test: /src\/data\/listening\// },
            { name: 'data-jt4y-core', test: /src\/data\/(grammar|reading|vocabulary|kanji)\// },
            { name: 'data-jlptpt', test: /src\/data\/jlptpt\// },
            { name: 'data-jlptsuccess', test: /src\/data\/jlptsuccess\// },
          ],
        },
      },
    },
  },
})
