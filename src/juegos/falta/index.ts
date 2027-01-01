import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsFalta, type RespuestaFalta, type RondaFalta } from './motor'
import vista from './VistaFalta.vue'

export default {
  id: 'falta',
  orden: 6,
  nombre: '¿Qué pieza falta?',
  capacidad: 'Notar qué cambió',
  dibujo: 'tuerca',
  grupo: 'memoria',
  descripcion: 'Mirá el tablero y descubrí qué pieza desapareció.',
  explicacion: [
    'Mirá todas las piezas del tablero.',
    'Después desaparece una y queda el hueco.',
    'Elegí cuál falta. Son tres tableros.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsFalta, RondaFalta, RespuestaFalta>
