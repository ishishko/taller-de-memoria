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
      va: 'El árbol de levas va arriba, sobre las válvulas, y las empuja.',
    },
    carter: {
      nombre: 'Cárter',
      con: 'el cárter',
      mal: 'Así como está, se pierde todo el aceite.',
      va: 'El cárter va abajo de todo y guarda el aceite.',
    },
    tapa: {
      nombre: 'Tapa',
      con: 'la tapa de válvulas',
      mal: 'Así como está, salta aceite para todos lados.',
      va: 'La tapa de válvulas va arriba de todo y cubre las levas.',
    },
    bomba: {
      nombre: 'Bomba',
      con: 'la bomba de aceite',
      mal: 'Así como está, el aceite se queda abajo y el motor trabaja seco.',
      va: 'La bomba de aceite va abajo a la derecha, cerca del aceite del cárter.',
    },
    filtro: {
      nombre: 'Filtro',
      con: 'el filtro de aceite',
      mal: 'Así como está, el aceite llega sucio a las piezas.',
      va: 'El filtro de aceite va afuera, a la derecha, arriba de la bomba.',
    },
    varilla: {
      nombre: 'Varilla',
      con: 'la varilla',
      mal: 'Así como está, no se puede saber cuánto aceite queda.',
      va: 'La varilla va a la izquierda y baja hasta el aceite.',
    },
    radiador: {
      nombre: 'Radiador',
      con: 'el radiador',
      mal: 'El radiador no va adentro del motor.',
      va: 'Va adelante y enfría el agua. Dejalo a un costado.',
    },
    fusible: {
      nombre: 'Fusible',
      con: 'el fusible',
      mal: 'El fusible no va en el motor.',
      va: 'Va en la caja de fusibles. Dejalo a un costado.',
    },
    espiral: {
      nombre: 'Espiral',
      con: 'el espiral',
      mal: 'El espiral no va en el motor: es de la suspensión.',
      va: 'Va cerca de la rueda. Dejalo a un costado.',
    },
    freno: {
      nombre: 'Disco',
      con: 'el disco de freno',
      mal: 'El disco de freno no va en el motor.',
      va: 'Va en la rueda. Dejalo a un costado.',
    },
    turbo: {
      nombre: 'Turbo',
      con: 'el turbo',
      mal: 'El turbo no va adentro del motor.',
      va: 'Va afuera, en la salida del escape. Dejalo a un costado.',
    },
    correa: {
      nombre: 'Correa',
      con: 'la correa',
      mal: 'La correa no va adentro del cilindro: trabaría el motor.',
      va: 'Va afuera, en el frente del motor. Dejala a un costado.',
    },
  },
  orden: ['biela', 'piston', 'ciguenal', 'bujia', 'admision', 'escape', 'levas', 'carter', 'bomba', 'filtro', 'varilla', 'tapa'],
  punto: false,
  boton: 'Encender',
} satisfies Seccion

const primeras = ['piston', 'biela', 'ciguenal']
// Entre todos los niveles se ponen las doce; las que un nivel no pide ya están puestas. La tapa, recién en el último.
const conCarter = [...primeras, 'bujia', 'carter']
const conValvulas = [...primeras, 'admision', 'escape']
const conAceite = ['carter', 'bomba', 'filtro', 'varilla', 'levas']
const completo = [...primeras, 'bomba', 'filtro', 'tapa']
const ajenas = ['radiador', 'fusible', 'espiral', 'freno', 'turbo', 'correa']

export const modalidades: readonly Modalidad<ParamsArmado>[] = [
  {
    id: 'clasico',
    nombre: 'Clásico',
    descripcion: 'Poné cada pieza adentro del motor.',
    // ARM-08: cada nivel suma piezas; desde el 3 no hay silueta y se mezclan las que no van.
    niveles: [
      { id: 'n1', params: { piezas: primeras, silueta: true } },
      { id: 'n2', params: { piezas: conCarter, silueta: true } },
      { id: 'n3', params: { piezas: conValvulas, silueta: false, ajenas: ajenas.slice(0, 2) } },
      { id: 'n4', params: { piezas: conAceite, silueta: false, ajenas: ajenas.slice(0, 5) } },
      { id: 'n5', params: { piezas: completo, silueta: false, ajenas } },
    ],
  },
]
