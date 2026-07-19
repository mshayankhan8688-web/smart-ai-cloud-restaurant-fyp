import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const APP_URL = 'http://localhost:3000'

function printAppUrl(): Plugin {
  return {
    name: 'print-app-url',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        console.log('\n========================================')
        console.log('  Smart AI Integrated Cloud_Based Restaurant Management System — open this ONE URL:')
        console.log(`  ${APP_URL}`)
        console.log('  (website + API + AI all run here)')
        console.log('========================================\n')
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), printAppUrl()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    open: APP_URL,
    proxy: {
      '/api/analytics/forecast': { target: 'http://localhost:8000', changeOrigin: true },
      '/api/analytics/waste-revenue': { target: 'http://localhost:8000', changeOrigin: true },
      '/api/analytics/sentiment': { target: 'http://localhost:8000', changeOrigin: true },
      '/api/chat': { target: 'http://localhost:8000', changeOrigin: true },
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
})
