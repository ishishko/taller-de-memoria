import { describe, expect, test } from 'vitest'
import { dibujos, type Dibujo } from './dibujos'
import { objeto, objetos, type Categoria } from './objetos'

const siluetas = Object.entries(dibujos) as [string, Dibujo][]
const deCategoria = (categoria: Categoria) => objetos.filter((o) => o.categoria === categoria)

describe('catálogo', () => {
  test('CAT-01: ids y nombres no se repiten', () => {
    expect(new Set(objetos.map((o) => o.id)).size).toBe(objetos.length)
    expect(new Set(objetos.map((o) => o.nombre)).size).toBe(objetos.length)
  })

  test('CAT-01: cada objeto tiene silueta y cada silueta es de un objeto', () => {
    expect(objetos.map((o) => o.id).sort()).toEqual(Object.keys(dibujos).sort())
  })

  test('CAT-01: los nombres tienen hasta 10 letras, y hasta 8 los de herramientas', () => {
    expect(objetos.filter((o) => o.nombre.length > 10)).toEqual([])
    expect(deCategoria('herramienta').filter((o) => o.nombre.length > 8)).toEqual([])
  })

  test('CAT-01: alcanzan los objetos de cada categoría', () => {
    expect(deCategoria('herramienta').length).toBeGreaterThanOrEqual(12)
    expect(deCategoria('repuesto').length).toBeGreaterThanOrEqual(24)
    expect(deCategoria('camion').length).toBeGreaterThanOrEqual(5)
  })

  test('CAT-01: cada silueta declara una caja de cuatro números', () => {
    const malas = siluetas.filter(([, { caja }]) => {
      const numeros = caja.trim().split(/\s+/).map(Number)
      return numeros.length !== 4 || !numeros.every(Number.isFinite)
    })
    expect(malas.map(([id]) => id)).toEqual([])
  })

  test('CAT-01: las siluetas no traen estilos, scripts ni referencias externas', () => {
    const malas = siluetas.filter(([, { cuerpo }]) => /style=|<script|href|url\(/i.test(cuerpo))
    expect(malas.map(([id]) => id)).toEqual([])
  })

  test('CAT-01: pedir un objeto que no existe es un error', () => {
    expect(() => objeto('no-existe')).toThrow()
  })
})

describe('origen de las siluetas', () => {
  test('CAT-02: cada silueta declara un origen conocido', () => {
    const malas = siluetas.filter(([, { fuente }]) => !['propio', 'game-icons', 'mdi'].includes(fuente))
    expect(malas.map(([id]) => id)).toEqual([])
  })

  test('CAT-02: las de Game Icons nombran a su autor y las demás no llevan autor', () => {
    const malas = siluetas.filter(([, { fuente, autor }]) =>
      fuente === 'game-icons' ? !autor?.trim() : autor !== undefined,
    )
    expect(malas.map(([id]) => id)).toEqual([])
  })
})
