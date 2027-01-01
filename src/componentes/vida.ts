// CAT-03: cada tanto se mueve un dibujo, de a pocos: la pantalla se ve viva, pero no distrae ni cansa al teléfono.

const SELECTOR = 'svg[data-vivo]'
/** Entre un dibujo y el siguiente; con pocos en pantalla se espera más. */
const pausa = (cantidad: number) => Math.min(1400, Math.max(650, 3200 / (cantidad || 1)))

const aLaVista = (svg: Element) => {
  const { top, bottom, width } = svg.getBoundingClientRect()
  return width > 0 && bottom > 0 && top < innerHeight
}

function mover(svg: Element) {
  for (const paso of svg.querySelectorAll<SVGAnimationElement>('animate, animateTransform')) paso.beginElement()
}

/** Devuelve cómo apagarlo. */
export function darVida(): () => void {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')
  /** Cuándo le tocó a cada uno: sigue el que hace más que no se mueve, y los recién aparecidos van primero. */
  const turnos = new WeakMap<Element, number>()
  let turno = 0
  let reloj: ReturnType<typeof setTimeout>

  const marchar = (svg: Element) => {
    turnos.set(svg, ++turno)
    mover(svg)
  }

  function seguir() {
    let cantidad = 0
    if (!document.hidden && !quieto.matches) {
      // Con un cartel abierto, sólo lo que está adentro.
      const marco = document.querySelector('dialog[open]') ?? document
      const dibujos = [...marco.querySelectorAll(SELECTOR)].filter(aLaVista)
      cantidad = dibujos.length
      // El orden es al azar entre los que esperan igual: el movimiento nunca da una pista.
      const esperan = Math.min(...dibujos.map((svg) => turnos.get(svg) ?? 0))
      const proximos = dibujos.filter((svg) => (turnos.get(svg) ?? 0) === esperan)
      const elegido = proximos[Math.floor(Math.random() * proximos.length)]
      if (elegido) marchar(elegido)
    }
    reloj = setTimeout(seguir, pausa(cantidad))
  }

  /** Al tocar un objeto, se mueve ése. */
  const alTocar = ({ target }: Event) => {
    const svg = (target as Element | null)?.closest?.('button, a')?.querySelector(SELECTOR)
    if (svg && !quieto.matches) marchar(svg)
  }

  reloj = setTimeout(seguir, 600)
  document.addEventListener('pointerdown', alTocar)
  return () => {
    clearTimeout(reloj)
    document.removeEventListener('pointerdown', alTocar)
  }
}
