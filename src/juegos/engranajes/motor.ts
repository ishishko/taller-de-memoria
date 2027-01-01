import { mezclar } from '../azar'
import type { Motor } from '../contratos'

export type Giro = 'derecha' | 'izquierda'
export type Union = 'contacto' | 'correa'

export interface Caso {
  /** Cómo se une cada engranaje con el siguiente: una menos que engranajes. */
  uniones: readonly Union[]
  giroInicial: Giro
  disposicion: 'fila' | 'subida' | 'bajada'
}

export interface ParamsEngranajes {
  minimo: number
  maximo: number
  correas: number
  casos: number
}

export interface RondaEngranajes {
  casos: readonly Caso[]
}

/** Giro elegido en cada caso. */
export type RespuestaEngranajes = readonly (Giro | null)[]

const giros: readonly Giro[] = ['derecha', 'izquierda']
const disposiciones: readonly Caso['disposicion'][] = ['fila', 'subida', 'bajada']

const inverso = (giro: Giro): Giro => (giro === 'derecha' ? 'izquierda' : 'derecha')

/** Giro de un engranaje de la cadena; 0 es el primero. */
export function giroDe(caso: Caso, indice: number): Giro {
  // ENG-01: los que se tocan giran al revés; los unidos por correa giran igual.
  const contactos = caso.uniones.slice(0, indice).filter((union) => union === 'contacto').length
  return contactos % 2 === 0 ? caso.giroInicial : inverso(caso.giroInicial)
}

const giroFinal = (caso: Caso): Giro => giroDe(caso, caso.uniones.length)

/** Todas las formas de unir `largo` tramos usando exactamente `correas` correas. */
function cadenas(largo: number, correas: number): Union[][] {
  if (correas < 0 || correas > largo) return []
  if (largo === 0) return [[]]
  return [
    ...cadenas(largo - 1, correas).map((resto): Union[] => ['contacto', ...resto]),
    ...cadenas(largo - 1, correas - 1).map((resto): Union[] => ['correa', ...resto]),
  ]
}

const clave = (caso: Caso): string => JSON.stringify([caso.uniones, caso.giroInicial, caso.disposicion])

export const motor: Motor<ParamsEngranajes, RondaEngranajes, RespuestaEngranajes> = {
  generar({ minimo, maximo, correas, casos }, azar) {
    const posibles = Array.from({ length: maximo - minimo + 1 }, (_, i) =>
      cadenas(minimo + i - 1, correas),
    ).flat()
    const porLado = casos / 2
    // ENG-02: la mitad para cada lado. Se enumera todo y se elige, sin reintentos.
    const elegidos = giros.flatMap((final) => {
      const variantes = mezclar(posibles, azar).map((uniones) => {
        // El giro inicial sale del final buscado: cantidad par de contactos lo conserva.
        const par = uniones.filter((union) => union === 'contacto').length % 2 === 0
        const giroInicial = par ? final : inverso(final)
        return mezclar(disposiciones, azar).map((disposicion): Caso => ({ uniones, giroInicial, disposicion }))
      })
      // ENG-02: primero una vez cada cadena; sólo si no alcanzan se repite con otra disposición.
      const enOrden = disposiciones.flatMap((_, vuelta) => variantes.map((variante) => variante[vuelta]!))
      if (enOrden.length < porLado) throw new Error(`No alcanzan los casos distintos para ${casos}`)
      return enOrden.slice(0, porLado)
    })
    return { casos: mezclar(elegidos, azar) }
  },

  pasos: (ronda) => ronda.casos.map((_, indice) => ({ tipo: 'responder', indice })),

  consigna: () => '¿Para qué lado gira el último?',

  respuestaVacia: (ronda) => ronda.casos.map(() => null),

  listo: (_ronda, respuesta, paso) => respuesta[paso.indice] != null,

  respuestaCorrecta: (ronda) => ronda.casos.map(giroFinal),

  corregir({ casos }, respuesta) {
    // ENG-03: acertados sobre el total.
    const objetivos = casos.length
    const aciertos = casos.filter((caso, i) => respuesta[i] === giroFinal(caso)).length
    return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
  },

  validar({ casos }, params) {
    const problemas: string[] = []
    // ENG-02: la cantidad pedida, todos distintos y la mitad para cada lado.
    if (casos.length !== params.casos) problemas.push('cantidad de casos incorrecta')
    if (new Set(casos.map(clave)).size !== casos.length) problemas.push('casos repetidos')
    for (const giro of giros) {
      if (casos.filter((caso) => giroFinal(caso) === giro).length !== params.casos / 2) {
        problemas.push(`reparto desparejo hacia la ${giro}`)
      }
    }
    casos.forEach((caso, i) => {
      const engranajes = caso.uniones.length + 1
      if (engranajes < params.minimo || engranajes > params.maximo) {
        problemas.push(`el caso ${i + 1} tiene una cadena fuera de medida`)
      }
      if (caso.uniones.filter((union) => union === 'correa').length !== params.correas) {
        problemas.push(`el caso ${i + 1} no tiene las correas del nivel`)
      }
      if (
        caso.uniones.some((union) => union !== 'contacto' && union !== 'correa') ||
        !giros.includes(caso.giroInicial) ||
        !disposiciones.includes(caso.disposicion)
      ) {
        problemas.push(`el caso ${i + 1} tiene valores desconocidos`)
      }
    })
    return problemas
  },
}
