import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { azarDesde } from '../../src/juegos/azar'
import { juegos, posicionNivel } from '../../src/juegos/registro'

const publicado: Record<string, string[]> = JSON.parse(
  readFileSync(new URL('./publicado.json', import.meta.url), 'utf8'),
)

const modalidades = juegos.flatMap((juego) =>
  juego.modalidades.map((modalidad) => ({ juego, modalidad, ruta: `${juego.id}/${modalidad.id}` })),
)

const niveles = modalidades.flatMap(({ juego, modalidad, ruta }) =>
  modalidad.niveles.map((nivel) => ({ juego, nivel, modalidad: ruta, ruta: `${ruta}/${nivel.id}` })),
)

const repetidos = <T>(lista: readonly T[]): T[] => lista.filter((x, i) => lista.indexOf(x) !== i)

describe('contenido', () => {
  test('CON-01: hay al menos un juego, sin ids ni órdenes repetidos', () => {
    expect(juegos.length).toBeGreaterThan(0)
    expect(repetidos(juegos.map((j) => j.id))).toEqual([])
    expect(repetidos(juegos.map((j) => j.orden))).toEqual([])
  })

  test('CON-01: cada juego está completo', () => {
    expect(juegos.length).toBeGreaterThan(0)
    const problemas = juegos.flatMap((juego) =>
      [
        !juego.modalidades.length && 'sin modalidades',
        juego.modalidades.some((m) => !m.niveles.length) && 'con una modalidad sin niveles',
        !juego.ejemplo.pasos.length && 'sin ejemplo',
        !juego.armado && !juego.guia && 'sin guía',
        !juego.descripcion.trim() && 'sin descripción',
        !juego.vista && 'sin vista',
      ]
        .filter(Boolean)
        .map((problema) => `${juego.id}: ${problema}`),
    )
    expect(problemas).toEqual([])
  })

  test('SES-07: cada ejemplo termina con la respuesta correcta y toca algo en cada paso', () => {
    for (const { id, motor, ejemplo } of juegos) {
      const ultimo = ejemplo.pasos.at(-1)!
      expect(ultimo.toca, id).toBe('boton')
      expect(motor.corregir(ejemplo.ronda, ultimo.luego.respuesta).precision, id).toBe(1)
      expect(ejemplo.pasos.every((paso) => paso.dice && paso.toca), id).toBe(true)
    }
  })

  test('CON-03: los ids de modalidades y niveles son válidos y no se repiten', () => {
    expect(niveles.length).toBeGreaterThan(0)
    const ids = [
      ...juegos.flatMap((j) => j.modalidades.map((m) => m.id)),
      ...modalidades.flatMap(({ modalidad }) => modalidad.niveles.map((n) => n.id)),
    ]
    expect(ids.filter((id) => !/^[a-z0-9-]+$/.test(id))).toEqual([])
    expect(repetidos(modalidades.map((m) => m.ruta))).toEqual([])
    expect(repetidos(niveles.map((n) => n.ruta))).toEqual([])
  })

  test('CON-03: todo lo publicado sigue existiendo', () => {
    const existentes = new Set(niveles.map((n) => n.ruta))
    const faltan = Object.entries(publicado)
      .flatMap(([modalidad, ids]) => ids.map((id) => `${modalidad}/${id}`))
      .filter((ruta) => !existentes.has(ruta))
    expect(faltan, 'Se retiró o renombró contenido publicado').toEqual([])
  })

  test('CON-03: todo nivel existente figura en publicado.json', () => {
    expect(niveles.length).toBeGreaterThan(0)
    const sinPublicar = niveles
      .filter(({ modalidad, nivel }) => !publicado[modalidad]?.includes(nivel.id))
      .map((n) => n.ruta)
    expect(sinPublicar, 'Hay que agregarlos a pruebas/contenido/publicado.json').toEqual([])
  })

  test('CON-03: un nivel desconocido en el progreso vuelve al primero', () => {
    const conDos = modalidades.filter(({ modalidad }) => modalidad.niveles.length > 1)
    expect(conDos.length).toBeGreaterThan(0)
    for (const { modalidad, ruta } of conDos) {
      expect(posicionNivel(modalidad, 'no-existe'), ruta).toBe(0)
      expect(posicionNivel(modalidad, undefined), ruta).toBe(0)
      expect(posicionNivel(modalidad, modalidad.niveles[1]?.id), ruta).toBe(1)
    }
  })

  test('CON-02: la misma semilla genera la misma ronda en cada nivel', () => {
    expect(niveles.length).toBeGreaterThan(0)
    for (const { juego, nivel, ruta } of niveles) {
      for (const semilla of [1, 42, 2027]) {
        const generar = () => juego.motor.generar(nivel.params, azarDesde(semilla))
        expect(generar(), `${ruta}, semilla ${semilla}`).toEqual(generar())
      }
    }
  })

  test('CON-04: hay niveles para verificar', () => {
    expect(niveles.length).toBeGreaterThan(0)
  })

  for (const { juego, nivel, ruta } of niveles) {
    test(`CON-04, SES-08: ${ruta}: 1.000 rondas válidas`, () => {
      const { motor } = juego
      const problemas: string[] = []
      const distintas = new Set<string>()

      for (let semilla = 1; semilla <= 1000; semilla++) {
        const anotar = (problema: string) => problemas.push(`semilla ${semilla}: ${problema}`)
        const ronda = motor.generar(nivel.params, azarDesde(semilla))
        distintas.add(JSON.stringify(ronda))
        motor.validar(ronda, nivel.params).forEach(anotar)

        const correcta = motor.respuestaCorrecta(ronda)
        const respuestas: [string, unknown, number][] = [
          ['correcta', correcta, 1],
          ['vacía', motor.respuestaVacia(ronda), 0],
        ]
        if (motor.respuestaTodo) respuestas.push(['todo', motor.respuestaTodo(ronda), 0])
        for (const [nombre, respuesta, esperada] of respuestas) {
          const { precision, objetivos } = motor.corregir(ronda, respuesta)
          if (precision !== esperada || precision < 0 || precision > 1)
            anotar(`respuesta ${nombre}: precisión ${precision}, se esperaba ${esperada}`)
          if (!(objetivos > 0)) anotar(`respuesta ${nombre}: objetivos ${objetivos}`)
        }

        const pasos = motor.pasos(ronda)
        if (!pasos.some((p) => p.tipo === 'responder')) anotar('no hay paso para responder')
        for (const paso of pasos) {
          const donde = `paso ${paso.tipo} ${paso.indice}`
          if (!motor.listo(ronda, correcta, paso)) anotar(`${donde}: no se puede confirmar`)
          if (!motor.consigna(ronda, paso).trim()) anotar(`${donde}: consigna vacía`)
          // SES-08: la guía se queda sin nada que señalar sólo cuando está bien.
          if (paso.tipo === 'responder' && juego.guia) {
            if (juego.guia(ronda, correcta, paso) !== null) anotar(`${donde}: la guía corrige una respuesta correcta`)
            if (juego.guia(ronda, motor.respuestaVacia(ronda), paso) === null) anotar(`${donde}: la guía no señala nada`)
          }
        }
      }

      // Con pocas piezas puede haber menos de 20 rondas posibles: entonces tienen que salir todas.
      const esperadas = Math.min(20, motor.variantes?.(nivel.params) ?? 20)
      if (distintas.size < esperadas) problemas.push(`sólo ${distintas.size} rondas distintas de ${esperadas}`)
      expect(problemas.slice(0, 20)).toEqual([])
    })
  }
})
