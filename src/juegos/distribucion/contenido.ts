import type { Modalidad } from '../contratos'
import type { ParamsArmado, Seccion } from '../armado/motor'

export const seccion = {
  piezas: {
    grande: {
      nombre: 'Engranaje grande',
      con: 'el engranaje grande',
      mal: 'Así como está, las válvulas se abren a destiempo.',
      va: 'El engranaje grande va arriba, en el árbol de levas.',
    },
    chico: {
      nombre: 'Engranaje chico',
      con: 'el engranaje chico',
      mal: 'Así como está, el cigüeñal no puede mover la correa.',
      va: 'El engranaje chico va abajo, en el cigüeñal.',
    },
    bomba: {
      nombre: 'Bomba de agua',
      con: 'la bomba de agua',
      mal: 'Así como está, el agua no circula y el motor se recalienta.',
      va: 'La bomba de agua va a la derecha.',
    },
    tensor: {
      nombre: 'Tensor',
      con: 'el tensor',
      mal: 'Así como está, la correa queda floja y se sale.',
      va: 'El tensor va a la izquierda y aprieta la correa.',
    },
    correa: {
      nombre: 'Correa dentada',
      con: 'la correa dentada',
      mal: 'Así como está, los engranajes no giran juntos.',
      va: 'La correa dentada va en el medio y abraza los engranajes.',
    },
    lisa: {
      nombre: 'Correa lisa',
      con: 'la correa lisa',
      mal: 'La correa lisa no va en la distribución: patina.',
      va: 'Va en el alternador. Acá hace falta la correa dentada.',
    },
  },
  orden: ['grande', 'chico', 'correa', 'tensor', 'bomba'],
  punto: false,
  boton: 'Encender',
} satisfies Seccion

const primeras = ['grande', 'chico', 'correa']
const todas = [...primeras, 'tensor', 'bomba']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Poné los engranajes y la correa que corresponde.',
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: primeras, silueta: false } },
      { id: 'n3', params: { piezas: todas, silueta: true } },
      { id: 'n4', params: { piezas: todas, silueta: false } },
      { id: 'n5', params: { piezas: todas, silueta: false, ajenas: ['lisa'] } },
    ],
  },
]
