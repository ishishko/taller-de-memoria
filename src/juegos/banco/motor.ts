import { idsDe, objeto } from '../../catalogo/objetos'
import { elegir } from '../azar'
import type { Motor } from '../contratos'

export interface ParamsBanco {
  herramientas: number
  /** Casilleros por lado: 3 o 4. */
  lado: number
}

export interface RondaBanco {
  lado: number
  /** Herramientas en el orden en que se preguntan, con su casillero (0 a lado² - 1). */
  piezas: readonly { id: string; casillero: number }[]
}

/** Casillero elegido para cada pieza, en el orden de `piezas`; `null` si falta responder. */
export type RespuestaBanco = readonly (number | null)[]

export const motor: Motor<ParamsBanco, RondaBanco, RespuestaBanco> = {
  generar({ herramientas, lado }, azar) {
    // BAN-01: casilleros distintos y sorteados aparte, así el orden de las preguntas no los sigue.
    const ids = elegir(idsDe('herramienta'), herramientas, azar)
    const casilleros = elegir([...Array(lado * lado).keys()], herramientas, azar)
    return { lado, piezas: ids.map((id, i) => ({ id, casillero: casilleros[i]! })) }
  },

  // BAN-01: se observa una vez y se pregunta una herramienta por vez.
  pasos: (ronda) => [
    { tipo: 'observar', indice: 0 },
    ...ronda.piezas.map((_, indice) => ({ tipo: 'responder' as const, indice })),
  ],

  consigna: (ronda, paso) =>
    paso.tipo === 'observar'
      ? 'Mirá dónde está cada herramienta.'
      : `¿Dónde estaba: ${objeto(ronda.piezas[paso.indice]!.id).nombre}?`,

  respuestaVacia: (ronda) => ronda.piezas.map(() => null),

  listo: (_ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta[paso.indice] != null,

  respuestaCorrecta: (ronda) => ronda.piezas.map((pieza) => pieza.casillero),

  corregir({ piezas }, respuesta) {
    // BAN-02: bien ubicadas sobre el total.
    const objetivos = piezas.length
    const aciertos = piezas.filter((pieza, i) => respuesta[i] === pieza.casillero).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ lado, piezas }, params) {
    const casilleros = piezas.map((p) => p.casillero)
    const herramientas: readonly string[] = idsDe('herramienta')
    const problemas: [boolean, string][] = [
      [lado !== params.lado, 'la grilla no es la del nivel'],
      [piezas.length !== params.herramientas, 'la cantidad de herramientas no es la del nivel'],
      [new Set(piezas.map((p) => p.id)).size !== piezas.length, 'hay herramientas repetidas'],
      [piezas.some((p) => !herramientas.includes(p.id)), 'hay objetos que no son herramientas'],
      // BAN-02: dos herramientas no comparten casillero.
      [new Set(casilleros).size !== casilleros.length, 'hay casilleros repetidos'],
      [casilleros.some((c) => !Number.isInteger(c) || c < 0 || c >= lado * lado), 'hay casilleros fuera de la grilla'],
    ]
    return problemas.filter(([hay]) => hay).map(([, problema]) => problema)
  },
}
