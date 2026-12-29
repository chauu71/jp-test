import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Use relative base so the app works both locally (npm run dev) and on GitHub Pages (/jp-test/)
export default defineConfig({
  base: './',
  plugins: [react()],
})
