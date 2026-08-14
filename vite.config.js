import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { cpSync } from 'node:fs'

export default defineConfig({
  base: '/anxuntai-public-safety/',
  plugins: [
    {
      name: 'copy-category-templates',
      closeBundle() {
        cpSync(
          resolve(import.meta.dirname, 'category-templates'),
          resolve(import.meta.dirname, 'dist/category-templates'),
          { recursive: true },
        )
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin-demo.html'),
      },
    },
  },
})
