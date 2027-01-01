import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
import { modalidades } from './contenido'
import { describir, motor, type Pieza, type ParamsControl, type RespuestaControl, type RondaControl } from './motor'
import vista from './VistaControl.vue'

const engranada: Pieza = { contorno: 'hexagono', agujero: 'redondo', muescas: 2 }

export default {
  id: 'control',
  orden: 7,
  nombre: 'Control de calidad',
  capacidad: 'Encontrar entre parecidas',
  dibujo: 'llave',
  grupo: 'atencion',
  descripcion: 'Compará las piezas y marcá todas las iguales al modelo.',
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { modelo: engranada, piezas: [engranada, { ...engranada, contorno: 'circulo' }, engranada], columnas: 3 },
    [
      { dice: 'Tocá las que son iguales al modelo.', opcion: 0, respuesta: [0] },
      { dice: 'Marcalas todas.', opcion: 2, respuesta: [0, 2] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta) {
    const modelo = describir(ronda.modelo)
    const tocar = ronda.piezas.findIndex((p, i) => (describir(p) === modelo) !== respuesta.includes(i))
    return tocar < 0 ? null : tocar
  },
} satisfies Juego<ParamsControl, RondaControl, RespuestaControl>
