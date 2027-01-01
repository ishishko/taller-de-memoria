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
  /** Rondas seguidas de 0,8 o más sin ayudas. */
  bien: number
  /** Rondas seguidas bajo 0,5. */
  mal: number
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
  /** Juegos cuya práctica ya se hizo. */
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
