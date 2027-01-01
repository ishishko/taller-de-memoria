import type { Modalidad } from '../contratos'
import type { ParamsPedido } from './motor'

export const modalidades: readonly Modalidad<ParamsPedido>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Una lista de repuestos sin orden.',
    niveles: [
      { id: 'n1', params: { objetivos: 3 } },
      { id: 'n2', params: { objetivos: 4 } },
      { id: 'n3', params: { objetivos: 5 } },
      { id: 'n4', params: { objetivos: 6 } },
      { id: 'n5', params: { objetivos: 7 } },
    ],
  },
]
