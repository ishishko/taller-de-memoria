import type { Modalidad } from '../contratos'
import type { ParamsArmado, Seccion } from '../armado/motor'

export const seccion = {
  piezas: {
    piston: {
      nombre: 'Pistón',
      con: 'el pistón',
      mal: 'Así como está, el pistón no puede subir y bajar.',
      va: 'El pistón va adentro del cilindro.',
    },
    biela: {
      nombre: 'Biela',
      con: 'la biela',
      mal: 'Así como está, se va a romper la biela.',
      va: 'La biela va en el medio: une el pistón con el cigüeñal.',
    },
    ciguenal: {
      nombre: 'Cigüeñal',
      con: 'el cigüeñal',
      mal: 'Así como está, el motor no puede girar.',
      va: 'El cigüeñal va abajo, en el centro.',
    },
    bujia: {
      nombre: 'Bujía',
      con: 'la bujía',
      mal: 'Así como está, no hay chispa.',
      va: 'La bujía va arriba, entre las dos válvulas.',
    },
    admision: {
      nombre: 'Admisión',
      con: 'la válvula de admisión',
      mal: 'Así como está, no entra aire al cilindro.',
      va: 'La válvula de admisión va del lado azul, por donde entra el aire.',
    },
    escape: {
      nombre: 'Escape',
      con: 'la válvula de escape',
      mal: 'Así como está, no salen los gases.',
      va: 'La válvula de escape va del lado marrón, por donde sale el humo.',
    },
    levas: {
      nombre: 'Levas',
      con: 'el árbol de levas',
      mal: 'Así como está, las válvulas no se abren.',
      va: 'El árbol de levas va arriba de todo y empuja las válvulas.',
    },
    carter: {
      nombre: 'Cárter',
      con: 'el cárter',
      mal: 'Así como está, se pierde todo el aceite.',
      va: 'El cárter va abajo de todo y guarda el aceite.',
    },
  },
  orden: ['biela', 'piston', 'ciguenal', 'bujia', 'admision', 'escape', 'levas', 'carter'],
  punto: false,
  boton: 'Encender',
} satisfies Seccion

const primeras = ['piston', 'biela', 'ciguenal']
const varias = [...primeras, 'bujia', 'levas', 'carter']
const todas = [...varias, 'admision', 'escape']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Poné cada pieza adentro del motor.',
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: primeras, silueta: false } },
      { id: 'n3', params: { piezas: varias, silueta: true } },
      { id: 'n4', params: { piezas: varias, silueta: false } },
      { id: 'n5', params: { piezas: todas, silueta: false } },
    ],
  },
]
