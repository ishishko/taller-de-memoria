import { objeto } from '../../catalogo/objetos'
import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
import { modalidades } from './contenido'
import { motor, recuerdo, type ParamsPedido, type RespuestaPedido, type RondaPedido } from './motor'
import vista from './VistaPedido.vue'

export default {
  id: 'pedido',
  orden: 2,
  nombre: 'Pedido de repuestos',
  capacidad: 'Recordar palabras',
  dibujo: 'bateria',
  grupo: 'memoria',
  descripcion: 'Leé el pedido y después marcá los repuestos que estaban.',
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { objetivos: ['bateria', 'bujia'], opciones: ['bujia', 'motor', 'bateria'] },
    [
      { dice: 'Leé el pedido.' },
      { dice: 'Marcá los repuestos que estaban.', opcion: 'Batería', respuesta: ['bateria'] },
      { dice: 'Marcalos todos.', opcion: 'Bujía', respuesta: ['bateria', 'bujia'] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta) {
    const tocar = ronda.opciones.find((id) => ronda.objetivos.includes(id) !== respuesta.includes(id))
    return tocar ? objeto(tocar).nombre : null
  },
  recuerdo,
} satisfies Juego<ParamsPedido, RondaPedido, RespuestaPedido>
