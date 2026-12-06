import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Относительные пути, чтобы сборка работала и на GitHub Pages.
  base: './',
  plugins: [react(), tailwindcss()],
})
