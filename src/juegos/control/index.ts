import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsControl, type RespuestaControl, type RondaControl } from './motor'
import vista from './VistaControl.vue'

export default {
  id: 'control',
  orden: 7,
  nombre: 'Control de calidad',
  capacidad: 'Encontrar entre parecidas',
  dibujo: 'llave',
  grupo: 'atencion',
  descripcion: 'Compará las piezas y marcá todas las iguales al modelo.',
  explicacion: [
    'Mirá la pieza modelo. Queda siempre a la vista.',
    'Tocá todas las que son exactamente iguales.',
    'Si tocás una de más, tocala otra vez para sacarla.',
  ],
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsControl, RondaControl, RespuestaControl>
