import type { Juego } from '../contratos'
import { ejemploDeRonda } from '../ejemplo'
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
  ayuda: 'volver-a-mirar',
  responderSinDesplazar: false,
  motor,
  modalidades,
  vista,
  ejemplo: ejemploDeRonda(
    motor,
    { camiones: [{ id: 'volcador', inicio: 1, final: 5 }], movimientos: [{ desde: 1, hasta: 5 }] },
    [
      { dice: 'Mirá dónde está el camión.' },
      { dice: 'Se muda de andén: imaginalo.' },
      { dice: 'Tocá el andén donde quedó.', opcion: 5, respuesta: [5] },
      { dice: 'Tocá Confirmar.' },
    ],
  ),
  guia(ronda, respuesta, { indice }) {
    const { final } = ronda.camiones[indice]!
    return respuesta[indice] === final ? null : final
  },
} satisfies Juego<ParamsCamiones, RondaCamiones, RespuestaCamiones>
