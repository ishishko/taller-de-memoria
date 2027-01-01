import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { abrirNivel, conDatos, cortados, FINAL, juegos, niveles, sobrante } from './apoyo'
import { jugarRonda } from './jugadores'

const pantallas = ['/', '/hoy', '/recuerdo', '/ejercicios', '/ejercicios/banco', '/historial', '/ajustes', '/acerca', '/privacidad']
const datos = {
  recuerdo: { objetivos: ['bujia', 'correa', 'motor'], vistos: ['bujia', 'correa', 'motor'], listo: true },
  rondas: [
    { id: 'a', fecha: '2027-01-05T13:00:00.000Z', juego: 'camiones', modalidad: 'clasico', nivel: 'n1', diferido: false, ayudas: 1, objetivos: 2, aciertos: 1, errores: 1, precision: 0.5 },
  ],
}

for (const ruta of pantallas) {
  test(`PRU-02, PRU-03: ${ruta} sin errores de axe y sin cortes con el texto al 200%`, async ({ page }) => {
    await conDatos(page, datos)
    await page.goto(ruta)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations).toEqual([])
    await page.evaluate(() => (document.documentElement.style.fontSize = '250%')) // 125% de base, al doble
    expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('40px')
    expect(await cortados(page)).toEqual([])
    expect((await sobrante(page)).ancho).toBeLessThanOrEqual(0)
  })
}

for (const juego of juegos) {
  test(`PRU-03: ${juego}, nivel 5, se juega con el texto al 200% sin cortes`, async ({ page }) => {
    const nivel = niveles.filter((n) => n.juego === juego && n.modalidad === 'clasico').at(-1)!
    await abrirNivel(page, nivel)
    await page.evaluate(() => (document.documentElement.style.fontSize = '250%')) // 125% de base, al doble
    const problemas = new Set<string>()
    const mirar = async () => {
      for (const c of await cortados(page)) problemas.add(c)
      if ((await sobrante(page)).ancho > 0) problemas.add('se desplaza de costado')
    }
    await jugarRonda(page, juego, async (selector) => {
      await mirar()
      await page.locator(selector).click()
    })
    await mirar()
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
    expect([...problemas]).toEqual([])
  })
}

for (const juego of juegos) {
  test(`PRU-02, PRU-03, SES-08: ${juego}, el ejemplo y la primera ronda guiada, sin errores de axe ni cortes al 200%`, async ({ page }) => {
    await conDatos(page, { practicados: [] })
    await page.goto(`/jugar/${juego}/clasico`)
    const problemas: string[] = []
    const mirar = async (donde: string) => {
      const { violations } = await new AxeBuilder({ page }).analyze()
      problemas.push(...violations.map((v) => `${donde}: ${v.id}: ${v.nodes[0]?.html}`))
      // Dentro del ejemplo, el tablero es un dibujo a escala: se mira lo que se lee.
      problemas.push(...(await cortados(page)).filter((c) => donde !== 'ejemplo' || /^(H2|P|BUTTON|LABEL)/.test(c)))
      if ((await sobrante(page)).ancho > 0) problemas.push(`${donde}: se desplaza de costado`)
    }
    await expect(page.locator('dialog.ejemplo')).toBeVisible()
    await page.evaluate(() => (document.documentElement.style.fontSize = '250%'))
    await mirar('ejemplo')
    await page.getByRole('button', { name: 'Empezar' }).click()
    await expect(page.locator('[data-guia]')).toHaveCount(1)
    await mirar('guiada')
    expect(problemas).toEqual([])
  })
}
