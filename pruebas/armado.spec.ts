import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { abrirNivel, conDatos, deArmado, FINAL, leerDatos, niveles } from './apoyo'
import { jugadores, jugarRonda, porTeclado, porToque, type Tocar } from './jugadores'

const principal = '[data-principal]:enabled'
const armados = niveles.filter((n) => deArmado.includes(n.juego))
const nivelDe = (juego: string, nivel: string) => armados.find((n) => n.juego === juego && n.nivel === nivel)!
const clic =
  (page: Page): Tocar =>
  (selector) =>
    page.locator(selector).click()

const centro = async (page: Page, selector: string) => {
  const caja = (await page.locator(selector).boundingBox())!
  return [caja.x + caja.width / 2, caja.y + caja.height / 2] as const
}

/** Lleva la pieza de la bandeja a su lugar sin levantar el dedo. Se suelta un poco abajo: el lugar se busca encima. */
async function arrastrar(page: Page, pieza: string, lugar: string) {
  const [x, y] = await centro(page, `[data-pieza="${pieza}"]`)
  const [a, b] = await centro(page, `[data-lugar="${lugar}"]`)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move((x + a) / 2, (y + b) / 2, { steps: 3 })
  await page.mouse.move(a, b + 22, { steps: 3 })
  await page.mouse.up()
}

/** Como `clic`, pero cada pieza se arrastra en lugar de tocarla. */
const porArrastre = (page: Page): Tocar => {
  let pieza = ''
  return async (selector) => {
    const [, tipo, id] = /data-(pieza|lugar)="(.+)"/.exec(selector) ?? []
    if (tipo === 'pieza') pieza = id!
    else if (tipo === 'lugar') await arrastrar(page, pieza, id!)
    else await page.locator(selector).click()
  }
}

const modos = { arrastre: porArrastre, toque: porToque, teclado: porTeclado }

test.describe('en 360×560', () => {
  test.beforeEach(({ viewport }) => test.skip(viewport?.width !== 360, 'se juega en 360×560'))

  for (const nivel of armados)
    for (const [nombre, modo] of Object.entries(modos))
      test(`ARM-07: ${nivel.juego}/${nivel.nivel} se arma por ${nombre} hasta el festejo`, async ({ page }) => {
        await abrirNivel(page, nivel)
        await jugarRonda(page, nivel.juego, modo(page))
        await expect(page.getByRole('heading', { name: '¡Arrancó! ¡Sos un gran mecánico!' })).toBeVisible()
        const { rondas } = await leerDatos(page)
        expect(rondas).toHaveLength(1)
        expect(rondas[0]).toMatchObject({ juego: nivel.juego, nivel: nivel.nivel, precision: 1, errores: 0 })
      })

  test('ARM-07: una pieza se arrastra con un dedo de verdad', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'sólo Chromium permite simular el dedo paso a paso')
    await abrirNivel(page, nivelDe('corte', 'n1'))
    const cdp = await page.context().newCDPSession(page)
    const [x, y] = await centro(page, '[data-pieza="piston"]')
    const [a, b] = await centro(page, '[data-lugar="piston"]')
    const dedo = (type: 'touchStart' | 'touchMove' | 'touchEnd', puntos: { x: number; y: number }[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: puntos })
    await dedo('touchStart', [{ x, y }])
    for (let i = 1; i <= 5; i++) await dedo('touchMove', [{ x: x + ((a - x) * i) / 5, y: y + ((b + 22 - y) * i) / 5 }])
    await expect(page.locator('[data-lugar="piston"]')).toHaveClass(/cerca/)
    await dedo('touchEnd', [])
    await expect(page.locator('[data-lugar="piston"]')).toHaveAccessibleName(/Pistón/)
  })
})

