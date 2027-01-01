import { elegir, mezclar } from '../azar'
import type { Motor } from '../contratos'
import { tareas } from './contenido'

export interface ParamsOrden {
  pasos: number
}

export interface RondaOrden {
  orden: readonly string[]
  /** Los mismos pasos mezclados, nunca en el orden correcto. */
  opciones: readonly string[]
}

/** Lo armado hasta ahora, en orden. */
export type RespuestaOrden = readonly string[]

const mismoOrden = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((texto, i) => texto === b[i])

export const motor: Motor<ParamsOrden, RondaOrden, RespuestaOrden> = {
  generar({ pasos }, azar) {
    // ORD-01: el orden sale de un sorteo, así no se puede deducir.
    const orden = elegir(tareas, pasos, azar)
    const mezcladas = mezclar(orden, azar)
    // ORD-01: las opciones nunca aparecen ya ordenadas; si el sorteo las deja así, se corren un lugar.
    const opciones = mismoOrden(mezcladas, orden) ? [...orden.slice(1), ...orden.slice(0, 1)] : mezcladas
    return { orden, opciones }
  },

  // ORD-01: se lee una vez y se arma una vez.
  pasos: () => [
    { tipo: 'observar', indice: 0 },
    { tipo: 'responder', indice: 0 },
  ],

  consigna: (_ronda, paso) => (paso.tipo === 'observar' ? 'Leé las tareas en orden.' : 'Tocá las tareas en orden.'),

  respuestaVacia: () => [],

  listo: (ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta.length === ronda.orden.length,

  respuestaCorrecta: (ronda) => [...ronda.orden],

  corregir({ orden }, respuesta) {
    // ORD-02: pasos en su posición sobre el total; no cuenta el orden relativo.
    const objetivos = orden.length
    const aciertos = orden.filter((texto, i) => respuesta[i] === texto).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ orden, opciones }, params) {
    const problemas: string[] = []
    // ORD-01: tantos pasos como diga el nivel, distintos y de la lista de tareas.
    if (orden.length !== params.pasos) problemas.push('La cantidad de pasos no es la del nivel.')
    if (new Set(orden).size !== orden.length) problemas.push('Hay pasos repetidos.')
    if (orden.some((texto) => !tareas.includes(texto))) problemas.push('Hay un paso que no está entre las tareas.')
    // ORD-01: las opciones son esos mismos pasos, sin venir ya ordenados.
    if (new Set(opciones).size !== opciones.length) problemas.push('Hay opciones repetidas.')
    if (opciones.length !== orden.length || orden.some((texto) => !opciones.includes(texto))) {
      problemas.push('Las opciones no son los pasos de la lista.')
    }
    if (mismoOrden(opciones, orden)) problemas.push('Las opciones ya vienen ordenadas.')
    return problemas
  },
}
