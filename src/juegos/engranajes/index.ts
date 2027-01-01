import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsEngranajes, type RespuestaEngranajes, type RondaEngranajes } from './motor'
import vista from './VistaEngranajes.vue'

export default {
  id: 'engranajes',
  orden: 8,
  nombre: 'Engranajes',
  capacidad: 'Razonar paso a paso',
  dibujo: 'engranaje',
  grupo: 'razonamiento',
  descripcion: 'Mirá cómo gira el primero y deducí cómo gira el último.',
  explicacion: [
    'Dos engranajes que se tocan giran al revés.',
    'Dos unidos por una correa giran para el mismo lado.',
    'Mirá el primero y decí para qué lado gira el último.',
  ],
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsEngranajes, RondaEngranajes, RespuestaEngranajes>
