import { objetos } from '../src/catalogo/objetos'
import { expect, test } from '@playwright/test'
import { abrirNivel, cortados, deArmado, FINAL, niveles, sobrante } from './apoyo'
import { jugarRonda } from './jugadores'

/** Juegos donde también al responder tiene que entrar todo el tablero. */
const RESPONDER_SIN_DESPLAZAR = ['control', 'engranajes', ...deArmado]

test.beforeEach(({ viewport }) => test.skip(viewport?.width !== 360, 'se mide en 360×560'))

for (const nivel of niveles) {
  test(`CON-05: ${nivel.clave}/${nivel.nivel} entra en 360×560 y no corta textos`, async ({ page }) => {
    await abrirNivel(page, nivel)
    const problemas: string[] = []
    await jugarRonda(page, nivel.juego, async (selector) => {
      const paso = (await page.locator('[data-paso]').getAttribute('data-paso')) ?? ''
      const { alto, ancho } = await sobrante(page)
      const debeEntrar = paso === 'observar' || RESPONDER_SIN_DESPLAZAR.includes(nivel.juego)
      if (debeEntrar && alto > 0) problemas.push(`${paso}: se pasa ${alto} px de alto`)
      if (ancho > 0) problemas.push(`${paso}: se pasa ${ancho} px de ancho`)
      problemas.push(...(await cortados(page)))
      const chicos = await page.locator('[data-opcion]').evaluateAll((botones) =>
        botones.filter((b) => b.getBoundingClientRect().width < 44 || b.getBoundingClientRect().height < 44).length,
      )
      if (chicos) problemas.push(`${paso}: ${chicos} opciones de menos de 44 px`)
      await page.locator(selector).click()
    })
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
    problemas.push(...(await cortados(page)))
    expect([...new Set(problemas)]).toEqual([])
  })
}

// Las rondas son al azar: sin esto, un nombre ancho falla sólo cuando sale sorteado.
test('CAT-01: todos los nombres del catálogo entran en el casillero más chico', async ({ page }) => {
  await page.goto('/')
  const anchos = await page.evaluate(async (nombres) => {
    const letra = `700 100px ${getComputedStyle(document.body).fontFamily}`
    await document.fonts.load(letra)
    const lienzo = document.createElement('canvas').getContext('2d')!
    lienzo.font = letra
    return nombres.map((nombre) => ({ nombre, ancho: lienzo.measureText(nombre).width / 100 }))
  }, objetos.map((o) => o.nombre))
  // En letras: «Lamparita» mide 4,82 y entra; «Alternador», 5,06 y se corta. Cada sistema redondea distinto.
  expect(anchos.filter(({ ancho }) => ancho > 4.9)).toEqual([])
})
