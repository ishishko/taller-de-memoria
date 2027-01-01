import type { Ejemplo, Motor, PasoEjemplo } from './contratos'

/** Un toque del ejemplo. Con `respuesta` toca esa opción; sin ella, toca el botón y pasa al paso siguiente. */
export interface Toque<A> {
  dice: string
  /** Valor de `data-opcion` que se toca. */
  opcion?: string | number
  respuesta?: A
}

/** SES-07: ejemplo de un juego de rondas, con una ronda chica escrita a mano. */
export function ejemploDeRonda<R, A>(motor: Motor<never, R, A>, ronda: R, toques: readonly Toque<A>[]): Ejemplo<R, A> {
  const pasos = motor.pasos(ronda)
  let actual = 0
  let respuesta = motor.respuestaVacia(ronda)
  const escena = () => ({ respuesta, paso: pasos[actual] ?? null })
  const inicio = escena()
  return {
    ronda,
    boton: 'Confirmar',
    inicio,
    pasos: toques.map((toque): PasoEjemplo<A> => {
      if (toque.respuesta === undefined) actual += 1
      else respuesta = toque.respuesta
      const toca = toque.respuesta === undefined ? 'boton' : `[data-opcion="${toque.opcion}"]`
      return { dice: toque.dice, toca, luego: escena() }
    }),
  }
}
