import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
import { modalidades } from './contenido'
import { giroDe, motor, type ParamsEngranajes, type RespuestaEngranajes, type RondaEngranajes } from './motor'
import vista from './VistaEngranajes.vue'

export default {
  id: 'engranajes',
  orden: 8,
  nombre: 'Engranajes',
  capacidad: 'Razonar paso a paso',
  dibujo: 'engranaje',
  grupo: 'razonamiento',
  descripcion: 'Mirá cómo gira el primero y deducí cómo gira el último.',
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { casos: [{ uniones: ['contacto'], giroInicial: 'derecha', disposicion: 'fila' }] },
    [
      { dice: 'Si se tocan, giran al revés. Elegí para dónde gira el último.', opcion: 'izquierda', respuesta: ['izquierda'] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta, { indice }) {
    const caso = ronda.casos[indice]!
    const giro = giroDe(caso, caso.uniones.length)
    return respuesta[indice] === giro ? null : giro
  },
} satisfies Juego<ParamsEngranajes, RondaEngranajes, RespuestaEngranajes>
