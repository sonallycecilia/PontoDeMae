import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: o build funciona na raiz de um domínio ou em uma subpasta (GitHub Pages)
export default defineConfig({
  base: './',
  plugins: [react()],
  // No computador, o site e a API ficam no mesmo endereço
  server: { proxy: { '/api': 'http://127.0.0.1:3333' } },
})
