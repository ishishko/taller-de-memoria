import { describe, expect, test } from 'vitest'
import { crearMotor, devolver, diagnosticar, enBandeja, poner, type ParamsArmado, type Seccion } from '../../src/juegos/armado/motor'
import { azarDesde, elegir } from '../../src/juegos/azar'
import type { Modalidad } from '../../src/juegos/contratos'

interface Datos {
  seccion: Seccion
  modalidades: readonly Modalidad<ParamsArmado>[]
}
const secciones = Object.entries(import.meta.glob<Datos>('../../src/juegos/*/contenido.ts', { eager: true }))
  .filter(([, datos]) => datos.seccion)
  .map(([ruta, datos]) => ({ id: ruta.split('/').at(-2)!, ...datos }))

test('ARM-06: están las tres secciones del Taller de motores', () => {
  expect(secciones.map((s) => s.id)).toEqual(expect.arrayContaining(['corte', 'distribucion', 'embrague']))
})

test('ARM-08: en las tres secciones cada nivel suma: 3, 5, 5 y 2 que no van, 5 y 5, 6 y 6', () => {
  for (const { id, modalidades } of secciones) {
    const escalada = modalidades[0]!.niveles.map(({ params: p }) => [p.piezas.length, p.ajenas?.length ?? 0, p.silueta])
    expect(escalada, id).toEqual([[3, 0, true], [5, 0, true], [5, 2, false], [5, 5, false], [6, 6, false]])
  }
})

test('ARM-08: entre todos los niveles se ponen todas las piezas de la sección', () => {
  for (const { id, seccion, modalidades } of secciones) {
    const usadas = new Set(modalidades.flatMap((m) => m.niveles.flatMap((n) => n.params.piezas)))
    expect([...usadas].sort(), id).toEqual([...seccion.orden].sort())
  }
})

test('ARM-08: la sexta pieza se pide recién en el último nivel', () => {
  for (const { id, modalidades } of secciones) {
    const pedidas = modalidades[0]!.niveles.map((n) => n.params.piezas)
    const antes = new Set(pedidas.slice(0, -1).flat())
    expect(pedidas.at(-1)!.filter((pieza) => !antes.has(pieza)), id).toHaveLength(1)
  }
})

describe.each(secciones)('sección $id', ({ seccion, modalidades }) => {
  const motor = crearMotor(seccion)
  const niveles = modalidades.flatMap((m) => m.niveles)

  test('ARM-02: cada pieza tiene su nombre, su error y su lugar, y se explica en el orden', () => {
    const problemas = Object.entries(seccion.piezas).flatMap(([id, p]) => [
      ...(p.nombre.length > 16 ? [`${id}: nombre largo`] : []),
      ...([p.nombre, p.con, p.mal, p.va].every((t) => t.trim()) ? [] : [`${id}: falta un texto`]),
      ...([p.mal, p.va].every((t) => t.endsWith('.')) ? [] : [`${id}: falta el punto`]),
    ])
    expect(problemas).toEqual([])
    for (const { params } of niveles) {
      expect(seccion.orden).toEqual(expect.arrayContaining([...params.piezas]))
      expect(seccion.orden.filter((id) => params.ajenas?.includes(id))).toEqual([])
    }
  })

  test.each(niveles)('ARM-02: $id: 1.000 armados con errores se explican de a uno hasta arrancar', ({ params }) => {
    for (let semilla = 1; semilla <= 1000; semilla++) {
      const azar = azarDesde(semilla)
      const ronda = motor.generar(params, azar)
      expect(diagnosticar(seccion, ronda, motor.respuestaCorrecta(ronda))).toBeNull()

      // Se llena al azar y se corrige sólo lo que se explica: tiene que terminar arrancando.
      let respuesta = motor.respuestaVacia(ronda)
      const lugares = elegir(ronda.piezas, ronda.piezas.length, azar)
      elegir(ronda.bandeja, lugares.length, azar).forEach((pieza, i) => (respuesta = poner(respuesta, pieza, lugares[i]!)))
      let intentos = 0
      for (let d = diagnosticar(seccion, ronda, respuesta); d; d = diagnosticar(seccion, ronda, respuesta)) {
        expect(d.problema.trim() && d.va.trim()).toBeTruthy()
        respuesta = devolver(respuesta)
        if (d.tipo !== 'ajena') respuesta = poner(respuesta, d.pieza, d.pieza)
        if (++intentos > ronda.piezas.length + 1) throw new Error(`semilla ${semilla}: no termina`)
      }
      expect(enBandeja(ronda, respuesta).sort()).toEqual([...(params.ajenas ?? [])].sort())
    }
  })

  test.each(niveles)('ARM-02: $id: cada pieza en cada lugar equivocado da su explicación', ({ params }) => {
    const ronda = motor.generar(params, azarDesde(1))
    for (const pieza of ronda.bandeja)
      for (const lugar of ronda.piezas.filter((l) => l !== pieza)) {
        const d = diagnosticar(seccion, ronda, poner(motor.respuestaVacia(ronda), pieza, lugar))
        expect(d).toMatchObject({ pieza, problema: seccion.piezas[pieza]!.mal, va: seccion.piezas[pieza]!.va })
      }
  })
})
