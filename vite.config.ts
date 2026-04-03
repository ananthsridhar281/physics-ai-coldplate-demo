import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/physics-ai-coldplate-demo/',
  plugins: [react()],
  optimizeDeps: {
    include: ['plotly.js-dist-min'],
  },
})
