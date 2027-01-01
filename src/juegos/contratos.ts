import type { Component } from 'vue'
import type { IdObjeto } from '../catalogo/objetos'
import type { DibujoArmado } from './armado/dibujo'
import type { Seccion } from './armado/motor'
import type { Azar } from './azar'

export interface Nivel<P> {
  /** Fijo una vez publicado: el progreso guardado lo usa (CON-03). */
  id: string
  params: P
}

export interface Modalidad<P> {
  id: string
  nombre: string
  descripcion: string
  niveles: readonly Nivel<P>[]
}

export interface Correccion {
  objetivos: number
  aciertos: number
  errores: number
  /** De 0 a 1. */
  precision: number
}

export interface Paso {
  tipo: 'observar' | 'responder'
  /** Posición dentro de los pasos del mismo tipo que define cada juego. */
  indice: number
  /** Texto del botón principal; por defecto, "Estoy listo" o "Confirmar". */
  boton?: string
}

/** Reglas de un juego en TypeScript puro: sin Vue, DOM, fecha ni Math.random (CON-02). */
export interface Motor<P, R, A> {
  generar(params: P, azar: Azar): R
  pasos(ronda: R): readonly Paso[]
  /** Lo que se le pide a la persona en ese paso. */
  consigna(ronda: R, paso: Paso): string
  respuestaVacia(ronda: R): A
  /** Si ya se puede confirmar ese paso. */
  listo(ronda: R, respuesta: A, paso: Paso): boolean
  respuestaCorrecta(ronda: R): A
  corregir(ronda: R, respuesta: A): Correccion
  /** Problemas de una ronda generada; vacío si es válida. Lo usa verificar:contenido. */
  validar(ronda: R, params: P): string[]
  /** CON-04: cuántas rondas distintas existen, sólo si un nivel puede tener menos de 20. */
  variantes?(params: P): number
  /** Marcar todo, sólo en juegos de selección múltiple: no tiene que dar ventaja. */
  respuestaTodo?(ronda: R): A
}

/** Lo que recibe la vista de cada juego; emite `cambiar` con la respuesta nueva. */
export interface PropsVista<R, A> {
  ronda: R
  respuesta: A
  /** `null` al revisar. */
  paso: Paso | null
  /** La persona pidió la pista en este paso. */
  pista: boolean
}

/** Lo que muestra el ejemplo en un momento. */
export interface EscenaEjemplo<A> {
  respuesta: A
  paso: Paso | null
  /** Sólo en los de armado. */
  elegida?: string
  andando?: boolean
}

export interface PasoEjemplo<A> {
  dice: string
  /** Selector dentro del tablero de lo que toca la mano, o `boton`. */
  toca: string
  luego: EscenaEjemplo<A>
}

/** Ejemplo animado: una ronda fija que se resuelve sola con el mismo tablero del juego (SES-07). */
export interface Ejemplo<R, A> {
  ronda: R
  boton: string
  inicio: EscenaEjemplo<A>
  pasos: readonly PasoEjemplo<A>[]
}

export interface Recuerdo {
  objetivos: string[]
  /** Objetos que ya aparecieron y no pueden ser opciones incorrectas del recuerdo. */
  vistos: string[]
}

export interface Juego<P = any, R = any, A = any> {
  id: string
  orden: number
  nombre: string
  capacidad: string
  /** Objeto del catálogo que lo representa en las listas. */
  dibujo: IdObjeto
  grupo: 'memoria' | 'atencion' | 'razonamiento'
  descripcion: string
  ayuda: 'volver-a-mirar' | 'pista'
  /** También al responder, todo el tablero tiene que entrar sin desplazar. */
  responderSinDesplazar: boolean
  motor: Motor<P, R, A>
  modalidades: readonly Modalidad<P>[]
  vista: Component
  ejemplo: Ejemplo<R, A>
  /**
   * SES-08: `data-opcion` que conviene tocar ahora en un paso de responder, o `null` si ya se puede confirmar.
   * Los de armado tienen la suya en la pantalla.
   */
  guia?(ronda: R, respuesta: A, paso: Paso): string | number | null
  /** Juego de armado: una partida es un solo armado y se reintenta hasta que arranca (ARM-02). */
  armado?: { seccion: Seccion; dibujo: DibujoArmado }
  recuerdo?(ronda: R): Recuerdo
}
