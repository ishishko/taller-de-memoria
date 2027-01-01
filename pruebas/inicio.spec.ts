import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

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
