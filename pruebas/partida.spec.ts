import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { conDatos, deArmado, deRondas, FINAL, juegos, leerDatos, niveles } from './apoyo'
import { jugarRonda, porTeclado, porToque } from './jugadores'

const principal = '[data-principal]:enabled'
const primero = (juego: string) => niveles.find((n) => n.juego === juego)!

for (const juego of deRondas) {
  const ruta = `/jugar/${juego}/${primero(juego).modalidad}`

  test(`SES-01: ${juego} se juega de punta a punta por toque`, async ({ page, hasTouch }) => {
    test.skip(!hasTouch, 'sin pantalla táctil')
    await conDatos(page, { practicados: [] })
    await page.goto(ruta)
    const tocar = porToque(page)
    for (let ronda = 1; ronda <= 3; ronda++) {
      await tocar(principal)
      await expect(page.getByRole('img', { name: `Ronda ${ronda} de 3` })).toBeVisible()
      // SES-08: sólo la primera ronda es guiada.
      await expect(page.getByText('Tocá lo marcado.')).toHaveCount(ronda === 1 ? 1 : 0)
      await jugarRonda(page, juego, tocar)
      await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
    }
    await tocar(principal)
    await expect(page.getByRole('heading', { name: '¡Terminaste las 3 rondas!' })).toBeVisible()
    // PRO-01, SES-08: la partida con la ronda guiada suma.
    await expect(page.getByText('¡Sumaste una! Te faltan 2 partidas bien para el nivel 2.')).toBeVisible()
    const { rondas, practicados, progreso } = await leerDatos(page)
    expect(rondas.map((r: { precision: number; ayudas: number }) => [r.precision, r.ayudas])).toEqual([[1, 0], [1, 0], [1, 0]])
    expect(progreso[`${juego}/${primero(juego).modalidad}`]).toMatchObject({ nivel: 'n1', bien: 1 })
    expect(practicados).toEqual([juego])
  })

  test(`SES-01: ${juego} se juega de punta a punta sólo con el teclado`, async ({ page }) => {
    await conDatos(page, {})
    await page.goto(ruta)
    const tocar = porTeclado(page)
    for (let ronda = 1; ronda <= 3; ronda++) {
      await tocar(principal)
      await expect(page.getByRole('img', { name: `Ronda ${ronda} de 3` })).toBeVisible()
      await jugarRonda(page, juego, tocar)
      await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
    }
    await tocar(principal)
    await expect(page.getByRole('heading', { name: '¡Terminaste las 3 rondas!' })).toBeVisible()
  })

  test(`SES-01, PRU-02: ${juego} no tiene errores de accesibilidad en ningún paso`, async ({ page }) => {
    await conDatos(page, {})
    await page.goto(ruta)
    const errores: string[] = []
    const revisar = async () => {
      const { violations } = await new AxeBuilder({ page })
        // Contraste 7:1 en los juegos, más exigente que el mínimo.
        .options({ rules: { 'color-contrast-enhanced': { enabled: true } } })
        .analyze()
      errores.push(...violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`))
    }
    await revisar()
    await page.locator(principal).click()
    const vistos = new Set<string>()
    await jugarRonda(page, juego, async (selector) => {
      const tipo = (await page.locator('[data-paso]').getAttribute('data-paso')) ?? ''
      if (!vistos.has(tipo)) await revisar()
      vistos.add(tipo)
      await page.locator(selector).click()
    })
    await revisar()
    expect(errores).toEqual([])
  })
}

const banco = '/jugar/banco/clasico'

test('SES-05: Atrás pausa, pregunta y no pierde la partida', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/')
  await page.getByRole('link', { name: 'Elegir un juego' }).click()
  await page.getByRole('link', { name: /Banco de herramientas/ }).click()
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.locator(principal).click()
  const antes = await page.locator('[data-tablero]').innerText()

  await page.goBack()
  const dialogo = page.getByRole('dialog', { name: '¿Salir del juego?' })
  await expect(dialogo).toBeVisible()
  await expect(page.locator('[data-tablero]')).toHaveCount(0)
  await dialogo.getByRole('button', { name: 'Seguir jugando' }).click()
  expect(await page.locator('[data-tablero]').innerText()).toBe(antes)

  await page.goBack()
  await dialogo.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('heading', { name: 'Elegir un juego' })).toBeVisible()
})

test('SES-05: entrando directo a un juego, Atrás lleva a Inicio', async ({ page }) => {
  await conDatos(page, {})
  await page.goto(banco)
  await expect(page.locator('dialog.ejemplo')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Taller de Memoria' })).toBeVisible()
})

test('SES-03: al cambiar de aplicación se pausa y oculta el juego', async ({ page }) => {
  await conDatos(page, {})
  await page.goto(banco)
  await page.locator(principal).click()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByRole('heading', { name: 'En pausa' })).toBeVisible()
  await expect(page.locator('[data-tablero]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Seguir' }).click()
  await expect(page.locator('[data-tablero]')).toBeVisible()
})

test('SES-06: con límite el paso avanza solo y la pausa detiene la cuenta', async ({ page }) => {
  await page.clock.install()
  await conDatos(page, { ajustes: { sonido: false, limiteObservar: 10 } })
  await page.goto(banco)
  await page.locator(principal).click()
  await page.clock.runFor(3_000)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.runFor(30_000)
  await page.getByRole('button', { name: 'Seguir' }).click()
  // La ayuda abierta también la detiene.
  await page.clock.runFor(2_000)
  await page.getByRole('button', { name: 'Ayuda' }).click()
  await page.clock.runFor(30_000)
  await page.getByRole('button', { name: 'Empezar' }).click()
  await expect(page.locator('[data-paso]')).toHaveAttribute('data-paso', 'observar')
  await page.clock.runFor(5_500)
  await expect(page.locator('[data-paso]')).toHaveAttribute('data-paso', 'responder')
})

test('SES-02: volver a mirar regresa a la misma pregunta y queda registrado', async ({ page }) => {
  await conDatos(page, {})
  await page.goto(banco)
  await page.locator(principal).click()
  await page.locator(principal).click()
  const pregunta = await page.locator('[data-consigna]').innerText()
  const ayuda = page.getByRole('button', { name: 'Volver a mirar' })
  await ayuda.click()
  await expect(page.locator('[data-paso]')).toHaveAttribute('data-paso', 'observar')
  await page.locator(principal).click()
  expect(await page.locator('[data-consigna]').innerText()).toBe(pregunta)
  await expect(ayuda).toHaveCount(0)
  for (const casillero of [0, 1]) {
    await page.locator(`[data-opcion="${casillero}"]`).click()
    await page.locator(principal).click()
  }
  await expect(page.getByRole('heading', { name: /Bien hecho|Casi/ })).toBeVisible()
  expect((await leerDatos(page)).rondas[0].ayudas).toBe(1)
})

test('DAT-01: el historial sigue después de recargar', async ({ page }) => {
  await conDatos(page, {})
  await page.goto(banco)
  await page.locator(principal).click()
  await jugarRonda(page, 'banco', (s) => page.locator(s).click())
  await page.goto('/historial')
  await page.reload()
  await expect(page.getByText('2 de 2')).toBeVisible()
})

test('DAT-02: si el navegador no deja guardar, avisa y se juega igual', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('bloqueado', 'SecurityError')
      },
    })
  })
  await page.goto(banco)
  await expect(page.getByRole('status')).toContainText('Podés jugar igual')
  await page.locator(principal).click()
  await jugarRonda(page, 'banco', (s) => page.locator(s).click())
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
})

test('CTR-02, SES-02: la pista de Control dice cuántas hay y se registra como ayuda', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/jugar/control/clasico')
  await page.locator(principal).click()
  await page.getByRole('button', { name: 'Pista' }).click()
  await expect(page.getByText('Hay 3 iguales. Marcaste 0.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pista' })).toHaveCount(0)
  await jugarRonda(page, 'control', (s) => page.locator(s).click())
  expect((await leerDatos(page)).rondas[0]).toMatchObject({ ayudas: 1, precision: 1 })
})

test('ENG-03: la pista de Engranajes muestra el segundo sólo en ese caso', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/jugar/engranajes/clasico')
  await page.locator(principal).click()
  await page.getByRole('button', { name: 'Pista' }).click()
  await expect(page.getByText(/Pista: el segundo gira a la/)).toBeVisible()
  await page.locator('[data-opcion="derecha"]').click()
  await page.locator(principal).click()
  await expect(page.getByText(/Pista: el segundo gira a la/)).toHaveCount(0)
})

for (const juego of juegos)
  test(`SES-08: la primera vez de ${juego} se resuelve tocando sólo lo marcado, y suma`, async ({ page }) => {
    await conDatos(page, { practicados: [] })
    await page.goto(`/jugar/${juego}/clasico`)
    await page.locator(principal).click()
    await expect(page.getByText('Tocá lo marcado.')).toBeVisible()
    const marca = page.locator('[data-guia]')
    for (let i = 0; i < 40 && (await page.locator('[data-paso]').count()); i++) {
      await expect(marca).toHaveCount(1)
      await expect(marca).toHaveAccessibleDescription('Tocá acá')
      const antes = await page.locator('.partida').innerHTML()
      await marca.click()
      await expect.poll(() => page.locator('.partida').innerHTML()).not.toBe(antes)
      await page.waitForTimeout(50)
    }
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
    await expect(marca).toHaveCount(0)
    const { rondas, practicados, progreso } = await leerDatos(page)
    expect(practicados).toEqual([juego])
    expect(rondas).toHaveLength(1)
    expect(rondas[0]).toMatchObject({ nivel: 'n1', ayudas: 0, precision: 1 })
    // En los de armado, un armado ya es la partida entera.
    if (!deArmado.includes(juego)) return
    await expect(page.getByText('¡Sumaste una! Te faltan 2 partidas bien para el nivel 2.')).toBeVisible()
    expect(progreso[`${juego}/clasico`]).toMatchObject({ nivel: 'n1', bien: 1 })
  })

test('SES-09: tras dos rondas con errores se ofrece ayuda, y sólo se da si se acepta', async ({ page }) => {
  await conDatos(page, { progreso: { 'banco/clasico': { nivel: 'n1', fijo: true, bien: 0, mal: 0 } } })
  await page.goto(banco)
  const ayuda = page.getByRole('button', { name: 'Sí, mostrame dónde tocar' })
  for (let ronda = 1; ronda <= 2; ronda++) {
    await expect(ayuda).toHaveCount(0)
    await page.locator(principal).click()
    const vacios = await page.locator('[data-tablero] > li').evaluateAll((l) =>
      l.flatMap((li, i) => (li.textContent?.includes('vacío') ? [i] : [])),
    )
    await page.locator(principal).click()
    await expect(page.locator('[data-guia]')).toHaveCount(0)
    for (const i of [0, 1]) {
      await page.locator(`[data-opcion="${vacios[i]}"]`).click()
      await page.locator(principal).click()
    }
    await expect(page.getByRole('heading', { name: 'Casi. Mirá cómo era.' })).toBeVisible()
  }
  await ayuda.click()
  await expect(page.locator('[data-guia]')).toHaveCount(1)
  await jugarRonda(page, 'banco', (s) => page.locator(s).click())
  expect((await leerDatos(page)).rondas.map((r: { ayudas: number }) => r.ayudas)).toEqual([0, 0, 1])
  await page.locator(principal).click()
  await page.getByRole('button', { name: 'Seguir jugando' }).click()
  await expect(page.locator('[data-paso]')).toBeVisible()
  await expect(page.locator('[data-guia]')).toHaveCount(0)
})
