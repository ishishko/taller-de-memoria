import type { RecuerdoPendiente } from '../datos/modelo'
import { elegir, mezclar, type Azar } from '../juegos/azar'
import type { Correccion, Recuerdo } from '../juegos/contratos'

export const OBJETIVOS = 3
export const AJENOS = 3

export interface RondaRecuerdo {
  objetivos: readonly string[]
  /** Mezcladas. */
  opciones: readonly string[]
}

/**
 * Estado después de terminar una partida. `nuevo` es el recuerdo que deja el juego terminado, si tiene.
 * Un recuerdo nuevo reemplaza al anterior; un juego sin recuerdo deja listo el que había.
 */
export function alTerminar(anterior: RecuerdoPendiente | null, nuevo: Recuerdo | null): RecuerdoPendiente | null {
  // PRO-05: se pregunta recién después de otro juego.
  if (nuevo) return { ...nuevo, listo: false }
  return anterior && { ...anterior, listo: true }
}

/** `catalogo` son los ids posibles. `null` si no alcanza para armar la ronda. */
export function armar(recuerdo: RecuerdoPendiente, catalogo: readonly string[], azar: Azar): RondaRecuerdo | null {
  const pedidos = [...new Set(recuerdo.objetivos)].filter((id) => catalogo.includes(id))
  // PRO-05: las incorrectas no pueden haber aparecido en el pedido.
  const ajenos = [...new Set(catalogo)].filter(
    (id) => !recuerdo.vistos.includes(id) && !recuerdo.objetivos.includes(id),
  )
  if (pedidos.length < OBJETIVOS || ajenos.length < AJENOS) return null
  const objetivos = elegir(pedidos, OBJETIVOS, azar)
  return { objetivos, opciones: mezclar([...objetivos, ...elegir(ajenos, AJENOS, azar)], azar) }
}

export function corregir({ objetivos }: RondaRecuerdo, marcadas: readonly string[]): Correccion {
  const aciertos = objetivos.filter((id) => marcadas.includes(id)).length
  const demas = marcadas.filter((id) => !objetivos.includes(id)).length
  // PRO-05: errores son faltantes más de más; lo de más descuenta para que marcar todo no sirva.
  return {
    objetivos: objetivos.length,
    aciertos,
    errores: objetivos.length - aciertos + demas,
    precision: Math.max(0, aciertos - demas) / objetivos.length,
  }
}
