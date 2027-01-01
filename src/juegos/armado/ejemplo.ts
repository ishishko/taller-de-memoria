import type { Ejemplo } from '../contratos'
import type { RespuestaArmado, RondaArmado, Seccion } from './motor'

/** Ejemplo de una sección: falta poner una sola pieza, `pieza`, y después se prueba. */
export function ejemploDeArmado(
  seccion: Seccion,
  piezas: readonly string[],
  pieza: string,
): Ejemplo<RondaArmado, RespuestaArmado> {
  const paso = { tipo: 'responder', indice: 0 } as const
  const puestas = Object.fromEntries(piezas.map((id) => [id, id]))
  const { [pieza]: _, ...resto } = puestas
  const antes = { puestas: resto, giro: 0 }
  const listo = { puestas, giro: 0 }
  return {
    ronda: { piezas, bandeja: piezas, silueta: true, giro: 0 },
    boton: seccion.boton,
    inicio: { respuesta: antes, paso },
    pasos: [
      { dice: 'Tocá una pieza.', toca: `[data-pieza="${pieza}"]`, luego: { respuesta: antes, paso, elegida: pieza } },
      {
        dice: 'Tocá su lugar. También podés arrastrarla.',
        toca: `[data-lugar="${pieza}"]`,
        luego: { respuesta: listo, paso },
      },
      {
        dice: seccion.punto
          ? 'Montá, juntá las marcas y tocá Encender.'
          : `Cuando estén todas, tocá ${seccion.boton}.`,
        toca: 'boton',
        luego: { respuesta: listo, paso, andando: true },
      },
    ],
  }
}
