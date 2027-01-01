import { onBeforeUnmount, ref } from 'vue'

const voces = ref<SpeechSynthesisVoice[]>([])
const sintesis = typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis

// Algunos teléfonos cargan la lista de voces un rato después de abrir la página.
const cargar = () => (voces.value = sintesis?.getVoices() ?? [])
cargar()
sintesis?.addEventListener?.('voiceschanged', cargar)

/** Primero la rioplatense, después otra latinoamericana y por último cualquiera en español. */
export const elegirVoz = <T extends { lang: string }>(lista: readonly T[]): T | undefined =>
  [/^es[-_]AR/i, /^es[-_](US|MX|UY|CL|CO|419)/i, /^es\b|^es_/i].flatMap((idioma) => lista.find((v) => idioma.test(v.lang)) ?? [])[0]

/** SON-04: lee sólo cuando la persona toca el parlante; sin voz en español, `hay` es falso. */
export function useVoz() {
  const hay = () => !!elegirVoz(voces.value)
  const callarVoz = () => sintesis?.cancel()

  function leer(texto: string) {
    const voz = elegirVoz(voces.value)
    if (!sintesis || !voz) return
    sintesis.cancel()
    const frase = new SpeechSynthesisUtterance(texto)
    frase.voice = voz
    frase.lang = voz.lang
    frase.rate = 0.9
    sintesis.speak(frase)
  }

  const alOcultar = () => document.hidden && callarVoz()
  document.addEventListener('visibilitychange', alOcultar)
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', alOcultar)
    callarVoz()
  })
  return { hay, leer, callarVoz }
}
