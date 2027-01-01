import { describe, expect, test } from 'vitest'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { describir, motor, type ParamsControl, type RondaControl } from './motor'

type Pieza = RondaControl['modelo']

const contornos: readonly Pieza['contorno'][] = ['hexagono', 'circulo', 'cuadrado', 'triangulo']
const agujeros: readonly Pieza['agujero'][] = ['redondo', 'cuadrado', 'cruz', 'ninguno']
const muescas: readonly Pieza['muescas'][] = [0, 2, 4]

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsControl, semilla: number) => motor.generar(params, azarDesde(semilla))

const rasgosDistintos = (a: Pieza, b: Pieza) =>
  Number(a.contorno !== b.contorno) + Number(a.agujero !== b.agujero) + Number(a.muescas !== b.muescas)
const indicesIguales = (ronda: RondaControl) =>
  ronda.piezas.flatMap((pieza, i) => (rasgosDistintos(pieza, ronda.modelo) === 0 ? [i] : []))
const indicesDistintos = (ronda: RondaControl) =>
  ronda.piezas.flatMap((pieza, i) => (rasgosDistintos(pieza, ronda.modelo) === 0 ? [] : [i]))
const otro = <T>(lista: readonly T[], actual: T): T => lista[(lista.indexOf(actual) + 1) % lista.length]!
/** Una pieza que difiere de `pieza` en exactamente `cuantos` rasgos. */
const alterar = (pieza: Pieza, cuantos: number): Pieza => ({
  contorno: cuantos >= 1 ? otro(contornos, pieza.contorno) : pieza.contorno,
  agujero: cuantos >= 2 ? otro(agujeros, pieza.agujero) : pieza.agujero,
  muescas: cuantos >= 3 ? otro(muescas, pieza.muescas) : pieza.muescas,
})

describe('ronda de control de calidad', () => {
  test.each(niveles)('CTR-01: %s tiene las iguales justas y las demás difieren lo que pide el nivel', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.columnas).toBe(params.columnas)
      expect(ronda.piezas).toHaveLength(params.total)
      for (const pieza of [ronda.modelo, ...ronda.piezas]) {
        expect(contornos).toContain(pieza.contorno)
        expect(agujeros).toContain(pieza.agujero)
        expect(muescas).toContain(pieza.muescas)
      }
      expect(indicesIguales(ronda)).toHaveLength(params.iguales)
      expect(ronda.piezas.map((p) => rasgosDistintos(p, ronda.modelo)).filter((d) => d !== 0)).toEqual(
        Array(params.total - params.iguales).fill(params.diferencias),
      )
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('CTR-01: %s no deja las iguales siempre en los mismos lugares', (_, params) => {
    const lugares = semillas.map((semilla) => indicesIguales(rondaDe(params, semilla)).join())
    expect(new Set(lugares).size).toBeGreaterThan(1)
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test('CTR-01: cada combinación de rasgos tiene su propia descripción', () => {
    const piezas = contornos.flatMap((contorno) =>
      agujeros.flatMap((agujero) => muescas.map((cantidad): Pieza => ({ contorno, agujero, muescas: cantidad }))),
    )
    const descripciones = piezas.map((pieza) => describir(pieza))
    for (const descripcion of descripciones) expect(descripcion.trim()).not.toBe('')
    expect(new Set(descripciones).size).toBe(piezas.length)
    expect(piezas.map((pieza) => describir({ ...pieza }))).toEqual(descripciones)
  })

  test.each(niveles)('CTR-01: %s se responde en un solo paso con al menos una marcada', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual([{ tipo: 'responder', indice: 0 }])
    const paso = pasos[0]!
    expect(motor.consigna(ronda, paso).trim()).not.toBe('')
    expect(motor.respuestaVacia(ronda)).toEqual([])
    expect(motor.listo(ronda, [], paso)).toBe(false)
    // La primera pieza: marcar el índice 0 tiene que contar.
    expect(motor.listo(ronda, [0], paso)).toBe(true)
    expect(motor.listo(ronda, motor.respuestaCorrecta(ronda), paso)).toBe(true)
  })

  test.each(niveles)('CTR-01: %s tiene por inválida una ronda con piezas de más, de menos o mal hechas', (_, params) => {
    const ronda = rondaDe(params, 7)
    const cambiar = (indice: number, pieza: Pieza): RondaControl => ({
      ...ronda,
      piezas: ronda.piezas.map((p, i) => (i === indice ? pieza : p)),
    })
    const igual = indicesIguales(ronda)[0]!
    const distinta = indicesDistintos(ronda)[0]!
    const problemas = (danada: RondaControl) => motor.validar(danada, params).length

    // Una igual menos.
    expect(problemas(cambiar(igual, alterar(ronda.modelo, params.diferencias)))).toBeGreaterThan(0)
    // Una igual más.
    expect(problemas(cambiar(distinta, { ...ronda.modelo }))).toBeGreaterThan(0)
    // Una distinta con otra cantidad de rasgos cambiados.
    expect(problemas(cambiar(distinta, alterar(ronda.modelo, (params.diferencias % 3) + 1)))).toBeGreaterThan(0)
    // Falta una pieza.
    expect(problemas({ ...ronda, piezas: ronda.piezas.filter((_p, i) => i !== distinta) })).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('CTR-02: %s da 1 marcando las iguales y 0 sin marcar', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.iguales
    const correcta = motor.respuestaCorrecta(ronda)
    expect([...correcta].sort((a, b) => a - b)).toEqual(indicesIguales(ronda))
    const perfecta = { objetivos: n, aciertos: n, errores: 0, precision: 1 }
    expect(motor.corregir(ronda, correcta)).toEqual(perfecta)
    // El orden en que se marcan no cuenta.
    expect(motor.corregir(ronda, [...correcta].reverse())).toEqual(perfecta)
    expect(motor.corregir(ronda, [])).toEqual({ objetivos: n, aciertos: 0, errores: n, precision: 0 })
  })

  test.each(niveles)('CTR-02: %s descuenta las faltantes y las marcadas de más', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.iguales
    const iguales = indicesIguales(ronda)
    const distinta = indicesDistintos(ronda)[0]!

    const faltaUna = motor.corregir(ronda, iguales.slice(1))
    expect(faltaUna).toMatchObject({ objetivos: n, aciertos: n - 1, errores: 1 })
    expect(faltaUna.precision).toBeCloseTo((n - 1) / n)

    const unaDeMas = motor.corregir(ronda, [...iguales, distinta])
    expect(unaDeMas).toMatchObject({ objetivos: n, aciertos: n, errores: 1 })
    expect(unaDeMas.precision).toBeCloseTo((n - 1) / n)

    // Sin aciertos y con una de más, no baja de cero.
    expect(motor.corregir(ronda, [distinta])).toEqual({ objetivos: n, aciertos: 0, errores: n + 1, precision: 0 })
  })

  test.each(niveles)('CTR-02: %s da 0 al marcar todo', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const todo = motor.respuestaTodo!(ronda)
      expect([...todo].sort((a, b) => a - b)).toEqual(Array.from({ length: params.total }, (_pieza, i) => i))
      expect(motor.corregir(ronda, todo)).toEqual({
        objetivos: params.iguales,
        aciertos: params.iguales,
        errores: params.total - params.iguales,
        precision: 0,
      })
    }
  })
})
