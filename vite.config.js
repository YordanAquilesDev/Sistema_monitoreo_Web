import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/Sistema_monitoreo_Web/',
  server: {
    // Las rutas relativas de VITE_API_URL (/api/v1) se reenvían al backend
    // durante `npm run dev`, evitando problemas de CORS.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
