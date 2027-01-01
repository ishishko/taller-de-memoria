import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsCajas, type RespuestaCajas, type RondaCajas } from './motor'
import vista from './VistaCajas.vue'

export default {
  id: 'cajas',
  orden: 3,
  nombre: 'Cajas del taller',
  capacidad: 'Recordar parejas',
  dibujo: 'filtro',
  grupo: 'memoria',
  descripcion: 'Mirá qué hay en cada caja y después recordalo.',
  explicacion: [
    'Mirá qué hay en cada caja numerada.',
    'Te preguntamos una caja por vez.',
    'Tocá lo que había adentro.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsCajas, RondaCajas, RespuestaCajas>