/** Textos de error de cada sección, pieza por pieza, con esa pieza en un lugar ajeno. */
for (const juego of deArmado)
  test(`ARM-02: ${juego} explica cada error, uno por vez, y deja lo que está bien`, async ({ page }) => {
    test.slow()
    await abrirNivel(page, nivelDe(juego, 'n5'))
    const piezas = await page.locator('[data-pieza]').evaluateAll((l) => l.map((b) => (b as HTMLElement).dataset.pieza!))
    const lugares = await page.locator('[data-lugar]').evaluateAll((l) => l.map((b) => (b as HTMLElement).dataset.lugar!))
    const cartel = page.getByRole('alertdialog')
    const vistos = new Set<string>()
    for (const pieza of piezas) {
      await page.locator(`[data-pieza="${pieza}"]`).click()
      await page.locator(`[data-lugar="${lugares.find((l) => l !== pieza)}"]`).click()
      await page.locator(principal).click()
      await expect(cartel).toContainText('Casi.')
      vistos.add(await cartel.innerText())
      await page.locator(principal).click()
      await expect(cartel).toHaveCount(0)
      // La mal puesta volvió a la bandeja.
      await expect(page.locator(`[data-pieza="${pieza}"]`)).toBeVisible()
    }
    expect(vistos.size).toBe(piezas.length)

    // Una bien puesta queda después de un error.
    await page.locator(`[data-pieza="${lugares[0]}"]`).click()
    await page.locator(`[data-lugar="${lugares[0]}"]`).click()
    await page.locator(principal).click()
    await expect(cartel).toContainText('Casi. Falta')
    await page.locator(principal).click()
    await expect(page.locator(`[data-lugar="${lugares[0]}"]`)).not.toHaveClass(/libre/)

    await terminar(page, juego)
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
    // ARM-04: todas se probaron antes en un lugar ajeno.
    expect((await leerDatos(page)).rondas[0]).toMatchObject({ aciertos: 0, precision: 0 })
  })

/** Termina un armado ya empezado. */
async function terminar(page: Page, juego: string) {
  for (let i = 0; i < 3 && (await page.locator('[data-paso]').count()); i++) {
    await jugadores[juego]!.responder(page, new Map(), clic(page))
    await page.locator(principal).click()
    await page.waitForTimeout(100)
  }
}

test('ARM-05: si las marcas no están juntas no arranca y lo explica', async ({ page }) => {
  await abrirNivel(page, nivelDe('embrague', 'n1'))
  await porArrastreTodo(page)
  await page.locator(principal).click()
  await page.locator(principal).click()
  await expect(page.getByRole('alertdialog')).toContainText('Las marcas no están juntas.')
  await page.locator(principal).click()
  await terminar(page, 'embrague')
  await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
  // ARM-04: el giro no cuenta.
  expect((await leerDatos(page)).rondas[0]).toMatchObject({ precision: 1 })
})

test('SES-09: al repetir un error ofrece mostrar el lugar, y queda como armado con ayuda', async ({ page }) => {
  await abrirNivel(page, nivelDe('corte', 'n1'))
  const mostrar = page.getByRole('button', { name: 'Mostrame dónde va' })
  for (let vez = 1; vez <= 2; vez++) {
    await page.locator('[data-pieza="biela"]').click()
    await page.locator('[data-lugar="piston"]').click()
    await page.locator(principal).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await expect(mostrar).toHaveCount(vez - 1)
    if (vez === 1) await page.locator(principal).click()
  }
  await mostrar.click()
  while (await page.locator('[data-paso]').count()) {
    await page.locator('[data-guia]').click()
    await page.waitForTimeout(100)
  }
  await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
  expect((await leerDatos(page)).rondas[0]).toMatchObject({ ayudas: 1, aciertos: 2, errores: 1 })
})

async function porArrastreTodo(page: Page) {
  const lugares = await page.locator('[data-lugar]').evaluateAll((l) => l.map((b) => (b as HTMLElement).dataset.lugar!))
  for (const lugar of lugares) await arrastrar(page, lugar, lugar)
}

test('PRO-01: tres armados bien suben de nivel, sin salir del juego', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/jugar/corte/clasico')
  await page.locator(principal).click()
  for (const dice of ['Te faltan 2 partidas bien para el nivel 2.', 'Te falta una partida bien para el nivel 2.', '¡Pasás al nivel 2!']) {
    await jugarRonda(page, 'corte', clic(page))
    await expect(page.getByText(dice)).toBeVisible()
    await page.getByRole('button', { name: 'Seguir jugando' }).click()
  }
  await expect(page.getByText('Nivel 2 de 5')).toBeVisible()
})

test('CAT-03: los dibujos se mueven de a poco, y quedan quietos con «reducir movimiento»', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).movidos = []
    const empezar = SVGAnimationElement.prototype.beginElement
    SVGAnimationElement.prototype.beginElement = function () {
      const pieza = this.closest('[data-pieza]')?.getAttribute('data-pieza')
      if (pieza && !(window as any).movidos.includes(pieza)) (window as any).movidos.push(pieza)
      return empezar.call(this)
    }
  })
  const movidos = () => page.evaluate(() => (window as any).movidos.length as number)
  await abrirNivel(page, nivelDe('corte', 'n1'))
  await expect.poll(movidos, { timeout: 8_000 }).toBe(3)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await page.waitForTimeout(3_000)
  expect(await movidos()).toBe(0)
})

