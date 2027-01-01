import { describe, expect, test } from 'vitest'
import { dibujos } from './dibujos'
import { dibujo as corte } from '../juegos/corte/dibujos'
import { dibujo as distribucion } from '../juegos/distribucion/dibujos'
import { dibujo as embrague } from '../juegos/embrague/dibujos'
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
    expect(deCategoria('herramienta').length).toBeGreaterThanOrEqual(20)
    expect(deCategoria('repuesto').length).toBeGreaterThanOrEqual(33)
    expect(deCategoria('camion').length).toBeGreaterThanOrEqual(8)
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

  const deArmado = Object.entries({ corte, distribucion, embrague }).flatMap(([seccion, { piezas }]) =>
    Object.entries(piezas).map(([id, { d }]): [string, string] => [`${seccion}/${id}`, d]),
  )
  test.each([...siluetas, ...deArmado])('CAT-03: %s se mueve, espera su turno y vuelve a como estaba', (_, cuerpo) => {
    const pasos = [...cuerpo.matchAll(/<animate(?:Transform)? [^>]*>/g)].map(([paso]) => paso)
    expect(pasos.length).toBeGreaterThan(0)
    for (const paso of pasos) {
      expect(paso).toContain('begin="indefinite"')
      const valores = /values="([^"]+)"/.exec(paso)![1]!.split(';')
      const tiempos = /keyTimes="([^"]+)"/.exec(paso)?.[1]?.split(';')
      if (tiempos) expect(tiempos).toHaveLength(valores.length)
      const [primero, ultimo] = [valores[0]!.split(' ').map(Number), valores.at(-1)!.split(' ').map(Number)]
      if (paso.includes('stroke-dashoffset')) continue
      if (paso.includes('type="rotate"')) expect(Math.abs((ultimo[0]! - primero[0]!) % 360)).toBe(0)
      else expect(ultimo).toEqual(primero)
    }
  })

  test('CAT-01: pedir un objeto que no existe es un error', () => {
    expect(() => objeto('no-existe')).toThrow()
  })
})
