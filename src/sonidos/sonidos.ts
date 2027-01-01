import { onBeforeUnmount, onMounted } from 'vue'
import { useDatos } from '../datos/useDatos'

// SON-01: grabaciones propias del sitio, sin otros dominios. `no-inline`: la CSP no permite datos embebidos.
const archivos = import.meta.glob<string>('./*.mp3', { eager: true, query: '?url&no-inline', import: 'default' })

export type Sonido = 'tomar' | 'poner' | 'girar' | 'burro' | 'motor' | 'casi' | 'festejo' | 'bocina'

const grabaciones = new Map<Sonido, Promise<AudioBuffer>>()
let contexto: AudioContext | undefined
let salida: AudioNode | undefined

/** Baja y decodifica una sola vez; el decodificador aparte no necesita que la persona haya tocado algo. */
function grabacion(nombre: Sonido): Promise<AudioBuffer> {
  const lista = grabaciones.get(nombre)
  if (lista) return lista
  const nueva = fetch(archivos[`./${nombre}.mp3`]!)
    .then((respuesta) => respuesta.arrayBuffer())
    .then((datos) => new OfflineAudioContext(2, 1, 44100).decodeAudioData(datos))
  // Si falla, el próximo intento vuelve a bajarla.
  nueva.catch(() => grabaciones.delete(nombre))
  grabaciones.set(nombre, nueva)
  return nueva
}

/** Limita los picos cuando suenan varias grabaciones juntas. */
function abrir(): AudioContext {
  if (contexto) return contexto
  contexto = new AudioContext()
  const volumen = contexto.createGain()
  const limite = contexto.createDynamicsCompressor()
  volumen.gain.value = 0.9
  limite.threshold.value = -9
  limite.ratio.value = 5
  limite.attack.value = 0.004
  volumen.connect(limite).connect(contexto.destination)
  salida = volumen
  return contexto
}

async function tocar(nombre: Sonido, demora: number) {
  const actual = abrir()
  const cuando = actual.currentTime + demora
  void actual.resume()
  const datos = await grabacion(nombre)
  // Mientras bajaba pudieron apagar el sonido o salir.
  if (actual !== contexto) return
  const fuente = actual.createBufferSource()
  fuente.buffer = datos
  fuente.connect(salida!)
  fuente.start(Math.max(cuando, actual.currentTime))
}

// SON-03: cerrar el contexto corta todo, también lo que estaba programado.
export function callar() {
  void contexto?.close()
  contexto = undefined
}

/** Sonidos de una pantalla: respetan el ajuste y se cortan al salir o al ocultar la página. */
export function useSonido(precargar: readonly Sonido[] = []) {
  const store = useDatos()
  const activo = () => store.datos.ajustes.sonido

  // SON-01: nunca es la única señal; si el navegador no puede, se sigue en silencio.
  function sonar(nombre: Sonido, demora = 0) {
    if (!activo() || document.hidden) return
    try {
      tocar(nombre, demora).catch(() => {})
    } catch {
      contexto = undefined
    }
  }

  // SON-02: un solo ajuste para todo el sitio, recordado en el dispositivo.
  function alternar() {
    store.guardarAjustes({ ...store.datos.ajustes, sonido: !activo() })
    if (activo()) sonar('tomar')
    else callar()
  }

  const alOcultar = () => document.hidden && callar()
  onMounted(() => {
    document.addEventListener('visibilitychange', alOcultar)
    if (activo() && 'OfflineAudioContext' in window) for (const nombre of precargar) grabacion(nombre).catch(() => {})
  })
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', alOcultar)
    callar()
  })
  return { sonar, alternar, activo }
}