test('PRO-04: un armado alcanza para dar por hecho el juego en Entrenar hoy', async ({ page }) => {
  const ayer = new Date(Date.now() - 86_400_000).toISOString()
  const ronda = (juego: string) => ({
    id: juego, fecha: ayer, juego, modalidad: 'clasico', nivel: 'n1', diferido: false, ayudas: 0, objetivos: 1, aciertos: 1, errores: 0, precision: 1,
  })
  const otros = [...new Set(niveles.map((n) => n.juego))].filter((j) => j !== 'corte')
  await conDatos(page, { rondas: otros.map(ronda) })
  await page.goto('/jugar/corte/clasico')
  await page.locator(principal).click()
  await jugarRonda(page, 'corte', clic(page))
  // PRO-06: se sigue en el mismo juego, y el próximo de hoy queda a un toque.
  await expect(page.getByRole('button', { name: 'Seguir jugando' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Siguiente juego' })).toHaveAttribute('href', /^\/jugar\/(?!corte)/)
  await page.goto('/hoy')
  await expect(page.getByText('✓ Hecho')).toHaveCount(1)
})

test('SES-05: Atrás pregunta sólo si hay algo armado, y no lo pierde', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/')
  await page.goto('/ejercicios/corte')
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.locator(principal).click()
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Jugar' })).toBeVisible()

  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.locator(principal).click()
  await page.locator('[data-pieza="piston"]').click()
  await page.locator('[data-lugar="piston"]').click()
  await page.goBack()
  const dialogo = page.getByRole('dialog', { name: '¿Salir del juego?' })
  await dialogo.getByRole('button', { name: 'Seguir jugando' }).click()
  await expect(page.locator('[data-lugar="piston"]')).not.toHaveClass(/libre/)
  await page.goBack()
  await dialogo.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('heading', { name: 'Elegir un juego' })).toBeVisible()
})

test('SES-07, DAT-06: «No mostrar más hoy» vale por juego y vence al otro día', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 0, 10, 20, 0) })
  await conDatos(page, {})
  const ejemplo = page.locator('dialog.ejemplo')
  await page.goto('/jugar/corte/clasico')
  await ejemplo.getByRole('checkbox', { name: 'No mostrar más hoy' }).check()
  await ejemplo.getByRole('button', { name: 'Empezar' }).click()
  await page.goto('/jugar/corte/clasico')
  await expect(page.locator('[data-pieza]')).toHaveCount(3)
  await expect(ejemplo).toHaveCount(0)
  // Ayuda lo abre cuando se quiera.
  await page.getByRole('button', { name: 'Ayuda' }).click()
  await expect(ejemplo.getByRole('checkbox')).toBeChecked()
  await ejemplo.getByRole('button', { name: 'Empezar' }).click()

  await page.goto('/jugar/distribucion/clasico')
  await expect(ejemplo).toBeVisible()

  await page.clock.setSystemTime(new Date(2027, 0, 11, 8, 0))
  await page.goto('/jugar/corte/clasico')
  await expect(ejemplo).toBeVisible()
})

test('SES-07: el ejemplo se resuelve solo y con menos movimiento muestra los pasos', async ({ page }) => {
  await conDatos(page, {})
  await page.goto('/jugar/corte/clasico')
  const dice = page.locator('dialog.ejemplo .dice')
  await expect(dice).toHaveText('Tocá una pieza.')
  await expect(dice).toHaveText('Cuando estén todas, tocá Encender.', { timeout: 9_000 })
  await expect(page.locator('dialog.ejemplo [data-pieza]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Ver otra vez' }).click()
  await expect(dice).toHaveText('Tocá una pieza.')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.getByRole('listitem').filter({ hasText: 'Cuando estén todas, tocá Encender.' })).toBeVisible()
  await expect(page.locator('.mano')).toHaveCount(0)
})

/** Cuenta las grabaciones que empiezan y las mesas de sonido que se cierran. */
const espiarSonido = (page: Page) =>
  page.addInitScript(() => {
    const cuenta = ((window as any).cuenta = { empezaron: 0, cerradas: 0 })
    const empezar = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a) {
      cuenta.empezaron++
      return empezar.apply(this, a)
    }
    const cerrar = AudioContext.prototype.close
    AudioContext.prototype.close = function () {
      cuenta.cerradas++
      return cerrar.call(this)
    }
  })
const cuenta = (page: Page) => page.evaluate(() => ({ ...(window as any).cuenta }) as { empezaron: number; cerradas: number })

