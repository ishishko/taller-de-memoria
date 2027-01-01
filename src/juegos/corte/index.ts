import type { Juego } from '../contratos'
import { ejemploDeArmado } from '../armado/ejemplo'
import { crearMotor, type ParamsArmado, type RespuestaArmado, type RondaArmado } from '../armado/motor'
import vista from '../armado/TableroArmado.vue'
import { modalidades, seccion } from './contenido'
import { dibujo } from './dibujos'

export default {
  id: 'corte',
  orden: 9,
  nombre: 'Motor en corte',
  capacidad: 'Armar un mecanismo',
  dibujo: 'piston',
  grupo: 'razonamiento',
  descripcion: 'Armá un motor por dentro y encendelo.',
  explicacion: ['Poné cada pieza en su lugar.', 'Tocá Encender para probar.'],
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor: crearMotor(seccion),
  modalidades,
  vista,
  ejemplo: ejemploDeArmado(seccion, ['piston', 'biela', 'ciguenal'], 'piston'),
  armado: { seccion, dibujo },
} satisfies Juego<ParamsArmado, RondaArmado, RespuestaArmado>
