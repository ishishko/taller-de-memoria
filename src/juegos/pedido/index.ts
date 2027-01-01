import type { Juego } from '../contratos'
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
  explicacion: [
    'Leé la lista de repuestos, sin apuro.',
    'Cuando toques "Estoy listo", se oculta.',
    'Marcá los repuestos del pedido. Hay otros que no estaban.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  recuerdo,
} satisfies Juego<ParamsPedido, RondaPedido, RespuestaPedido>
