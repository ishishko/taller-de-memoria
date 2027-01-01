import { describe, expect, test } from 'vitest'
import { objeto } from '../../catalogo/objetos'
import { azarDesde } from '../azar'
import { modalidades } from './contenido'
import { motor, type ParamsCajas, type RondaCajas } from './motor'

const niveles = modalidades.flatMap((m) => m.niveles.map((n) => [`${m.id}/${n.id}`, n.params] as const))
const semillas = Array.from({ length: 50 }, (_, i) => i + 1)
const rondaDe = (params: ParamsCajas, semilla: number) => motor.generar(params, azarDesde(semilla))
const guardadosDe = (ronda: RondaCajas) => ronda.cajas.map((caja) => caja.id)
const ajenosDe = (ronda: RondaCajas) => {
  const guardados = guardadosDe(ronda)
  return ronda.opciones.filter((id) => !guardados.includes(id))
}
const hastaN = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

describe('ronda de las cajas', () => {
  test.each(niveles)('CAJ-01: %s guarda un objeto distinto en cada caja numerada', (_, params) => {
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.cajas).toHaveLength(params.pares)
      expect(ronda.cajas.map((c) => c.numero).sort((a, b) => a - b)).toEqual(hastaN(params.pares))
      expect(new Set(guardadosDe(ronda)).size).toBe(params.pares)
      expect(motor.validar(ronda, params)).toEqual([])
    }
  })

  test.each(niveles)('CAJ-01: %s ofrece todo lo guardado más dos ajenos', (_, params) => {
    expect(params.ajenas).toBe(2)
    for (const semilla of semillas) {
      const ronda = rondaDe(params, semilla)
      expect(ronda.opciones).toHaveLength(params.pares + 2)
      expect(new Set(ronda.opciones).size).toBe(params.pares + 2)
      expect(ronda.opciones).toEqual(expect.arrayContaining(guardadosDe(ronda)))
      for (const id of ronda.opciones) expect(['herramienta', 'repuesto']).toContain(objeto(id).categoria)
    }
  })

  test.each(niveles)('CAJ-01: %s nunca pregunta en el orden de los números', (_, params) => {
    for (const semilla of semillas) {
      expect(rondaDe(params, semilla).cajas.map((c) => c.numero)).not.toEqual(hastaN(params.pares))
    }
  })

  test('CAJ-01: las opciones no delatan el orden de las cajas ni cuáles son ajenas', () => {
    const params = { pares: 7, ajenas: 2 }
    const delatan = semillas.filter((semilla) => {
      const ronda = rondaDe(params, semilla)
      const sinAjenas = ronda.opciones.filter((id) => guardadosDe(ronda).includes(id))
      const ultimas = ronda.opciones.slice(-2).every((id) => ajenosDe(ronda).includes(id))
      return ultimas || sinAjenas.join() === guardadosDe(ronda).join()
    })
    expect(delatan.length).toBeLessThan(10)
  })

  test.each(niveles)('CON-02: %s repite la ronda con la misma semilla', (_, params) => {
    for (const semilla of semillas) expect(rondaDe(params, semilla)).toEqual(rondaDe(params, semilla))
  })

  test.each(niveles)('CAJ-01: %s observa una vez y pregunta una caja por vez', (_, params) => {
    const ronda = rondaDe(params, 7)
    const pasos = motor.pasos(ronda)
    expect(pasos.map(({ tipo, indice }) => ({ tipo, indice }))).toEqual([
      { tipo: 'observar', indice: 0 },
      ...ronda.cajas.map((_caja, indice) => ({ tipo: 'responder', indice })),
    ])
    const [observar, ...preguntas] = pasos
    expect(motor.consigna(ronda, observar!).trim()).not.toBe('')
    for (const paso of preguntas) {
      const { numero } = ronda.cajas[paso.indice]!
      expect(motor.consigna(ronda, paso)).toMatch(new RegExp(`caja ${numero}(?!\\d)`, 'i'))
    }
  })

  test.each(niveles)('CAJ-01: %s deja confirmar sólo la pregunta que ya tiene objeto', (_, params) => {
    const ronda = rondaDe(params, 7)
    const vacia = motor.respuestaVacia(ronda)
    expect(vacia).toEqual(Array(params.pares).fill(null))
    const [observar, ...preguntas] = motor.pasos(ronda)
    expect(motor.listo(ronda, vacia, observar!)).toBe(true)
    for (let elegida = 0; elegida < params.pares; elegida++) {
      const respuesta = vacia.map((_id, i) => (i === elegida ? ronda.opciones[0]! : null))
      for (const paso of preguntas) expect(motor.listo(ronda, respuesta, paso)).toBe(paso.indice === elegida)
    }
  })

  test.each(niveles)('CAJ-01: %s tiene por inválida una ronda mal armada', (_, params) => {
    const ronda = rondaDe(params, 7)
    const cambiarCaja = (indice: number, cambio: Partial<RondaCajas['cajas'][number]>): RondaCajas => ({
      ...ronda,
      cajas: ronda.cajas.map((caja, i) => (i === indice ? { ...caja, ...cambio } : caja)),
    })
    const ajeno = ajenosDe(ronda)[0]!
    // El mismo objeto en dos cajas.
    expect(motor.validar(cambiarCaja(1, { id: ronda.cajas[0]!.id }), params).length).toBeGreaterThan(0)
    // Dos cajas con el mismo número.
    expect(motor.validar(cambiarCaja(1, { numero: ronda.cajas[0]!.numero }), params).length).toBeGreaterThan(0)
    // Un objeto guardado que no está entre las opciones.
    const guardado = ronda.cajas[0]!.id
    const sinGuardado = { ...ronda, opciones: ronda.opciones.filter((id) => id !== guardado) }
    expect(motor.validar(sinGuardado, params).length).toBeGreaterThan(0)
    // Un ajeno de menos.
    const unAjeno = { ...ronda, opciones: ronda.opciones.filter((id) => id !== ajeno) }
    expect(motor.validar(unAjeno, params).length).toBeGreaterThan(0)
    // Preguntas en el orden de los números.
    const enOrden = { ...ronda, cajas: [...ronda.cajas].sort((a, b) => a.numero - b.numero) }
    expect(motor.validar(enOrden, params).length).toBeGreaterThan(0)
  })
})

