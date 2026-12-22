import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relatif agar bisa disajikan dari subfolder GitHub Pages maupun server lokal.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
})
