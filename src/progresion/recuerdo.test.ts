import { describe, expect, test } from 'vitest'
import type { RecuerdoPendiente } from '../datos/modelo'
import { azarDesde } from '../juegos/azar'
import { alTerminar, armar, corregir, type RondaRecuerdo } from './recuerdo'

const congelar = <T>(valor: T): T => {
  Object.freeze(valor)
  return valor
}
const lista = (...ids: string[]) => congelar(ids)
const pendiente = (objetivos: string[], vistos = objetivos, listo = true): RecuerdoPendiente =>
  congelar({ objetivos: congelar([...objetivos]), vistos: congelar([...vistos]), listo })

const catalogo = lista('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l')
const pedido = lista('a', 'b', 'c', 'd', 'e')
const vistos = lista(...pedido, 'f', 'g', 'h')
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (recuerdo: RecuerdoPendiente, semilla: number, ids: readonly string[] = catalogo) =>
  armar(recuerdo, ids, azarDesde(semilla))

describe('estado al terminar una partida', () => {
  const nuevo = congelar({ objetivos: lista('a', 'b', 'c'), vistos: lista('a', 'b', 'c', 'd') })

  test('PRO-05: el recuerdo nuevo queda guardado sin estar listo', () => {
    expect(alTerminar(null, nuevo)).toEqual({ ...nuevo, listo: false })
  })

  test('PRO-05: terminar un juego sin recuerdo deja listo el que había', () => {
    const anterior = pendiente(['a', 'b', 'c'], ['a', 'b', 'c', 'd'], false)
    expect(alTerminar(anterior, null)).toEqual({ ...anterior, listo: true })
  })

  test('PRO-05: sin recuerdo anterior ni nuevo no queda nada', () => {
    expect(alTerminar(null, null)).toBeNull()
  })

  test('PRO-05: un recuerdo nuevo reemplaza al anterior aunque estuviera listo', () => {
    expect(alTerminar(pendiente(['x', 'y', 'z']), nuevo)).toEqual({ ...nuevo, listo: false })
  })
})

describe('ronda del recuerdo', () => {
  const recuerdo = pendiente(pedido, vistos)

  test('PRO-05: ofrece seis opciones, tres del pedido y tres que no aparecieron', () => {
    for (const semilla of semillas) {
      const { objetivos, opciones } = rondaDe(recuerdo, semilla)!
      expect(new Set(objetivos).size).toBe(3)
      expect(objetivos).toHaveLength(3)
      for (const id of objetivos) expect(pedido).toContain(id)
      expect(opciones).toHaveLength(6)
      expect(new Set(opciones).size).toBe(6)
      expect(opciones).toEqual(expect.arrayContaining([...objetivos]))
      const ajenas = opciones.filter((id) => !objetivos.includes(id))
      expect(ajenas).toHaveLength(3)
      for (const id of ajenas) {
        expect(catalogo).toContain(id)
        expect(vistos).not.toContain(id)
      }
    }
  })

  test('PRO-05: las opciones salen mezcladas', () => {
    const lugares = new Set(
      semillas.flatMap((semilla) => {
        const { objetivos, opciones } = rondaDe(recuerdo, semilla)!
        return objetivos.map((id) => opciones.indexOf(id))
      }),
    )
    expect([...lugares].sort()).toEqual([0, 1, 2, 3, 4, 5])
  })

  test('PRO-05: la misma semilla arma la misma ronda', () => {
    for (const semilla of semillas) expect(rondaDe(recuerdo, semilla)).toEqual(rondaDe(recuerdo, semilla))
  })

  test('PRO-05: con justo tres ajenos arma la ronda y con menos devuelve null', () => {
    const justo = lista(...vistos, 'i', 'j', 'k')
    const { objetivos, opciones } = rondaDe(recuerdo, 1, justo)!
    expect(opciones.filter((id) => !objetivos.includes(id)).sort()).toEqual(['i', 'j', 'k'])
    expect(rondaDe(recuerdo, 1, lista(...vistos, 'i', 'j'))).toBeNull()
  })

  test('PRO-05: con menos de tres objetivos devuelve null', () => {
    expect(rondaDe(pendiente(['a', 'b']), 1)).toBeNull()
  })

  test('PRO-05: ignora los objetivos que ya no están en el catálogo', () => {
    const conViejo = pendiente(['viejo', 'a', 'b', 'c'])
    for (const semilla of semillas) {
      const { objetivos, opciones } = rondaDe(conViejo, semilla)!
      expect([...objetivos].sort()).toEqual(['a', 'b', 'c'])
      expect(opciones).not.toContain('viejo')
    }
    expect(rondaDe(pendiente(['viejo', 'otro', 'a', 'b']), 1)).toBeNull()
  })
})

describe('corrección del recuerdo', () => {
  const ronda: RondaRecuerdo = congelar({
    objetivos: lista('a', 'b', 'c'),
    opciones: lista('d', 'a', 'e', 'b', 'f', 'c'),
  })

  test.each([
    ['las tres del pedido', ['c', 'a', 'b'], 3, 0, 1],
    ['las seis', ['a', 'b', 'c', 'd', 'e', 'f'], 3, 3, 0],
    ['dos del pedido y una de más', ['a', 'b', 'd'], 2, 2, 1 / 3],
    ['sólo las tres ajenas', ['d', 'e', 'f'], 0, 6, 0],
    ['nada', [], 0, 3, 0],
  ])('PRO-05: marcando %s cuenta aciertos, faltantes y de más', (_, marcadas, aciertos, errores, precision) => {
    const correccion = corregir(ronda, lista(...marcadas))
    expect(correccion).toMatchObject({ objetivos: 3, aciertos, errores })
    expect(correccion.precision).toBeCloseTo(precision)
  })
})
