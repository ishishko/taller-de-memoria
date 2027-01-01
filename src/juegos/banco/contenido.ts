import type { Modalidad } from '../contratos'
import type { ParamsBanco } from './motor'

export const modalidades: readonly Modalidad<ParamsBanco>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Recordá dónde estaba cada herramienta.',
    niveles: [
      { id: 'n1', params: { herramientas: 2, lado: 3 } },
      { id: 'n2', params: { herramientas: 3, lado: 3 } },
      { id: 'n3', params: { herramientas: 4, lado: 3 } },
      { id: 'n4', params: { herramientas: 5, lado: 4 } },
      { id: 'n5', params: { herramientas: 6, lado: 4 } },
    ],
  },
]
