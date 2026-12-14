import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sites } from './scripts/sites-vite-plugin'
export default defineConfig({
  define: { __PERSONAL__: !existsSync('.openai/hosting.json') },
  plugins: [react(), existsSync('.openai/hosting.json') && sites({ mockAuth: false })],
  base: './',
  build: { outDir: 'dist/client', chunkSizeWarningLimit: 820 },
})
