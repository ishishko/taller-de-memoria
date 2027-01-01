import { ref } from 'vue'
import { claveProgreso, useDatos } from '../datos/useDatos'
import type { Correccion, Juego } from '../juegos/contratos'
import { buscarModalidad, posicionNivel } from '../juegos/registro'
import { aplicarPartida, bajar, juntar, type ResultadoProgreso } from './niveles'

/** Nivel, historial y avisos de un juego: lo mismo para los de rondas y los de armado. */
export function usePartida(juego: Juego, idModalidad: string) {
  const store = useDatos()
  const modalidad = buscarModalidad(juego, idModalidad)
  const clave = claveProgreso(juego.id, modalidad.id)
  const ids = modalidad.niveles.map((nivel) => nivel.id)
  const posicion = ref(0)
  /** Cómo quedó el nivel al terminar la partida. */
  const cierre = ref<ResultadoProgreso | null>(null)
  let jugadas: { resultado: Correccion; ayudas: number }[] = []

  return {
    posicion,
    cierre,
    total: ids.length,

    /** Partida nueva: lo jugado a medias no cuenta para el nivel. */
    empezar() {
      jugadas = []
      cierre.value = null
    },

    /** Toma el nivel guardado, o el primero si es práctica, y devuelve sus parámetros. */
    abrir(practica = false): unknown {
      posicion.value = practica ? 0 : posicionNivel(modalidad, store.datos.progreso[clave]?.nivel)
      const nivel = modalidad.niveles[posicion.value]
      if (!nivel) throw new Error(`${clave} no tiene niveles`)
      return nivel.params
    },

    registrar(resultado: Correccion, ayudas: number, duracionMs: number) {
      store.registrar({
        id: crypto.randomUUID(),
        fecha: new Date().toISOString(),
        juego: juego.id,
        modalidad: modalidad.id,
        nivel: ids[posicion.value] ?? '',
        diferido: false,
        ayudas,
        duracionMs,
        ...resultado,
      })
      jugadas.push({ resultado, ayudas })
    },

    // PRO-01: el nivel cambia recién al terminar, así toda la partida es del mismo.
    terminar() {
      const partida = juntar(
        jugadas.map((j) => j.resultado),
        jugadas.reduce((suma, j) => suma + j.ayudas, 0),
      )
      cierre.value = aplicarPartida(store.datos.progreso[clave], ids, partida)
      store.guardarProgreso(clave, cierre.value.progreso)
    },

    /** Lo elige la persona al salir. */
    bajar: () => store.guardarProgreso(clave, bajar(store.datos.progreso[clave], ids)),
  }
}
