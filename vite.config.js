import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        subconsciente: resolve(__dirname, 'subconsciente.html'),
        respira: resolve(__dirname, 'respira.html')
      }
    }
  }
})
