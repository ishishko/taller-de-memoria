import { describe, expect, test } from 'vitest'
import { exportar, importar, validarDatos } from './copia'
import { datosVacios, type Datos } from './modelo'

const completa = (): Datos => ({
  version: 1,
  rondas: [
    {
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
      duracionMs: 4200,
    },
  ],
  progreso: { 'banco/clasico': { nivel: 'n2', fijo: false, bien: 1, mal: 0 } },
  practicados: ['banco'],
  ajustes: { sonido: true, limiteObservar: 30 },
  recuerdo: { objetivos: ['martillo'], vistos: ['martillo', 'pinza'], listo: false },
})

/** La copia completa más claves que no son del modelo, en todos los niveles. */
const conSobrantes = () => {
  const copia: any = completa()
  copia.sobra = 1
  copia.rondas[0].nombrePersona = 'Fulano'
  copia.progreso['banco/clasico'].sobra = 1
  copia.ajustes.sobra = 1
  copia.recuerdo.sobra = 1
  return copia
}

const rechazo = { ok: false, motivo: expect.stringMatching(/\S/) }

describe('copia de los datos', () => {
  test.each([
    ['completos', completa()],
    ['vacíos', datosVacios()],
  ])('DAT-04: datos %s se exportan e importan sin cambios', (_caso, datos) => {
    expect(importar(exportar(datos))).toEqual({ ok: true, valor: datos })
  })

  test.each([
    ['un texto que no es JSON', 'esto no es una copia'],
    ['null', 'null'],
    ['un arreglo', '[]'],
    ['un objeto vacío', '{}'],
    ['una copia sin versión', JSON.stringify({ ...completa(), version: undefined })],
  ])('DAT-04: rechaza %s', (_caso, texto) => {
    expect(importar(texto)).toEqual(rechazo)
  })

  test('DAT-04: una copia de una versión más nueva se rechaza con su motivo', () => {
    expect(importar(JSON.stringify({ ...completa(), version: 2 }))).toEqual({
      ok: false,
      motivo: expect.stringMatching(/más nueva/i),
    })
  })

  test.each<[string, (c: any) => unknown]>([
    ['rondas que no son un arreglo', (c) => (c.rondas = {})],
    ['precisión 1.2', (c) => (c.rondas[0].precision = 1.2)],
    ['precisión -0.1', (c) => (c.rondas[0].precision = -0.1)],
    ['precisión como texto', (c) => (c.rondas[0].precision = '0.5')],
    ['aciertos negativos', (c) => (c.rondas[0].aciertos = -1)],
    ['aciertos 1.5', (c) => (c.rondas[0].aciertos = 1.5)],
    ['una fecha inválida', (c) => (c.rondas[0].fecha = 'ayer')],
    ['una ronda sin juego', (c) => delete c.rondas[0].juego],
    ['un progreso con fijo no booleano', (c) => (c.progreso['banco/clasico'].fijo = 'no')],
    ['bien negativo', (c) => (c.progreso['banco/clasico'].bien = -1)],
    ['practicados con un número', (c) => (c.practicados = ['banco', 3])],
    ["limiteObservar 'mucho'", (c) => (c.ajustes.limiteObservar = 'mucho')],
    ['limiteObservar 0', (c) => (c.ajustes.limiteObservar = 0)],
    ["sonido 'sí'", (c) => (c.ajustes.sonido = 'sí')],
    ['un recuerdo con objetivos que no son un arreglo', (c) => (c.recuerdo.objetivos = 'martillo')],
  ])('DAT-04: rechaza una copia con %s', (_caso, danar) => {
    const copia = completa()
    danar(copia)
    expect(importar(JSON.stringify(copia))).toEqual(rechazo)
  })

  test.each<[string, (c: any) => unknown]>([
    ['precisión NaN', (c) => (c.rondas[0].precision = NaN)],
    ['aciertos infinitos', (c) => (c.rondas[0].aciertos = Infinity)],
    ['limiteObservar infinito', (c) => (c.ajustes.limiteObservar = Infinity)],
  ])('DAT-04: rechaza números no finitos: %s', (_caso, danar) => {
    const copia = completa()
    danar(copia)
    expect(validarDatos(copia)).toEqual(rechazo)
  })

  test('DAT-01, DAT-04: las claves desconocidas no entran en los datos', () => {
    expect(importar(JSON.stringify(conSobrantes()))).toEqual({ ok: true, valor: completa() })
  })

  test('DAT-04: una clave __proto__ en progreso no contamina otros objetos', () => {
    const texto = JSON.stringify(completa()).replace(
      '"progreso":{',
      '"progreso":{"__proto__":{"nivel":"n1","fijo":false,"bien":0,"mal":0},',
    )
    const resultado = importar(texto)
    for (const clave of ['nivel', 'fijo', 'bien', 'mal']) {
      expect(Object.prototype).not.toHaveProperty(clave)
      if (resultado.ok) expect((resultado.valor.progreso as any)[clave]).toBeUndefined()
    }
  })

  test('DAT-06: los datos de la versión anterior, sin ejemplos ocultos, siguen valiendo iguales', () => {
    expect(completa()).not.toHaveProperty('ejemplos')
    expect(validarDatos(completa())).toEqual({ ok: true, valor: completa() })
  })

  test('DAT-06: los ejemplos ocultos van y vuelven en la copia, y si están dañados se rechaza', () => {
    const conEjemplos = { ...completa(), ejemplos: { corte: '2027-01-10' } }
    expect(importar(exportar(conEjemplos))).toEqual({ ok: true, valor: conEjemplos })
    expect(validarDatos({ ...completa(), ejemplos: { corte: 3 } })).toEqual(rechazo)
  })

  test('DAT-06: el repaso de un nivel va y vuelve en la copia, y si está dañado se rechaza', () => {
    const con = (repaso: unknown) => ({ ...completa(), progreso: { 'banco/clasico': { nivel: 'n2', fijo: false, bien: 0, mal: 0, repaso } } })
    expect(importar(JSON.stringify(con(2)))).toEqual({ ok: true, valor: con(2) })
    expect(validarDatos(con('dos'))).toEqual(rechazo)
  })

  test('DAT-04: validar no modifica la entrada', () => {
    const entrada = conSobrantes()
    expect(validarDatos(entrada)).toMatchObject({ ok: true })
    expect(entrada).toStrictEqual(conSobrantes())
  })
})
