import { expect, type Page } from '@playwright/test'
import publicado from './contenido/publicado.json' with { type: 'json' }

/** Todos los niveles publicados; contenido.test.ts asegura que no falte ninguno. */
export const niveles = Object.entries(publicado as Record<string, string[]>).flatMap(([clave, ids]) => {
  const [juego = '', modalidad = ''] = clave.split('/')
  return ids.map((nivel) => ({ juego, modalidad, nivel, clave }))
})
export const juegos = [...new Set(niveles.map((n) => n.juego))]
/** Los de armado terminan cuando arranca el motor; el resto juega tres rondas. */
export const deArmado = ['corte', 'distribucion', 'embrague']
export const deRondas = juegos.filter((juego) => !deArmado.includes(juego))
/** Título con el que cada juego dice que salió todo bien. */
export const FINAL = /Bien hecho|gran mecánico/

export const CLAVE = 'taller-de-memoria'

/** Datos guardados antes de abrir, sólo la primera vez: recargar conserva lo que guardó el sitio. */
export async function conDatos(pagina: Page, parcial: object) {
  const datos = {
    version: 1,
    rondas: [],
    progreso: {},
    practicados: juegos,
    ajustes: { sonido: false, limiteObservar: null },
    recuerdo: null,
    ...parcial,
  }
  await pagina.addInitScript(
    ([clave, texto]) => {
      if (!sessionStorage.getItem('preparado')) localStorage.setItem(clave, texto)
      sessionStorage.setItem('preparado', '1')
    },
    [CLAVE, JSON.stringify(datos)] as const,
  )
}

export const leerDatos = (pagina: Page) =>
  pagina.evaluate((clave) => JSON.parse(localStorage.getItem(clave) ?? 'null'), CLAVE)

export async function abrirNivel(pagina: Page, { juego, modalidad, nivel, clave }: (typeof niveles)[number]) {
  await conDatos(pagina, { progreso: { [clave]: { nivel, fijo: true, bien: 0, mal: 0 } } })
  await pagina.goto(`/jugar/${juego}/${modalidad}`)
  await pagina.locator('[data-principal]').click()
  await expect(pagina.locator('[data-paso]')).toBeVisible()
  // Las medidas valen recién con la letra del sitio cargada.
  await pagina.evaluate(() => document.fonts.ready)
}

/** Cuánto se pasa la página de la pantalla, en píxeles. */
export const sobrante = (pagina: Page) =>
  pagina.evaluate(() => ({
    alto: document.documentElement.scrollHeight - innerHeight,
    ancho: document.documentElement.scrollWidth - innerWidth,
  }))

/** Textos cortados: más anchos que su caja o que la pantalla. */
export const cortados = (pagina: Page) =>
  pagina.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((e) => {
        if (e.closest('.solo-lector, svg') || !e.textContent?.trim() || !e.checkVisibility()) return false
        const caja = e.getBoundingClientRect()
        const contenedor = e.closest('.casillero')?.getBoundingClientRect()
        return (
          caja.right > innerWidth + 1 ||
          caja.left < -1 ||
          e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' ||
          (!!contenedor && (caja.right > contenedor.right + 1 || caja.bottom > contenedor.bottom + 1))
        )
      })
      .map((e) => `${e.tagName}.${e.className}: ${e.textContent?.trim().slice(0, 40)}`),
  )
