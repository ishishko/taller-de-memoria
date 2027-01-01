import type { Ajustes, Datos, Progreso, RecuerdoPendiente, RegistroRonda, Resultado } from './modelo'

const VERSION = 1
const INVALIDA = 'El archivo no es una copia válida o está dañado.'
const MAS_NUEVA = 'La copia es de una versión más nueva de la aplicación.'

// DAT-04: cada validador devuelve una copia limpia o lanza; así las claves desconocidas no entran.
type Validador<T> = (valor: unknown) => T

function exigir(condicion: boolean): asserts condicion {
  if (!condicion) throw new Error(INVALIDA)
}

const texto: Validador<string> = (v) => (exigir(typeof v === 'string'), v as string)
const booleano: Validador<boolean> = (v) => (exigir(typeof v === 'boolean'), v as boolean)
const numero: Validador<number> = (v) => (exigir(Number.isFinite(v)), v as number)
const cantidad: Validador<number> = (v) => (exigir(Number.isInteger(v) && (v as number) >= 0), v as number)
const precision: Validador<number> = (v) => (exigir(numero(v) >= 0 && (v as number) <= 1), v as number)
const fecha: Validador<string> = (v) => {
  const iso = texto(v)
  exigir(/^\d{4}-\d{2}-\d{2}T/.test(iso) && !Number.isNaN(Date.parse(iso)))
  return iso
}
const limite: Validador<number | null> = (v) => (v === null ? null : (exigir(numero(v) > 0), v as number))

const lista =
  <T>(de: Validador<T>): Validador<T[]> =>
  (v) => (exigir(Array.isArray(v)), Array.from(v as unknown[], de))

const campos: Validador<Record<string, unknown>> = (v) => {
  exigir(typeof v === 'object' && v !== null && !Array.isArray(v))
  return v as Record<string, unknown>
}

const objeto =
  <T>(forma: { [K in keyof T]: Validador<T[K]> }): Validador<T> =>
  (v) => {
    const entrada = campos(v)
    const claves = Object.keys(forma) as (keyof T & string)[]
    return Object.fromEntries(claves.map((clave) => [clave, forma[clave](entrada[clave])])) as T
  }

const mapa =
  <T>(de: Validador<T>): Validador<Record<string, T>> =>
  (v) =>
    Object.fromEntries(
      Object.entries(campos(v))
        .filter(([clave]) => clave !== '__proto__')
        .map(([clave, valor]) => [clave, de(valor)]),
    )

const ronda = objeto<Omit<RegistroRonda, 'duracionMs'>>({
  id: texto,
  fecha,
  juego: texto,
  modalidad: texto,
  nivel: texto,
  diferido: booleano,
  ayudas: cantidad,
  objetivos: cantidad,
  aciertos: cantidad,
  errores: cantidad,
  precision,
})

// La duración es opcional. No se exige positiva: un cambio de hora del teléfono no debe invalidar el historial.
const registro: Validador<RegistroRonda> = (v) => {
  const { duracionMs } = campos(v)
  return duracionMs === undefined ? ronda(v) : { ...ronda(v), duracionMs: numero(duracionMs) }
}

const nivel = objeto<Omit<Progreso, 'repaso'>>({ nivel: texto, fijo: booleano, bien: cantidad, mal: cantidad })
// DAT-06: el repaso es opcional: los datos de antes no lo tienen.
const progreso: Validador<Progreso> = (v) => {
  const { repaso } = campos(v)
  return repaso === undefined ? nivel(v) : { ...nivel(v), repaso: cantidad(repaso) }
}
const ajustes = objeto<Ajustes>({ sonido: booleano, limiteObservar: limite })
const recuerdo = objeto<RecuerdoPendiente>({ objetivos: lista(texto), vistos: lista(texto), listo: booleano })

const base = objeto<Omit<Datos, 'ejemplos'>>({
  version: () => VERSION,
  rondas: lista(registro),
  progreso: mapa(progreso),
  practicados: lista(texto),
  ajustes,
  recuerdo: (v) => (v === null ? null : recuerdo(v)),
})

// DAT-06: es opcional, así los datos y las copias de la versión anterior siguen valiendo.
const datos: Validador<Datos> = (v) => {
  const { ejemplos } = campos(v)
  return ejemplos === undefined ? base(v) : { ...base(v), ejemplos: mapa(texto)(ejemplos) }
}

/** Valida la estructura entera y migra versiones anteriores. No modifica la entrada. */
export function validarDatos(entrada: unknown): Resultado<Datos> {
  try {
    const { version } = campos(entrada)
    // DAT-04: lo de una versión más nueva se rechaza con su motivo, para saber que hay que actualizar.
    if (typeof version === 'number' && version > VERSION) return { ok: false, motivo: MAS_NUEVA }
    exigir(version === VERSION)
    return { ok: true, valor: datos(entrada) }
  } catch {
    return { ok: false, motivo: INVALIDA }
  }
}

export const exportar = (valor: Datos): string => JSON.stringify(valor)

export function importar(contenido: string): Resultado<Datos> {
  try {
    return validarDatos(JSON.parse(contenido))
  } catch {
    return { ok: false, motivo: INVALIDA }
  }
}
