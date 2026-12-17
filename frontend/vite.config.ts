import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, /api calls are forwarded to the FastAPI server,
    // so the frontend and backend look like one origin and CORS isn't an issue.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
