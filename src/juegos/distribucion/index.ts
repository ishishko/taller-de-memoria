import type { Juego } from '../contratos'
import { ejemploDeArmado } from '../armado/ejemplo'
import { crearMotor, type ParamsArmado, type RespuestaArmado, type RondaArmado } from '../armado/motor'
import vista from '../armado/TableroArmado.vue'
import { modalidades, seccion } from './contenido'
import { dibujo } from './dibujos'

export default {
  id: 'distribucion',
  orden: 10,
  nombre: 'Distribución',
  capacidad: 'Armar un mecanismo',
  dibujo: 'correa',
  grupo: 'razonamiento',
  descripcion: 'Poné los engranajes y la correa para que el motor gire a tiempo.',
  explicacion: ['Poné cada pieza en su lugar.', 'Tocá Encender para probar.'],
  ayuda: 'pista',
  responderSinDesplazar: true,
  motor: crearMotor(seccion),
  modalidades,
  vista,
  ejemplo: ejemploDeArmado(seccion, ['grande', 'chico', 'correa'], 'grande'),
  armado: { seccion, dibujo },
} satisfies Juego<ParamsArmado, RondaArmado, RespuestaArmado>
