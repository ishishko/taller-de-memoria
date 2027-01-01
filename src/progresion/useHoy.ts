import { computed } from 'vue'
import { useDatos } from '../datos/useDatos'
import { buscarJuego, juegos } from '../juegos/registro'
import { hecho, proponer } from './hoy'

/** La propuesta del día con su avance, según lo guardado en el dispositivo. */
export function useHoy() {
  const store = useDatos()
  const ejercicios = computed(() => {
    const ahora = new Date()
    return proponer(juegos, store.datos.rondas, ahora).flatMap((id) => {
      const juego = buscarJuego(id)
      if (!juego) return []
      // Sigue con la última modalidad que se jugó de ese juego.
      const ultima = store.datos.rondas.findLast((r) => r.juego === id && !r.diferido)?.modalidad
      const modalidad = juego.modalidades.find((m) => m.id === ultima) ?? juego.modalidades[0]
      return modalidad ? [{ juego, modalidad: modalidad.id, hecho: hecho(id, store.datos.rondas, ahora, juego.armado ? 1 : undefined) }] : []
    })
  })
  return {
    ejercicios,
    siguiente: computed(() => ejercicios.value.find((e) => !e.hecho)),
    hayRecuerdo: computed(() => store.datos.recuerdo?.listo ?? false),
  }
}
