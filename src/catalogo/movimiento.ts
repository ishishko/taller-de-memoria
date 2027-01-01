// CAT-03: el movimiento corto de cada dibujo, como parte del dibujo. Arranca y termina en la pose quieta, y espera a que
// `src/componentes/vida.ts` lo ponga en marcha: nunca se mueven todos juntos.

const COMUN = 'dur="1.6s" begin="indefinite"'
const pasos = (valores: readonly string[], tiempos?: string) =>
  `values="${valores.join(';')}"${tiempos ? ` keyTimes="${tiempos}"` : ''} ${COMUN}`
const mueve = (tipo: 'rotate' | 'translate' | 'scale', valores: readonly string[], partes: string, tiempos?: string) =>
  `<g>${partes}<animateTransform attributeName="transform" type="${tipo}" ${pasos(valores, tiempos)}/></g>`

/** Arranca rápido y va frenando hasta quedar como estaba; `vueltas` negativas giran al revés. */
export const girar = (x: number, y: number, partes: string, vueltas = 1) =>
  mueve('rotate', [0, 0.42, 0.7, 0.87, 0.96, 1].map((v) => `${+(v * 360 * vueltas).toFixed(1)} ${x} ${y}`), partes)

/** Va hasta `grados`, vuelve y repite más corto. */
export const hamacar = (x: number, y: number, grados: number, partes: string) =>
  mueve('rotate', [0, 1, 0, 0.6, 0].map((v) => `${+(v * grados).toFixed(1)} ${x} ${y}`), partes)

export const correr = (dx: number, dy: number, partes: string) =>
  mueve('translate', [0, 1, 0, 1, 0].map((v) => `${dx * v} ${dy * v}`), partes)

export const vibrar = (partes: string, fuerza = 1.6) =>
  mueve('translate', [0, 1, -1, 1, -1, 1, -1, 0.5, -0.5, 0].map((v) => `${+(v * fuerza).toFixed(1)} 0`), partes)

/** Se estira o se aplasta sin despegarse de `x`, `y`. */
export const estirar = (x: number, y: number, ancho: number, alto: number, partes: string) =>
  `<g transform="translate(${x} ${y})">${mueve('scale', ['1 1', `${ancho} ${alto}`, '1 1', `${(ancho + 1) / 2} ${(alto + 1) / 2}`, '1 1'], `<g transform="translate(${-x} ${-y})">${partes}</g>`)}</g>`

/** Luz, chispa u onda: no se ve hasta que le toca. */
export const destellar = (partes: string) =>
  `<g opacity="0">${partes}<animate attributeName="opacity" ${pasos(['0', '1', '0', '1', '1', '0'], '0;.12;.28;.42;.75;1')}/></g>`

/** Aparece, recorre `dx`, `dy` y se desvanece. */
const viajar = (dx: number, dy: number, partes: string, desde = 0) =>
  `<g opacity="0">${mueve('translate', ['0 0', '0 0', `${dx} ${dy}`, '0 0'], partes, `0;${desde};.99;1`)}<animate attributeName="opacity" ${pasos(['0', '0', '1', '1', '0', '0'], `0;${desde};${desde + 0.12};.7;.95;1`)}/></g>`

export const gota = (x: number, y: number, caida: number, color = '#e0a21c') =>
  viajar(0, caida, `<path d="M${x} ${y}q6 8 0 11-6-3 0-11z" fill="${color}" stroke="#1d2429"/>`)

export const humo = (x: number, y: number, dx: number, dy: number, color = '#9aa6af') =>
  [0.01, 0.16, 0.32]
    .map((desde, i) => viajar(dx, dy, `<circle cx="${x + i * 2}" cy="${y}" r="${4 + i}" fill="${color}"/>`, desde))
    .join('')

/** Corre los guiones de un trazo: `largo` tiene que ser múltiplo del dibujo de guiones. */
export const avanzar = (largo: number) => `<animate attributeName="stroke-dashoffset" ${pasos(['0', String(-largo)])}/>`

export const chispa = (x: number, y: number, r = 12) =>
  destellar(
    `<path transform="translate(${x} ${y}) scale(${r / 12})" d="M0-12l3 8 9-3-5 7 6 6-9 0-3 8-4-7-9 3 4-8-5-6 9 0z" fill="#ffd21f" stroke="#ff8a00" stroke-width="1.500"/>`,
  )
