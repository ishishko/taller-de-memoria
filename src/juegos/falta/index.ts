import { objeto } from '../../catalogo/objetos'
import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
import { modalidades } from './contenido'
import { motor, type ParamsFalta, type RespuestaFalta, type RondaFalta } from './motor'
import vista from './VistaFalta.vue'

export default {
  id: 'falta',
  orden: 6,
  nombre: '¿Qué pieza falta?',
  capacidad: 'Notar qué cambió',
  dibujo: 'tuerca',
  grupo: 'memoria',
  descripcion: 'Mirá el tablero y descubrí qué pieza desapareció.',
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { tableros: [{ piezas: ['tuerca', 'turbo', 'bocina'], falta: 1, opciones: ['disco', 'turbo'] }] },
    [
      { dice: 'Mirá todas las piezas.' },
      { dice: 'Desaparece una. Tocá la que falta.', opcion: 'Turbo', respuesta: ['turbo'] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta, { indice }) {
    const { piezas, falta } = ronda.tableros[indice]!
    return respuesta[indice] === piezas[falta] ? null : objeto(piezas[falta]!).nombre
  },
} satisfies Juego<ParamsFalta, RondaFalta, RespuestaFalta>
