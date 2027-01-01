import { describe, expect, test } from 'vitest'
import { objeto } from '../../catalogo/objetos'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { motor, recuerdo, type ParamsPedido, type RondaPedido } from './motor'

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsPedido, semilla: number) => motor.generar(params, azarDesde(semilla))
const ajenosDe = (ronda: RondaPedido) => ronda.opciones.filter((id) => !ronda.objetivos.includes(id))
const ordenados = (ids: readonly string[]) => [...ids].sort()

describe('ronda del pedido', () => {
  test.each(niveles)('PED-01: %s ofrece los repuestos pedidos y la misma cantidad de ajenos', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.objetivos).toHaveLength(params.objetivos)
      expect(new Set(ronda.objetivos).size).toBe(params.objetivos)
      expect(ronda.opciones).toHaveLength(params.objetivos * 2)
      expect(new Set(ronda.opciones).size).toBe(params.objetivos * 2)
      expect(ronda.opciones).toEqual(expect.arrayContaining([...ronda.objetivos]))
      expect(ronda.opciones.map((id) => objeto(id).categoria)).toEqual(Array(params.objetivos * 2).fill('repuesto'))
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('PED-01: %s mezcla los pedidos con los ajenos', (_, params) => {
    const todosPedidos = (ronda: RondaPedido, ids: readonly string[]) => ids.every((id) => ronda.objetivos.includes(id))
    const rondas = semillas.map((semilla) => rondaDe(params, semilla))
    const adelante = rondas.filter((r) => todosPedidos(r, r.opciones.slice(0, params.objetivos)))
    const atras = rondas.filter((r) => todosPedidos(r, r.opciones.slice(-params.objetivos)))
    expect(adelante.length).toBeLessThan(semillas.length)
    expect(atras.length).toBeLessThan(semillas.length)
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('PED-01: %s se lee una vez y se responde una vez, con consigna', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual([
      { tipo: 'observar', indice: 0 },
      { tipo: 'responder', indice: 0 },
    ])
    for (const paso of pasos) expect(motor.consigna(ronda, paso).trim()).not.toBe('')
  })

  test.each(niveles)('PED-01: %s deja confirmar recién con algo marcado', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual([])
    const [observar, responder] = motor.pasos(ronda)
    expect(motor.listo(ronda, vacia, observar!)).toBe(true)
    expect(motor.listo(ronda, vacia, responder!)).toBe(false)
    // Marcar algo alcanza, esté bien o mal.
    for (const id of ronda.opciones) expect(motor.listo(ronda, [id], responder!)).toBe(true)
  })

  test.each(niveles)('PED-01: %s da al recuerdo los pedidos y marca como vistas todas las opciones', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const { objetivos, vistos } = recuerdo(ronda)
      expect(ordenados(objetivos)).toEqual(ordenados(ronda.objetivos))
      expect(ordenados(vistos)).toEqual(ordenados(ronda.opciones))
    }
  })

  test.each(niveles)('PED-01: %s tiene por inválida una ronda con opciones mal armadas', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pedido = ronda.objetivos[0]!
    const ajeno = ajenosDe(ronda)[0]!
    const cambiar = (de: string, por: string): RondaPedido => ({
      ...ronda,
      opciones: ronda.opciones.map((id) => (id === de ? por : id)),
    })
    const otroAjeno = ajenosDe(ronda)[1]!
    // Falta un pedido entre las opciones.
    expect(motor.validar(cambiar(pedido, 'martillo'), params).length).toBeGreaterThan(0)
    // Opción repetida.
    expect(motor.validar(cambiar(ajeno, otroAjeno), params).length).toBeGreaterThan(0)
    // Un ajeno que no es repuesto.
    expect(motor.validar(cambiar(ajeno, 'martillo'), params).length).toBeGreaterThan(0)
    // Un ajeno de menos.
    const recortada = { ...ronda, opciones: ronda.opciones.filter((id) => id !== ajeno) }
    expect(motor.validar(recortada, params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('PED-02: %s da 1 con los pedidos marcados y 0 sin marcar', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.objetivos
    const correcta = motor.respuestaCorrecta(ronda)
    expect(ordenados(correcta)).toEqual(ordenados(ronda.objetivos))
    const completa = { objetivos: n, aciertos: n, errores: 0, precision: 1 }
    expect(motor.corregir(ronda, correcta)).toEqual(completa)
    // El orden en que se marcan no importa.
    expect(motor.corregir(ronda, [...correcta].reverse())).toEqual(completa)
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(niveles)('PED-02: %s cuenta como errores los que faltaron', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.objetivos
    const parcial = motor.corregir(ronda, [ronda.objetivos[0]!])
    expect(parcial).toMatchObject({ objetivos: n, aciertos: 1, errores: n - 1 })
    expect(parcial.precision).toBeCloseTo(1 / n)
  })

  test.each(semillas)('PED-02: con la semilla %i, dos aciertos y uno de más sobre tres dan 1/3', (semilla) => {
    const ronda = rondaDe({ objetivos: 3 }, semilla)
    const [primero, segundo] = ronda.objetivos
    const correccion = motor.corregir(ronda, [primero!, segundo!, ajenosDe(ronda)[0]!])
    // Un error por el que faltó y otro por el de más.
    expect(correccion).toMatchObject({ objetivos: 3, aciertos: 2, errores: 2 })
    expect(correccion.precision).toBeCloseTo(1 / 3)
  })

  test('PED-02: la precisión no baja de 0 aunque haya más marcados de más que aciertos', () => {
    const ronda = rondaDe({ objetivos: 3 }, 7)
    const ajenos = ajenosDe(ronda)
    expect(motor.corregir(ronda, [ronda.objetivos[0]!, ...ajenos])).toEqual({
      objetivos: 3,
      aciertos: 1,
      errores: 5,
      precision: 0,
    })
    expect(motor.corregir(ronda, ajenos)).toEqual({ objetivos: 3, aciertos: 0, errores: 6, precision: 0 })
  })

  test.each(niveles)('PED-02: %s marcar todo da 0', (_, params) => {
    const n = params.objetivos
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const todo = motor.respuestaTodo!(ronda)
      expect(ordenados(todo)).toEqual(ordenados(ronda.opciones))
      expect(motor.corregir(ronda, todo)).toEqual({ objetivos: n, aciertos: n, errores: n, precision: 0 })
    }
  })
})