test('SON-01, SON-02: suena al jugar, se apaga con un toque y queda apagado en todo el sitio', async ({ page }) => {
  await espiarSonido(page)
  await conDatos(page, { ajustes: { sonido: true, limiteObservar: null } })
  await page.goto('/jugar/corte/clasico')
  await page.locator(principal).click()
  await page.locator('[data-pieza="piston"]').click()
  await expect.poll(async () => (await cuenta(page)).empezaron).toBe(1)

  const boton = page.getByRole('button', { name: 'Sonido' })
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  expect((await cuenta(page)).cerradas).toBe(1)
  await page.locator('[data-lugar="piston"]').click()
  await terminar(page, 'corte')
  await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
  expect((await cuenta(page)).empezaron).toBe(1)

  await page.goto('/ajustes')
  await expect(page.getByRole('checkbox', { name: 'Sonidos' })).not.toBeChecked()
})

test('SON-01: al arrancar suenan el burro, el motor, el festejo y la bocina', async ({ page }) => {
  await espiarSonido(page)
  await conDatos(page, { ajustes: { sonido: true, limiteObservar: null } })
  await page.goto('/jugar/corte/clasico')
  await page.locator(principal).click()
  await jugarRonda(page, 'corte', clic(page))
  // 3 piezas tomadas, 3 puestas y las 4 del arranque.
  await expect.poll(async () => (await cuenta(page)).empezaron).toBe(10)
})

test('SON-03: el sonido se corta al cambiar de aplicación y al salir', async ({ page }) => {
  await espiarSonido(page)
  await conDatos(page, { ajustes: { sonido: true, limiteObservar: null } })
  await page.goto('/ejercicios/corte')
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.locator(principal).click()
  await jugarRonda(page, 'corte', clic(page))
  await expect.poll(async () => (await cuenta(page)).empezaron).toBe(10)
  const ocultar = (oculta: boolean) =>
    page.evaluate((valor) => {
      Object.defineProperty(document, 'hidden', { value: valor, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, oculta)
  await ocultar(true)
  expect((await cuenta(page)).cerradas).toBe(1)
  await ocultar(false)
  await page.locator(principal).click()
  await page.locator('[data-pieza]').first().click()
  await expect.poll(async () => (await cuenta(page)).empezaron).toBe(11)
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page.getByRole('link', { name: 'Jugar' })).toBeVisible()
  expect((await cuenta(page)).cerradas).toBe(2)
})

test('DAT-06: a quien entra por primera vez el sonido le viene prendido', async ({ page }) => {
  await page.goto('/ajustes')
  await expect(page.getByRole('checkbox', { name: 'Sonidos' })).toBeChecked()
})

test('SON-04: el parlante lee la consigna sólo si hay voz en español', async ({ page }) => {
  const conVoces = (lang: string) =>
    page.addInitScript((idioma) => {
      const dichas: string[] = ((window as any).dichas = [])
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {
        value: class {
          constructor(public text: string) {}
        },
      })
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          getVoices: () => [{ lang: idioma, name: idioma }],
          speak: (frase: { text: string }) => dichas.push(frase.text),
          cancel() {},
          addEventListener() {},
        },
      })
    }, lang)
  await conDatos(page, {})
  await conVoces('es-AR')
  await page.goto('/jugar/corte/clasico')
  await page.locator(principal).click()
  expect(await page.evaluate(() => (window as any).dichas)).toEqual([])
  await page.getByRole('button', { name: 'Escuchar' }).click()
  expect(await page.evaluate(() => (window as any).dichas)).toEqual(['Poné cada pieza en su lugar.'])

  await conVoces('en-US')
  await page.reload()
  await page.locator(principal).click()
  await expect(page.getByRole('button', { name: 'Escuchar' })).toHaveCount(0)
})

for (const juego of deArmado)
  test(`PRU-02: ${juego} no tiene errores de accesibilidad en ningún momento`, async ({ page }) => {
    await conDatos(page, {})
    await page.goto(`/jugar/${juego}/clasico`)
    const errores: string[] = []
    const revisar = async (momento: string) => {
      const { violations } = await new AxeBuilder({ page })
        .options({ rules: { 'color-contrast-enhanced': { enabled: true } } })
        .analyze()
      errores.push(...violations.map((v) => `${momento}: ${v.id}: ${v.nodes[0]?.html}`))
    }
    await revisar('ejemplo')
    await page.locator(principal).click()
    await revisar('armar')
    await page.locator(principal).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await revisar('error')
    await page.locator(principal).click()
    await terminar(page, juego)
    await expect(page.getByRole('heading', { name: FINAL })).toBeVisible()
    await revisar('festejo')
    expect(errores).toEqual([])
  })
