import type { Modalidad } from '../contratos'
import type { ParamsEngranajes } from './motor'

export const modalidades: readonly Modalidad<ParamsEngranajes>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Deducí para qué lado gira el último.',
    niveles: [
      { id: 'n1', params: { minimo: 2, maximo: 3, correas: 0, casos: 8 } },
      { id: 'n2', params: { minimo: 3, maximo: 4, correas: 0, casos: 8 } },
      { id: 'n3', params: { minimo: 4, maximo: 5, correas: 0, casos: 8 } },
      { id: 'n4', params: { minimo: 3, maximo: 4, correas: 1, casos: 8 } },
      { id: 'n5', params: { minimo: 5, maximo: 6, correas: 1, casos: 8 } },
    ],
  },
]
