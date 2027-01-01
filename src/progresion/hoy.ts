import type { RegistroRonda } from '../datos/modelo'
import type { Juego } from '../juegos/contratos'

export type JuegoProponible = Pick<Juego, 'id' | 'grupo' | 'orden'>

export const JUEGOS_POR_DIA = 3
export const RONDAS_POR_JUEGO = 3

/** Día local como texto, para guardar. */
export const diaLocal = (fecha: Date): string =>
  [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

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

/** PRO-06: terminada la propuesta, sigue el que hace más que no se juega, contando lo de hoy. */
export function despues(juegos: readonly JuegoProponible[], rondas: readonly RegistroRonda[]): string | undefined {
  const ultima = (id: string) =>
    Math.max(0, ...rondas.filter((r) => r.juego === id && !r.diferido).map((r) => new Date(r.fecha).getTime()))
  return [...juegos].sort((a, b) => ultima(a.id) - ultima(b.id) || a.orden - b.orden)[0]?.id
}

/** Si el juego ya tiene las rondas de una partida ese día, sin contar el recuerdo diferido. */
export function hecho(
  juego: string,
  rondas: readonly RegistroRonda[],
  ahora: Date,
  necesarias = RONDAS_POR_JUEGO,
): boolean {
  const hoy = diaDe(ahora)
  // PRO-04: tres rondas del día local, o un solo armado.
  const delDia = rondas.filter((r) => r.juego === juego && !r.diferido && diaDe(new Date(r.fecha)) === hoy)
  return delDia.length >= necesarias
}
