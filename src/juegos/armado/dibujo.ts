import { dibujos } from '../../catalogo/dibujos'
import type { IdObjeto } from '../../catalogo/objetos'

/** Lugar de la pieza o parte de la pantalla, en unidades del dibujo: x, y, ancho y alto. */
export type Caja = readonly [number, number, number, number]

export interface Pose {
  /** Transformación de cada parte marcada con `data-g`. */
  mover: Readonly<Record<string, string>>
  /** Corrimiento de los dientes de la correa. */
  dientes?: number
  chispa?: boolean
}

/** Todo lo que se ve de una sección de armado. El SVG es propio y fijo: nunca sale de datos de la persona. */
export interface DibujoArmado {
  caja: Caja
  /** Apaisado: las piezas van abajo en lugar de al costado. */
  ancho?: boolean
  /** Grados por milisegundo cuando anda. */
  velocidad: number
  /** De atrás hacia adelante. */
  orden: readonly string[]
  piezas: Readonly<Record<string, { caja: Caja; d: string }>>
  /** Pieza que se ve distinta una vez puesta. */
  enSitio?: Readonly<Record<string, string>>
  lugares: Readonly<Record<string, Caja>>
  /** Para nombrar cada lugar al lector de pantalla. */
  donde: Readonly<Record<string, string>>
  /** `marcha` va de 0, armando, a 1, andando. */
  pose(grados: number, marcha: number): Pose
  fondo: string
  /** Sólo con puesta a punto (ARM-05): `gira` se mueve y la marca de `frente` queda fija. */
  marcas?: { caja: Caja; fondo: string; gira: string; frente: string }
}

/** Una pieza que no va, con el dibujo que ya tiene en el catálogo. */
export const ajena = (id: IdObjeto): { caja: Caja; d: string } => ({ caja: [0, 0, 100, 100], d: dibujos[id]! })
