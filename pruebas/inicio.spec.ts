import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { conDatos, juegos } from './apoyo'
import { jugarRonda } from './jugadores'

test('INF-01, INF-02: Inicio carga con la CSP, sin errores ni pedidos a otros dominios', async ({ page, baseURL }) => {
  const errores: string[] = []
  const ajenos: string[] = []
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text())
  })
  page.on('pageerror', (error) => errores.push(error.message))
  page.on('request', (pedido) => {
    if (new URL(pedido.url()).origin !== baseURL) ajenos.push(pedido.url())
  })

  const respuesta = await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'Taller de Memoria' })).toBeVisible()
  expect(respuesta?.headers()['content-security-policy']).toContain("default-src 'none'")
  expect(respuesta?.headers()['x-robots-tag']).toContain('noindex')
  expect(errores).toEqual([])
  expect(ajenos).toEqual([])
})

test('PRU-02: Inicio usa texto de 20 px y no se desplaza de costado', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const medidas = await page.evaluate(() => ({
    letra: getComputedStyle(document.body).fontSize,
    sobraAncho: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(medidas).toEqual({ letra: '20px', sobraAncho: 0 })
})

test('PRU-02: Inicio no tiene errores de accesibilidad', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])
})

test('INF-04: una dirección desconocida lleva a Inicio', async ({ page }) => {
  await page.goto('/no-existe')
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('INF-04: un juego desconocido lleva a la lista de ejercicios', async ({ page }) => {
  await page.goto('/jugar/no-existe/clasico')
  await expect(page.getByRole('heading', { name: 'Elegir un juego' })).toBeVisible()
})

test('INF-01, INF-02: todo el recorrido, sin errores, pedidos a otros dominios ni cookies', async ({ page, baseURL }) => {
  test.slow()
  const problemas: string[] = []
  page.on('console', (mensaje) => mensaje.type() === 'error' && problemas.push(mensaje.text()))
  page.on('pageerror', (error) => problemas.push(error.message))
  page.on('request', (pedido) => {
    if (new URL(pedido.url()).origin !== baseURL) problemas.push(pedido.url())
  })
  await conDatos(page, {})
  for (const ruta of ['/', '/hoy', '/recuerdo', '/ejercicios', '/historial', '/ajustes', '/acerca', '/privacidad']) {
    const respuesta = await page.goto(ruta)
    expect(respuesta?.headers()['x-robots-tag'] ).toContain('noindex')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
  }
  for (const juego of juegos) {
    await page.goto(`/jugar/${juego}/clasico`)
    await page.locator('[data-principal]').click()
    await jugarRonda(page, juego, (s) => page.locator(s).click())
  }
  expect(problemas).toEqual([])
  expect(await page.context().cookies()).toEqual([])
})

test('CON-05: cada pantalla usa su letra propia, ya cargada', async ({ page }) => {
  const usada = (selector: string) =>
    page.evaluate(async (s) => {
      await document.fonts.ready
      const letra = getComputedStyle(document.querySelector(s)!).fontFamily.split(',')[0]!
      const estados = [...document.fonts].filter((f) => f.family === letra).map((f) => f.status)
      return [letra, ...estados]
    }, selector)
  await page.goto('/')
  expect(await usada('body')).toEqual(['Overpass', 'loaded'])
  await page.goto('/jugar/corte/clasico')
  expect(await usada('.ejemplo')).toEqual(['Overpass', 'loaded'])
})
