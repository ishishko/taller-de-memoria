import { describe, expect, test } from 'vitest'
import { objeto } from '../../catalogo/objetos'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { motor, type ParamsBanco, type RondaBanco } from './motor'

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsBanco, semilla: number) => motor.generar(params, azarDesde(semilla))
const casillerosDe = (ronda: RondaBanco) => ronda.piezas.map((p) => p.casillero)

describe('ronda del banco', () => {
  test.each(niveles)('BAN-01: %s pone cada herramienta en un casillero distinto de la grilla', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.lado).toBe(params.lado)
      expect(ronda.piezas).toHaveLength(params.herramientas)
      expect(new Set(ronda.piezas.map((p) => p.id)).size).toBe(params.herramientas)
      expect(ronda.piezas.map((p) => objeto(p.id).categoria)).toEqual(Array(params.herramientas).fill('herramienta'))
      expect(new Set(casillerosDe(ronda)).size).toBe(params.herramientas)
      for (const casillero of casillerosDe(ronda)) {
        expect(Number.isInteger(casillero)).toBe(true)
        expect(casillero).toBeGreaterThanOrEqual(0)
        expect(casillero).toBeLessThan(params.lado ** 2)
      }
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('BAN-01: %s no pregunta siguiendo el orden de los casilleros', (_, params) => {
    const enOrden = semillas.filter((semilla) => {
      const casilleros = casillerosDe(rondaDe(params, semilla))
      return casilleros.every((casillero, i) => i === 0 || casilleros[i - 1]! < casillero)
    })
    expect(enOrden.length).toBeLessThan(semillas.length)
  })

  test.each(niveles)('BAN-01: %s observa una vez y pregunta una herramienta por vez', (_, params) => {
    const ronda = rondaDe(params, 7)
    const [primero, ...preguntas] = motor.pasos(ronda)
    expect(primero).toMatchObject({ tipo: 'observar', indice: 0 })
    expect(preguntas.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual(
      ronda.piezas.map((_pieza, indice) => ({ tipo: 'responder', indice })),
    )
    for (const paso of preguntas) {
      const nombre = objeto(ronda.piezas[paso.indice]!.id).nombre
      expect(motor.consigna(ronda, paso).toLocaleLowerCase('es')).toContain(nombre.toLocaleLowerCase('es'))
    }
  })

  test.each(niveles)('BAN-01: %s deja confirmar sólo la pregunta que ya tiene casillero', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual(Array(params.herramientas).fill(null))
    const [observar, ...preguntas] = motor.pasos(ronda)
    expect(motor.listo(ronda, vacia, observar!)).toBe(true)
    for (let elegida = 0; elegida < params.herramientas; elegida++) {
      // Casillero 0: elegirlo tiene que contar como respondido.
      const respuesta = vacia.map((_casillero, i) => (i === elegida ? 0 : null))
      for (const paso of preguntas) expect(motor.listo(ronda, respuesta, paso)).toBe(paso.indice === elegida)
    }
  })

  test.each(niveles)('BAN-01: %s tiene por inválida una ronda con casilleros repetidos o fuera', (_, params) => {
    const ronda = rondaDe(params, 7)
    const mover = (indice: number, casillero: number): RondaBanco => ({
      ...ronda,
      piezas: ronda.piezas.map((p, i) => (i === indice ? { ...p, casillero } : p)),
    })
    expect(motor.validar(mover(1, ronda.piezas[0]!.casillero), params).length).toBeGreaterThan(0)
    expect(motor.validar(mover(0, params.lado ** 2), params).length).toBeGreaterThan(0)
    expect(motor.validar(mover(0, -1), params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('BAN-02: %s da 1 con todo bien ubicado y 0 sin responder', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.herramientas
    const correcta = motor.respuestaCorrecta(ronda)
    expect(correcta).toEqual(casillerosDe(ronda))
    expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: n, aciertos: n, errores: 0, precision: 1 })
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(niveles)('BAN-02: %s cuenta las bien ubicadas sobre el total', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.herramientas
    const correcta = motor.respuestaCorrecta(ronda)
    const usados = new Set(casillerosDe(ronda))
    const libre = Array.from({ length: params.lado ** 2 }, (_casillero, i) => i).find((i) => !usados.has(i))!

    const unaMal = motor.corregir(ronda, correcta.map((casillero, i) => (i === 0 ? libre : casillero)))
    expect(unaMal).toMatchObject({ objetivos: n, aciertos: n - 1, errores: 1 })
    expect(unaMal.precision).toBeCloseTo((n - 1) / n)

    const unaSola = motor.corregir(ronda, correcta.map((casillero, i) => (i === 0 ? casillero : null)))
    expect(unaSola).toMatchObject({ objetivos: n, aciertos: 1, errores: n - 1 })
    expect(unaSola.precision).toBeCloseTo(1 / n)
  })

  test.each(niveles)('BAN-02: %s en un casillero compartido sólo acierta la que corresponde', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.herramientas
    const correcta = motor.respuestaCorrecta(ronda)
    const repetida = correcta.map((casillero, i) => (i === 1 ? correcta[0]! : casillero))
    expect(motor.corregir(ronda, repetida)).toMatchObject({ aciertos: n - 1, errores: 1 })
    const amontonadas = correcta.map(() => correcta[0]!)
    expect(motor.corregir(ronda, amontonadas)).toMatchObject({ aciertos: 1, errores: n - 1 })
  })
})
