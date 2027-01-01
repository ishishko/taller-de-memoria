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
      nombre: 'Bomba',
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
    rodillo: {
      nombre: 'Rodillo',
      con: 'el rodillo guía',
      mal: 'Así como está, la correa se sacude.',
      va: 'El rodillo guía va a la derecha, entre el engranaje grande y la bomba de agua.',
    },
    lisa: {
      nombre: 'Correa lisa',
      con: 'la correa lisa',
      mal: 'La correa lisa no va en la distribución: patina.',
      va: 'Va en el alternador. Acá hace falta la correa dentada.',
    },
    bujia: {
      nombre: 'Bujía',
      con: 'la bujía',
      mal: 'La bujía no va en la distribución.',
      va: 'Va en la tapa del motor. Dejala a un costado.',
    },
    filtro: {
      nombre: 'Filtro',
      con: 'el filtro',
      mal: 'El filtro no va en la distribución.',
      va: 'Va en otra parte del motor. Dejalo a un costado.',
    },
    freno: {
      nombre: 'Disco',
      con: 'el disco de freno',
      mal: 'El disco de freno no tiene dientes: la correa patina.',
      va: 'Va en la rueda. Dejalo a un costado.',
    },
    espiral: {
      nombre: 'Espiral',
      con: 'el espiral',
      mal: 'El espiral no aprieta la correa: es de la suspensión.',
      va: 'Va cerca de la rueda. Dejalo a un costado.',
    },
    caja: {
      nombre: 'Engranaje caja',
      con: 'el engranaje de caja',
      mal: 'El engranaje de caja no va con la correa.',
      va: 'Va en la caja de cambios. Dejalo a un costado.',
    },
  },
  orden: ['grande', 'chico', 'correa', 'tensor', 'bomba', 'rodillo'],
  punto: false,
  boton: 'Encender',
} satisfies Seccion

const primeras = ['grande', 'chico', 'correa']
const varias = [...primeras, 'tensor', 'bomba']
// La sexta pieza se pide recién en el último nivel.
const completo = [...varias, 'rodillo']
const ajenas = ['lisa', 'bujia', 'filtro', 'freno', 'espiral', 'caja']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Poné los engranajes y la correa que corresponde.',
    // ARM-08: cada nivel suma piezas; desde el 3 no hay silueta y se mezclan las que no van.
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: varias, silueta: true } },
      { id: 'n3', params: { piezas: varias, silueta: false, ajenas: ajenas.slice(0, 2) } },
      { id: 'n4', params: { piezas: varias, silueta: false, ajenas: ajenas.slice(0, 5) } },
      { id: 'n5', params: { piezas: completo, silueta: false, ajenas } },
    ],
  },
]
