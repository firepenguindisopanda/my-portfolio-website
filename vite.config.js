/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react({
      include: '**/*.{jsx,js}',
    }),
  ],
  build: {
    outDir: 'build',
    // Lets scripts/generate-seo.mjs find the home page's files, to preload them.
    manifest: true,
    chunkSizeWarningLimit: 1500,
  },
  optimizeDeps: {
    include: [
      'react-markdown',
      'remark-gfm',
      'react-syntax-highlighter',
    ],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.jsx',
    css: true,
    include: ['src/**/*.{test,spec}.{js,jsx}'],
  },
})
