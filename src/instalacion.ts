import { ref } from 'vue'

/** Evento de Chrome y Edge; no está en los tipos del DOM porque no es estándar. */
interface EventoInstalar extends Event {
  prompt(): Promise<unknown>
}

let evento: EventoInstalar | undefined
export const puedeInstalar = ref(false)
export const instalada = ref(window.matchMedia('(display-mode: standalone)').matches)
export const esIphone = /iPhone|iPad/.test(navigator.userAgent)

// INF-05: el navegador avisa una sola vez, al cargar; se guarda para ofrecerlo desde Ajustes.
export function prepararInstalacion() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    evento = e as EventoInstalar
    puedeInstalar.value = true
  })
  window.addEventListener('appinstalled', () => {
    instalada.value = true
  })
}

export async function instalar() {
  puedeInstalar.value = false
  await evento?.prompt()
  evento = undefined
}
