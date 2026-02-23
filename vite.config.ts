import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        // Popup (React app)
        popup: resolve(__dirname, 'index.html'),
        // Content script (injected into web pages)
        content: resolve(__dirname, 'src/content.ts'),
        // Background script (runs in extension background)
        background: resolve(__dirname, 'src/background.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          // Content script needs a fixed name to match manifest.json
          if (chunkInfo.name === 'content') return 'content.js'
          if (chunkInfo.name === 'background') return 'background.js'
          return 'assets/[name]-[hash].js'
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
})
