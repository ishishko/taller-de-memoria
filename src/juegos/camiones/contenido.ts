import type { Modalidad } from '../contratos'
import type { ParamsCamiones } from './motor'

export const modalidades: readonly Modalidad<ParamsCamiones>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Seguí los movimientos de a uno.',
    niveles: [
      { id: 'n1', params: { camiones: 2, movimientos: 1 } },
      { id: 'n2', params: { camiones: 3, movimientos: 1 } },
      { id: 'n3', params: { camiones: 3, movimientos: 3 } },
      { id: 'n4', params: { camiones: 4, movimientos: 3 } },
      { id: 'n5', params: { camiones: 4, movimientos: 5 } },
    ],
  },
  {
    id: 'muchos-viajes',
    nombre: 'Muchos viajes',
    descripcion: 'Pocos camiones y cada vez más movimientos.',
    niveles: [
      { id: 'n1', params: { camiones: 2, movimientos: 2 } },
      { id: 'n2', params: { camiones: 2, movimientos: 3 } },
      { id: 'n3', params: { camiones: 2, movimientos: 4 } },
      { id: 'n4', params: { camiones: 3, movimientos: 5 } },
      { id: 'n5', params: { camiones: 3, movimientos: 6 } },
    ],
  },
]
