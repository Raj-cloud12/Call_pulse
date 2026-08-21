import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://127.0.0.1:8000',
      '/leads': 'http://127.0.0.1:8000',
      '/calls': 'http://127.0.0.1:8000',
      '/followups': 'http://127.0.0.1:8000',
      '/analytics': 'http://127.0.0.1:8000',
      '/activities': 'http://127.0.0.1:8000',
      '/notifications': 'http://127.0.0.1:8000',
      '/seed-reset': 'http://127.0.0.1:8000'
    }
  }
})
