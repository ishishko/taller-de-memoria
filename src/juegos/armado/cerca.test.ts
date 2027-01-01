import { expect, test } from 'vitest'
import { lugarCercano, type Recuadro } from './cerca'

const caja = (id: string, left: number, top: number, ocupado = false): Recuadro => ({
  id, left, top, right: left + 40, bottom: top + 40, ocupado,
})

test('ARM-07: soltar adentro o cerca toma el lugar más próximo', () => {
  const lugares = [caja('a', 0, 0), caja('b', 100, 0)]
  expect(lugarCercano(20, 20, lugares)).toBe('a')
  expect(lugarCercano(60, 20, lugares)).toBe('a')
  expect(lugarCercano(85, 20, lugares)).toBe('b')
})

test('ARM-07: lejos de todos no toma ninguno', () => {
  expect(lugarCercano(20, 120, [caja('a', 0, 0)])).toBeNull()
  expect(lugarCercano(20, 20, [])).toBeNull()
})

test('ARM-07: entre dos pegados gana el centro más cercano y, a igual distancia, el libre', () => {
  expect(lugarCercano(50, 20, [caja('a', 0, 0), caja('b', 30, 0)])).toBe('b')
  expect(lugarCercano(40, 20, [caja('a', 0, 0, true), caja('b', 40, 0)])).toBe('b')
})
