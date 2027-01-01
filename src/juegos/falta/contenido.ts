import type { Modalidad } from '../contratos'
import type { ParamsFalta } from './motor'

export const modalidades: readonly Modalidad<ParamsFalta>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Tres tableros, una pieza menos en cada uno.',
    niveles: [
      { id: 'n1', params: { piezas: 4, tableros: 3, opciones: 4 } },
      { id: 'n2', params: { piezas: 6, tableros: 3, opciones: 4 } },
      { id: 'n3', params: { piezas: 8, tableros: 3, opciones: 4 } },
      { id: 'n4', params: { piezas: 10, tableros: 3, opciones: 4 } },
      { id: 'n5', params: { piezas: 12, tableros: 3, opciones: 4 } },
    ],
  },
]
