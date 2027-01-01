import { ref } from 'vue'
import { claveProgreso, useDatos } from '../datos/useDatos'
import type { Correccion, Juego } from '../juegos/contratos'
import { buscarModalidad, posicionNivel } from '../juegos/registro'
import { aplicarRonda, bajar, quedarse } from './niveles'

/** Nivel, historial y avisos de un juego: lo mismo para los de rondas y los de armado. */
export function usePartida(juego: Juego, idModalidad: string) {
  const store = useDatos()
  const modalidad = buscarModalidad(juego, idModalidad)
  const clave = claveProgreso(juego.id, modalidad.id)
  const ids = modalidad.niveles.map((nivel) => nivel.id)
  const posicion = ref(0)
  const aviso = ref<'subio' | 'ofrecer-bajar' | null>(null)

  return {
    posicion,
    aviso,
    total: ids.length,

    /** Toma el nivel guardado, o el primero si es práctica, y devuelve sus parámetros. */
    abrir(practica = false): unknown {
      posicion.value = practica ? 0 : posicionNivel(modalidad, store.datos.progreso[clave]?.nivel)
      aviso.value = null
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
      const nuevo = aplicarRonda(store.datos.progreso[clave], ids, { ...resultado, ayudas })
      store.guardarProgreso(clave, nuevo.progreso)
      aviso.value = nuevo.aviso
    },

    // PRO-02: bajar es siempre una decisión de la persona.
    bajar: () => store.guardarProgreso(clave, bajar(store.datos.progreso[clave], ids)),

    quedarse() {
      const progreso = store.datos.progreso[clave]
      if (progreso) store.guardarProgreso(clave, quedarse(progreso))
      aviso.value = null
    },
  }
}
