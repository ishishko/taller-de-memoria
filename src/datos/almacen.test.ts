import { describe, expect, test } from 'vitest'
import { CLAVE, CLAVE_RESCATE, crearAlmacenLocal } from './almacen'
import { datosVacios, type Datos, type RegistroRonda } from './modelo'

function storageFalso() {
  const mapa = new Map<string, string>()
  const storage: Storage = {
    get length() {
      return mapa.size
    },
    clear: () => mapa.clear(),
    getItem: (clave) => mapa.get(clave) ?? null,
    key: (i) => [...mapa.keys()][i] ?? null,
    removeItem: (clave) => void mapa.delete(clave),
    setItem: (clave, valor) => void mapa.set(clave, String(valor)),
  }
  return { storage, mapa }
}

const ronda: RegistroRonda = {
  id: 'r1',
  fecha: '2027-01-01T12:00:00.000Z',
  juego: 'banco',
  modalidad: 'clasico',
  nivel: 'n1',
  diferido: false,
  ayudas: 0,
  objetivos: 2,
  aciertos: 1,
  errores: 1,
  precision: 0.5,
}

const conDatos = (): Datos => ({
  ...datosVacios(),
  rondas: [
    { ...ronda, duracionMs: 4200 },
    { ...ronda, id: 'r2' },
  ],
  progreso: { 'banco/clasico': { nivel: 'n2', fijo: false, bien: 1, mal: 0 } },
  practicados: ['banco'],
  ajustes: { sonido: true, limiteObservar: 30 },
  recuerdo: { objetivos: ['martillo'], vistos: ['martillo', 'pinza'], listo: false },
})

const fallo = { ok: false, motivo: expect.stringMatching(/\S/) }

const lleno = () => {
  throw new DOMException('Sin espacio', 'QuotaExceededError')
}

describe('almacén local', () => {
  test('DAT-01: sin nada guardado, leer devuelve datos vacíos', () => {
    const { storage } = storageFalso()
    expect(crearAlmacenLocal(() => storage).leer()).toEqual({ ok: true, valor: datosVacios() })
  })

  test('DAT-01: lo que se guarda se lee igual', () => {
    const { storage } = storageFalso()
    expect(crearAlmacenLocal(() => storage).guardar(conDatos())).toMatchObject({ ok: true })
    expect(crearAlmacenLocal(() => storage).leer()).toEqual({ ok: true, valor: conDatos() })
  })

  test('DAT-01: guardar escribe en el almacenamiento del navegador un JSON de versión 1', () => {
    const { storage, mapa } = storageFalso()
    crearAlmacenLocal(() => storage).guardar(conDatos())
    expect(JSON.parse(mapa.get(CLAVE) ?? 'null')).toMatchObject({ version: 1 })
  })

  test('DAT-01: de cada ronda se guardan sólo los datos de la partida', () => {
    const { storage, mapa } = storageFalso()
    crearAlmacenLocal(() => storage).guardar(conDatos())
    const claves = [
      'id',
      'fecha',
      'juego',
      'modalidad',
      'nivel',
      'diferido',
      'ayudas',
      'objetivos',
      'aciertos',
      'errores',
      'precision',
    ]
    const guardadas: object[] = JSON.parse(mapa.get(CLAVE) ?? 'null').rondas
    expect(guardadas.map((r) => Object.keys(r).sort())).toEqual([
      [...claves, 'duracionMs'].sort(),
      [...claves].sort(),
    ])
  })

  test('DAT-02: sin acceso al almacenamiento, leer, guardar y borrar devuelven el motivo', () => {
    const almacen = crearAlmacenLocal(() => {
      throw new DOMException('Acceso denegado', 'SecurityError')
    })
    expect(almacen.leer()).toEqual(fallo)
    expect(almacen.guardar(conDatos())).toEqual(fallo)
    expect(almacen.borrar()).toEqual(fallo)
  })

  test('DAT-02: con el almacenamiento lleno, guardar devuelve el motivo y nada lanza', () => {
    const { storage } = storageFalso()
    storage.setItem = lleno
    const almacen = crearAlmacenLocal(() => storage)
    expect(almacen.guardar(conDatos())).toEqual(fallo)
    expect(() => almacen.leer()).not.toThrow()
    expect(() => almacen.borrar()).not.toThrow()
  })

  test('DAT-02, DAT-03: dañado y sin espacio para el rescate, leer avisa y deja el original', () => {
    const { storage, mapa } = storageFalso()
    mapa.set(CLAVE, '{"version":1,')
    const normal = storage.setItem
    storage.setItem = lleno
    const almacen = crearAlmacenLocal(() => storage)
    expect(almacen.leer()).toEqual(fallo)
    // Aunque vuelva a haber lugar, no se pisa la única copia hasta que se borre a propósito.
    storage.setItem = normal
    expect(almacen.guardar(conDatos())).toEqual(fallo)
    expect(mapa.get(CLAVE)).toBe('{"version":1,')
    expect(almacen.borrar()).toMatchObject({ ok: true })
    expect(almacen.guardar(conDatos())).toMatchObject({ ok: true })
  })

  test.each([
    ['un JSON cortado', '{"version":1,"rondas":['],
    ['un texto que no es JSON', 'hola'],
    ['rondas que no son una lista', JSON.stringify({ ...datosVacios(), rondas: 'no' })],
    ['un objeto sin estructura', '{}'],
    ['null', 'null'],
  ])('DAT-03: con %s guardado, queda la copia de rescate y se puede seguir', (_caso, original) => {
    const { storage, mapa } = storageFalso()
    mapa.set(CLAVE, original)
    const almacen = crearAlmacenLocal(() => storage)

    expect(almacen.leer()).toEqual(fallo)
    expect(mapa.get(CLAVE_RESCATE)).toBe(original)

    expect(almacen.guardar(conDatos())).toMatchObject({ ok: true })
    expect(almacen.leer()).toEqual({ ok: true, valor: conDatos() })
    expect(mapa.get(CLAVE_RESCATE)).toBe(original)
  })

  test('DAT-01, DAT-03: borrar quita los datos y la copia de rescate', () => {
    const { storage, mapa } = storageFalso()
    mapa.set(CLAVE, JSON.stringify(conDatos()))
    mapa.set(CLAVE_RESCATE, 'hola')
    const almacen = crearAlmacenLocal(() => storage)

    expect(almacen.borrar()).toMatchObject({ ok: true })
    expect(mapa.has(CLAVE)).toBe(false)
    expect(mapa.has(CLAVE_RESCATE)).toBe(false)
    expect(almacen.leer()).toEqual({ ok: true, valor: datosVacios() })
  })
})
