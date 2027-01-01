import { describe, expect, test } from 'vitest'
import type { Paso } from '../juegos/contratos'
import {
  avanzar,
  cerrarRevision,
  comenzar,
  crear,
  empezarRonda,
  otraPartida,
  pausar,
  pedirAyuda,
  puedePedirAyuda,
  repetir,
  seguir,
  type EstadoSesion,
} from './maquina'

/** 'OROR' → observar, responder, observar, responder; el índice cuenta por tipo. */
function pasos(forma: string): Paso[] {
  let observar = 0
  let responder = 0
  return [...forma].map((letra) =>
    letra === 'O' ? { tipo: 'observar', indice: observar++ } : { tipo: 'responder', indice: responder++ },
  )
}

// Las transiciones son puras: con el estado congelado, mutarlo hace fallar el caso.
function congelar(estado: EstadoSesion): EstadoSesion {
  estado.pasos.forEach((paso) => Object.freeze(paso))
  Object.freeze(estado.pasos)
  return Object.freeze(estado)
}

const nueva = (practicado = true) => congelar(crear({ practicado, total: 3 }))
const preparada = (practicado = true) => congelar(comenzar(nueva(practicado)))
const empezar = (estado: EstadoSesion, forma = 'OR') => congelar(empezarRonda(estado, pasos(forma)))
const jugando = (forma = 'OR', practicado = true) => empezar(preparada(practicado), forma)
const cerrar = (estado: EstadoSesion) => congelar(cerrarRevision(estado))
const pedir = (estado: EstadoSesion, tipo: 'volver-a-mirar' | 'pista') => congelar(pedirAyuda(estado, tipo))

function avanzarVeces(estado: EstadoSesion, veces: number): EstadoSesion {
  for (let i = 0; i < veces; i++) estado = congelar(avanzar(estado))
  return estado
}

const aRevisar = (estado: EstadoSesion) => avanzarVeces(estado, estado.pasos.length - estado.actual)

function esperarSinAyuda(estado: EstadoSesion, tipo: 'volver-a-mirar' | 'pista') {
  expect(puedePedirAyuda(estado, tipo)).toBe(false)
  expect(pedirAyuda(estado, tipo)).toEqual(estado)
}

describe('etapas', () => {
  test.each([false, true])('SES-01: arranca en la explicación (practicado: %s)', (practicado) => {
    expect(nueva(practicado)).toMatchObject({
      etapa: 'explicacion',
      practica: !practicado,
      actual: 0,
      volverA: null,
      pistaEn: null,
      ayudas: 0,
      jugadas: 0,
      total: 3,
      pausada: false,
    })
  })

  test('SES-01: de la explicación se pasa a preparar la ronda', () => {
    expect(preparada().etapa).toBe('preparar')
  })

  test('SES-01: empezar la ronda juega los pasos desde el primero y sin ayudas', () => {
    expect(jugando('OROR')).toMatchObject({
      etapa: 'jugando',
      pasos: pasos('OROR'),
      actual: 0,
      ayudas: 0,
      volverA: null,
      pistaEn: null,
    })
  })

  test('SES-01: la ronda recorre sus pasos y termina en la revisión', () => {
    let estado = jugando('OROR')
    for (const actual of [1, 2, 3]) {
      estado = avanzarVeces(estado, 1)
      expect(estado).toMatchObject({ etapa: 'jugando', actual })
    }
    expect(avanzarVeces(estado, 1).etapa).toBe('revisar')
  })

  test('SES-01: la práctica no cuenta entre las rondas y no se repite', () => {
    const estado = jugando('OR', false)
    expect(estado.practica).toBe(true)
    expect(cerrar(aRevisar(estado))).toMatchObject({ etapa: 'preparar', practica: false, jugadas: 0 })
  })

  test.each([false, true])('SES-01: tras tres rondas con puntaje llega el resumen (practicado: %s)', (practicado) => {
    let estado = preparada(practicado)
    if (!practicado) estado = cerrar(aRevisar(empezar(estado)))
    for (const jugadas of [1, 2]) {
      estado = cerrar(aRevisar(empezar(estado)))
      expect(estado).toMatchObject({ etapa: 'preparar', practica: false, jugadas })
    }
    estado = cerrar(aRevisar(empezar(estado)))
    expect(estado).toMatchObject({ etapa: 'resumen', jugadas: 3 })
  })

  test('SES-01: otra partida desde el resumen vuelve a contar desde cero, sin práctica', () => {
    let estado = preparada(false)
    for (let i = 0; i < 4; i++) estado = cerrar(aRevisar(empezar(estado)))
    expect(estado.etapa).toBe('resumen')
    expect(otraPartida(estado)).toMatchObject({ etapa: 'preparar', practica: false, jugadas: 0, total: 3 })
  })
})

