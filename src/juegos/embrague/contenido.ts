import type { Modalidad } from '../contratos'
import type { ParamsArmado, Seccion } from '../armado/motor'

export const seccion = {
  piezas: {
    volante: {
      nombre: 'Volante',
      con: 'el volante',
      mal: 'Así como está, el embrague no tiene dónde apoyarse.',
      va: 'El volante va junto al motor, antes del disco.',
    },
    disco: {
      nombre: 'Disco',
      con: 'el disco',
      mal: 'Así como está, el motor gira pero la fuerza no llega a las ruedas.',
      va: 'El disco va entre el volante y el plato.',
    },
    plato: {
      nombre: 'Plato',
      con: 'el plato',
      mal: 'Así como está, nada aprieta el disco y el embrague patina.',
      va: 'El plato va después del disco y lo aprieta contra el volante.',
    },
    crapodina: {
      nombre: 'Crapodina',
      con: 'la crapodina',
      mal: 'Así como está, no se puede apretar el embrague.',
      va: 'La crapodina va en el eje, entre el plato y la horquilla.',
    },
    horquilla: {
      nombre: 'Horquilla',
      con: 'la horquilla',
      mal: 'Así como está, el pedal no mueve nada.',
      va: 'La horquilla va al lado de la caja y empuja la crapodina.',
    },
    piloto: {
      nombre: 'Rulemán',
      con: 'el rulemán piloto',
      mal: 'Así como está, la punta del eje queda sin apoyo y vibra.',
      va: 'El rulemán piloto va entre el motor y el volante.',
    },
    bujia: {
      nombre: 'Bujía',
      con: 'la bujía',
      mal: 'La bujía no va en el embrague.',
      va: 'Va en la tapa del motor. Dejala a un costado.',
    },
    espiral: {
      nombre: 'Espiral',
      con: 'el espiral',
      mal: 'El espiral no va en el embrague: es de la suspensión.',
      va: 'Va cerca de la rueda. Dejalo a un costado.',
    },
    freno: {
      nombre: 'Disco de freno',
      con: 'el disco de freno',
      mal: 'El disco de freno no va en el embrague.',
      va: 'Va en la rueda. Acá hace falta el disco de embrague.',
    },
    filtro: {
      nombre: 'Filtro',
      con: 'el filtro',
      mal: 'El filtro no va en el embrague.',
      va: 'Va en otra parte del motor. Dejalo a un costado.',
    },
    piston: {
      nombre: 'Pistón',
      con: 'el pistón',
      mal: 'El pistón no va en el embrague.',
      va: 'Va adentro del cilindro. Dejalo a un costado.',
    },
    correa: {
      nombre: 'Correa',
      con: 'la correa',
      mal: 'La correa no va en el embrague.',
      va: 'Va en el frente del motor. Dejala a un costado.',
    },
  },
  orden: ['volante', 'disco', 'plato', 'crapodina', 'horquilla', 'piloto'],
  punto: true,
  boton: 'Montar',
} satisfies Seccion

const primeras = ['volante', 'disco', 'plato']
const varias = [...primeras, 'crapodina', 'horquilla']
const completo = [...varias, 'piloto']
const ajenas = ['bujia', 'espiral', 'freno', 'filtro', 'piston', 'correa']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Montá el embrague y juntá las marcas del volante.',
    // ARM-08: cada nivel suma piezas; desde el 3 no hay silueta y se mezclan las que no van.
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: varias, silueta: true } },
      { id: 'n3', params: { piezas: varias, silueta: false, ajenas: ajenas.slice(0, 2) } },
      { id: 'n4', params: { piezas: varias, silueta: false, ajenas: ajenas.slice(0, 4) } },
      { id: 'n5', params: { piezas: completo, silueta: false, ajenas } },
    ],
  },
]
