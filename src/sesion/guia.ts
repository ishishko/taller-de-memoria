import { nextTick, onMounted, onUpdated, type Ref } from 'vue'

/** Por qué se señala: es la primera vez que se juega, o se aceptó la ayuda. Sólo `ayuda` deja de sumar (SES-08, SES-09). */
export type Guia = 'primera' | 'ayuda' | null

/**
 * SES-08: marca en pantalla lo que hay que tocar. `selector` se vuelve a mirar en cada cambio, y `null` no marca nada.
 * Se pone como atributo para que sirva igual en todos los tableros, sin que cada uno sepa de la guía.
 */
export function useGuia(raiz: Readonly<Ref<HTMLElement | null>>, selector: () => string | null) {
  let anterior: string | null = null
  async function marcar() {
    await nextTick()
    const actual = selector()
    for (const marcado of raiz.value?.querySelectorAll('[data-guia]') ?? []) {
      if (actual && marcado.matches(actual)) continue
      marcado.removeAttribute('data-guia')
      marcado.removeAttribute('aria-description')
    }
    const objetivo = actual ? raiz.value?.querySelector(actual) : null
    if (objetivo && !objetivo.hasAttribute('data-guia')) {
      objetivo.setAttribute('data-guia', '')
      objetivo.setAttribute('aria-description', 'Tocá acá')
    }
    if (objetivo && actual !== anterior) objetivo.scrollIntoView({ block: 'nearest' })
    anterior = actual
  }
  onMounted(marcar)
  onUpdated(marcar)
}
