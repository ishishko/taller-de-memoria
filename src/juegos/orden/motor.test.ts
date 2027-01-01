import { describe, expect, test } from 'vitest'
import { azarDesde } from '../azar'
import { modalidades, tareas } from './contenido'
import { motor, type ParamsOrden, type RondaOrden } from './motor'

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsOrden, semilla: number) => motor.generar(params, azarDesde(semilla))
const ordenados = (textos: readonly string[]) => [...textos].sort()
const intercambiar = (textos: readonly string[], a: number, b: number) =>
  textos.map((texto, i) => (i === a ? textos[b]! : i === b ? textos[a]! : texto))

describe('ronda de la orden de trabajo', () => {
  test('ORD-01: hay al menos 14 tareas, distintas y de hasta 26 caracteres', () => {
    expect(tareas.length).toBeGreaterThanOrEqual(14)
    expect(new Set(tareas).size).toBe(tareas.length)
    for (const tarea of tareas) {
      expect(tarea.trim()).not.toBe('')
      expect(tarea.length, tarea).toBeLessThanOrEqual(26)
    }
  })

  test.each(niveles)('ORD-01: %s arma la lista con tareas distintas y las ofrece todas', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.orden).toHaveLength(params.pasos)
      expect(new Set(ronda.orden).size).toBe(params.pasos)
      for (const texto of ronda.orden) expect(tareas).toContain(texto)
      expect(ordenados(ronda.opciones)).toEqual(ordenados(ronda.orden))
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('ORD-01: %s nunca ofrece las opciones ya ordenadas', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.opciones).not.toEqual(ronda.orden)
    }
  })

  test.each(niveles)('ORD-01: %s no saca el orden de la lista de tareas', (_, params) => {
    const deducibles = semillas.filter((semilla) => {
      const lugares = rondaDe(params, semilla).orden.map((texto) => tareas.indexOf(texto))
      return lugares.every((lugar, i) => i === 0 || lugares[i - 1]! < lugar)
    })
    expect(deducibles.length).toBeLessThan(semillas.length)
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('ORD-01: %s se lee una vez y se arma una vez, con consigna', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual([
      { tipo: 'observar', indice: 0 },
      { tipo: 'responder', indice: 0 },
    ])
    for (const paso of pasos) expect(motor.consigna(ronda, paso).trim()).not.toBe('')
  })

  test.each(niveles)('ORD-01: %s deja confirmar recién con todos los pasos armados', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual([])
    const [observar, responder] = motor.pasos(ronda)
    expect(motor.listo(ronda, vacia, observar!)).toBe(true)
    for (let armados = 0; armados < params.pasos; armados++) {
      expect(motor.listo(ronda, ronda.orden.slice(0, armados), responder!)).toBe(false)
    }
    expect(motor.listo(ronda, ronda.orden, responder!)).toBe(true)
    // Completo alcanza, esté bien o mal.
    expect(motor.listo(ronda, [...ronda.orden].reverse(), responder!)).toBe(true)
  })

  test.each(niveles)('ORD-01: %s tiene por inválida una ronda mal armada', (_, params) => {
    const ronda = rondaDe(params, 7)
    const [primero, segundo] = ronda.orden
    // Opciones ya ordenadas.
    expect(motor.validar({ ...ronda, opciones: ronda.orden }, params).length).toBeGreaterThan(0)
    // Falta una opción.
    const sinUna = { ...ronda, opciones: ronda.opciones.filter((texto) => texto !== primero) }
    expect(motor.validar(sinUna, params).length).toBeGreaterThan(0)
    // Un paso repetido, tanto en la lista como en las opciones.
    const repetir = (textos: readonly string[]) => textos.map((texto) => (texto === segundo ? primero! : texto))
    const repetida: RondaOrden = { orden: repetir(ronda.orden), opciones: repetir(ronda.opciones) }
    expect(motor.validar(repetida, params).length).toBeGreaterThan(0)
    // Un paso de menos que los del nivel.
    const corta: RondaOrden = {
      orden: ronda.orden.filter((texto) => texto !== primero),
      opciones: ronda.opciones.filter((texto) => texto !== primero),
    }
    expect(motor.validar(corta, params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('ORD-02: %s da 1 con todo en su lugar y 0 sin armar', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pasos
    const correcta = motor.respuestaCorrecta(ronda)
    expect(correcta).toEqual(ronda.orden)
    expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: n, aciertos: n, errores: 0, precision: 1 })
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(niveles)('ORD-02: %s cuenta los pasos en su posición sobre el total', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pasos

    const cambiados = motor.corregir(ronda, intercambiar(ronda.orden, 0, 1))
    expect(cambiados).toMatchObject({ objetivos: n, aciertos: n - 2, errores: 2 })
    expect(cambiados.precision).toBeCloseTo((n - 2) / n)

    const unoSolo = motor.corregir(ronda, ronda.orden.slice(0, 1))
    expect(unoSolo).toMatchObject({ objetivos: n, aciertos: 1, errores: n - 1 })
    expect(unoSolo.precision).toBeCloseTo(1 / n)
  })

  test.each(niveles)('ORD-02: %s compara posición por posición, no el orden relativo', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pasos
    // Sin el primero, los demás siguen en orden pero todos quedan corridos.
    expect(motor.corregir(ronda, ronda.orden.slice(1))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(semillas)('ORD-02: con la semilla %i, un intercambio en siete pasos da 5/7', (semilla) => {
    const ronda = rondaDe({ pasos: 7 }, semilla)
    const correccion = motor.corregir(ronda, intercambiar(ronda.orden, 2, 5))
    expect(correccion).toMatchObject({ objetivos: 7, aciertos: 5, errores: 2 })
    expect(correccion.precision).toBeCloseTo(5 / 7)
  })
})
