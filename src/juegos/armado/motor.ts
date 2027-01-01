import { entero, mezclar } from '../azar'
import type { Motor } from '../contratos'

/** Textos de una pieza. */
export interface PiezaArmado {
  nombre: string
  /** Con artículo: "la biela". */
  con: string
  mal: string
  va: string
}

/** Datos de un conjunto a armar. */
export interface Seccion {
  piezas: Readonly<Record<string, PiezaArmado>>
  /** Orden en que se explican los problemas. */
  orden: readonly string[]
  /** Si después de armar hay puesta a punto. */
  punto: boolean
  boton: string
}

/** Datos de un nivel. */
export interface ParamsArmado {
  piezas: readonly string[]
  silueta: boolean
  ajenas?: readonly string[]
}

/** Cada lugar se nombra con el id de la pieza que va ahí. */
export interface RondaArmado {
  piezas: readonly string[]
  bandeja: readonly string[]
  silueta: boolean
  /** Desfase inicial en grados. */
  giro: number
}

/** `puestas` va de lugar a pieza. */
export interface RespuestaArmado {
  puestas: Readonly<Record<string, string>>
  giro: number
}

/** El único problema que se explica. */
export interface Diagnostico {
  tipo: 'ajena' | 'mal' | 'falta'
  pieza: string
  problema: string
  va: string
}

export const PASO_GIRO = 12

const filtrar = (
  respuesta: RespuestaArmado,
  queda: (lugar: string, pieza: string) => boolean,
): RespuestaArmado => ({
  ...respuesta,
  puestas: Object.fromEntries(Object.entries(respuesta.puestas).filter(([lugar, pieza]) => queda(lugar, pieza))),
})

// ARM-01: una pieza, un lugar. Se saca de donde estaba para no duplicarla, y la que ocupaba
// el destino queda libre, o sea que vuelve a la bandeja.
export function poner(respuesta: RespuestaArmado, pieza: string, lugar: string): RespuestaArmado {
  const resto = filtrar(respuesta, (_, otra) => otra !== pieza)
  return { ...resto, puestas: { ...resto.puestas, [lugar]: pieza } }
}

export const sacar = (respuesta: RespuestaArmado, lugar: string): RespuestaArmado =>
  filtrar(respuesta, (otro) => otro !== lugar)

// ARM-01: la bandeja se deduce de lo puesto, así ninguna pieza se pierde.
export function enBandeja(ronda: RondaArmado, respuesta: RespuestaArmado): string[] {
  const puestas = new Set(Object.values(respuesta.puestas))
  return ronda.bandeja.filter((pieza) => !puestas.has(pieza))
}

// ARM-02: se explica un solo problema, para corregir de a una cosa. Primero una ajena, después
// una mal puesta y después una que falta. El giro no se mira: se ajusta en otro paso.
export function diagnosticar(seccion: Seccion, ronda: RondaArmado, respuesta: RespuestaArmado): Diagnostico | null {
  const puestas = Object.entries(respuesta.puestas)
  const explicar = (tipo: Diagnostico['tipo'], pieza: string): Diagnostico => {
    const { con, mal, va } = seccion.piezas[pieza]!
    return { tipo, pieza, problema: tipo === 'falta' ? `Falta ${con}.` : mal, va }
  }

  const ajena = puestas.find(([, pieza]) => !ronda.piezas.includes(pieza))
  if (ajena) return explicar('ajena', ajena[1])

  const enOrden = seccion.orden.filter((pieza) => ronda.piezas.includes(pieza))
  const mal = enOrden.find((id) => puestas.some(([lugar, pieza]) => pieza === id && lugar !== id))
  if (mal) return explicar('mal', mal)

  const falta = enOrden.find((id) => !puestas.some(([, pieza]) => pieza === id))
  return falta ? explicar('falta', falta) : null
}

// ARM-03: vuelven sólo las mal puestas, para no hacer rehacer lo que ya estaba bien.
export const devolver = (respuesta: RespuestaArmado): RespuestaArmado =>
  filtrar(respuesta, (lugar, pieza) => lugar === pieza)

// ARM-05: se gira de a un paso fijo, sin mover las piezas.
export const girar = (respuesta: RespuestaArmado, sentido: 1 | -1): RespuestaArmado => ({
  ...respuesta,
  giro: respuesta.giro + sentido * PASO_GIRO,
})

// ARM-05: las marcas coinciden en cualquier vuelta completa.
export const juntas = (respuesta: RespuestaArmado): boolean => respuesta.giro % 360 === 0

