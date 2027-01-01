import type { Correccion } from '../juegos/contratos'

export interface RegistroRonda extends Correccion {
  id: string
  /** Instante ISO. */
  fecha: string
  juego: string
  modalidad: string
  nivel: string
  diferido: boolean
  ayudas: number
  duracionMs?: number
}

export interface Progreso {
  /** Id del nivel actual. */
  nivel: string
  fijo: boolean
  /** Partidas buenas juntadas en este nivel (PRO-01). */
  bien: number
  /** Sin uso desde que se cuenta por partidas: queda en 0 para que las copias sigan sirviendo. */
  mal: number
  /** PRO-02: partidas que faltan para volver al nivel de arriba. Falta si no se está de repaso. */
  repaso?: number
}

export interface RecuerdoPendiente {
  objetivos: string[]
  vistos: string[]
  /** Ya se jugó otro juego después del pedido. */
  listo: boolean
}

export interface Ajustes {
  sonido: boolean
  /** Segundos para observar; `null` es sin límite. */
  limiteObservar: number | null
}

export interface Datos {
  version: 1
  rondas: RegistroRonda[]
  /** Por `juego/modalidad`. */
  progreso: Record<string, Progreso>
  /** Juegos que ya se jugaron con guía la primera vez. */
  practicados: string[]
  ajustes: Ajustes
  recuerdo: RecuerdoPendiente | null
  /** DAT-06: por juego, el último día local en que se pidió no ver más el ejemplo. Falta en datos viejos. */
  ejemplos?: Record<string, string>
}

export type Resultado<T> = { ok: true; valor: T } | { ok: false; motivo: string }

export const datosVacios = (): Datos => ({
  version: 1,
  rondas: [],
  progreso: {},
  practicados: [],
  ajustes: { sonido: true, limiteObservar: null },
  recuerdo: null,
})
