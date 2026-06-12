import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    // allow tunnelling the dev server through any ngrok URL
    allowedHosts: ['.ngrok-free.app'],
  },
})
