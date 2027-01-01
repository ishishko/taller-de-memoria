import { describe, expect, test } from 'vitest'
import { azarDesde, entero } from '../azar'
import {
  PASO_GIRO,
  crearMotor,
  devolver,
  diagnosticar,
  enBandeja,
  girar,
  juntas,
  poner,
  sacar,
  type ParamsArmado,
  type RespuestaArmado,
  type RondaArmado,
  type Seccion,
} from './motor'

const textos = {
  biela: { nombre: 'Biela', con: 'la biela', mal: 'La biela ahí no llega al cigüeñal.', va: 'Va debajo del pistón.' },
  piston: { nombre: 'Pistón', con: 'el pistón', mal: 'El pistón ahí no comprime.', va: 'Va dentro del cilindro.' },
  perno: { nombre: 'Perno', con: 'el perno', mal: 'El perno ahí no une nada.', va: 'Va entre el pistón y la biela.' },
  seguro: { nombre: 'Seguro', con: 'el seguro', mal: 'El seguro ahí no traba.', va: 'Va en la punta del perno.' },
  cadena: { nombre: 'Cadena', con: 'la cadena', mal: 'La cadena no es de este motor.', va: 'Va en la transmisión.' },
} as const

type Id = keyof typeof textos

// El orden de explicación difiere a propósito del orden de las piezas en el nivel y en la ronda.
const orden: readonly Id[] = ['perno', 'piston', 'seguro', 'biela']
const lugares: readonly Id[] = ['biela', 'piston', 'perno', 'seguro']

const conPunto: Seccion = { piezas: textos, orden, punto: true, boton: 'Montar' }
const sinPunto: Seccion = { piezas: textos, orden, punto: false, boton: 'Encender' }
const secciones = [
  ['con puesta a punto', conPunto],
  ['sin puesta a punto', sinPunto],
] as const

const niveles: readonly (readonly [string, ParamsArmado])[] = [
  ['cuatro con silueta', { piezas: lugares, silueta: true }],
  ['tres sin silueta', { piezas: ['biela', 'piston', 'seguro'], silueta: false }],
  ['cuatro y una ajena', { piezas: lugares, silueta: false, ajenas: ['cadena'] }],
]
const semillas = Array.from({ length: 100 }, (_, i) => i + 1)

const ronda: RondaArmado = {
  piezas: lugares,
  bandeja: ['perno', 'cadena', 'biela', 'seguro', 'piston'],
  silueta: true,
  giro: 0,
}
/** Sin el perno, que es el primero del orden de explicación. */
const rondaDeTres: RondaArmado = {
  piezas: ['biela', 'piston', 'seguro'],
  bandeja: ['seguro', 'biela', 'piston'],
  silueta: false,
  giro: 0,
}

/** Congelada: cualquier función que la modifique falla. */
const respuesta = (puestas: Record<string, string> = {}, giro = 0): RespuestaArmado =>
  Object.freeze({ puestas: Object.freeze({ ...puestas }), giro })
const enSuLugar = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, id]))
const todoBien = respuesta(enSuLugar(lugares))

