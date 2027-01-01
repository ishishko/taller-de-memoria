import { exportar, importar } from './copia'
import { datosVacios, type Datos, type Resultado } from './modelo'

export interface Almacen {
  /** Sin nada guardado, devuelve datos vacíos. */
  leer(): Resultado<Datos>
  guardar(datos: Datos): Resultado<void>
  borrar(): Resultado<void>
}

export const CLAVE = 'taller-de-memoria'
/** Si lo guardado no se puede leer, queda acá una copia antes de empezar de nuevo. */
export const CLAVE_RESCATE = 'taller-de-memoria:rescate'

const fallo = (motivo: string) => ({ ok: false, motivo }) as const
const hecho: Resultado<void> = { ok: true, valor: undefined }

/** `obtener` se llama en cada operación: el acceso a localStorage puede fallar por sí solo. */
export function crearAlmacenLocal(obtener: () => Storage): Almacen {
  // DAT-03: hay datos ilegibles sin copia aparte; no se escribe encima.
  let sinRescate = false

  return {
    // DAT-02: ninguna operación lanza.
    leer() {
      let guardado: string | null
      try {
        guardado = obtener().getItem(CLAVE)
      } catch {
        return fallo('No se pudo acceder al almacenamiento.')
      }
      if (guardado === null) return { ok: true, valor: datosVacios() }

      const leido = importar(guardado)
      if (!leido.ok) {
        // DAT-03: antes de empezar de nuevo, la copia de rescate.
        try {
          obtener().setItem(CLAVE_RESCATE, guardado)
        } catch {
          sinRescate = true
        }
      }
      return leido
    },

    guardar(datos) {
      if (sinRescate) return fallo('Hay datos dañados sin copia de rescate.')
      try {
        obtener().setItem(CLAVE, exportar(datos))
        return hecho
      } catch {
        return fallo('No se pudo guardar en este navegador.')
      }
    },

    borrar() {
      try {
        const storage = obtener()
        storage.removeItem(CLAVE)
        storage.removeItem(CLAVE_RESCATE)
        sinRescate = false
        return hecho
      } catch {
        return fallo('No se pudieron borrar los datos.')
      }
    },
  }
}
