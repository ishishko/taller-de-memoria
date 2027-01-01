import { computed } from 'vue'
import { useDatos } from '../datos/useDatos'
import { buscarJuego, juegos } from '../juegos/registro'
import { despues, hecho, proponer } from './hoy'

/** La propuesta del día con su avance, según lo guardado en el dispositivo. */
export function useHoy() {
  const store = useDatos()
  const ejercicio = (id: string) => {
    const juego = buscarJuego(id)
    // Sigue con la última modalidad que se jugó de ese juego.
    const ultima = store.datos.rondas.findLast((r) => r.juego === id && !r.diferido)?.modalidad
    const modalidad = juego?.modalidades.find((m) => m.id === ultima) ?? juego?.modalidades[0]
    return juego && modalidad ? { juego, ruta: `/jugar/${id}/${modalidad.id}` } : undefined
  }
  const ejercicios = computed(() => {
    const ahora = new Date()
    return proponer(juegos, store.datos.rondas, ahora).flatMap((id) => {
      const propuesto = ejercicio(id)
      if (!propuesto) return []
      const necesarias = propuesto.juego.armado ? 1 : undefined
      return [{ ...propuesto, hecho: hecho(id, store.datos.rondas, ahora, necesarias) }]
    })
  })
  const siguiente = computed(() => ejercicios.value.find((e) => !e.hecho))
  return {
    ejercicios,
    siguiente,
    /** PRO-06: lo que abre «Jugar». Siempre hay algo para jugar. */
    jugar: computed(() => siguiente.value ?? ejercicio(despues(juegos, store.datos.rondas) ?? '') ?? ejercicios.value[0]!),
    hayRecuerdo: computed(() => store.datos.recuerdo?.listo ?? false),
  }
}
