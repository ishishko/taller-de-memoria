import type { Progreso } from '../datos/modelo'

export interface ResultadoProgreso {
  progreso: Progreso
  /** `ofrecer-bajar` no cambia el nivel: lo decide la persona. */
  aviso: 'subio' | 'ofrecer-bajar' | null
}

const indiceDe = (progreso: Progreso | undefined, niveles: readonly string[]) =>
  Math.max(0, niveles.indexOf(progreso?.nivel ?? ''))

const enCero = (niveles: readonly string[], indice: number, fijo: boolean): Progreso => ({
  nivel: niveles[indice]!,
  fijo,
  bien: 0,
  mal: 0,
})

/** `niveles` son los ids en orden. Sin progreso, o con un nivel desconocido, se parte del primero. */
export function aplicarRonda(
  progreso: Progreso | undefined,
  niveles: readonly string[],
  { precision, ayudas }: { precision: number; ayudas: number },
): ResultadoProgreso {
  const indice = indiceDe(progreso, niveles)
  const quieto = enCero(niveles, indice, progreso?.fijo ?? false)
  // PRO-03: con el nivel fijo no se acumulan cuentas, así al soltarlo no sube de golpe.
  if (quieto.fijo) return { progreso: quieto, aviso: null }

  // PRO-01: sólo cuentan las seguidas; una con ayuda o bajo 0,8 corta.
  const bien = precision >= 0.8 && ayudas === 0 ? (progreso?.bien ?? 0) + 1 : 0
  // PRO-02: las malas cuentan con o sin ayuda.
  const mal = precision < 0.5 ? (progreso?.mal ?? 0) + 1 : 0

  if (bien >= 2) {
    const sube = indice < niveles.length - 1
    return { progreso: enCero(niveles, sube ? indice + 1 : indice, false), aviso: sube ? 'subio' : null }
  }
  if (mal >= 2) {
    // PRO-02: la cuenta vuelve a cero al ofrecer, para no insistir en cada ronda si se ignora.
    return { progreso: quieto, aviso: indice > 0 ? 'ofrecer-bajar' : null }
  }
  return { progreso: { ...quieto, bien, mal }, aviso: null }
}

/** Un nivel menos y cuentas en cero; en el primero sólo limpia las cuentas. Conserva `fijo`. */
export function bajar(progreso: Progreso | undefined, niveles: readonly string[]): Progreso {
  // PRO-02: sólo se llama cuando la persona lo decide.
  return enCero(niveles, Math.max(0, indiceDe(progreso, niveles) - 1), progreso?.fijo ?? false)
}

/** La persona prefiere quedarse: cuentas en cero. */
export function quedarse(progreso: Progreso): Progreso {
  // PRO-02: hacen falta otras dos malas para volver a ofrecer.
  return { ...progreso, bien: 0, mal: 0 }
}
