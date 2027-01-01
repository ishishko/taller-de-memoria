import type { Modalidad } from '../contratos'
import type { ParamsArmado, Seccion } from '../armado/motor'

export const seccion = {
  piezas: {
    volante: {
      nombre: 'Volante',
      con: 'el volante',
      mal: 'Así como está, el embrague no tiene dónde apoyarse.',
      va: 'El volante va pegado al motor.',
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
    bujia: {
      nombre: 'Bujía',
      con: 'la bujía',
      mal: 'La bujía no va en el embrague.',
      va: 'Va en la tapa del motor. Dejala afuera.',
    },
  },
  orden: ['volante', 'disco', 'plato', 'crapodina', 'horquilla'],
  punto: true,
  boton: 'Montar',
} satisfies Seccion

const primeras = ['volante', 'disco', 'plato']
const todas = [...primeras, 'crapodina', 'horquilla']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Montá el embrague y juntá las marcas del volante.',
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: primeras, silueta: false } },
      { id: 'n3', params: { piezas: todas, silueta: true } },
      { id: 'n4', params: { piezas: todas, silueta: false } },
      { id: 'n5', params: { piezas: todas, silueta: false, ajenas: ['bujia'] } },
    ],
  },
]