describe('ayuda', () => {
  test('SES-02: volver a mirar va al observar anterior, no al primero, y regresa a la pregunta', () => {
    const ayudado = pedir(avanzarVeces(jugando('OROR'), 3), 'volver-a-mirar')
    expect(ayudado).toMatchObject({ etapa: 'jugando', actual: 2, volverA: 3, ayudas: 1 })
    expect(avanzarVeces(ayudado, 1)).toMatchObject({ etapa: 'jugando', actual: 3, volverA: null, ayudas: 1 })
  })

  test('SES-02: repasa todo el bloque de observar y salta directo a la pregunta donde estaba', () => {
    let estado = pedir(avanzarVeces(jugando('OOORR'), 4), 'volver-a-mirar')
    expect(estado).toMatchObject({ actual: 0, volverA: 4 })
    for (const actual of [1, 2]) {
      estado = avanzarVeces(estado, 1)
      expect(estado).toMatchObject({ actual, volverA: 4 })
    }
    estado = avanzarVeces(estado, 1)
    expect(estado).toMatchObject({ etapa: 'jugando', actual: 4, volverA: null })
    expect(avanzarVeces(estado, 1).etapa).toBe('revisar')
  })

  test('SES-02: la pista queda en el paso donde se pidió', () => {
    const antes = avanzarVeces(jugando('ORR'), 1)
    expect(puedePedirAyuda(antes, 'pista')).toBe(true)
    const conPista = pedir(antes, 'pista')
    expect(conPista).toMatchObject({ etapa: 'jugando', actual: 1, pistaEn: 1, ayudas: 1 })
    const despues = avanzarVeces(conPista, 1)
    expect(despues.actual).toBe(2)
    expect(despues.pistaEn).not.toBe(despues.actual)
  })

  test.each(['volver-a-mirar', 'pista'] as const)('SES-02: después de %s no hay otra ayuda en la ronda', (tipo) => {
    const antes = avanzarVeces(jugando('ORR'), 1)
    expect(puedePedirAyuda(antes, tipo)).toBe(true)
    let estado = pedir(antes, tipo)
    // Volver a mirar deja en 'observar': se recorre hasta la pregunta antes de insistir.
    if (tipo === 'volver-a-mirar') estado = avanzarVeces(estado, 1)
    expect(estado.actual).toBe(1)
    for (const otra of ['volver-a-mirar', 'pista'] as const) {
      esperarSinAyuda(estado, otra)
      esperarSinAyuda(avanzarVeces(estado, 1), otra)
    }
  })

  test('SES-02: mientras se observa no se puede pedir volver a mirar', () => {
    esperarSinAyuda(jugando('OROR'), 'volver-a-mirar')
    esperarSinAyuda(avanzarVeces(jugando('OROR'), 2), 'volver-a-mirar')
  })

  test('SES-02: sin nada observado antes no se puede volver a mirar', () => {
    esperarSinAyuda(jugando('RR'), 'volver-a-mirar')
    esperarSinAyuda(jugando('ROR'), 'volver-a-mirar')
  })

  test('SES-02: la ronda siguiente empieza con la ayuda disponible', () => {
    const conPista = pedir(avanzarVeces(jugando('OR'), 1), 'pista')
    expect(conPista.ayudas).toBe(1)
    const otra = empezar(cerrar(aRevisar(conPista)))
    expect(otra).toMatchObject({ ayudas: 0, pistaEn: null, volverA: null })
    expect(puedePedirAyuda(avanzarVeces(otra, 1), 'pista')).toBe(true)
  })
})

describe('pausa', () => {
  test('SES-03: pausar y seguir deja la ronda como estaba', () => {
    const antes = pedir(avanzarVeces(jugando('OOR'), 2), 'volver-a-mirar')
    const pausado = congelar(pausar(antes))
    expect(pausado).toEqual({ ...antes, pausada: true })
    expect(seguir(pausado)).toEqual(antes)
  })

  test('SES-03: fuera de una ronda en juego no se pausa', () => {
    const revisando = aRevisar(jugando())
    let resumen = preparada()
    for (let i = 0; i < 3; i++) resumen = cerrar(aRevisar(empezar(resumen)))
    const fuera = [nueva(), preparada(), revisando, resumen]
    expect(fuera.map((estado) => estado.etapa)).toEqual(['explicacion', 'preparar', 'revisar', 'resumen'])
    for (const estado of fuera) expect(pausar(estado)).toEqual(estado)
  })
})

describe('repetir', () => {
  test.each([false, true])('SES-04: descarta la ronda sin contarla (pausada: %s)', (pausada) => {
    const segunda = empezar(cerrar(aRevisar(jugando())), 'OROR')
    let estado = avanzarVeces(segunda, 2)
    if (pausada) estado = congelar(pausar(estado))
    expect(repetir(estado)).toMatchObject({ etapa: 'preparar', pausada: false, practica: false, jugadas: 1 })
  })

  test('SES-04: repetir la práctica sigue siendo práctica', () => {
    expect(repetir(jugando('OR', false))).toMatchObject({ etapa: 'preparar', practica: true, jugadas: 0 })
  })

  test('SES-04: la ronda nueva empieza de cero', () => {
    const conPista = pedir(avanzarVeces(jugando('OR'), 1), 'pista')
    const otra = empezar(congelar(repetir(conPista)), 'OROR')
    expect(otra).toMatchObject({
      etapa: 'jugando',
      pasos: pasos('OROR'),
      actual: 0,
      ayudas: 0,
      volverA: null,
      pistaEn: null,
      pausada: false,
    })
  })
})
