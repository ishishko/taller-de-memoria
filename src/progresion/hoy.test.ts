import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import type { RegistroRonda } from '../datos/modelo'
import { despues, hecho, proponer, type JuegoProponible } from './hoy'

// Huso al oeste de UTC: así contar el día en UTC en vez del local hace fallar las pruebas.
beforeAll(() => {
  vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
})
afterAll(() => {
  vi.unstubAllEnvs()
})

const juego = (id: string, grupo: JuegoProponible['grupo'], orden: number): JuegoProponible =>
  Object.freeze({ id, grupo, orden })
const catalogo = Object.freeze([
  ...['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map((id, i) => juego(id, 'memoria', i + 1)),
  juego('a1', 'atencion', 7),
  juego('r1', 'razonamiento', 8),
])
const ids = catalogo.map((j) => j.id)
const grupos = (propuesta: string[]) => new Set(propuesta.map((id) => catalogo.find((j) => j.id === id)?.grupo))

/** Día local de enero de 2027. */
const dia = (d: number, hora = 10, minutos = 0) => new Date(2027, 0, d, hora, minutos)
const ronda = (id: string, fecha: Date, diferido = false): RegistroRonda =>
  Object.freeze({
    id: `${id}-${fecha.toISOString()}`,
    fecha: fecha.toISOString(),
    juego: id,
    modalidad: 'unica',
    nivel: 'n1',
    diferido,
    ayudas: 0,
    objetivos: 3,
    aciertos: 3,
    errores: 0,
    precision: 1,
  })
/** Una ronda de cada juego, un día distinto, en el orden dado: el primero es el más viejo. */
const jugadosEnOrden = (...orden: string[]) => orden.map((id, i) => ronda(id, dia(i + 1)))
const propuestaDe = (rondas: readonly RegistroRonda[], ahora = dia(20)) =>
  proponer(catalogo, Object.freeze([...rondas]), ahora)
const ordenada = (propuesta: string[]) => [...propuesta].sort()

describe('propuesta de hoy', () => {
  test('PRO-04: propone tres juegos distintos del catálogo, de al menos dos grupos', () => {
    const propuesta = propuestaDe([])
    expect(propuesta).toHaveLength(3)
    expect(new Set(propuesta).size).toBe(3)
    for (const id of propuesta) expect(ids).toContain(id)
    expect(grupos(propuesta).size).toBeGreaterThanOrEqual(2)
  })

  test('PRO-04: si los que hace más que no se juegan son todos de memoria, suma el más viejo de otro grupo', () => {
    const propuesta = propuestaDe([ronda('r1', dia(3)), ronda('a1', dia(4))])
    expect(propuesta).toContain('r1')
    expect(propuesta).not.toContain('a1')
    expect(propuesta.filter((id) => id.startsWith('m'))).toHaveLength(2)
    expect(new Set(propuesta).size).toBe(3)
  })

  test('PRO-04: los nunca jugados van antes que los jugados', () => {
    const rondas = jugadosEnOrden('m1', 'm2', 'm3', 'm4', 'a1')
    // Quedan sin jugar m5, m6 y r1.
    expect(ordenada(propuestaDe(rondas))).toEqual(['m5', 'm6', 'r1'])
  })

  test('PRO-04: entre los jugados van primero los que hace más, según la última vez', () => {
    // m6 se jugó el día 1, pero también el 9: es reciente.
    const rondas = [ronda('m6', dia(9)), ...jugadosEnOrden('m6', 'm4', 'r1', 'm2', 'm1', 'm3', 'm5', 'a1')]
    expect(ordenada(propuestaDe(rondas))).toEqual(['m2', 'm4', 'r1'])
  })

  test('PRO-04: la propuesta no cambia con las rondas del día', () => {
    const anteriores = jugadosEnOrden(...ids)
    const antes = propuestaDe(anteriores, dia(20, 0, 5))
    const deHoy = [...antes, 'm6', 'r1'].flatMap((id) => [
      ronda(id, dia(20, 0, 10)),
      ronda(id, dia(20, 11)),
      ronda(id, dia(20, 12)),
    ])
    expect(propuestaDe([...anteriores, ...deHoy], dia(20, 23, 50))).toEqual(antes)
  })

  test('PRO-04: el día es el local: las 23:30 de ayer cuentan y las 00:10 de hoy no', () => {
    const anteriores = jugadosEnOrden('m1', 'r1', 'm2', 'm3', 'm4', 'm5', 'm6', 'a1')
    const base = propuestaDe(anteriores)
    expect(ordenada(base)).toEqual(['m1', 'm2', 'r1'])
    expect(propuestaDe([...anteriores, ronda('m1', dia(20, 0, 10))])).toEqual(base)
    expect(ordenada(propuestaDe([...anteriores, ronda('m1', dia(19, 23, 30))]))).toEqual(['m2', 'm3', 'r1'])
  })

  test('PRO-04: una ronda diferida no cuenta como jugada', () => {
    const anteriores = jugadosEnOrden('m1', 'r1', 'm2', 'm3', 'm4', 'm5', 'm6', 'a1')
    const rondas = [...anteriores, ronda('m1', dia(15), true)]
    expect(ordenada(propuestaDe(rondas))).toEqual(['m1', 'm2', 'r1'])
  })

  test('PRO-04: diez días seguidos jugando lo propuesto hacen aparecer todos los juegos', () => {
    const rondas: RegistroRonda[] = []
    const vistos = new Set<string>()
    for (let d = 1; d <= 10; d++) {
      const propuesta = propuestaDe(rondas, dia(d))
      expect(new Set(propuesta).size).toBe(3)
      expect(grupos(propuesta).size).toBeGreaterThanOrEqual(2)
      for (const id of propuesta) {
        vistos.add(id)
        rondas.push(ronda(id, dia(d, 10, 1)), ronda(id, dia(d, 10, 2)), ronda(id, dia(d, 10, 3)))
      }
    }
    expect(ordenada([...vistos])).toEqual(ordenada(ids))
  })

  test.each([0, 1, 2])('PRO-04: con %i juegos en el catálogo devuelve los que hay', (cantidad) => {
    const pocos = Object.freeze(catalogo.slice(0, cantidad))
    expect(ordenada(proponer(pocos, [], dia(20)))).toEqual(pocos.map((j) => j.id))
  })
})

describe('juego hecho', () => {
  const dos = () => [ronda('m1', dia(5, 9)), ronda('m1', dia(5, 9, 30))]
  const estaHecho = (rondas: RegistroRonda[]) => hecho('m1', Object.freeze(rondas), dia(5))

  test('PRO-04: con dos rondas del día no está hecho y con tres sí', () => {
    expect(estaHecho(dos())).toBe(false)
    expect(estaHecho([...dos(), ronda('m1', dia(5, 9, 45))])).toBe(true)
  })

  test('PRO-04: cuenta la ronda de las 00:10 de hoy y no la de las 23:30 de ayer', () => {
    expect(estaHecho([...dos(), ronda('m1', dia(4, 23, 30))])).toBe(false)
    expect(estaHecho([...dos(), ronda('m1', dia(5, 0, 10))])).toBe(true)
  })

  test('PRO-04: no cuenta las rondas diferidas ni las de otro juego', () => {
    expect(estaHecho([...dos(), ronda('m1', dia(5, 9, 45), true)])).toBe(false)
    expect(estaHecho([...dos(), ronda('m2', dia(5, 9, 45))])).toBe(false)
  })
})

describe('después de la propuesta', () => {
  test('PRO-06: sigue el que hace más que no se juega, contando lo de hoy', () => {
    const tres = catalogo.slice(0, 3)
    const ids = tres.map((j) => j.id)
    expect(despues(tres, [])).toBe(ids[0])
    expect(despues(tres, [ronda(ids[0]!, dia(5, 9))])).toBe(ids[1])
    expect(despues(tres, [ronda(ids[0]!, dia(5, 9)), ronda(ids[1]!, dia(4)), ronda(ids[2]!, dia(5, 8))])).toBe(ids[1])
  })
})
