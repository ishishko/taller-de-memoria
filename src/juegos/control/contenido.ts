import type { Modalidad } from '../contratos'
import type { ParamsControl } from './motor'

export const modalidades: readonly Modalidad<ParamsControl>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Marcá todas las iguales al modelo.',
    niveles: [
      { id: 'n1', params: { iguales: 3, total: 9, columnas: 3, diferencias: 3 } },
      { id: 'n2', params: { iguales: 4, total: 16, columnas: 4, diferencias: 3 } },
      { id: 'n3', params: { iguales: 5, total: 20, columnas: 4, diferencias: 2 } },
      { id: 'n4', params: { iguales: 6, total: 25, columnas: 5, diferencias: 2 } },
      { id: 'n5', params: { iguales: 8, total: 25, columnas: 5, diferencias: 1 } },
    ],
  },
  {
    id: 'ojo-fino',
    nombre: 'Ojo fino',
    descripcion: 'Cambia un solo detalle en cada pieza.',
    niveles: [
      { id: 'n1', params: { iguales: 3, total: 9, columnas: 3, diferencias: 1 } },
      { id: 'n2', params: { iguales: 4, total: 12, columnas: 4, diferencias: 1 } },
      { id: 'n3', params: { iguales: 5, total: 16, columnas: 4, diferencias: 1 } },
      { id: 'n4', params: { iguales: 6, total: 20, columnas: 4, diferencias: 1 } },
      { id: 'n5', params: { iguales: 9, total: 25, columnas: 5, diferencias: 1 } },
    ],
  },
]
