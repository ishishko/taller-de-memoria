import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsOrden, type RespuestaOrden, type RondaOrden } from './motor'
import vista from './VistaOrden.vue'

export default {
  id: 'orden',
  orden: 5,
  nombre: 'Orden de trabajo',
  capacidad: 'Recordar una secuencia',
  dibujo: 'aceitera',
  grupo: 'memoria',
  descripcion: 'Leé una lista de tareas y después armala en el mismo orden.',
  explicacion: [
    'Leé las tareas en orden.',
    'Cuando toques "Estoy listo", se mezclan.',
    'Tocalas en el orden de la lista. Podés acomodarlas.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsOrden, RondaOrden, RespuestaOrden>