// ARM-04: cuenta el primer intento. Una pieza falla si se probó en un lugar que no es el suyo;
// probar con piezas todavía en la bandeja no la cuenta como error.
export const sumarFallidas = (fallidas: readonly string[], ronda: RondaArmado, respuesta: RespuestaArmado): string[] => [
  ...new Set([
    ...fallidas,
    ...Object.entries(respuesta.puestas)
      .filter(([lugar, pieza]) => lugar !== pieza && ronda.piezas.includes(pieza))
      .map(([, pieza]) => pieza),
  ]),
]

/** La respuesta que se corrige al terminar: todo en su lugar, menos lo que falló alguna vez. */
export const primerIntento = (ronda: RondaArmado, fallidas: readonly string[]): RespuestaArmado => ({
  puestas: Object.fromEntries(ronda.piezas.filter((pieza) => !fallidas.includes(pieza)).map((pieza) => [pieza, pieza])),
  giro: 0,
})

export function crearMotor(seccion: Seccion): Motor<ParamsArmado, RondaArmado, RespuestaArmado> {
  return {
    generar({ piezas, silueta, ajenas = [] }, azar) {
      // ARM-05: desfase de 3 a 5 pasos hacia cualquier lado, para que se note y se corrija rápido.
      const giro = seccion.punto ? (azar() < 0.5 ? -1 : 1) * entero(azar, 3, 5) * PASO_GIRO : 0
      // ARM-06: el nivel son datos; la bandeja se mezcla para no delatar dónde va cada pieza.
      return { piezas: [...piezas], bandeja: mezclar([...piezas, ...ajenas], azar), silueta, giro }
    },

    // CON-04: todos los órdenes de la bandeja, por los 6 desfases si hay puesta a punto.
    variantes: ({ piezas, ajenas = [] }) =>
      [...piezas, ...ajenas].reduce((total, _, i) => total * (i + 1), 1) * (seccion.punto ? 6 : 1),

    // ARM-05: con puesta a punto primero se arma y después se enciende.
    pasos: () =>
      seccion.punto
        ? [
            { tipo: 'responder', indice: 0, boton: seccion.boton },
            { tipo: 'responder', indice: 1, boton: 'Encender' },
          ]
        : [{ tipo: 'responder', indice: 0, boton: seccion.boton }],

    consigna(ronda, paso) {
      if (paso.indice === 1) return 'Girá el volante hasta juntar las marcas.'
      // ARM-06: si hay piezas de más se avisa, para que no se intente ubicar todas.
      const sobran = ronda.bandeja.length - ronda.piezas.length
      if (!sobran) return 'Poné cada pieza en su lugar.'
      return sobran === 1 ? 'Armalo. Ojo: una no va.' : `Armalo. Ojo: ${sobran} no van.`
    },

    respuestaVacia: (ronda) => ({ puestas: {}, giro: ronda.giro }),

    // ARM-06: se puede probar en cualquier momento; el diagnóstico explica qué falla.
    listo: () => true,

    // ARM-05: la correcta queda a punto, con giro 0.
    respuestaCorrecta: (ronda) => ({
      puestas: Object.fromEntries(ronda.piezas.map((pieza) => [pieza, pieza])),
      giro: 0,
    }),

    corregir({ piezas }, respuesta) {
      // ARM-04: se corrige por piezas; el giro no cuenta.
      const objetivos = piezas.length
      const aciertos = piezas.filter((pieza) => respuesta.puestas[pieza] === pieza).length
      return { objetivos, aciertos, errores: objetivos - aciertos, precision: aciertos / objetivos }
    },

    validar({ piezas, bandeja, silueta }, params) {
      const iguales = (a: readonly string[], b: readonly string[]) =>
        a.length === b.length && [...a].sort().join() === [...b].sort().join()
      const problemas: [boolean, string][] = [
        // ARM-06: la ronda respeta los datos del nivel.
        [!iguales(piezas, params.piezas), 'las piezas no son las del nivel'],
        [!iguales(bandeja, [...params.piezas, ...(params.ajenas ?? [])]), 'la bandeja no es la del nivel'],
        // ARM-01: una pieza repetida podría ocupar dos lugares.
        [new Set(bandeja).size !== bandeja.length, 'hay piezas repetidas'],
        [silueta !== params.silueta, 'la silueta no es la del nivel'],
        // ARM-02: sin textos no se puede explicar el problema.
        [bandeja.some((pieza) => !Object.hasOwn(seccion.piezas, pieza)), 'hay piezas sin textos en la sección'],
      ]
      return problemas.filter(([hay]) => hay).map(([, problema]) => problema)
    },
  }
}
