import type { Juego } from '../contratos'
import { ejemploDeArmado } from '../armado/ejemplo'
import { crearMotor, type ParamsArmado, type RespuestaArmado, type RondaArmado } from '../armado/motor'
import vista from '../armado/TableroArmado.vue'
import { modalidades, seccion } from './contenido'
import { dibujo } from './dibujos'

export default {
  id: 'embrague',
  orden: 11,
  nombre: 'Embrague y puesta a punto',
  capacidad: 'Armar un mecanismo',
  dibujo: 'disco',
  grupo: 'razonamiento',
  descripcion: 'Montá el embrague y juntá las marcas del volante.',
  explicacion: ['Poné cada pieza en su lugar.', 'Tocá Montar para probar.'],
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor: crearMotor(seccion),
  modalidades,
  vista,
  ejemplo: ejemploDeArmado(seccion, ['volante', 'disco', 'plato'], 'disco'),
  armado: { seccion, dibujo },
} satisfies Juego<ParamsArmado, RondaArmado, RespuestaArmado>
