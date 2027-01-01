import { defineConfig } from '@playwright/test'

const celular = { viewport: { width: 360, height: 560 }, hasTouch: true }

export default defineConfig({
  testDir: 'pruebas',
  testMatch: '*.spec.ts',
  // Cada prueba abre su propio navegador limpio: no dependen entre sí.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  // Casi todo el tiempo es espera de animaciones, no cálculo.
  workers: process.env.CI ? 4 : 6,
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure', actionTimeout: 10_000 },
  projects: [
    { name: 'chrome-celular', use: { browserName: 'chromium', ...celular } },
    { name: 'chrome-escritorio', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    // WebKit no está en la sesión de trabajo: corre en GitHub Actions.
    ...(process.env.CI ? [{ name: 'webkit-celular', use: { browserName: 'webkit' as const, ...celular } }] : []),
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
})
