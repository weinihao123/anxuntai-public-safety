import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { cpSync } from 'node:fs'

export default defineConfig({
  base: '/anxuntai-public-safety/',
  plugins: [
    {
      name: 'copy-category-templates',
      transform(code, id) {
        if (!id.endsWith('assets/index-CHZPWMbQ.js') && !id.endsWith('assets/admin-demo.js')) {
          return null
        }
        return code.replace(
          'href:e.file,download:!0',
          'href:`${ANXUN_BASE}${e.file}`,download:!0',
        )
      },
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
