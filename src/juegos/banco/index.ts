import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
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
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { lado: 2, piezas: [{ id: 'martillo', casillero: 1 }] },
    [
      { dice: 'Mirá dónde está la herramienta.' },
      { dice: 'Tocá el lugar donde estaba el martillo.', opcion: 1, respuesta: [1] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta, { indice }) {
    const { casillero } = ronda.piezas[indice]!
    return respuesta[indice] === casillero ? null : casillero
  },
} satisfies Juego<ParamsBanco, RondaBanco, RespuestaBanco>
