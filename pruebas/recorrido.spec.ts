import { expect, test, type Page } from '@playwright/test'
import { conDatos, leerDatos } from './apoyo'
import { jugarRonda } from './jugadores'

const principal = '[data-principal]:enabled'
const clic = (page: Page) => (selector: string) => page.locator(selector).click()
const progreso = (nivel: string, extra = {}) => ({
  'banco/clasico': { nivel, fijo: false, bien: 0, mal: 0, ...extra },
})

async function partida(page: Page, juego: string) {
  await page.goto(`/jugar/${juego}/clasico`)
  for (let i = 0; i < 3; i++) {
    await clic(page)(principal)
    await jugarRonda(page, juego, clic(page))
  }
  await clic(page)(principal)
  await expect(page.getByRole('heading', { name: 'Terminaste las 3 rondas' })).toBeVisible()
}

/** Responde la ronda mal: en Banco, corriendo todo un casillero. */
async function rondaMal(page: Page) {
  const nombres = await page.locator('[data-tablero] > li').allInnerTexts()
  await clic(page)(principal)
  const ocupados = nombres.flatMap((t, i) => (t.includes('vacío') ? [] : [i]))
  const libres = nombres.flatMap((_, i) => (ocupados.includes(i) ? [] : [i]))
  for (const i of ocupados.keys()) {
    await clic(page)(`[data-opcion="${libres[i]}"]`)
    await clic(page)(principal)
  }
}

test('PRO-01: dos rondas bien suben de nivel y la siguiente ya es del nuevo', async ({ page }) => {
  await conDatos(page, { progreso: progreso('n1') })
  await page.goto('/jugar/banco/clasico')
  for (let i = 0; i < 2; i++) {
    await clic(page)(principal)
    await jugarRonda(page, 'banco', clic(page))
  }
  await expect(page.getByText('Pasás al nivel 2')).toBeVisible()
  await clic(page)(principal)
  await expect(page.getByText('Nivel 2 · Ronda 3 de 3')).toBeVisible()
  expect((await leerDatos(page)).progreso['banco/clasico'].nivel).toBe('n2')
})

test('PRO-02: dos rondas mal ofrecen bajar, y baja sólo si se acepta', async ({ page }) => {
  await conDatos(page, { progreso: progreso('n3') })
  await page.goto('/jugar/banco/clasico')
  for (let i = 0; i < 2; i++) {
    await clic(page)(principal)
    await rondaMal(page)
  }
  expect((await leerDatos(page)).progreso['banco/clasico'].nivel).toBe('n3')
  await page.getByRole('button', { name: 'Bajar al nivel 2' }).click()
  await expect(page.getByText('Nivel 2 · Ronda 3 de 3')).toBeVisible()
})

test('PRO-02: en pausa siempre se puede bajar de nivel', async ({ page }) => {
  await conDatos(page, { progreso: progreso('n2') })
  await page.goto('/jugar/banco/clasico')
  await clic(page)(principal)
  await page.getByRole('button', { name: 'Pausa' }).click()
  await page.getByRole('button', { name: 'Bajar al nivel 1' }).click()
  await expect(page.getByText('Nivel 1 · Ronda 1 de 3')).toBeVisible()
})

test('PRO-03: con el nivel fijo no se sube', async ({ page }) => {
  await conDatos(page, { progreso: progreso('n1', { fijo: true }) })
  await partida(page, 'banco')
  expect((await leerDatos(page)).progreso['banco/clasico'].nivel).toBe('n1')
})

test('PRO-04: Entrenar hoy se completa con tres juegos distintos de dos grupos', async ({ page }) => {
  test.slow()
  await conDatos(page, {})
  await page.goto('/')
  await page.getByRole('link', { name: 'Entrenar hoy' }).click()
  const enlaces = page.locator('main li a')
  await expect(enlaces).toHaveCount(3)
  const ids = await enlaces.evaluateAll((lista) => lista.map((a) => a.getAttribute('href')!.split('/')[2]!))
  expect(new Set(ids).size).toBe(3)
  expect(ids.some((id) => ['control', 'engranajes'].includes(id))).toBe(true)
  for (const id of ids) await partida(page, id)
  await page.getByRole('link', { name: 'Volver a Entrenar hoy' }).click()
  await expect(page.getByText('Listo por hoy.')).toBeVisible()
  await expect(page.getByText('✓ Hecho')).toHaveCount(3)
  expect(await enlaces.evaluateAll((lista) => lista.map((a) => a.getAttribute('href')!.split('/')[2]!))).toEqual(
    expect.arrayContaining(ids),
  )
})

test('PRO-05: el recuerdo aparece después de Pedido y otro juego, y no mueve el nivel', async ({ page }) => {
  await conDatos(page, {})
  await partida(page, 'pedido')
  await expect(page.getByRole('link', { name: '¿Te acordás del pedido?' })).toHaveCount(0)
  const { objetivos } = (await leerDatos(page)).recuerdo
  const nivel = (await leerDatos(page)).progreso['pedido/clasico']
  await partida(page, 'banco')
  await page.getByRole('link', { name: '¿Te acordás del pedido?' }).click()
  await expect(page.locator('[data-opcion]')).toHaveCount(6)
  const ids: string[] = objetivos
  for (const boton of await page.locator('[data-opcion]').all()) {
    if (ids.includes((await boton.getAttribute('data-id')) ?? '')) await boton.click()
  }
  await page.getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByText('3 de 3')).toBeVisible()
  const datos = await leerDatos(page)
  expect(datos.rondas.at(-1)).toMatchObject({ diferido: true, precision: 1 })
  expect(datos.progreso['pedido/clasico']).toEqual(nivel)
  expect(datos.recuerdo).toBeNull()
  await page.goto('/historial')
  await expect(page.getByText('Recuerdo del pedido')).toBeVisible()
})

test('CON-01: una modalidad nueva se elige, se juega y tiene progreso e historial propios', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/ejercicios/control')
  await page.getByRole('radio', { name: /Ojo fino/ }).check()
  await page.getByRole('link', { name: 'Jugar' }).click()
  await clic(page)(principal)
  await jugarRonda(page, 'control', clic(page))
  await expect(page.getByRole('heading', { name: 'Bien hecho' })).toBeVisible()
  const { progreso: guardado } = await leerDatos(page)
  expect(Object.keys(guardado)).toEqual(['control/ojo-fino'])
  await page.goto('/historial')
  await expect(page.getByText('Ojo fino, nivel 1')).toBeVisible()
})
