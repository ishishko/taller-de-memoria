import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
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
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { orden: ['Inflar la cubierta', 'Cebar unos mates'], opciones: ['Cebar unos mates', 'Inflar la cubierta'] },
    [
      { dice: 'Leé las tareas en orden.' },
      { dice: 'Tocá la que iba primero.', opcion: 'Inflar la cubierta', respuesta: ['Inflar la cubierta'] },
      { dice: 'Después, la que seguía.', opcion: 'Cebar unos mates', respuesta: ['Inflar la cubierta', 'Cebar unos mates'] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta) {
    const corrida = respuesta.find((tarea, i) => tarea !== ronda.orden[i])
    return corrida ? `Quitar ${corrida}` : (ronda.orden[respuesta.length] ?? null)
  },
} satisfies Juego<ParamsOrden, RondaOrden, RespuestaOrden>
