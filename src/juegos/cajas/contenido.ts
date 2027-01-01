import type { Modalidad } from '../contratos'
import type { ParamsCajas } from './motor'

export const modalidades: readonly Modalidad<ParamsCajas>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Un objeto en cada caja.',
    niveles: [
      { id: 'n1', params: { pares: 3, ajenas: 2 } },
      { id: 'n2', params: { pares: 4, ajenas: 2 } },
      { id: 'n3', params: { pares: 5, ajenas: 2 } },
      { id: 'n4', params: { pares: 6, ajenas: 2 } },
      { id: 'n5', params: { pares: 7, ajenas: 2 } },
    ],
  },
]
