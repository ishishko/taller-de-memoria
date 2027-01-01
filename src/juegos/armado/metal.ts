// Metal con luz y sombra para los dibujos propios: degradados compartidos y piezas que se repiten.

const tonos: Record<string, string> = {
  ace: '#4b555d,#9aa6af 18%,#f2f6f8 38%,#a9b4bc 62%,#69747c 85%,#434c53',
  alu: '#7d8890,#dfe5e9 20%,#ffffff 36%,#cbd3d9 60%,#98a3ab 84%,#6b757d',
  osc: '#1f272d,#56626b 25%,#8a969f 40%,#4a555d 68%,#1d2429',
  bie: '#3f4a52,#8b979f 22%,#c6ced4 42%,#7c8890 70%,#39434a',
  bro: '#7a4e16,#d79a3f 30%,#ffdf9a 45%,#c28229 70%,#6d4310',
  mad: '#7a4518,#b8692a 25%,#dd9650 42%,#a85c20 72%,#6d3c12',
  roj: '#8a1410,#d8271c 25%,#f4634f 42%,#c8281e 70%,#7c120b',
  azu: '#123a63,#2f6fb0 25%,#6ea8dd 42%,#265d96 70%,#0f2f50',
  ama: '#a87200,#f0b400 25%,#ffe07a 42%,#e0a200 70%,#946200',
  ver: '#06492c,#0c8350 25%,#4dbb88 42%,#0a7045 70%,#043a22',
  neg: '#0e1113,#323b41 25%,#6b767e 40%,#2b343a 65%,#0e1113',
  cer: '#b9c2c8,#ffffff 35%,#eef2f4 60%,#a5afb6',
}

/** Cada tono sirve de izquierda a derecha (`m-ace`) y de arriba abajo (`m-aceV`). */
const metales = Object.entries(tonos)
  .map(([id, paradas]) => {
    const lista = paradas.split(',').map((parada, i) => {
      const [color, lugar] = parada.split(' ')
      return `<stop offset="${lugar ?? (i ? '100%' : '0')}" stop-color="${color}"/>`
    })
    return `<linearGradient id="m-${id}">${lista.join('')}</linearGradient><linearGradient id="m-${id}V" x2="0" y2="1" href="#m-${id}"/>`
  })
  .join('')

/** Se dibujan una sola vez, en App.vue; los identificadores llevan prefijo para no chocar con otros. */
export const degradados = `${metales}
<pattern id="m-cor" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h7v7H0z" fill="#c23a2a"/><path d="M0 0h2v7H0z" fill="#d8594a"/></pattern>
<linearGradient id="m-cie" x2="0" y2="1"><stop offset=".6" stop-color="#62b8e8"/><stop offset="1" stop-color="#d9f2fd"/></linearGradient><linearGradient id="m-agu" x2="0" y2="1"><stop stop-color="#bfeaff"/><stop offset="1" stop-color="#4ba6d6"/></linearGradient><linearGradient id="m-oil" x2="0" y2="1"><stop stop-color="#f0b43c"/><stop offset="1" stop-color="#8a5208"/></linearGradient>
<linearGradient id="m-int" x2="0" y2="1"><stop stop-color="#c9d3da"/><stop offset="1" stop-color="#eef2f5"/></linearGradient><linearGradient id="m-blo" x2="1" y2="1"><stop stop-color="#8fa0ad"/><stop offset=".5" stop-color="#647582"/><stop offset="1" stop-color="#3f4d58"/></linearGradient>
<radialGradient id="m-cig" cx=".38" cy=".3" r=".8"><stop stop-color="#b9c8d4"/><stop offset=".45" stop-color="#6b8296"/><stop offset="1" stop-color="#2f4252"/></radialGradient><radialGradient id="m-bol" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#9ba7b0"/><stop offset="1" stop-color="#3d474e"/></radialGradient><radialGradient id="m-dis"><stop stop-color="#8a959d"/><stop offset=".55" stop-color="#d3dae0"/><stop offset=".8" stop-color="#a5b0b8"/><stop offset="1" stop-color="#5a656d"/></radialGradient><radialGradient id="m-tap"><stop stop-color="#4b565e"/><stop offset=".7" stop-color="#74818b"/><stop offset="1" stop-color="#333c43"/></radialGradient>`

