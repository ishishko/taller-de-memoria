import { idsDe } from '../../catalogo/objetos'
import { elegir, mezclar } from '../azar'
import type { Motor } from '../contratos'

export interface ParamsCajas {
  pares: number
  /** Opciones que no estaban en ninguna caja. */
  ajenas: number
}

export interface RondaCajas {
  /** En el orden en que se preguntan; los números van de 1 a la cantidad de pares. */
  cajas: readonly { numero: number; id: string }[]
  opciones: readonly string[]
}

/** Objeto elegido para cada caja, en el orden de `cajas`. */
export type RespuestaCajas = readonly (string | null)[]

const enOrdenDeNumero = (cajas: RondaCajas['cajas']): boolean =>
  cajas.every((caja, i) => i === 0 || cajas[i - 1]!.numero < caja.numero)

export const motor: Motor<ParamsCajas, RondaCajas, RespuestaCajas> = {
  generar({ pares, ajenas }, azar) {
    const ids = elegir(idsDe('herramienta', 'repuesto'), pares + ajenas, azar)
    const numeradas = ids.slice(0, pares).map((id, i) => ({ numero: i + 1, id }))
    const mezcladas = mezclar(numeradas, azar)
    // CAJ-01: se pregunta en un orden distinto al de los números; si el sorteo lo repite, se corre un lugar.
    const cajas = enOrdenDeNumero(mezcladas) ? [...mezcladas.slice(1), ...mezcladas.slice(0, 1)] : mezcladas
    // CAJ-01: las opciones se mezclan para no delatar las cajas ni cuáles son ajenas.
    return { cajas, opciones: mezclar(ids, azar) }
  },

  // CAJ-01: se observa una vez y se pregunta una caja por vez.
  pasos: (ronda) => [
    { tipo: 'observar', indice: 0 },
    ...ronda.cajas.map((_, indice) => ({ tipo: 'responder' as const, indice })),
  ],

  consigna: (ronda, paso) =>
    paso.tipo === 'observar'
      ? 'Mirá qué hay en cada caja.'
      : `¿Qué había en la caja ${ronda.cajas[paso.indice]!.numero}?`,

  respuestaVacia: (ronda) => ronda.cajas.map(() => null),

  listo: (_ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta[paso.indice] != null,

  respuestaCorrecta: (ronda) => ronda.cajas.map((caja) => caja.id),

  corregir({ cajas }, respuesta) {
    // CAJ-02: cajas bien respondidas sobre el total.
    const objetivos = cajas.length
    const aciertos = cajas.filter((caja, i) => respuesta[i] === caja.id).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ cajas, opciones }, params) {
    const problemas: string[] = []
    const catalogo = new Set<string>(idsDe('herramienta', 'repuesto'))
    const guardados = cajas.map((caja) => caja.id)
    const numeros = cajas.map((caja) => caja.numero).sort((a, b) => a - b)
    // CAJ-01: cada caja numerada guarda un objeto distinto.
    if (cajas.length !== params.pares) problemas.push('La cantidad de cajas no es la del nivel.')
    if (numeros.some((numero, i) => numero !== i + 1)) problemas.push('Las cajas no están numeradas de corrido.')
    if (new Set(guardados).size !== guardados.length) problemas.push('Hay un objeto en dos cajas.')
    if (enOrdenDeNumero(cajas)) problemas.push('Las cajas se preguntan en el orden de los números.')
    // CAJ-01: las opciones son todo lo guardado más los ajenos.
    if (opciones.length !== params.pares + params.ajenas) problemas.push('La cantidad de opciones no es la del nivel.')
    if (new Set(opciones).size !== opciones.length) problemas.push('Hay opciones repetidas.')
    if (guardados.some((id) => !opciones.includes(id))) problemas.push('Falta entre las opciones algo guardado.')
    for (const id of new Set([...guardados, ...opciones])) {
      if (!catalogo.has(id)) problemas.push(`${id} no es una herramienta ni un repuesto.`)
    }
    return problemas
  },
}
