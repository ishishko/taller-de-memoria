import type { Paso } from '../juegos/contratos'

/** `preparar`: hace falta generar una ronda nueva y llamar a `empezarRonda`. */
export type Etapa = 'explicacion' | 'preparar' | 'jugando' | 'revisar' | 'resumen'

export interface EstadoSesion {
  etapa: Etapa
  /** La ronda actual es de práctica: no lleva puntaje ni se guarda. */
  practica: boolean
  pasos: readonly Paso[]
  /** Paso actual dentro de `pasos`. */
  actual: number
  /** Paso al que se vuelve después de mirar otra vez; `null` si no hay ayuda en curso. */
  volverA: number | null
  /** Paso donde se pidió la pista; `null` si no se pidió. */
  pistaEn: number | null
  ayudas: number
  /** Rondas con puntaje ya terminadas en esta partida. */
  jugadas: number
  total: number
  pausada: boolean
}

type TipoAyuda = 'volver-a-mirar' | 'pista'

// Todo lo que pertenece a una ronda: cada ronda nueva arranca sin arrastre.
const rondaLimpia = () => ({
  pasos: [] as readonly Paso[],
  actual: 0,
  volverA: null,
  pistaEn: null,
  ayudas: 0,
  pausada: false,
})

const preparar = (estado: EstadoSesion): EstadoSesion => ({ ...estado, ...rondaLimpia(), etapa: 'preparar' })

/** Arranca en la explicación; `practicado` evita repetir la práctica. */
export function crear({ practicado, total }: { practicado: boolean; total: number }): EstadoSesion {
  // SES-01: la práctica es sólo la primera vez.
  return { ...rondaLimpia(), etapa: 'explicacion', practica: !practicado, jugadas: 0, total }
}

/** De la explicación a `preparar`. */
export function comenzar(estado: EstadoSesion): EstadoSesion {
  return estado.etapa === 'explicacion' ? preparar(estado) : estado
}

export function empezarRonda(estado: EstadoSesion, pasos: readonly Paso[]): EstadoSesion {
  return estado.etapa === 'preparar' ? { ...estado, ...rondaLimpia(), pasos, etapa: 'jugando' } : estado
}

const enJuego = (estado: EstadoSesion) => estado.etapa === 'jugando' && !estado.pausada

/** Paso siguiente, o `revisar` después del último. */
export function avanzar(estado: EstadoSesion): EstadoSesion {
  if (!enJuego(estado)) return estado
  const siguiente = estado.actual + 1
  // SES-02: terminado el repaso, se vuelve a la misma pregunta.
  if (estado.volverA !== null && estado.pasos[siguiente]?.tipo !== 'observar')
    return { ...estado, actual: estado.volverA, volverA: null }
  if (siguiente >= estado.pasos.length) return { ...estado, etapa: 'revisar' }
  return { ...estado, actual: siguiente }
}

/** Comienzo del último bloque de observar antes del paso actual; `null` si no hubo. */
function inicioDeRepaso({ pasos, actual }: EstadoSesion): number | null {
  let i = actual - 1
  while (i >= 0 && pasos[i]?.tipo !== 'observar') i--
  if (i < 0) return null
  while (pasos[i - 1]?.tipo === 'observar') i--
  return i
}

export function puedePedirAyuda(estado: EstadoSesion, tipo: TipoAyuda): boolean {
  // SES-02: una por ronda y sólo ante una pregunta; SES-03: nada en pausa.
  if (!enJuego(estado) || estado.ayudas > 0 || estado.pasos[estado.actual]?.tipo !== 'responder') return false
  return tipo === 'pista' || inicioDeRepaso(estado) !== null
}

export function pedirAyuda(estado: EstadoSesion, tipo: TipoAyuda): EstadoSesion {
  if (!puedePedirAyuda(estado, tipo)) return estado
  const ayudado = { ...estado, ayudas: estado.ayudas + 1 }
  if (tipo === 'pista') return { ...ayudado, pistaEn: estado.actual }
  return { ...ayudado, actual: inicioDeRepaso(estado)!, volverA: estado.actual }
}

/** Cierra la revisión: a `preparar`, o a `resumen` si era la última ronda. */
export function cerrarRevision(estado: EstadoSesion): EstadoSesion {
  if (estado.etapa !== 'revisar') return estado
  // SES-01: la práctica no cuenta entre las rondas.
  if (estado.practica) return { ...preparar(estado), practica: false }
  const jugadas = estado.jugadas + 1
  return jugadas < estado.total ? { ...preparar(estado), jugadas } : { ...estado, etapa: 'resumen', jugadas }
}

/** Descarta la ronda en curso y pide una nueva. */
export function repetir(estado: EstadoSesion): EstadoSesion {
  // SES-04: no cuenta como jugada; en revisión ya se guardó y no se puede descartar.
  return estado.etapa === 'jugando' ? preparar(estado) : estado
}

export function pausar(estado: EstadoSesion): EstadoSesion {
  // SES-03: sólo se pausa una ronda en juego.
  return enJuego(estado) ? { ...estado, pausada: true } : estado
}

export function seguir(estado: EstadoSesion): EstadoSesion {
  return estado.pausada ? { ...estado, pausada: false } : estado
}

/** Desde el resumen, otra tanda de `total` rondas. */
export function otraPartida(estado: EstadoSesion): EstadoSesion {
  return estado.etapa === 'resumen' ? { ...preparar(estado), jugadas: 0 } : estado
}
