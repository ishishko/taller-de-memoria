import { describe, expect, test } from 'vitest'
import type { Progreso } from '../datos/modelo'
import { aplicarPartida, bajar, esBuena, juntar, type Partida, type ResultadoProgreso } from './niveles'

const niveles = Object.freeze(['n1', 'n2', 'n3'])
const en = (nivel: string, cambios: Partial<Progreso> = {}): Progreso =>
  Object.freeze({ nivel, fijo: false, bien: 0, mal: 0, ...cambios })
const partida = (precision: number, ayudas = 0, objetivos = 20): Partida => Object.freeze({ objetivos, precision, ayudas })
const jugar = (inicial: Progreso | undefined, ...partidas: Partida[]) => {
  const resultados: ResultadoProgreso[] = []
  let progreso = inicial
  for (const p of partidas) {
    const resultado = aplicarPartida(progreso, niveles, p)
    resultados.push(resultado)
    progreso = Object.freeze(resultado.progreso)
  }
  return resultados
}

describe('qué partida suma', () => {
  test('PRO-01: suma con 0,9 o más y sin ayudas', () => {
    expect(esBuena(partida(0.9))).toBe(true)
    expect(esBuena(partida(0.89))).toBe(false)
    expect(esBuena(partida(1, 1))).toBe(false)
  })

  test.each([
    [3, 2, false],
    [4, 3, false],
    [5, 4, true],
    [6, 5, true],
    [6, 4, false],
    [9, 8, true],
    [10, 9, true],
    [10, 8, false],
  ])('PRO-01: de %i piezas con %i bien, suma: %s', (objetivos, aciertos, suma) => {
    expect(esBuena(partida(aciertos / objetivos, 0, objetivos))).toBe(suma)
  })

  test('PRO-01: la partida junta sus rondas según lo que pedía cada una', () => {
    const junta = juntar([{ objetivos: 2, precision: 0.5 }, { objetivos: 4, precision: 1 }, { objetivos: 4, precision: 1 }], 2)
    expect(junta).toEqual({ objetivos: 10, precision: 0.9, ayudas: 2 })
    expect(juntar([], 0)).toEqual({ objetivos: 0, precision: 0, ayudas: 0 })
  })
})

describe('subir de nivel', () => {
  test('PRO-01: con tres partidas buenas sube, avisa y vuelve la cuenta a cero', () => {
    const [primera, segunda, tercera] = jugar(undefined, partida(1), partida(0.9), partida(1))
    expect(primera).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null, buena: true })
    expect(segunda).toEqual({ progreso: en('n1', { bien: 2 }), aviso: null, buena: true })
    expect(tercera).toEqual({ progreso: en('n2'), aviso: 'subio', buena: true })
  })

  test.each([
    ['que no llega', partida(0.7)],
    ['con ayuda', partida(1, 1)],
  ])('PRO-01: una partida %s no suma ni borra las anteriores', (_, floja) => {
    const [, media, , ultima] = jugar(undefined, partida(1), floja, partida(1), partida(1))
    expect(media).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null, buena: false })
    expect(ultima?.aviso).toBe('subio')
  })

  test('PRO-01: en el último nivel no avisa nada ni cambia el nivel', () => {
    for (const { progreso, aviso } of jugar(en('n3'), ...Array.from({ length: 5 }, () => partida(1)))) {
      expect(aviso).toBeNull()
      expect(progreso).toEqual(en('n3'))
    }
  })

  test('PRO-01: un nivel desconocido se trata como el primero', () => {
    expect(aplicarPartida(en('no-existe'), niveles, partida(1)).progreso).toEqual(en('n1', { bien: 1 }))
  })
})

describe('repasar el nivel anterior', () => {
  test('PRO-02: bajo 0,6 pasa al nivel anterior, juega tres y vuelve, salgan como salgan', () => {
    const [cae, una, dos, tres] = jugar(en('n3', { bien: 2 }), partida(0.59), partida(1), partida(0.1), partida(0.7))
    expect(cae).toEqual({ progreso: en('n2', { repaso: 3 }), aviso: 'repaso', buena: false })
    expect(una).toEqual({ progreso: en('n2', { repaso: 2 }), aviso: null, buena: true })
    expect(dos).toEqual({ progreso: en('n2', { repaso: 1 }), aviso: null, buena: false })
    expect(tres).toEqual({ progreso: en('n3'), aviso: 'vuelve', buena: false })
  })

  test('PRO-02: 0,6 exacto se queda en el nivel', () => {
    expect(aplicarPartida(en('n2'), niveles, partida(0.6))).toEqual({ progreso: en('n2'), aviso: null, buena: false })
    expect(aplicarPartida(en('n2'), niveles, partida(3 / 5, 0, 5)).progreso.nivel).toBe('n2')
  })

  test('PRO-02: una partida con ayuda bajo 0,6 también repasa', () => {
    expect(aplicarPartida(en('n2'), niveles, partida(0.4, 1)).aviso).toBe('repaso')
  })

  test('PRO-02: del primer nivel no se baja', () => {
    for (const { progreso, aviso } of jugar(undefined, partida(0), partida(0), partida(0))) {
      expect(aviso).toBeNull()
      expect(progreso).toEqual(en('n1'))
    }
  })

  test('PRO-02: si el nivel del repaso quedó último, sigue como uno más', () => {
    expect(aplicarPartida(en('n3', { repaso: 1 }), niveles, partida(1))).toEqual({ progreso: en('n3'), aviso: null, buena: true })
  })

  test.each([
    ['baja un nivel', en('n3', { bien: 2 }), en('n2')],
    ['en el primero sólo limpia las cuentas', en('n1', { bien: 1 }), en('n1')],
    ['conserva el nivel fijo', en('n2', { fijo: true }), en('n1', { fijo: true })],
    ['corta el repaso: se queda donde eligió', en('n2', { repaso: 2 }), en('n1')],
    ['sin progreso queda en el primero', undefined, en('n1')],
    ['un nivel desconocido queda en el primero', en('no-existe'), en('n1')],
  ])('PRO-02: bajar a mano %s', (_, progreso, esperado) => {
    expect(bajar(progreso, niveles)).toEqual(esperado)
  })
})

describe('nivel fijo', () => {
  test.each([
    ['buenas', 1],
    ['malas', 0],
  ])('PRO-03: con partidas %s no hay avisos ni cambia el nivel', (_, precision) => {
    for (const r of jugar(en('n2', { fijo: true, bien: 1 }), partida(precision), partida(precision), partida(precision)))
      expect(r).toEqual({ progreso: en('n2', { fijo: true }), aviso: null, buena: false })
  })

  test('PRO-03: al quitar el fijo no sube de golpe', () => {
    const fijado = jugar(en('n1', { fijo: true }), partida(1), partida(1), partida(1)).at(-1)!.progreso
    expect(aplicarPartida({ ...fijado, fijo: false }, niveles, partida(1)).progreso).toEqual(en('n1', { bien: 1 }))
  })
})