describe('poner y sacar', () => {
  test('ARM-01: poner deja la pieza en el lugar pedido', () => {
    expect(poner(respuesta(), 'biela', 'piston').puestas).toEqual({ piston: 'biela' })
  })

  test('ARM-01: poner en un lugar ocupado manda la anterior a la bandeja', () => {
    const nueva = poner(respuesta({ biela: 'perno', seguro: 'seguro' }), 'biela', 'biela')
    expect(nueva.puestas).toEqual({ biela: 'biela', seguro: 'seguro' })
    expect(enBandeja(ronda, nueva)).toEqual(['perno', 'cadena', 'piston'])
  })

  test('ARM-01: poner una pieza que estaba en otro lugar la mueve, no la duplica', () => {
    expect(poner(respuesta({ piston: 'biela' }), 'biela', 'perno').puestas).toEqual({ perno: 'biela' })
  })

  test('ARM-01: mover una pieza a un lugar ocupado saca a la que estaba', () => {
    const nueva = poner(respuesta({ piston: 'biela', perno: 'perno' }), 'biela', 'perno')
    expect(nueva.puestas).toEqual({ perno: 'biela' })
    expect(enBandeja(ronda, nueva)).toEqual(['perno', 'cadena', 'seguro', 'piston'])
  })

  test('ARM-01: poner una pieza donde ya está no cambia nada', () => {
    expect(poner(respuesta({ biela: 'biela' }), 'biela', 'biela').puestas).toEqual({ biela: 'biela' })
  })

  test('ARM-01: sacar devuelve la pieza de ese lugar a la bandeja', () => {
    const nueva = sacar(respuesta({ biela: 'biela', piston: 'cadena' }), 'piston')
    expect(nueva.puestas).toEqual({ biela: 'biela' })
    expect(enBandeja(ronda, nueva)).toEqual(['perno', 'cadena', 'seguro', 'piston'])
  })

  test('ARM-01: sacar de un lugar vacío no cambia nada', () => {
    expect(sacar(respuesta({ biela: 'biela' }), 'perno').puestas).toEqual({ biela: 'biela' })
  })

  test('ARM-01: poner y sacar no tocan el giro', () => {
    expect(poner(respuesta({}, 48), 'biela', 'biela').giro).toBe(48)
    expect(sacar(respuesta({ biela: 'biela' }, -36), 'biela').giro).toBe(-36)
  })

  test('ARM-01: la bandeja conserva el orden de la ronda', () => {
    expect(enBandeja(ronda, respuesta())).toEqual(ronda.bandeja)
    expect(enBandeja(ronda, respuesta({ piston: 'biela', biela: 'cadena' }))).toEqual(['perno', 'seguro', 'piston'])
    expect(enBandeja(ronda, todoBien)).toEqual(['cadena'])
  })

  test('ARM-01: en una secuencia larga no se pierde ni se duplica ninguna pieza', () => {
    const azar = azarDesde(2027)
    const alguno = <T>(lista: readonly T[]): T => lista[entero(azar, 0, lista.length - 1)]!
    let actual = respuesta()
    for (let i = 0; i < 1000; i++) {
      const lugar = alguno(lugares)
      if (azar() < 0.7) {
        const pieza = alguno(ronda.bandeja)
        actual = poner(actual, pieza, lugar)
        expect(actual.puestas[lugar]).toBe(pieza)
      } else {
        actual = sacar(actual, lugar)
        expect(actual.puestas[lugar]).toBeUndefined()
      }
      const puestas = Object.values(actual.puestas)
      const libres = enBandeja(ronda, actual)
      expect([...libres, ...puestas].sort()).toEqual([...ronda.bandeja].sort())
      expect(libres).toEqual(ronda.bandeja.filter((pieza) => !puestas.includes(pieza)))
    }
  })

  test('ARM-01: ninguna función modifica la respuesta ni la ronda recibidas', () => {
    const motor = crearMotor(conPunto)
    const original = respuesta({ biela: 'biela', piston: 'perno', perno: 'cadena' }, 36)
    const copia = structuredClone(original)
    const quieta: RondaArmado = Object.freeze({
      ...ronda,
      piezas: Object.freeze([...ronda.piezas]),
      bandeja: Object.freeze([...ronda.bandeja]),
    })
    poner(original, 'seguro', 'biela')
    poner(original, 'biela', 'piston')
    sacar(original, 'biela')
    enBandeja(quieta, original)
    diagnosticar(conPunto, quieta, original)
    devolver(original)
    girar(original, 1)
    girar(original, -1)
    juntas(original)
    motor.corregir(quieta, original)
    for (const paso of motor.pasos(quieta)) motor.listo(quieta, original, paso)
    expect(original).toEqual(copia)
    expect(quieta).toEqual(ronda)
  })
})

