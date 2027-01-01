import { describe, expect, test } from 'vitest'
import { objeto } from '../../catalogo/objetos'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { motor, type ParamsCamiones, type RondaCamiones } from './motor'

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const andenes = [1, 2, 3, 4, 5, 6]
const rondaDe = (params: ParamsCamiones, semilla: number) => motor.generar(params, azarDesde(semilla))
const finalesDe = (ronda: RondaCamiones) => ronda.camiones.map((c) => c.final)

describe('ronda de camiones', () => {
  test.each(niveles)('CAM-01: %s arranca con cada camión en un andén distinto', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.camiones).toHaveLength(params.camiones)
      expect(ronda.movimientos).toHaveLength(params.movimientos)
      expect(new Set(ronda.camiones.map((c) => c.id)).size).toBe(params.camiones)
      expect(ronda.camiones.map((c) => objeto(c.id).categoria)).toEqual(Array(params.camiones).fill('camion'))
      expect(new Set(ronda.camiones.map((c) => c.inicio)).size).toBe(params.camiones)
      for (const camion of ronda.camiones) {
        expect(andenes).toContain(camion.inicio)
        expect(andenes).toContain(camion.final)
      }
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('CAM-01: %s mueve de ocupado a libre sin deshacer y llega a los finales', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const ocupados = new Map(ronda.camiones.map((c) => [c.inicio, c.id]))
      ronda.movimientos.forEach(({ desde, hasta }, i) => {
        expect(andenes).toContain(desde)
        expect(andenes).toContain(hasta)
        expect(ocupados.has(desde)).toBe(true)
        expect(ocupados.has(hasta)).toBe(false)
        const anterior = ronda.movimientos[i - 1]
        if (anterior) expect({ desde, hasta }).not.toEqual({ desde: anterior.hasta, hasta: anterior.desde })
        ocupados.set(hasta, ocupados.get(desde)!)
        ocupados.delete(desde)
      })
      for (const camion of ronda.camiones) expect(ocupados.get(camion.final)).toBe(camion.id)
    }
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('CAM-01: %s muestra el depósito, los movimientos de a uno y después pregunta', (_, params) => {
    const ronda = rondaDe(params, 7)
    expect(motor.pasos(ronda).map(({ tipo, indice }) => ({ tipo, indice }))).toEqual([
      ...Array.from({ length: params.movimientos + 1 }, (_paso, indice) => ({ tipo: 'observar', indice })),
      ...Array.from({ length: params.camiones }, (_paso, indice) => ({ tipo: 'responder', indice })),
    ])
  })

  test.each(niveles)('CAM-01: %s dice cada movimiento con sus dos andenes', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      const [deposito, ...observar] = motor.pasos(ronda).filter((paso) => paso.tipo === 'observar')
      expect(motor.consigna(ronda, deposito!).trim()).not.toBe('')
      expect(observar.map((paso) => motor.consigna(ronda, paso))).toEqual(
        ronda.movimientos.map(({ desde, hasta }) => `El camión del andén ${desde} pasa al andén ${hasta}.`),
      )
    }
  })

  test.each(niveles)('CAM-02: %s pregunta por el nombre de un camión por vez', (_, params) => {
    const ronda = rondaDe(params, 7)
    for (const paso of motor.pasos(ronda).filter((p) => p.tipo === 'responder')) {
      const nombre = objeto(ronda.camiones[paso.indice]!.id).nombre
      expect(motor.consigna(ronda, paso).toLocaleLowerCase('es')).toContain(nombre.toLocaleLowerCase('es'))
    }
  })

  test.each(niveles)('CAM-02: %s deja confirmar sólo la pregunta que ya tiene andén', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual(Array(params.camiones).fill(null))
    const pasos = motor.pasos(ronda)
    for (const paso of pasos.filter((p) => p.tipo === 'observar')) expect(motor.listo(ronda, vacia, paso)).toBe(true)
    for (let elegido = 0; elegido < params.camiones; elegido++) {
      const respuesta = vacia.map((_anden, i) => (i === elegido ? 1 : null))
      for (const paso of pasos.filter((p) => p.tipo === 'responder')) {
        expect(motor.listo(ronda, respuesta, paso)).toBe(paso.indice === elegido)
      }
    }
  })
})

