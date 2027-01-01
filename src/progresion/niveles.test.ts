import { describe, expect, test } from 'vitest'
import type { Progreso } from '../datos/modelo'
import { aplicarRonda, bajar, quedarse, type ResultadoProgreso } from './niveles'

const niveles = Object.freeze(['n1', 'n2', 'n3'])
const en = (nivel: string, cambios: Partial<Progreso> = {}): Progreso =>
  Object.freeze({ nivel, fijo: false, bien: 0, mal: 0, ...cambios })
const ronda = (precision: number, ayudas = 0) => Object.freeze({ precision, ayudas })
const jugar = (inicial: Progreso | undefined, ...rondas: ReturnType<typeof ronda>[]) => {
  const resultados: ResultadoProgreso[] = []
  let progreso = inicial
  for (const r of rondas) {
    const resultado = aplicarRonda(progreso, niveles, r)
    resultados.push(resultado)
    progreso = Object.freeze(resultado.progreso)
  }
  return resultados
}

describe('subir de nivel', () => {
  test('PRO-01: sin progreso arranca en el primero y cuenta una ronda de 0,8 sin ayudas', () => {
    expect(aplicarRonda(undefined, niveles, ronda(0.8))).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null })
  })

  test('PRO-01: la segunda ronda buena seguida sube, avisa y vuelve la cuenta a cero', () => {
    const [, segunda, tercera] = jugar(undefined, ronda(0.8), ronda(0.8), ronda(1))
    expect(segunda).toEqual({ progreso: en('n2'), aviso: 'subio' })
    expect(tercera).toEqual({ progreso: en('n2', { bien: 1 }), aviso: null })
  })

  test.each([
    ['bajo 0,8', ronda(0.79)],
    ['con una ayuda', ronda(1, 1)],
  ])('PRO-01: una ronda %s corta la seguidilla', (_, corte) => {
    const [, cortada, despues] = jugar(undefined, ronda(1), corte, ronda(1))
    expect(cortada).toEqual({ progreso: en('n1'), aviso: null })
    expect(despues).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null })
  })

  test('PRO-01: en el último nivel no avisa nada ni cambia el nivel', () => {
    for (const { progreso, aviso } of jugar(en('n3'), ronda(1), ronda(1), ronda(1), ronda(1))) {
      expect(aviso).toBeNull()
      expect(progreso.nivel).toBe('n3')
    }
  })

  test('PRO-01: un nivel desconocido se trata como el primero', () => {
    const [primera, segunda] = jugar(en('no-existe'), ronda(1), ronda(1))
    expect(primera).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null })
    expect(segunda).toEqual({ progreso: en('n2'), aviso: 'subio' })
  })
})

describe('ofrecer bajar', () => {
  test('PRO-02: dos rondas seguidas bajo 0,5 ofrecen bajar sin cambiar el nivel', () => {
    const [primera, segunda] = jugar(en('n2'), ronda(0.49), ronda(0))
    expect(primera).toEqual({ progreso: en('n2', { mal: 1 }), aviso: null })
    expect(segunda?.aviso).toBe('ofrecer-bajar')
    expect(segunda?.progreso.nivel).toBe('n2')
  })

  test('PRO-02: 0,5 exacto no cuenta como mala y corta la seguidilla', () => {
    const [, media, despues] = jugar(en('n2'), ronda(0.2), ronda(0.5), ronda(0.2))
    expect(media).toEqual({ progreso: en('n2'), aviso: null })
    expect(despues).toEqual({ progreso: en('n2', { mal: 1 }), aviso: null })
  })

  test('PRO-02: una ronda con ayuda bajo 0,5 también cuenta como mala', () => {
    const [, segunda] = jugar(en('n2'), ronda(0.4, 1), ronda(0.4, 2))
    expect(segunda?.aviso).toBe('ofrecer-bajar')
    expect(segunda?.progreso.nivel).toBe('n2')
  })

  test('PRO-02: en el primer nivel nunca se ofrece bajar', () => {
    for (const { progreso, aviso } of jugar(undefined, ronda(0), ronda(0), ronda(0), ronda(0))) {
      expect(aviso).toBeNull()
      expect(progreso.nivel).toBe('n1')
    }
  })

  test.each([
    ['baja un nivel', en('n3', { mal: 2 }), en('n2')],
    ['en el primero sólo limpia las cuentas', en('n1', { bien: 1, mal: 2 }), en('n1')],
    ['conserva el nivel fijo', en('n2', { fijo: true }), en('n1', { fijo: true })],
    ['sin progreso queda en el primero', undefined, en('n1')],
    ['un nivel desconocido queda en el primero', en('no-existe', { mal: 2 }), en('n1')],
  ])('PRO-02: bajar %s', (_, progreso, esperado) => {
    expect(bajar(progreso, niveles)).toEqual(esperado)
  })

  test('PRO-02: quedarse deja las cuentas en cero y hacen falta otras dos malas', () => {
    const progreso = quedarse(en('n2', { mal: 2 }))
    expect(progreso).toEqual(en('n2'))
    const [primera, segunda] = jugar(progreso, ronda(0), ronda(0))
    expect(primera?.aviso).toBeNull()
    expect(segunda?.aviso).toBe('ofrecer-bajar')
  })
})

describe('nivel fijo', () => {
  test.each([
    ['buenas', 1],
    ['malas', 0],
  ])('PRO-03: con rondas %s no hay avisos ni cambia el nivel', (_, precision) => {
    const inicial = en('n2', { fijo: true, bien: 1, mal: 1 })
    for (const resultado of jugar(inicial, ronda(precision), ronda(precision), ronda(precision))) {
      expect(resultado).toEqual({ progreso: en('n2', { fijo: true }), aviso: null })
    }
  })

  test('PRO-03: al quitar el fijo no sube de golpe', () => {
    const fijado = jugar(en('n1', { fijo: true }), ronda(1), ronda(1), ronda(1)).at(-1)!.progreso
    const suelto = Object.freeze({ ...fijado, fijo: false })
    expect(aplicarRonda(suelto, niveles, ronda(1))).toEqual({ progreso: en('n1', { bien: 1 }), aviso: null })
  })
})
