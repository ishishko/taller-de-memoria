import { objeto } from '../../catalogo/objetos'
import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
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
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { cajas: [{ numero: 1, id: 'tuerca' }], opciones: ['filtro', 'tuerca', 'disco'] },
    [
      { dice: 'Mirá qué hay en la caja.' },
      { dice: 'Tocá lo que había en la caja 1.', opcion: 'Tuerca', respuesta: ['tuerca'] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta, { indice }) {
    const { id } = ronda.cajas[indice]!
    return respuesta[indice] === id ? null : objeto(id).nombre
  },
} satisfies Juego<ParamsCajas, RondaCajas, RespuestaCajas>