/** Punto a `r` del centro, en grados. */
export const polar = (r: number, grados: number): [number, number] => [
  +(r * Math.cos((grados * Math.PI) / 180)).toFixed(1),
  +(r * Math.sin((grados * Math.PI) / 180)).toFixed(1),
]

/** Repite un dibujo `cantidad` veces alrededor del centro. */
export const anillo = (cantidad: number, dibujar: (grados: number) => string): string =>
  Array.from({ length: cantidad }, (_, i) => dibujar((i * 360) / cantidad)).join('')

export const bulon = (x: number, y: number, r = 4): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#m-bol)" stroke="#2b343a" stroke-width=".8"/><path d="M${x - r * 0.55} ${y}h${r * 1.1}" stroke="#2b343a" stroke-width="1"/>`

export function resorte(x: number, y: number, ancho: number, alto: number, vueltas: number): string {
  let d = `M${x - ancho / 2} ${y}`
  for (let i = 1; i <= vueltas * 2; i++)
    d += `L${x + (i % 2 ? ancho / 2 : -ancho / 2)} ${(y + (alto * i) / (vueltas * 2)).toFixed(1)}`
  return `<path d="${d}" fill="none" stroke="#39434a" stroke-width="3.6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c9d2d8" stroke-width="1.8" stroke-linejoin="round"/>`
}

/** Engranaje dentado, con la marca amarilla arriba; `r` es el radio de afuera. */
export function engranaje(r: number, dientes: number, { rayos = 0, centro = 8 } = {}): string {
  const paso = 360 / dientes
  const borde = Array.from({ length: dientes }, (_, i) => {
    const punto = (radio: number, avance: number) => polar(radio, i * paso + paso * avance).join(' ')
    return `${i ? 'L' : 'M'}${punto(r - 4.5, 0)}L${punto(r, 0.18)}L${punto(r, 0.5)}L${punto(r - 4.5, 0.68)}`
  }).join('')
  const abertura = rayos ? (360 / rayos) * 0.33 : 0
  const [adentro, afuera] = [centro + 6, r - 11]
  const huecos = anillo(
    rayos,
    (a) =>
      `<path d="M${polar(adentro, a - abertura * 0.75)}L${polar(afuera, a - abertura)}A${afuera} ${afuera} 0 0 1 ${polar(afuera, a + abertura)}L${polar(adentro, a + abertura * 0.75)}A${adentro} ${adentro} 0 0 0 ${polar(adentro, a - abertura * 0.75)}z" fill="#36424b" stroke="#eef2f5" stroke-width="1"/>`,
  )
  const tuerca = [0, 60, 120, 180, 240, 300].map((a) => polar(centro * 0.62, a).join(' ')).join('L')
  return `<path d="${borde}z" fill="url(#m-dis)" stroke="#2b343a" stroke-width="1.2"/><circle r="${r - 7.5}" fill="none" stroke="#56626b" stroke-width="1.2"/>${huecos}<circle r="${centro}" fill="url(#m-osc)"/><path d="M${tuerca}z" fill="url(#m-bol)" stroke="#1d2429" stroke-width=".8"/><path d="M0-${r - 6}l-3.5-6h7z" fill="#ffd21f" stroke="#2b343a" stroke-width=".7" transform="translate(0 6)"/>`
}

export const bujia =
  '<path d="M-3-2h6v8h-6z" fill="url(#m-ace)"/><path d="M-5 6H5l2.500 24h-15z" fill="url(#m-cer)" stroke="#7d8890" stroke-width=".7"/><path d="M-5.800 12H5.800M-6.400 17.500H6.400M-7 23H7" stroke="#9aa6af" stroke-width="1.500"/><path d="M-11 30h22v12h-22z" fill="url(#m-ace)" stroke="#2b343a" stroke-width=".7"/><path d="M-4 30v12M5 30v12" stroke="#56626b"/><path d="M-8 42H8v3H-8z" fill="url(#m-bro)"/><path d="M-6.500 45h13v22h-13z" fill="url(#m-ace)"/><path d="M-6.500 48l13 2M-6.500 52l13 2M-6.500 56l13 2M-6.500 60l13 2" stroke="#434c53" stroke-width="1.300"/><path d="M-1.500 67h3v5h-3z" fill="#d79a3f"/><path d="M5 67v9h-7" fill="none" stroke="#56626b" stroke-width="2.200"/>'
