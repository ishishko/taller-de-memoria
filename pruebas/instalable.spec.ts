import { appendFile, cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { conDatos, FINAL, juegos } from './apoyo'
import { jugarRonda } from './jugadores'

const principal = '[data-principal]:enabled'

// Playwright no simula el corte de red en WebKit con service worker; en iPhone se prueba a mano.
test.skip(({ browserName }) => browserName !== 'chromium', 'sólo Chromium simula el corte de red')

const instalado = (page: Page) =>
  page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })

test('INF-05, SON-01: los 11 juegos y las pantallas y los sonidos funcionan sin conexión', async ({ page, context }) => {
  test.slow()
  await conDatos(page, {})
  await page.goto('/')
  await instalado(page)
  // La licencia es un archivo suelto: el service worker no la reemplaza por el sitio.
  await page.goto('/licencias/overpass.txt')
  await expect(page.getByText('SIL Open Font License').first()).toBeVisible()
  await page.goto('/')
  await context.setOffline(true)
  for (const ruta of ['/', '/hoy', '/ejercicios', '/historial', '/ajustes', '/acerca', '/privacidad']) {
    await page.goto(ruta)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  // Los sonidos también están guardados en el teléfono.
  const sonidos = await page.evaluate(async () => {
    const guardados = (await Promise.all((await caches.keys()).map(async (c) => (await caches.open(c)).keys()))).flat()
    const mp3 = guardados.map((pedido) => new URL(pedido.url).pathname).filter((ruta) => ruta.endsWith('.mp3'))
    return Promise.all(mp3.map(async (ruta) => (await fetch(ruta)).ok))
  })
  expect(sonidos).toEqual(Array(8).fill(true))
  expect(juegos).toHaveLength(11)
  for (const juego of juegos) {
    await page.goto(`/jugar/${juego}/clasico`)
    await page.locator(principal).click()
    await jugarRonda(page, juego, (s) => page.locator(s).click())
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
  }
})

test('INF-05: el manifiesto permite instalarla', async ({ page, request }) => {
  await page.goto('/')
  const direccion = await page.locator('link[rel=manifest]').getAttribute('href')
  const manifiesto = await (await request.get(direccion!)).json()
  expect(manifiesto).toMatchObject({ name: 'Taller de Memoria', display: 'standalone', start_url: '/', lang: 'es-AR' })
  for (const icono of manifiesto.icons) {
    expect((await request.get(icono.src)).headers()['content-type']).toBe('image/png')
  }
})

test('INF-06: una versión nueva no interrumpe la partida y se ofrece al salir', async ({ page }) => {
  // Copia aparte de dist, para publicar "otra versión" sin afectar a las demás pruebas.
  const carpeta = await mkdtemp(join(tmpdir(), 'taller-'))
  await cp('dist', carpeta, { recursive: true })
  const tipos: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' }
  const servidor = createServer(async (pedido, respuesta) => {
    const ruta = new URL(pedido.url ?? '/', 'http://localhost').pathname
    const archivo = extname(ruta) ? ruta : '/index.html'
    const contenido = await readFile(join(carpeta, archivo)).catch(() => null)
    respuesta.writeHead(contenido ? 200 : 404, { 'content-type': tipos[extname(archivo)] ?? 'text/html' })
    respuesta.end(contenido)
  }).listen(0)
  const origen = `http://localhost:${(servidor.address() as AddressInfo).port}`
  try {
    await conDatos(page, {})
    await page.goto(origen)
    await instalado(page)
    await page.goto(`${origen}/jugar/banco/clasico`)
    await page.locator(principal).click()
    const tablero = await page.locator('[data-tablero]').innerText()

    await appendFile(join(carpeta, 'sw.js'), '\n// versión nueva\n')
    await page.evaluate(async () => {
      const registro = await navigator.serviceWorker.ready
      await registro.update()
      while (!registro.waiting) await new Promise((seguir) => setTimeout(seguir, 50))
    })
    await page.waitForTimeout(300)
    await expect(page.getByText('Hay una versión nueva.')).toHaveCount(0)
    expect(await page.locator('[data-tablero]').innerText()).toBe(tablero)

    await page.goBack()
    await page.getByRole('button', { name: 'Salir' }).click()
    await expect(page.getByText('Hay una versión nueva.')).toBeVisible()
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Actualizar' }).click()])
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('Hay una versión nueva.')).toHaveCount(0)
  } finally {
    servidor.close()
    servidor.closeAllConnections()
    await rm(carpeta, { recursive: true })
  }
})