describe('precisión', () => {
  test.each(niveles)('CAJ-02: %s da 1 con todas las cajas bien y 0 sin responder', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pares
    const correcta = motor.respuestaCorrecta(ronda)
    expect(correcta).toEqual(guardadosDe(ronda))
    expect(motor.corregir(ronda, correcta)).toEqual({ objetivos: n, aciertos: n, errores: 0, precision: 1 })
    expect(motor.corregir(ronda, motor.respuestaVacia(ronda))).toEqual({
      objetivos: n,
      aciertos: 0,
      errores: n,
      precision: 0,
    })
  })

  test.each(niveles)('CAJ-02: %s cuenta las cajas bien respondidas sobre el total', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pares
    const correcta = motor.respuestaCorrecta(ronda)

    const unaMal = motor.corregir(ronda, correcta.map((id, i) => (i === 0 ? ajenosDe(ronda)[0]! : id)))
    expect(unaMal).toMatchObject({ objetivos: n, aciertos: n - 1, errores: 1 })
    expect(unaMal.precision).toBeCloseTo((n - 1) / n)

    const unaSola = motor.corregir(ronda, correcta.map((id, i) => (i === 0 ? id : null)))
    expect(unaSola).toMatchObject({ objetivos: n, aciertos: 1, errores: n - 1 })
    expect(unaSola.precision).toBeCloseTo(1 / n)
  })

  test.each(niveles)('CAJ-02: %s sólo acierta el objeto puesto en su caja', (_, params) => {
    const ronda = rondaDe(params, 7)
    const n = params.pares
    const correcta = motor.respuestaCorrecta(ronda)
    // Las opciones siguen disponibles, así que se puede repetir un objeto en todas las preguntas.
    const repetido = motor.corregir(ronda, correcta.map(() => correcta[0]!))
    expect(repetido).toMatchObject({ aciertos: 1, errores: n - 1 })
    // Los objetos correctos, pero corridos de caja, no valen.
    const corridos = motor.corregir(ronda, correcta.map((_id, i) => correcta[(i + 1) % n]!))
    expect(corridos).toEqual({ objetivos: n, aciertos: 0, errores: n, precision: 0 })
  })
})