describe('validación de la ronda de camiones', () => {
  test.each(niveles)('CAM-01: %s tiene por inválidos andenes repetidos, fuera o mal seguidos', (_, params) => {
    const ronda = rondaDe(params, 7)
    const cambiarCamion = (indice: number, cambio: Partial<RondaCamiones['camiones'][number]>): RondaCamiones => ({
      ...ronda,
      camiones: ronda.camiones.map((c, i) => (i === indice ? { ...c, ...cambio } : c)),
    })
    const libre = andenes.find((anden) => !finalesDe(ronda).includes(anden))!
    const problemas = (danada: RondaCamiones) => motor.validar(danada, params).length

    expect(problemas(cambiarCamion(1, { inicio: ronda.camiones[0]!.inicio }))).toBeGreaterThan(0)
    expect(problemas(cambiarCamion(0, { final: libre }))).toBeGreaterThan(0)
    expect(problemas(cambiarCamion(0, { final: 7 }))).toBeGreaterThan(0)
    expect(problemas({ ...ronda, movimientos: ronda.movimientos.slice(1) })).toBeGreaterThan(0)
  })

  test.each(niveles)('CAM-01: %s tiene por inválido un movimiento que deshace el anterior', (_, params) => {
    if (params.movimientos < 2) return
    const ronda = rondaDe(params, 7)
    const ida = ronda.movimientos[0]!
    const vuelta = { desde: ida.hasta, hasta: ida.desde }
    const quedaMovido = params.movimientos % 2 === 1
    // Todo lo demás queda coherente: el único defecto es deshacer el movimiento anterior.
    const danada: RondaCamiones = {
      camiones: ronda.camiones.map((c) => ({
        ...c,
        final: quedaMovido && c.inicio === ida.desde ? ida.hasta : c.inicio,
      })),
      movimientos: Array.from({ length: params.movimientos }, (_movimiento, i) => (i % 2 === 0 ? ida : vuelta)),
    }
    expect(motor.validar(danada, params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('CAM-02: %s da 1 con todos bien ubicados y 0 sin responder', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.camiones
    const correcta = motor.respuestaCorrecta(ronda)
    expect(correcta).toEqual(finalesDe(ronda))
    expect(new Set(correcta).size).toBe(n)
    expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: n, aciertos: n, errores: 0, precision: 1 })
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(niveles)('CAM-02: %s cuenta los bien ubicados sobre el total', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.camiones
    const correcta = motor.respuestaCorrecta(ronda)
    const libre = andenes.find((anden) => !finalesDe(ronda).includes(anden))!

    const unoMal = motor.corregir(ronda, correcta.map((anden, i) => (i === 0 ? libre : anden)))
    expect(unoMal).toMatchObject({ objetivos: n, aciertos: n - 1, errores: 1 })
    expect(unoMal.precision).toBeCloseTo((n - 1) / n)

    const unoSolo = motor.corregir(ronda, correcta.map((anden, i) => (i === 0 ? anden : null)))
    expect(unoSolo).toMatchObject({ objetivos: n, aciertos: 1, errores: n - 1 })
    expect(unoSolo.precision).toBeCloseTo(1 / n)
  })

  test.each(niveles)('CAM-02: %s en un andén compartido sólo acierta el que corresponde', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.camiones
    const correcta = motor.respuestaCorrecta(ronda)
    const amontonados = correcta.map(() => correcta[0]!)
    expect(motor.corregir(ronda, amontonados)).toMatchObject({ aciertos: 1, errores: n - 1 })
  })
})
