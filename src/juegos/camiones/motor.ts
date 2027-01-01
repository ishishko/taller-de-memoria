import { idsDe, objeto } from '../../catalogo/objetos'
import { elegir, type Azar } from '../azar'
import type { Motor } from '../contratos'

export const ANDENES = 6

export interface ParamsCamiones {
  camiones: number
  movimientos: number
}

export interface RondaCamiones {
  /** En el orden en que se preguntan. Los andenes van de 1 a 6. */
  camiones: readonly { id: string; inicio: number; final: number }[]
  movimientos: readonly { desde: number; hasta: number }[]
}

/** Andén elegido para cada camión, en el orden de `camiones`. */
export type RespuestaCamiones = readonly (number | null)[]

const numeros = Array.from({ length: ANDENES }, (_, i) => i + 1)
const INTENTOS = 100

const esAnden = (anden: number): boolean => numeros.includes(anden)

/** Sortea los movimientos desde las posiciones iniciales y dice dónde termina cada camión. */
function mover(inicios: readonly number[], cantidad: number, azar: Azar) {
  const finales = [...inicios]
  const movidos = new Set<number>()
  const movimientos: { desde: number; hasta: number }[] = []
  for (let i = 0; i < cantidad; i++) {
    const anterior = movimientos[i - 1]
    // CAM-01: de un andén ocupado a uno libre, sin deshacer el movimiento anterior.
    const opciones = finales.flatMap((desde, camion) =>
      numeros
        .filter((hasta) => !finales.includes(hasta))
        .filter((hasta) => !(anterior && desde === anterior.hasta && hasta === anterior.desde))
        .map((hasta) => ({ camion, desde, hasta })),
    )
    const { camion, desde, hasta } = elegir(opciones, 1, azar)[0]!
    finales[camion] = hasta
    movidos.add(camion)
    movimientos.push({ desde, hasta })
  }
  return { finales, movidos: movidos.size, movimientos }
}

export const motor: Motor<ParamsCamiones, RondaCamiones, RespuestaCamiones> = {
  generar({ camiones, movimientos }, azar) {
    const ids = elegir(idsDe('camion'), camiones, azar)
    // CAM-01: se reintenta, con tope, hasta que algún camión termine en otro andén (si no, no hay
    // nada que seguir) y, habiendo varios movimientos, se mueva más de un camión.
    for (let intento = 0; intento < INTENTOS; intento++) {
      const inicios = elegir(numeros, camiones, azar)
      const recorrido = mover(inicios, movimientos, azar)
      const cambia = recorrido.finales.some((final, i) => final !== inicios[i])
      const variado = recorrido.movidos >= Math.min(2, camiones, movimientos)
      if (cambia && variado) {
        return {
          camiones: ids.map((id, i) => ({ id, inicio: inicios[i]!, final: recorrido.finales[i]! })),
          movimientos: recorrido.movimientos,
        }
      }
    }
    throw new Error(`No salió una ronda válida en ${INTENTOS} intentos`)
  },

  // CAM-01: el depósito, los movimientos de a uno y después una pregunta por camión (CAM-02).
  pasos: (ronda) => [
    ...Array.from({ length: ronda.movimientos.length + 1 }, (_, indice) => ({
      tipo: 'observar' as const,
      indice,
      ...(indice > 0 && { boton: 'Seguir' }),
    })),
    ...ronda.camiones.map((_, indice) => ({ tipo: 'responder' as const, indice })),
  ],

  consigna(ronda, paso) {
    if (paso.tipo === 'responder') return `¿Dónde quedó: ${objeto(ronda.camiones[paso.indice]!.id).nombre}?`
    if (paso.indice === 0) return 'Mirá dónde está cada camión.'
    // CAM-01: el movimiento se cuenta sólo con los andenes, sin mostrar ni nombrar el camión.
    const { desde, hasta } = ronda.movimientos[paso.indice - 1]!
    return `El camión del andén ${desde} pasa al andén ${hasta}.`
  },

  respuestaVacia: (ronda) => ronda.camiones.map(() => null),

  listo: (_ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta[paso.indice] != null,

  respuestaCorrecta: (ronda) => ronda.camiones.map((camion) => camion.final),

  corregir({ camiones }, respuesta) {
    // CAM-02: bien ubicados sobre el total.
    const objetivos = camiones.length
    const aciertos = camiones.filter((camion, i) => respuesta[i] === camion.final).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ camiones, movimientos }, params) {
    const problemas: string[] = []
    if (camiones.length !== params.camiones) problemas.push('cantidad de camiones incorrecta')
    if (movimientos.length !== params.movimientos) problemas.push('cantidad de movimientos incorrecta')
    const ids: readonly string[] = idsDe('camion')
    if (camiones.some((c) => !ids.includes(c.id))) problemas.push('hay algo que no es un camión')
    if (new Set(camiones.map((c) => c.id)).size !== camiones.length) problemas.push('camiones repetidos')
    // CAM-01 y CAM-02: nunca dos camiones en el mismo andén, ni al empezar ni al terminar.
    for (const momento of ['inicio', 'final'] as const) {
      const lugares = camiones.map((c) => c[momento])
      if (!lugares.every(esAnden)) problemas.push(`andén de ${momento} inexistente`)
      if (new Set(lugares).size !== lugares.length) problemas.push(`andén de ${momento} repetido`)
    }

    const ocupados = new Map(camiones.map((c) => [c.inicio, c.id]))
    movimientos.forEach(({ desde, hasta }, i) => {
      const anterior = movimientos[i - 1]
      const id = ocupados.get(desde)
      if (!esAnden(hasta) || id === undefined || ocupados.has(hasta)) {
        problemas.push(`el movimiento ${i + 1} no va de un andén ocupado a uno libre`)
        return
      }
      if (anterior && desde === anterior.hasta && hasta === anterior.desde) {
        problemas.push(`el movimiento ${i + 1} deshace el anterior`)
      }
      ocupados.delete(desde)
      ocupados.set(hasta, id)
    })
    if (camiones.some((c) => ocupados.get(c.final) !== c.id)) {
      problemas.push('los finales no salen de los movimientos')
    }
    if (camiones.every((c) => c.inicio === c.final)) problemas.push('ningún camión cambia de andén')
    return problemas
  },
}
