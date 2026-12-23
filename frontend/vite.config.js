import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' makes the build work from any sub-path, e.g. GitHub Pages
// (https://82330236-blip.github.io/tannour-restaurant/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
