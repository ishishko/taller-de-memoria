import type { Modalidad } from '../contratos'
import type { ParamsOrden } from './motor'

// ORD-01: tareas sin un orden deducible; hasta 26 letras para que cada una entre en un renglón.
export const tareas: readonly string[] = [
  'Barrer el taller',
  'Colgar los trapos',
  'Cebar unos mates',
  'Prender la radio',
  'Contar los bulones',
  'Inflar la cubierta',
  'Anotar el pedido',
  'Abrir el portón',
  'Regar las plantas',
  'Ordenar los cajones',
  'Llenar el termo',
  'Limpiar los vidrios',
  'Saludar al vecino',
  'Guardar la escalera',
  'Cambiar la lamparita',
  'Mirar el almanaque',
]

export const modalidades: readonly Modalidad<ParamsOrden>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Una lista de pasos para hacer en orden.',
    niveles: [
      { id: 'n1', params: { pasos: 3 } },
      { id: 'n2', params: { pasos: 4 } },
      { id: 'n3', params: { pasos: 5 } },
      { id: 'n4', params: { pasos: 6 } },
      { id: 'n5', params: { pasos: 7 } },
    ],
  },
]
