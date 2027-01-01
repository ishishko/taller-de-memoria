import { idsDe } from '../../catalogo/objetos'
import { elegir, entero, mezclar } from '../azar'
import type { Motor } from '../contratos'

export interface ParamsFalta {
  piezas: number
  tableros: number
  opciones: number
}

export interface TableroFalta {
  piezas: readonly string[]
  /** Lugar de la pieza que desaparece. */
  falta: number
  opciones: readonly string[]
}

export interface RondaFalta {
  tableros: readonly TableroFalta[]
}

/** Pieza elegida en cada tablero. */
export type RespuestaFalta = readonly (string | null)[]

export const motor: Motor<ParamsFalta, RondaFalta, RespuestaFalta> = {
  generar({ piezas, tableros, opciones }, azar) {
    const catalogo = idsDe('herramienta', 'repuesto')
    // FAL-02: las incorrectas se reservan primero, distintas en toda la ronda, y no entran en ningún tablero.
    const porTablero = opciones - 1
    const incorrectas = elegir(catalogo, tableros * porTablero, azar)
    const resto = catalogo.filter((id) => !incorrectas.includes(id))
    const faltantes: string[] = []
    return {
      tableros: Array.from({ length: tableros }, (_, t) => {
        const tablero = elegir(resto, piezas, azar)
        // FAL-01: la pieza que falta es distinta en cada tablero.
        const libres = tablero.filter((id) => !faltantes.includes(id))
        const faltante = libres[entero(azar, 0, libres.length - 1)]!
        faltantes.push(faltante)
        const ajenas = incorrectas.slice(t * porTablero, (t + 1) * porTablero)
        // FAL-01: las opciones se mezclan para que la correcta cambie de lugar.
        return { piezas: tablero, falta: tablero.indexOf(faltante), opciones: mezclar([faltante, ...ajenas], azar) }
      }),
    }
  },

  // FAL-01: se mira y se responde cada tablero antes de pasar al siguiente.
  pasos: (ronda) =>
    ronda.tableros.flatMap((_, indice) => [
      { tipo: 'observar' as const, indice },
      { tipo: 'responder' as const, indice },
    ]),

  consigna: (ronda, paso) =>
    paso.tipo === 'observar' ? `Mirá el tablero ${paso.indice + 1} de ${ronda.tableros.length}.` : '¿Qué pieza falta?',

  respuestaVacia: (ronda) => ronda.tableros.map(() => null),

  listo: (_ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta[paso.indice] != null,

  respuestaCorrecta: (ronda) => ronda.tableros.map((tablero) => tablero.piezas[tablero.falta]!),

  corregir({ tableros }, respuesta) {
    // FAL-02: tableros acertados sobre el total.
    const objetivos = tableros.length
    const aciertos = tableros.filter((tablero, i) => respuesta[i] === tablero.piezas[tablero.falta]).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ tableros }, params) {
    const problemas: string[] = []
    const catalogo = new Set<string>(idsDe('herramienta', 'repuesto'))
    const enTableros = new Set(tableros.flatMap((tablero) => tablero.piezas))
    const faltantes = tableros.map((tablero) => tablero.piezas[tablero.falta])
    if (tableros.length !== params.tableros) problemas.push('La cantidad de tableros no es la del nivel.')
    // FAL-01: la grilla tiene hasta 3 de ancho por 4 de alto.
    if (params.piezas > 12) problemas.push('Las piezas no entran en una grilla de 3 por 4.')
    // FAL-01: la pieza que falta es distinta en cada tablero.
    if (new Set(faltantes).size !== faltantes.length) problemas.push('Falta la misma pieza en dos tableros.')
    tableros.forEach((tablero, i) => {
      const donde = `Tablero ${i + 1}:`
      const faltante = tablero.piezas[tablero.falta]
      if (tablero.piezas.length !== params.piezas) problemas.push(`${donde} la cantidad de piezas no es la del nivel.`)
      if (new Set(tablero.piezas).size !== tablero.piezas.length) problemas.push(`${donde} hay piezas repetidas.`)
      if (faltante === undefined) problemas.push(`${donde} el hueco cae fuera del tablero.`)
      if (tablero.opciones.length !== params.opciones) problemas.push(`${donde} la cantidad de opciones no es la del nivel.`)
      if (new Set(tablero.opciones).size !== tablero.opciones.length) problemas.push(`${donde} hay opciones repetidas.`)
      if (faltante === undefined || !tablero.opciones.includes(faltante)) {
        problemas.push(`${donde} la pieza que falta no está entre las opciones.`)
      }
      // FAL-02: una incorrecta no puede estar en ningún tablero de la ronda.
      if (tablero.opciones.some((id) => id !== faltante && enTableros.has(id))) {
        problemas.push(`${donde} una opción incorrecta aparece en un tablero.`)
      }
      if ([...tablero.piezas, ...tablero.opciones].some((id) => !catalogo.has(id))) {
        problemas.push(`${donde} hay algo que no es una herramienta ni un repuesto.`)
      }
    })
    return problemas
  },
}
