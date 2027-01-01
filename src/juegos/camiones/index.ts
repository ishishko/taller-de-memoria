import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsCamiones, type RespuestaCamiones, type RondaCamiones } from './motor'
import vista from './VistaCamiones.vue'

export default {
  id: 'camiones',
  orden: 4,
  nombre: 'Camiones en el depósito',
  capacidad: 'Seguir cambios de memoria',
  dibujo: 'volcador',
  grupo: 'memoria',
  descripcion: 'Seguí los camiones cuando cambian de andén.',
  explicacion: [
    'Mirá en qué andén está cada camión.',
    'Te contamos los movimientos de a uno. Imaginalos.',
    'Al final, tocá el andén donde quedó cada camión.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsCamiones, RondaCamiones, RespuestaCamiones>
