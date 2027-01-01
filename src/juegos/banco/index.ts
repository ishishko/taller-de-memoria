import type { Juego } from '../contratos'
import { modalidades } from './contenido'
import { motor, type ParamsBanco, type RespuestaBanco, type RondaBanco } from './motor'
import vista from './VistaBanco.vue'

export default {
  id: 'banco',
  orden: 1,
  nombre: 'Banco de herramientas',
  capacidad: 'Recordar posiciones',
  dibujo: 'martillo',
  grupo: 'memoria',
  descripcion: 'Mirá dónde está cada herramienta y después ubicalas de memoria.',
  explicacion: [
    'Mirá las herramientas del banco, sin apuro.',
    'Cuando toques "Estoy listo", se ocultan.',
    'Te nombramos una por vez: tocá el lugar donde estaba.',
  ],
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
} satisfies Juego<ParamsBanco, RondaBanco, RespuestaBanco>
