import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        // Change this from localhost to your Render URL
        target: 'https://to-do-app-gu2y.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
