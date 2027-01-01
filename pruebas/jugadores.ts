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

const nombreEnConsigna = async (pagina: Page) => (await consigna(pagina)).split(':').pop()?.replace('?', '').trim() ?? ''
const nada = async () => {}

/** Pone cada pieza que falta en su lugar y, si hay volante, lo gira hasta juntar las marcas. */
const armador: Jugador = {
  observar: nada,
  async responder(pagina, _memoria, tocar) {
    for (let i = 0; i < 6 && (await pagina.locator('[data-girar]').count()); i++) {
      if (/están juntas/.test(await consigna(pagina))) return
      const giro = await pagina.locator('.marcas__volante g[transform]').getAttribute('transform')
      await tocar(`[data-girar="${giro?.includes('-') ? 1 : -1}"]`)
    }
    const libres = await pagina.locator('[data-lugar].libre').evaluateAll((l) => l.map((b) => (b as HTMLElement).dataset.lugar))
    for (const lugar of libres) {
      await tocar(`[data-pieza="${lugar}"]`)
      await tocar(`[data-lugar="${lugar}"]`)
    }
  },
}

export const jugadores: Record<string, Jugador> = {
  corte: armador,
  distribucion: armador,
  embrague: armador,

  banco: {
    async observar(pagina, memoria) {
      const textos = await pagina.locator('[data-tablero] > li').allInnerTexts()
      textos.forEach((texto, i) => {
        const nombre = texto.split(':').pop()?.trim()
        if (nombre && nombre !== 'vacío') memoria.set(nombre, String(i))
      })
    },
    async responder(pagina, memoria, tocar) {
      await tocar(`[data-opcion="${memoria.get(await nombreEnConsigna(pagina))}"]`)
    },
  },

  pedido: {
    async observar(pagina, memoria) {
      for (const nombre of await pagina.locator('[data-tablero] li').allInnerTexts()) memoria.set(nombre.trim(), '')
    },
    async responder(_pagina, memoria, tocar) {
      for (const nombre of memoria.keys()) await tocar(`[data-opcion="${nombre}"]`)
    },
  },

  cajas: {
    async observar(pagina, memoria) {
      for (const texto of await pagina.locator('[data-tablero] > li').allInnerTexts()) {
        const partes = /Caja\s*(\d+)\s*(.+)/s.exec(texto)
        if (partes) memoria.set(partes[1]!, partes[2]!.trim())
      }
    },
    async responder(pagina, memoria, tocar) {
      const numero = /caja (\d+)/i.exec(await consigna(pagina))?.[1] ?? ''
      await tocar(`[data-opcion="${memoria.get(numero)}"]`)
    },
  },

  camiones: {
    async observar(pagina, memoria) {
      const movimiento = /andén (\d) pasa al andén (\d)/.exec(await consigna(pagina))
      if (movimiento) {
        for (const [camion, anden] of memoria) if (anden === movimiento[1]) memoria.set(camion, movimiento[2]!)
        return
      }
      for (const texto of await pagina.locator('[data-tablero] > li').allInnerTexts()) {
        const partes = /Andén\s*(\d)\s*(\S+)/.exec(texto)
        if (partes) memoria.set(partes[2]!, partes[1]!)
      }
    },
    async responder(pagina, memoria, tocar) {
      await tocar(`[data-opcion="${memoria.get(await nombreEnConsigna(pagina))}"]`)
    },
  },

  orden: {
    async observar(pagina, memoria) {
      for (const tarea of await pagina.locator('[data-tarea]').allInnerTexts()) memoria.set(tarea, '')
    },
    async responder(_pagina, memoria, tocar) {
      for (const tarea of memoria.keys()) await tocar(`[data-opcion="${tarea}"]`)
    },
  },

  falta: {
    async observar(pagina, memoria) {
      memoria.clear()
      const piezas = await pagina.locator('[data-tablero] > li').allInnerTexts()
      piezas.forEach((nombre, i) => memoria.set(String(i), nombre.trim()))
    },
    async responder(pagina, memoria, tocar) {
      const piezas = await pagina.locator('[data-tablero] > li').allInnerTexts()
      const hueco = piezas.findIndex((texto) => texto.includes('Falta esta pieza'))
      await tocar(`[data-opcion="${memoria.get(String(hueco))}"]`)
    },
  },

  control: {
    observar: nada,
    async responder(pagina, _memoria, tocar) {
      const modelo = (await pagina.locator('[data-modelo]').textContent())?.trim()
      const piezas = await pagina
        .locator('[data-opcion]')
        .evaluateAll((botones) => botones.map((b) => b.getAttribute('aria-label')))
      for (const [i, pieza] of piezas.entries()) if (pieza === modelo) await tocar(`[data-opcion="${i}"]`)
    },
  },

  engranajes: {
    observar: nada,
    async responder(pagina, _memoria, tocar) {
      const cadena = (await pagina.locator('[data-cadena]').textContent()) ?? ''
      const contactos = cadena.split('se tocan').length - 1
      const inicial = /gira a la (derecha|izquierda)/.exec(cadena)?.[1]
      const otro = inicial === 'derecha' ? 'izquierda' : 'derecha'
      await tocar(`[data-opcion="${contactos % 2 ? otro : inicial}"]`)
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
