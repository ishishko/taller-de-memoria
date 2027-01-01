import type { RegistroRonda } from '../datos/modelo'
import type { Juego } from '../juegos/contratos'

export type JuegoProponible = Pick<Juego, 'id' | 'grupo' | 'orden'>

export const JUEGOS_POR_DIA = 3
export const RONDAS_POR_JUEGO = 3

// PRO-04: el día es el local, no el de UTC.
const diaDe = (fecha: Date) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()).getTime()

/** Ids propuestos para el día de `ahora` (día local). Las rondas de ese día no cambian la propuesta. */
export function proponer(
  juegos: readonly JuegoProponible[],
  rondas: readonly RegistroRonda[],
  ahora: Date,
): string[] {
  const hoy = diaDe(ahora)
  const ultima = new Map<string, number>()
  for (const ronda of rondas) {
    const fecha = new Date(ronda.fecha)
    // PRO-04: sólo miran los días anteriores, así la propuesta no cambia durante el día.
    if (ronda.diferido || diaDe(fecha) >= hoy) continue
    ultima.set(ronda.juego, Math.max(fecha.getTime(), ultima.get(ronda.juego) ?? 0))
  }

  // PRO-04: primero los nunca jugados y después los que hace más; a igualdad, por `orden`.
  const cola = [...juegos].sort((a, b) => (ultima.get(a.id) ?? 0) - (ultima.get(b.id) ?? 0) || a.orden - b.orden)
  const elegidos = cola.slice(0, JUEGOS_POR_DIA)
  // PRO-04: al menos dos grupos; se cambia el más reciente por el más viejo de otro grupo.
  if (elegidos.every((j) => j.grupo === elegidos[0]!.grupo)) {
    const otro = cola.find((j) => j.grupo !== elegidos[0]!.grupo)
    if (otro) elegidos[elegidos.length - 1] = otro
  }
  return elegidos.map((j) => j.id)
}

/** Si el juego ya tiene `RONDAS_POR_JUEGO` rondas ese día, sin contar el recuerdo diferido. */
export function hecho(juego: string, rondas: readonly RegistroRonda[], ahora: Date): boolean {
  const hoy = diaDe(ahora)
  // PRO-04: tres rondas del día local.
  const delDia = rondas.filter((r) => r.juego === juego && !r.diferido && diaDe(new Date(r.fecha)) === hoy)
  return delDia.length >= RONDAS_POR_JUEGO
}
