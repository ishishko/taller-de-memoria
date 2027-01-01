import { elegir, mezclar } from '../azar'
import type { Motor } from '../contratos'

export type Contorno = 'hexagono' | 'circulo' | 'cuadrado' | 'triangulo'
export type Agujero = 'redondo' | 'cuadrado' | 'cruz' | 'ninguno'
export type Muescas = 0 | 2 | 4

export interface Pieza {
  contorno: Contorno
  agujero: Agujero
  muescas: Muescas
}

export interface ParamsControl {
  iguales: number
  total: number
  columnas: number
  /** En cuántos rasgos difieren las distintas: 3 es fácil, 1 es difícil. */
  diferencias: 1 | 2 | 3
}

export interface RondaControl {
  modelo: Pieza
  piezas: readonly Pieza[]
  columnas: number
}

/** Lugares marcados. */
export type RespuestaControl = readonly number[]

const contornos: Record<Contorno, string> = {
  hexagono: 'Hexágono',
  circulo: 'Círculo',
  cuadrado: 'Cuadrado',
  triangulo: 'Triángulo',
}
const agujeros: Record<Agujero, string> = {
  redondo: 'agujero redondo',
  cuadrado: 'agujero cuadrado',
  cruz: 'agujero en cruz',
  ninguno: 'sin agujero',
}
const muescas: readonly Muescas[] = [0, 2, 4]

/** Todas las combinaciones de rasgos. */
const piezasPosibles: readonly Pieza[] = (Object.keys(contornos) as Contorno[]).flatMap((contorno) =>
  (Object.keys(agujeros) as Agujero[]).flatMap((agujero) =>
    muescas.map((cantidad) => ({ contorno, agujero, muescas: cantidad })),
  ),
)

/** Descripción para lectores de pantalla. */
export function describir({ contorno, agujero, muescas }: Pieza): string {
  // CTR-01: nombra los tres rasgos, así dos piezas distintas nunca se leen igual.
  return `${contornos[contorno]}, ${agujeros[agujero]}, ${muescas === 0 ? 'sin' : muescas} muescas`
}

const rasgosDistintos = (a: Pieza, b: Pieza): number =>
  Number(a.contorno !== b.contorno) + Number(a.agujero !== b.agujero) + Number(a.muescas !== b.muescas)

const lugaresIguales = ({ modelo, piezas }: RondaControl): number[] =>
  piezas.flatMap((pieza, i) => (rasgosDistintos(pieza, modelo) === 0 ? [i] : []))

export const motor: Motor<ParamsControl, RondaControl, RespuestaControl> = {
  generar({ iguales, total, columnas, diferencias }, azar) {
    const modelo = elegir(piezasPosibles, 1, azar)[0]!
    // CTR-01: las distintas cambian exactamente los rasgos del nivel. Se recorren las variantes
    // mezcladas antes de repetir, para que sean lo más variadas posible.
    const variantes = mezclar(
      piezasPosibles.filter((pieza) => rasgosDistintos(pieza, modelo) === diferencias),
      azar,
    )
    const distintas = Array.from({ length: total - iguales }, (_, i) => variantes[i % variantes.length]!)
    const copias = Array.from({ length: iguales }, () => modelo)
    return { modelo, piezas: mezclar([...copias, ...distintas], azar).map((p) => ({ ...p })), columnas }
  },

  pasos: () => [{ tipo: 'responder', indice: 0 }],

  consigna: () => 'Marcá las iguales al modelo.',

  respuestaVacia: () => [],

  listo: (_ronda, respuesta) => respuesta.length > 0,

  respuestaCorrecta: lugaresIguales,

  corregir(ronda, respuesta) {
    const iguales = new Set(lugaresIguales(ronda))
    const marcadas = new Set(respuesta)
    const objetivos = iguales.size
    const aciertos = [...marcadas].filter((i) => iguales.has(i)).length
    const deMas = marcadas.size - aciertos
    // CTR-02: las marcadas de más descuentan, así marcar todo no da ventaja; nunca baja de 0.
    return {
      objetivos,
      aciertos,
      errores: objetivos - aciertos + deMas,
      precision: Math.max(0, aciertos - deMas) / objetivos,
    }
  },

  validar(ronda, { iguales, total, columnas, diferencias }) {
    const problemas: string[] = []
    const { modelo, piezas } = ronda
    if (ronda.columnas !== columnas) problemas.push('cantidad de columnas incorrecta')
    if (piezas.length !== total) problemas.push('cantidad de piezas incorrecta')
    const conocidas = new Set(piezasPosibles.map(describir))
    if ([modelo, ...piezas].some((pieza) => !conocidas.has(describir(pieza)))) {
      problemas.push('hay una pieza con rasgos inexistentes')
    }
    // CTR-01: las iguales justas y las demás difieren en exactamente lo que pide el nivel.
    if (lugaresIguales(ronda).length !== iguales) problemas.push('cantidad de iguales incorrecta')
    const malas = piezas.filter((pieza) => ![0, diferencias].includes(rasgosDistintos(pieza, modelo)))
    if (malas.length > 0) problemas.push('hay distintas con otra cantidad de rasgos cambiados')
    return problemas
  },

  // CTR-02: marcar todo tiene que dar 0.
  respuestaTodo: (ronda) => ronda.piezas.map((_, i) => i),
}
