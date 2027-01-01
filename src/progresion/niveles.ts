import type { Progreso } from '../datos/modelo'
import type { Correccion } from '../juegos/contratos'

/** PRO-01, PRO-02: partidas buenas para subir, y partidas de repaso antes de volver. */
export const PARTIDAS = 3

/** Lo que se jugó de punta a punta: tres rondas, o un armado. */
export interface Partida {
  objetivos: number
  /** De 0 a 1. */
  precision: number
  ayudas: number
}

export interface ResultadoProgreso {
  progreso: Progreso
  /** `repaso` es que pasó al nivel anterior por unas partidas; `vuelve`, que las terminó. */
  aviso: 'subio' | 'repaso' | 'vuelve' | null
  /** La partida sumó para subir. */
  buena: boolean
}

const indiceDe = (progreso: Progreso | undefined, niveles: readonly string[]) =>
  Math.max(0, niveles.indexOf(progreso?.nivel ?? ''))

const enCero = (niveles: readonly string[], indice: number, fijo: boolean): Progreso => ({
  nivel: niveles[indice]!,
  fijo,
  bien: 0,
  mal: 0,
})

/** Junta las rondas de una partida: cada una pesa según lo que pedía. */
export function juntar(rondas: readonly Pick<Correccion, 'objetivos' | 'precision'>[], ayudas: number): Partida {
  const objetivos = rondas.reduce((suma, r) => suma + r.objetivos, 0)
  const bien = rondas.reduce((suma, r) => suma + r.objetivos * r.precision, 0)
  return { objetivos, precision: objetivos ? bien / objetivos : 0, ayudas }
}

/** Margen para que 0,9 calculado con decimales siga siendo 0,9. */
const MARGEN = 1e-9

// PRO-01: 90 % bien. Con pocas piezas un solo error ya baja de ahí: entre 5 y 9 se perdona uno.
export const esBuena = ({ objetivos, precision, ayudas }: Partida): boolean =>
  ayudas === 0 &&
  (precision >= 0.9 - MARGEN || (objetivos >= 5 && objetivos * (1 - precision) <= 1 + MARGEN))

/** `niveles` son los ids en orden. Sin progreso, o con un nivel desconocido, se parte del primero. */
export function aplicarPartida(
  progreso: Progreso | undefined,
  niveles: readonly string[],
  partida: Partida,
): ResultadoProgreso {
  const indice = indiceDe(progreso, niveles)
  const quieto = enCero(niveles, indice, progreso?.fijo ?? false)
  // PRO-03: con el nivel fijo no se acumulan cuentas, así al soltarlo no sube de golpe.
  if (quieto.fijo) return { progreso: quieto, aviso: null, buena: false }

  const sube = (aviso: 'subio' | 'vuelve', buena: boolean) => ({
    progreso: enCero(niveles, indice + 1, false),
    aviso,
    buena,
  })
  const ultimo = indice >= niveles.length - 1
  const buena = esBuena(partida)

  // PRO-02: de repaso se juegan las tres y se vuelve, salgan como salgan.
  if (progreso?.repaso && !ultimo) {
    const repaso = progreso.repaso - 1
    return repaso > 0 ? { progreso: { ...quieto, repaso }, aviso: null, buena } : sube('vuelve', buena)
  }
  if (partida.precision < 0.6 - MARGEN && indice > 0)
    return { progreso: { ...enCero(niveles, indice - 1, false), repaso: PARTIDAS }, aviso: 'repaso', buena: false }

  // PRO-01: una que no llega no suma, pero tampoco borra las que ya estaban.
  const bien = Math.min(PARTIDAS, (progreso?.bien ?? 0) + Number(buena))
  if (bien >= PARTIDAS && !ultimo) return sube('subio', true)
  return { progreso: { ...quieto, bien: ultimo ? 0 : bien }, aviso: null, buena }
}

/** Un nivel menos y cuentas en cero; en el primero sólo limpia las cuentas. Conserva `fijo`. */
export function bajar(progreso: Progreso | undefined, niveles: readonly string[]): Progreso {
  // PRO-02: cuando lo elige la persona se queda ahí: no es un repaso.
  return enCero(niveles, Math.max(0, indiceDe(progreso, niveles) - 1), progreso?.fijo ?? false)
}
