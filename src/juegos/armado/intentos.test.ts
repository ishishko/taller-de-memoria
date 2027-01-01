import { describe, expect, test } from 'vitest'
import { crearMotor, primerIntento, sumarFallidas, type RondaArmado, type Seccion } from './motor'

const pieza = { nombre: 'x', con: 'x', mal: 'x', va: 'x' }
const seccion: Seccion = { piezas: { a: pieza, b: pieza, c: pieza, z: pieza }, orden: ['a', 'b', 'c'], punto: false, boton: 'Encender' }
const ronda: RondaArmado = { piezas: ['a', 'b', 'c'], bandeja: ['c', 'z', 'a', 'b'], silueta: false, giro: 0 }
const con = (puestas: Record<string, string>) => ({ puestas, giro: 0 })

describe('primer intento', () => {
  test('ARM-04: falla la pieza probada en otro lugar, no la que sigue en la bandeja ni la ajena', () => {
    expect(sumarFallidas([], ronda, con({ a: 'a', b: 'c' }))).toEqual(['c'])
    expect(sumarFallidas([], ronda, con({ a: 'z' }))).toEqual([])
    expect(sumarFallidas([], ronda, con({}))).toEqual([])
  })

  test('ARM-04: lo que falló una vez sigue contando como error aunque después se corrija', () => {
    const fallidas = sumarFallidas(sumarFallidas([], ronda, con({ b: 'c' })), ronda, con({ a: 'a', b: 'b', c: 'c' }))
    expect(fallidas).toEqual(['c'])
    expect(crearMotor(seccion).corregir(ronda, primerIntento(ronda, fallidas))).toEqual({
      objetivos: 3,
      aciertos: 2,
      errores: 1,
      precision: 2 / 3,
    })
  })

  test('ARM-04: sin fallas la partida vale 1', () => {
    expect(crearMotor(seccion).corregir(ronda, primerIntento(ronda, [])).precision).toBe(1)
  })

  test('CON-04: dice cuántas rondas distintas existen', () => {
    expect(crearMotor(seccion).variantes?.({ piezas: ['a', 'b', 'c'], silueta: true })).toBe(6)
    expect(crearMotor({ ...seccion, punto: true }).variantes?.({ piezas: ['a', 'b'], ajenas: ['z'], silueta: true })).toBe(36)
  })
})
