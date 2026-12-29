import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Em desenvolvimento, "/api" vai para o backend em Go (porta 8080).
    proxy: { '/api': 'http://localhost:8080' },
  },
  resolve: {
    // Permite importar com "@/componentes/ui" em vez de caminhos relativos.
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
})
