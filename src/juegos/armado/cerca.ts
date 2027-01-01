export interface Recuadro {
  id: string
  left: number
  right: number
  top: number
  bottom: number
  /** Ya tiene una pieza: a igual distancia se prefiere uno libre. */
  ocupado: boolean
}

/** Cuántos píxeles afuera de un lugar todavía cuentan. */
export const MARGEN = 52

// ARM-07: no hace falta puntería; gana el lugar más próximo al dedo y, entre pegados, el de centro más cercano.
export function lugarCercano(x: number, y: number, lugares: readonly Recuadro[]): string | null {
  let mejor: string | null = null
  let menor = MARGEN
  for (const { id, left, right, top, bottom, ocupado } of lugares) {
    const afuera = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom))
    const alCentro = Math.hypot(x - (left + right) / 2, y - (top + bottom) / 2)
    const distancia = afuera + alCentro * 0.12 + (ocupado ? 6 : 0)
    if (afuera < MARGEN && distancia < menor) {
      menor = distancia
      mejor = id
    }
  }
  return mejor
}
