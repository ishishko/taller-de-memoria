import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { conDatos, leerDatos } from './apoyo'

const ronda = (id: string) => ({
  id,
  fecha: '2027-01-05T13:00:00.000Z',
  juego: 'banco',
  modalidad: 'clasico',
  nivel: 'n1',
  diferido: false,
  ayudas: 0,
  objetivos: 2,
  aciertos: 2,
  errores: 0,
  precision: 1,
})

const restaurar = (page: Page, contenido: string | Buffer) =>
  page
    .locator('input[type=file]')
    .setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(contenido) })

test('DAT-05: descargar, borrar todo y restaurar deja los datos como estaban', async ({ page }) => {
  await conDatos(page, { rondas: [ronda('a'), ronda('b')], progreso: { 'banco/clasico': { nivel: 'n3', fijo: true, bien: 0, mal: 0 } } })
  await page.goto('/ajustes')
  const antes = await leerDatos(page)
  const espera = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar copia' }).click()
  const descarga = await espera
  expect(descarga.suggestedFilename()).toMatch(/^taller-de-memoria-\d{4}-\d{2}-\d{2}\.json$/)
  const copia = await readFile(await descarga.path())

  await page.getByRole('button', { name: 'Borrar todo' }).click()
  await page.getByRole('button', { name: 'Cancelar' }).click()
  expect(await leerDatos(page)).toEqual(antes)
  await page.getByRole('button', { name: 'Borrar todo' }).click()
  await page.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByText('Borramos todos los datos.')).toBeVisible()
  expect(await leerDatos(page)).toBeNull()

  await restaurar(page, copia)
  await expect(page.getByText('Tiene 2 rondas')).toBeVisible()
  await page.getByRole('button', { name: 'Sí, restaurar' }).click()
  await expect(page.getByText('Restauramos la copia.')).toBeVisible()
  expect(await leerDatos(page)).toEqual(antes)
})

for (const [nombre, contenido] of [
  ['cortada', '{"version":1,"rondas":['],
  ['de otro programa', '{"hola":1}'],
  ['de una versión más nueva', '{"version":99}'],
] as const) {
  test(`DAT-04: una copia ${nombre} se rechaza sin perder los datos`, async ({ page }) => {
    await conDatos(page, { rondas: [ronda('a')] })
    await page.goto('/ajustes')
    const antes = await leerDatos(page)
    await restaurar(page, contenido)
    await expect(page.getByText(/No se restauró nada/)).toBeVisible()
    expect(await leerDatos(page)).toEqual(antes)
  })
}

test('DAT-05: los ajustes siguen después de recargar', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/ajustes')
  await page.getByLabel('Sonidos').check()
  await page.getByLabel('Tiempo para observar').selectOption('20')
  await page.reload()
  await expect(page.getByLabel('Sonidos')).toBeChecked()
  await expect(page.getByLabel('Tiempo para observar')).toHaveValue('20')
})