describe('diagnóstico', () => {
  const ajena = { tipo: 'ajena', pieza: 'cadena', problema: textos.cadena.mal, va: textos.cadena.va }
  const mal = (id: Id) => ({ tipo: 'mal', pieza: id, problema: textos[id].mal, va: textos[id].va })
  const falta = (id: Id) => ({ tipo: 'falta', pieza: id, problema: `Falta ${textos[id].con}.`, va: textos[id].va })
  const explicar = (r: RespuestaArmado, deLaRonda = ronda) => diagnosticar(sinPunto, deLaRonda, r)

  test('ARM-02: con todas las piezas en su lugar no hay nada que explicar', () => {
    expect(explicar(todoBien)).toBeNull()
    expect(explicar(respuesta(enSuLugar(rondaDeTres.piezas)), rondaDeTres)).toBeNull()
  })

  test.each(lugares)('ARM-02: la ajena puesta en el lugar de %s se explica como ajena', (lugar) => {
    expect(explicar(poner(todoBien, 'cadena', lugar))).toEqual(ajena)
    expect(explicar(respuesta({ [lugar]: 'cadena' }))).toEqual(ajena)
  })

  test('ARM-02: la ajena se explica antes que una mal puesta o una que falta', () => {
    expect(explicar(respuesta({ piston: 'perno', perno: 'piston', biela: 'cadena' }))).toEqual(ajena)
  })

  test.each(lugares.flatMap((pieza) => lugares.filter((l) => l !== pieza).map((lugar) => [pieza, lugar] as const)))(
    'ARM-02: %s en el lugar de %s da su propia explicación',
    (pieza, lugar) => {
      expect(explicar(respuesta({ [lugar]: pieza }))).toEqual(mal(pieza))
      expect(explicar(poner(todoBien, pieza, lugar))).toEqual(mal(pieza))
    },
  )

  test('ARM-02: entre dos mal puestas explica la primera pieza según el orden, no según el lugar', () => {
    // La biela ocupa el primer lugar del orden, pero la pieza que va antes es el pistón.
    expect(explicar(respuesta({ perno: 'biela', biela: 'piston' }))).toEqual(mal('piston'))
    expect(explicar(respuesta({ biela: 'seguro', seguro: 'biela', piston: 'piston', perno: 'perno' }))).toEqual(
      mal('seguro'),
    )
  })

  test('ARM-02: una mal puesta se explica antes que una que falta', () => {
    expect(explicar(respuesta({ piston: 'biela' }))).toEqual(mal('biela'))
  })

  test.each(lugares)('ARM-02: si sólo falta %s, dice que falta y dónde va', (pieza) => {
    expect(explicar(sacar(todoBien, pieza))).toEqual(falta(pieza))
  })

  test('ARM-02: entre varias que faltan explica la primera según el orden', () => {
    expect(explicar(respuesta())).toEqual(falta('perno'))
    expect(explicar(respuesta({ perno: 'perno', seguro: 'seguro' }))).toEqual(falta('piston'))
  })

  test('ARM-02: no reclama una pieza que no es de la ronda', () => {
    expect(explicar(respuesta(), rondaDeTres)).toEqual(falta('piston'))
  })

  test('ARM-02: el diagnóstico no mira el giro', () => {
    expect(diagnosticar(conPunto, ronda, respuesta(enSuLugar(lugares), 48))).toBeNull()
    expect(diagnosticar(conPunto, ronda, respuesta({ piston: 'biela' }, -36))).toEqual(mal('biela'))
  })
})

describe('devolver', () => {
  test('ARM-03: saca sólo las mal puestas y deja las que están bien', () => {
    const nueva = devolver(respuesta({ biela: 'biela', piston: 'perno', perno: 'cadena', seguro: 'seguro' }, 24))
    expect(nueva).toEqual({ puestas: { biela: 'biela', seguro: 'seguro' }, giro: 24 })
    expect(enBandeja(ronda, nueva)).toEqual(['perno', 'cadena', 'piston'])
  })

  test('ARM-03: con todo mal deja los lugares vacíos y conserva el giro', () => {
    expect(devolver(respuesta({ biela: 'piston', piston: 'biela' }, -48))).toEqual({ puestas: {}, giro: -48 })
  })

  test('ARM-03: con todo bien no saca nada', () => {
    expect(devolver(respuesta(enSuLugar(lugares), 12))).toEqual({ puestas: enSuLugar(lugares), giro: 12 })
  })
})

