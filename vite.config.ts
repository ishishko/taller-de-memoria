import { readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// INF-01: la vista previa local usa las mismas cabeceras que Cloudflare Pages,
// así las pruebas detectan si la CSP bloquea algo.
function leerCabeceras(): Record<string, string> {
  const lineas = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8').split('\n')
  return Object.fromEntries(
    lineas
      .filter((linea) => linea.startsWith('  '))
      .map((linea) => {
        const corte = linea.indexOf(':')
        return [linea.slice(0, corte).trim(), linea.slice(corte + 1).trim()]
      }),
  )
}

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      // INF-06: la versión nueva espera a que la persona la acepte.
      registerType: 'prompt',
      injectRegister: false,
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,woff2,mp3,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/licencias\//],
        cleanupOutdatedCaches: true,
      },
      manifest: {
        id: '/',
        name: 'Taller de Memoria',
        short_name: 'Taller',
        description: 'Juegos de memoria, atención y razonamiento en un taller mecánico.',
        lang: 'es-AR',
        start_url: '/',
        display: 'standalone',
        background_color: '#f7f5ef',
        theme_color: '#14324a',
        icons: [
          { src: '/icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icono-recortable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  preview: { headers: leerCabeceras() },
})
