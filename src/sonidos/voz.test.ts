import { expect, test } from 'vitest'
import { elegirVoz } from './voz'

const voces = (...idiomas: string[]) => idiomas.map((lang) => ({ lang }))

test('SON-04: prefiere la voz rioplatense, después una latinoamericana y después cualquiera en español', () => {
  expect(elegirVoz(voces('en-US', 'es-ES', 'es-MX', 'es-AR'))?.lang).toBe('es-AR')
  expect(elegirVoz(voces('en-US', 'es-ES', 'es_US'))?.lang).toBe('es_US')
  expect(elegirVoz(voces('pt-BR', 'es_ES'))?.lang).toBe('es_ES')
})

test('SON-04: sin voz en español no hay voz', () => {
  expect(elegirVoz(voces('en-US', 'pt-BR', 'est-EE'))).toBeUndefined()
  expect(elegirVoz([])).toBeUndefined()
})