describe('puntaje', () => {
  const motor = crearMotor(conPunto)

  test('ARM-04: vacía da 0 y correcta da 1, sin contar la ajena como objetivo', () => {
    expect(motor.corregir(ronda, respuesta())).toEqual({ objetivos: 4, aciertos: 0, errores: 4, precision: 0 })
    expect(motor.corregir(ronda, todoBien)).toEqual({ objetivos: 4, aciertos: 4, errores: 0, precision: 1 })
    expect(motor.corregir(rondaDeTres, respuesta(enSuLugar(rondaDeTres.piezas)))).toEqual({
      objetivos: 3,
      aciertos: 3,
      errores: 0,
      precision: 1,
    })
  })

  test('ARM-04: cuenta las piezas en su lugar sobre las de la ronda', () => {
    const una = motor.corregir(ronda, respuesta({ biela: 'biela', piston: 'cadena', perno: 'seguro' }))
    expect(una).toEqual({ objetivos: 4, aciertos: 1, errores: 3, precision: 0.25 })
    const dos = motor.corregir(ronda, respuesta({ biela: 'biela', seguro: 'seguro', piston: 'perno' }))
    expect(dos).toEqual({ objetivos: 4, aciertos: 2, errores: 2, precision: 0.5 })
  })

  test('ARM-04: el giro no cambia el puntaje', () => {
    for (const puestas of [{}, { biela: 'biela' }, enSuLugar(lugares)]) {
      const derecho = motor.corregir(ronda, respuesta(puestas, 0))
      for (const giro of [12, -48, 360]) expect(motor.corregir(ronda, respuesta(puestas, giro))).toEqual(derecho)
    }
  })
})

describe('puesta a punto', () => {
  const params: ParamsArmado = { piezas: lugares, silueta: true }
  const rondaDe = (seccion: Seccion, semilla: number) => crearMotor(seccion).generar(params, azarDesde(semilla))

  test('ARM-05: cada paso de giro es de 12 grados', () => {
    expect(PASO_GIRO).toBe(12)
  })

  test('ARM-05: con puesta a punto arranca desfasado entre 36 y 60 grados, en pasos enteros', () => {
    for (const semilla of semillas) {
      const { giro } = rondaDe(conPunto, semilla)
      expect(Math.abs(giro % PASO_GIRO)).toBe(0)
      expect(Math.abs(giro)).toBeGreaterThanOrEqual(36)
      expect(Math.abs(giro)).toBeLessThanOrEqual(60)
    }
  })

  test('ARM-05: según la semilla queda desfasado hacia un lado o hacia el otro', () => {
    const lados = new Set(semillas.map((semilla) => Math.sign(rondaDe(conPunto, semilla).giro)))
    expect(lados).toEqual(new Set([-1, 1]))
  })

  test('ARM-05: sin puesta a punto el giro inicial es 0', () => {
    for (const semilla of semillas) expect(rondaDe(sinPunto, semilla).giro).toBe(0)
  })

  test('ARM-05: girar suma o resta un paso y no mueve las piezas', () => {
    const inicial = respuesta({ biela: 'biela' }, 36)
    expect(girar(inicial, 1)).toEqual({ puestas: { biela: 'biela' }, giro: 48 })
    expect(girar(inicial, -1)).toEqual({ puestas: { biela: 'biela' }, giro: 24 })
  })

  test.each([0, -0, 360, -360, 720])('ARM-05: con un giro de %s las marcas están juntas', (giro) => {
    expect(juntas(respuesta({}, giro))).toBe(true)
  })

  test.each([12, -12, 48, -60, 180, 348, 372])('ARM-05: con un giro de %s las marcas no están juntas', (giro) => {
    expect(juntas(respuesta({}, giro))).toBe(false)
  })

  test('ARM-05: desde el desfase inicial se juntan girando en sentido contrario', () => {
    const motor = crearMotor(conPunto)
    for (const semilla of semillas) {
      const generada = motor.generar(params, azarDesde(semilla))
      let actual = motor.respuestaVacia(generada)
      for (let i = 0; i < Math.abs(generada.giro) / PASO_GIRO; i++) {
        expect(juntas(actual)).toBe(false)
        actual = girar(actual, generada.giro > 0 ? -1 : 1)
      }
      expect(juntas(actual)).toBe(true)
    }
  })

  test('ARM-05: con puesta a punto primero se arma y después se enciende', () => {
    const motor = crearMotor(conPunto)
    expect(motor.pasos(motor.generar(params, azarDesde(7)))).toEqual([
      { tipo: 'responder', indice: 0, boton: 'Montar' },
      { tipo: 'responder', indice: 1, boton: 'Encender' },
    ])
  })

  test.each(['Montar', 'Encender'])('ARM-05: sin puesta a punto hay un solo paso, con el botón %s', (boton) => {
    const motor = crearMotor({ ...sinPunto, boton })
    expect(motor.pasos(motor.generar(params, azarDesde(7)))).toEqual([{ tipo: 'responder', indice: 0, boton }])
  })

  test.each(secciones)('ARM-05: %s, la correcta queda a punto y la vacía en el giro inicial', (_, seccion) => {
    const motor = crearMotor(seccion)
    const generada = motor.generar(params, azarDesde(7))
    expect(motor.respuestaCorrecta(generada)).toEqual({ puestas: enSuLugar(lugares), giro: 0 })
    expect(motor.respuestaVacia(generada)).toEqual({ puestas: {}, giro: generada.giro })
  })
})

