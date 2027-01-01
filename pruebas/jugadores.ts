import type { Page } from '@playwright/test'

/** Cómo se toca algo: con el dedo o con el teclado. */
export type Tocar = (selector: string) => Promise<void>

export const porToque =
  (pagina: Page): Tocar =>
  (selector) =>
    pagina.locator(selector).tap()

/** Recorre con Tab hasta llegar y aprieta Enter: si no se llega con el teclado, falla. */
export const porTeclado =
  (pagina: Page): Tocar =>
  async (selector) => {
    for (let i = 0; i < 80; i++) {
      if (await pagina.evaluate((s) => document.activeElement?.matches(s) ?? false, selector)) {
        await pagina.keyboard.press('Enter')
        return
      }
      await pagina.keyboard.press('Tab')
    }
    throw new Error(`No se llega con el teclado a ${selector}`)
  }

/** Memoria de quien juega: lo que anotó al observar. */
export type Memoria = Map<string, string>

export interface Jugador {
  /** Anota lo que se ve en un paso de observar. */
  observar(pagina: Page, memoria: Memoria): Promise<void>
  /** Responde bien el paso actual, usando sólo lo que está en pantalla y la memoria. */
  responder(pagina: Page, memoria: Memoria, tocar: Tocar): Promise<void>
}

const consigna = (pagina: Page) => pagina.locator('[data-consigna]').innerText()

export const jugadores: Record<string, Jugador> = {
  banco: {
    async observar(pagina, memoria) {
      const textos = await pagina.locator('[data-tablero] > li').allInnerTexts()
      textos.forEach((texto, i) => {
        const nombre = texto.split(':').pop()?.trim()
        if (nombre && nombre !== 'vacío') memoria.set(nombre, String(i))
      })
    },
    async responder(pagina, memoria, tocar) {
      const nombre = (await consigna(pagina)).split(':').pop()?.replace('?', '').trim() ?? ''
      await tocar(`[data-opcion="${memoria.get(nombre)}"]`)
    },
  },
}

/** Juega la ronda en pantalla hasta la revisión. */
export async function jugarRonda(pagina: Page, juego: string, tocar: Tocar) {
  const jugador = jugadores[juego]
  if (!jugador) throw new Error(`Falta el jugador de ${juego} en pruebas/jugadores.ts`)
  const memoria: Memoria = new Map()
  const zona = pagina.locator('[data-paso]')
  for (let i = 0; i < 40 && (await zona.count()); i++) {
    const paso = await zona.getAttribute('data-paso')
    if (paso === 'observar') await jugador.observar(pagina, memoria)
    else await jugador.responder(pagina, memoria, tocar)
    await tocar('[data-principal]:enabled')
    await pagina.waitForFunction(
      (n) => document.querySelector('[data-paso]')?.getAttribute('data-numero') !== n,
      String(i),
    )
  }
}
