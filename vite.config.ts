import { readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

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
  plugins: [vue()],
  preview: { headers: leerCabeceras() },
})
