import { describe, expect, test } from 'vitest'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { giroDe, motor, type ParamsEngranajes, type RondaEngranajes } from './motor'

type Caso = RondaEngranajes['casos'][number]
type Giro = Caso['giroInicial']

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsEngranajes, semilla: number) => motor.generar(params, azarDesde(semilla))

const inverso = (giro: Giro): Giro => (giro === 'derecha' ? 'izquierda' : 'derecha')
/** El giro del último, calculado aparte del motor: cada contacto lo invierte. */
const giroFinal = (caso: Caso): Giro =>
  caso.uniones.filter((u) => u === 'contacto').length % 2 === 0 ? caso.giroInicial : inverso(caso.giroInicial)
const clave = (caso: Caso) => JSON.stringify([caso.uniones, caso.giroInicial, caso.disposicion])

describe('giro de la cadena', () => {
  const cadenas: [string, Caso['uniones'], Giro, Giro[]][] = [
    ['un contacto invierte', ['contacto'], 'derecha', ['derecha', 'izquierda']],
    ['una correa conserva', ['correa'], 'derecha', ['derecha', 'derecha']],
    ['dos contactos vuelven', ['contacto', 'contacto'], 'derecha', ['derecha', 'izquierda', 'derecha']],
    ['mezcla', ['contacto', 'correa', 'contacto'], 'izquierda', ['izquierda', 'derecha', 'derecha', 'izquierda']],
  ]

  test.each(cadenas)('ENG-01: %s', (_, uniones, giroInicial, esperados) => {
    for (const disposicion of ['fila', 'subida', 'bajada'] as const) {
      const caso: Caso = { uniones, giroInicial, disposicion }
      expect(esperados.map((_giro, i) => giroDe(caso, i))).toEqual(esperados)
    }
  })
})

