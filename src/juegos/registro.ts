import type { Juego, Modalidad, Nivel } from './contratos'

// CON-01: cada carpeta con un index.ts es un juego; sumar uno no toca este archivo.
const modulos = import.meta.glob<Juego>('./*/index.ts', { eager: true, import: 'default' })

export const juegos: readonly Juego[] = Object.values(modulos).sort((a, b) => a.orden - b.orden)

export const buscarJuego = (id: string): Juego | undefined => juegos.find((juego) => juego.id === id)

export function buscarModalidad(juego: Juego, id?: string): Modalidad<unknown> {
  const modalidad = juego.modalidades.find((m) => m.id === id) ?? juego.modalidades[0]
  if (!modalidad) throw new Error(`${juego.id} no tiene modalidades`)
  return modalidad
}

/** CON-03: un nivel retirado o desconocido vuelve al primero, sin romper el progreso guardado. */
export function posicionNivel(modalidad: { niveles: readonly Nivel<unknown>[] }, id?: string): number {
  return Math.max(0, modalidad.niveles.findIndex((nivel) => nivel.id === id))
}
