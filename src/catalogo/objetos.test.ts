import { describe, expect, test } from 'vitest'
import { dibujos } from './dibujos'
import { degradados } from '../juegos/armado/metal'
import { objeto, objetos, type Categoria } from './objetos'

const siluetas = Object.entries(dibujos) as [string, string][]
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

  test('CAT-02: los dibujos no traen estilos, identificadores, scripts ni referencias externas', () => {
    const malas = siluetas.filter(([, cuerpo]) => /style=|\sid=|<script|<style|<image|href|url\((?!#m-)/i.test(cuerpo))
    expect(malas.map(([id]) => id)).toEqual([])
  })

  test('CAT-02: los dibujos son a color y sólo usan tonos que existen', () => {
    const tonos = new Set([...degradados.matchAll(/id="(m-\w+)"/g)].map(([, id]) => id))
    for (const [id, cuerpo] of siluetas) {
      const usados = [...cuerpo.matchAll(/url\(#([\w-]+)\)/g)].map(([, tono]) => tono)
      expect(usados.length, id).toBeGreaterThan(0)
      expect(usados.filter((tono) => !tonos.has(tono!)), id).toEqual([])
      expect(cuerpo, id).not.toMatch(/NaN|undefined/)
    }
  })

  test('CAT-01: pedir un objeto que no existe es un error', () => {
    expect(() => objeto('no-existe')).toThrow()
  })
})