describe.each(secciones)('niveles %s', (_, seccion) => {
  const motor = crearMotor(seccion)
  const rondaDe = (params: ParamsArmado, semilla: number) => motor.generar(params, azarDesde(semilla))

  test.each(niveles)('ARM-06: %s respeta las piezas, la silueta y las ajenas del nivel', (_nivel, params) => {
    for (const semilla of semillas) {
      const generada = rondaDe(params, semilla)
      expect([...generada.piezas].sort()).toEqual([...params.piezas].sort())
      expect([...generada.bandeja].sort()).toEqual([...params.piezas, ...(params.ajenas ?? [])].sort())
      expect(generada.silueta).toBe(params.silueta)
      expect(motor.validar(generada, params)).toEqual([])
    }
  })

  test.each(niveles)('ARM-06: %s repite la ronda con la misma semilla', (_nivel, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('ARM-06: %s mezcla la bandeja de una semilla a otra', (_nivel, params) => {
    const ordenes = new Set(semillas.map((semilla) => rondaDe(params, semilla).bandeja.join()))
    expect(ordenes.size).toBeGreaterThan(1)
  })

  test.each(niveles)('ARM-06: %s se puede probar en cualquier momento, también vacía', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    const primera = params.piezas[0]!
    for (const paso of motor.pasos(generada)) {
      for (const actual of [
        motor.respuestaVacia(generada),
        respuesta({ [primera]: primera }, generada.giro),
        motor.respuestaCorrecta(generada),
      ]) {
        expect(motor.listo(generada, actual, paso)).toBe(true)
      }
    }
  })

  test.each(niveles)('ARM-06: %s da una consigna en cada paso y avisa si hay piezas de más', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    const pasos = motor.pasos(generada)
    for (const paso of pasos) expect(motor.consigna(generada, paso).trim()).not.toBe('')
    if (params.ajenas?.length) {
      expect(motor.consigna(generada, pasos[0]!).toLocaleLowerCase('es')).toMatch(params.ajenas.length === 1 ? /una no va\./ : /\d no van\./)
    }
  })

  test.each(niveles)('ARM-06: %s tiene por inválida una ronda a la que le falta una pieza', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    const quitada = params.piezas[0]!
    const incompleta: RondaArmado = {
      ...generada,
      piezas: generada.piezas.filter((pieza) => pieza !== quitada),
      bandeja: generada.bandeja.filter((pieza) => pieza !== quitada),
    }
    expect(motor.validar(incompleta, params).length).toBeGreaterThan(0)
  })

  test.each(niveles)('ARM-06: %s tiene por inválida una bandeja con repetidas', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    const repetida: RondaArmado = { ...generada, bandeja: [...generada.bandeja, generada.bandeja[0]!] }
    expect(motor.validar(repetida, params).length).toBeGreaterThan(0)
  })

  test.each(niveles)('ARM-06: %s tiene por inválida una silueta distinta a la del nivel', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    expect(motor.validar({ ...generada, silueta: !params.silueta }, params).length).toBeGreaterThan(0)
  })

  test.each(niveles)('ARM-06: %s tiene por inválida una pieza sin textos en la sección', (_nivel, params) => {
    const generada = rondaDe(params, 7)
    for (const id of generada.bandeja) {
      const piezas = Object.fromEntries(Object.entries(seccion.piezas).filter(([pieza]) => pieza !== id))
      expect(crearMotor({ ...seccion, piezas }).validar(generada, params).length).toBeGreaterThan(0)
    }
  })
})

test('ARM-06: la consigna dice cuántas piezas no van', () => {
  const motor = crearMotor(conPunto)
  const ronda = { piezas: ['a', 'b'], silueta: false, giro: 0 }
  const paso = { tipo: 'responder', indice: 0 } as const
  expect(motor.consigna({ ...ronda, bandeja: ['a', 'b', 'c'] }, paso)).toBe('Armalo. Ojo: una no va.')
  expect(motor.consigna({ ...ronda, bandeja: ['a', 'b', 'c', 'd'] }, paso)).toBe('Armalo. Ojo: 2 no van.')
})