describe('ronda de engranajes', () => {
  test.each(niveles)('ENG-02: %s arma ocho casos distintos, cuatro para cada lado', (_, params) => {
    expect(params.casos).toBe(8)
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.casos).toHaveLength(8)
      expect(new Set(ronda.casos.map(clave)).size).toBe(8)
      expect(ronda.casos.filter((c) => giroFinal(c) === 'derecha')).toHaveLength(4)
      expect(ronda.casos.filter((c) => giroFinal(c) === 'izquierda')).toHaveLength(4)
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('ENG-02: %s respeta el largo de la cadena y las correas del nivel', (_, params) => {
    for (const semilla of semillas) {
      for (const caso of rondaDe(params, semilla).casos) {
        const engranajes = caso.uniones.length + 1
        expect(engranajes).toBeGreaterThanOrEqual(params.minimo)
        expect(engranajes).toBeLessThanOrEqual(params.maximo)
        expect(caso.uniones.filter((u) => u === 'correa')).toHaveLength(params.correas)
        for (const union of caso.uniones) expect(['contacto', 'correa']).toContain(union)
        expect(['derecha', 'izquierda']).toContain(caso.giroInicial)
        expect(['fila', 'subida', 'bajada']).toContain(caso.disposicion)
      }
    }
  })

  test.each(niveles)('ENG-02: %s no deja las respuestas siempre en el mismo orden', (_, params) => {
    const ordenes = semillas.map((semilla) => rondaDe(params, semilla).casos.map(giroFinal).join())
    expect(new Set(ordenes).size).toBeGreaterThan(1)
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('ENG-01: %s pregunta un caso por vez y deja confirmar el que tiene giro', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual(
      Array.from({ length: 8 }, (_paso, indice) => ({ tipo: 'responder', indice })),
    )
    for (const paso of pasos) expect(motor.consigna(ronda, paso).trim()).not.toBe('')
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual(Array(8).fill(null))
    for (let elegido = 0; elegido < 8; elegido++) {
      for (const giro of ['derecha', 'izquierda'] as const) {
        const respuesta = vacia.map((_giro, i) => (i === elegido ? giro : null))
        for (const paso of pasos) expect(motor.listo(ronda, respuesta, paso)).toBe(paso.indice === elegido)
      }
    }
  })
})

describe('validación de la ronda de engranajes', () => {
  test.each(niveles)('ENG-02: %s tiene por inválidos los casos repetidos, de menos o desparejos', (_, params) => {
    const ronda = rondaDe(params, 7)
    const cambiar = (indice: number, caso: Caso): RondaEngranajes => ({
      casos: ronda.casos.map((c, i) => (i === indice ? caso : c)),
    })
    const primero = ronda.casos[0]!
    const gemelo = ronda.casos.findIndex((c, i) => i > 0 && giroFinal(c) === giroFinal(primero))
    const problemas = (danada: RondaEngranajes) => motor.validar(danada, params).length

    // Repetido, sin romper el reparto de cuatro y cuatro.
    expect(problemas(cambiar(gemelo, primero))).toBeGreaterThan(0)
    // Cinco para un lado y tres para el otro.
    expect(problemas(cambiar(0, { ...primero, giroInicial: inverso(primero.giroInicial) }))).toBeGreaterThan(0)
    expect(problemas({ casos: ronda.casos.slice(1) })).toBeGreaterThan(0)
  })

  test.each(niveles)('ENG-02: %s tiene por inválida una cadena larga o con otras correas', (_, params) => {
    const ronda = rondaDe(params, 7)
    const primero = ronda.casos[0]!
    const conPrimero = (caso: Caso): RondaEngranajes => ({ casos: [caso, ...ronda.casos.slice(1)] })
    const problemas = (danada: RondaEngranajes) => motor.validar(danada, params).length

    // De a dos contactos, el último sigue girando para el mismo lado.
    const uniones = [...primero.uniones]
    while (uniones.length + 1 <= params.maximo) uniones.push('contacto', 'contacto')
    expect(problemas(conPrimero({ ...primero, uniones }))).toBeGreaterThan(0)

    // Una correa de más o de menos, compensando el giro inicial para no cambiar el final.
    const desde = params.correas > 0 ? 'correa' : 'contacto'
    const cambiada = primero.uniones.indexOf(desde)
    const otras = primero.uniones.map((u, i) => (i !== cambiada ? u : desde === 'correa' ? 'contacto' : 'correa'))
    expect(
      problemas(conPrimero({ ...primero, uniones: otras, giroInicial: inverso(primero.giroInicial) })),
    ).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('ENG-03: %s da 1 con todo bien y 0 sin responder', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const correcta = motor.respuestaCorrecta(ronda)
      expect(correcta).toEqual(ronda.casos.map(giroFinal))
      expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: 8, aciertos: 8, errores: 0, precision: 1 })
      expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
        objetivos: 8,
        aciertos: 0,
        errores: 8,
        precision: 0,
      })
    }
  })

  test.each(niveles)('ENG-03: %s cuenta los acertados sobre ocho', (_, params) => {
    const ronda = rondaDe(params, 7)
    const correcta = ronda.casos.map(giroFinal)

    const unoMal = motor.corregir(ronda, correcta.map((giro, i) => (i === 0 ? inverso(giro) : giro)))
    expect(unoMal).toEqual({ objetivos: 8, aciertos: 7, errores: 1, precision: 7 / 8 })

    const unoSolo = motor.corregir(ronda, correcta.map((giro, i) => (i === 0 ? giro : null)))
    expect(unoSolo).toEqual({ objetivos: 8, aciertos: 1, errores: 7, precision: 1 / 8 })

    // Contestar siempre lo mismo acierta la mitad.
    const siempreDerecha = motor.corregir(ronda, correcta.map(() => 'derecha' as const))
    expect(siempreDerecha).toEqual({ objetivos: 8, aciertos: 4, errores: 4, precision: 0.5 })
  })
})
