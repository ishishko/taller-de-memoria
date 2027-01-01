import { describe, expect, test } from 'vitest'
import { objeto } from '../../catalogo/objetos'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { motor, type ParamsFalta, type RondaFalta } from './motor'

type Tablero = RondaFalta['tableros'][number]

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsFalta, semilla: number) => motor.generar(params, azarDesde(semilla))
const faltanteDe = (tablero: Tablero) => tablero.piezas[tablero.falta]!
const incorrectaDe = (tablero: Tablero) => tablero.opciones.find((id) => id !== faltanteDe(tablero))!

describe('ronda de la pieza que falta', () => {
  test.each(niveles)('FAL-01: %s tiene tres tableros, cuatro opciones y hasta 12 piezas', (_, params) => {
    expect(params.tableros).toBe(3)
    expect(params.opciones).toBe(4)
    // Grilla de hasta 3 de ancho por 4 de alto.
    expect(params.piezas).toBeLessThanOrEqual(12)
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.tableros).toHaveLength(3)
      for (const tablero of ronda.tableros) {
        expect(tablero.piezas).toHaveLength(params.piezas)
        expect(new Set(tablero.piezas).size).toBe(params.piezas)
        expect(Number.isInteger(tablero.falta)).toBe(true)
        expect(tablero.falta).toBeGreaterThanOrEqual(0)
        expect(tablero.falta).toBeLessThan(params.piezas)
        expect(tablero.opciones).toHaveLength(4)
        expect(new Set(tablero.opciones).size).toBe(4)
        expect(tablero.opciones).toContain(faltanteDe(tablero))
        // Todos los ids existen en el catálogo.
        for (const id of [...tablero.piezas, ...tablero.opciones]) expect(() => objeto(id)).not.toThrow()
      }
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('FAL-01: %s no hace faltar la misma pieza en dos tableros', (_, params) => {
    for (const semilla of semillas) {
      const faltantes = rondaDe(params, semilla).tableros.map(faltanteDe)
      expect(new Set(faltantes).size).toBe(params.tableros)
    }
  })

  test.each(niveles)('FAL-01: %s cambia de lugar la opción correcta', (_, params) => {
    const lugares = semillas.flatMap((semilla) =>
      rondaDe(params, semilla).tableros.map((tablero) => tablero.opciones.indexOf(faltanteDe(tablero))),
    )
    expect([...new Set(lugares)].sort()).toEqual([0, 1, 2, 3])
  })

  test.each(niveles)('FAL-02: %s no ofrece como incorrecta una pieza de algún tablero', (_, params) => {
    for (const semilla of semillas) {
      const { tableros } = rondaDe(params, semilla)
      const enTableros = new Set(tableros.flatMap((tablero) => tablero.piezas))
      for (const tablero of tableros) {
        const incorrectas = tablero.opciones.filter((id) => id !== faltanteDe(tablero))
        expect(incorrectas.filter((id) => enTableros.has(id))).toEqual([])
      }
    }
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('FAL-01: %s alterna mirar y responder en cada tablero', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual(
      [0, 1, 2].flatMap((indice) => [
        { tipo: 'observar', indice },
        { tipo: 'responder', indice },
      ]),
    )
    for (const paso of pasos) expect(motor.consigna(ronda, paso).trim()).not.toBe('')
  })

  test.each(niveles)('FAL-01: %s deja confirmar sólo el tablero que ya tiene pieza elegida', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual([null, null, null])
    const pasos = motor.pasos(ronda)
    for (let elegido = 0; elegido < params.tableros; elegido++) {
      const respuesta = vacia.map((_id, i) => (i === elegido ? ronda.tableros[i]!.opciones[0]! : null))
      for (const paso of pasos) {
        expect(motor.listo(ronda, respuesta, paso)).toBe(paso.tipo === 'observar' || paso.indice === elegido)
      }
    }
  })

  test.each(niveles)('FAL-01: %s tiene por inválida una ronda mal armada', (_, params) => {
    const ronda = rondaDe(params, 7)
    const [primero, segundo] = ronda.tableros
    const cambiar = (indice: number, cambio: Partial<Tablero>): RondaFalta => ({
      tableros: ronda.tableros.map((tablero, i) => (i === indice ? { ...tablero, ...cambio } : tablero)),
    })
    const otroLugar = (tablero: Tablero) => (tablero.falta + 1) % tablero.piezas.length
    const reemplazar = (tablero: Tablero, lugar: number, id: string) =>
      tablero.piezas.map((pieza, i) => (i === lugar ? id : pieza))

    // La pieza que falta no está entre las opciones.
    const sinCorrecta = primero!.opciones.filter((id) => id !== faltanteDe(primero!))
    expect(motor.validar(cambiar(0, { opciones: sinCorrecta }), params).length).toBeGreaterThan(0)
    // El hueco cae fuera del tablero.
    expect(motor.validar(cambiar(0, { falta: params.piezas }), params).length).toBeGreaterThan(0)
    // Pieza repetida dentro de un tablero.
    const repetidas = reemplazar(primero!, otroLugar(primero!), faltanteDe(primero!))
    expect(motor.validar(cambiar(0, { piezas: repetidas }), params).length).toBeGreaterThan(0)
    // La misma pieza falta en dos tableros.
    expect(motor.validar(cambiar(1, primero!), params).length).toBeGreaterThan(0)
    // Una opción incorrecta aparece en otro tablero.
    const colada = reemplazar(segundo!, otroLugar(segundo!), incorrectaDe(primero!))
    expect(motor.validar(cambiar(1, { piezas: colada }), params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('FAL-02: %s da 1 con los tres tableros acertados y 0 sin responder', (_, params) => {
    const ronda = rondaDe(params, 7)
    const correcta = motor.respuestaCorrecta(ronda)
    expect(correcta).toEqual(ronda.tableros.map(faltanteDe))
    expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: 3, aciertos: 3, errores: 0, precision: 1 })
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: 3,
      aciertos: 0,
      errores: 3,
      precision: 0,
    })
  })

  test.each(niveles)('FAL-02: %s cuenta los tableros acertados sobre tres', (_, params) => {
    const ronda = rondaDe(params, 7)
    const correcta = motor.respuestaCorrecta(ronda)

    const unoMal = motor.corregir(ronda, correcta.map((id, i) => (i === 0 ? incorrectaDe(ronda.tableros[0]!) : id)))
    expect(unoMal).toMatchObject({ objetivos: 3, aciertos: 2, errores: 1 })
    expect(unoMal.precision).toBeCloseTo(2 / 3)

    const unoSolo = motor.corregir(ronda, correcta.map((id, i) => (i === 0 ? id : null)))
    expect(unoSolo).toMatchObject({ objetivos: 3, aciertos: 1, errores: 2 })
    expect(unoSolo.precision).toBeCloseTo(1 / 3)
  })

  test.each(niveles)('FAL-02: %s no acierta con la pieza de otro tablero', (_, params) => {
    const ronda = rondaDe(params, 7)
    const correcta = motor.respuestaCorrecta(ronda)
    const corridas = correcta.map((_id, i) => correcta[(i + 1) % correcta.length]!)
    expect(motor.corregir(ronda, corridas)).toEqual({ objetivos: 3, aciertos: 0, errores: 3, precision: 0 })
  })
})
