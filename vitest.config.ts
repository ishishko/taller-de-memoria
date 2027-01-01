import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  test: {
    projects: [
      { extends: true, test: { name: 'unidad', include: ['src/**/*.test.ts'] } },
      { extends: true, test: { name: 'contenido', include: ['pruebas/contenido/*.test.ts'] } },
    ],
  },
})
