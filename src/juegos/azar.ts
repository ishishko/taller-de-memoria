// CON-02: el azar entra siempre como parámetro, para repetir una ronda con su semilla.
export type Azar = () => number

/** Generador mulberry32: chico, rápido y suficiente para repartir piezas. */
export function azarDesde(semilla: number): Azar {
  let estado = semilla >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const entero = (azar: Azar, desde: number, hasta: number): number =>
  desde + Math.floor(azar() * (hasta - desde + 1))

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = entero(azar, 0, i)
    ;[copia[i], copia[j]] = [copia[j] as T, copia[i] as T]
  }
  return copia
}

/** Elige `cantidad` elementos distintos; falla si no alcanzan, en vez de repetir. */
export function elegir<T>(lista: readonly T[], cantidad: number, azar: Azar): T[] {
  if (cantidad > lista.length) throw new Error(`Se pidieron ${cantidad} elementos y hay ${lista.length}`)
  return mezclar(lista, azar).slice(0, cantidad)
}

/** Azar con semilla nueva, para jugar. */
export const azarNuevo = (): Azar => azarDesde(crypto.getRandomValues(new Uint32Array(1))[0] ?? 1)
