import { ajena, type DibujoArmado } from '../armado/dibujo'
import { anillo, bulon, engranaje } from '../armado/metal'
import { avanzar, girar, hamacar, vibrar } from '../../catalogo/movimiento'

/** Ruedas por las que pasa la correa, en orden: x, y, radio y de qué lado la toca (1 por dentro, -1 por fuera). */
type Rueda = readonly [x: number, y: number, radio: number, lado: 1 | -1]
type Punto = readonly [number, number]
const ruedas: readonly Rueda[] = [
  [105, 62, 46, 1],
  [147, 126, 12, 1],
  [140, 182, 23, 1],
  [105, 282, 23, 1],
  [59, 188, 18, -1],
]

function tangente(a: Rueda, b: Rueda): [Punto, Punto] {
  const [ra, rb] = [a[2] * a[3], b[2] * b[3]]
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const angulo = Math.atan2(dy, dx) - Math.acos((ra - rb) / Math.hypot(dx, dy))
  const [c, s] = [Math.cos(angulo), Math.sin(angulo)]
  return [
    [a[0] + c * ra, a[1] + s * ra],
    [b[0] + c * rb, b[1] + s * rb],
  ]
}

/** Camino de la correa: un tramo recto entre ruedas y un arco alrededor de cada una. */
function recorrido(): string {
  const siguiente = (i: number) => (i + 1) % ruedas.length
  const tramos = ruedas.map((rueda, i) => tangente(rueda, ruedas[siguiente(i)]!))
  const texto = (punto: Punto) => punto.map((v) => v.toFixed(1)).join(' ')
  return tramos
    .map(([desde, hasta], i) => {
      const [x, y, r, lado] = ruedas[siguiente(i)]!
      const sale = tramos[siguiente(i)]![0]
      const angulo = (p: Punto) => Math.atan2(p[1] - y, p[0] - x)
      const giro = ((angulo(sale) - angulo(hasta)) * lado + 4 * Math.PI) % (2 * Math.PI)
      return `${i ? 'L' : 'M'}${texto(desde)}L${texto(hasta)}A${r} ${r} 0 ${giro > Math.PI ? 1 : 0} ${lado > 0 ? 1 : 0} ${texto(sale)}`
    })
    .join('')
}

const correa = (d: string) =>
  `<path d="${d}" fill="none" stroke="#0f1316" stroke-width="10" stroke-linejoin="round"/><path data-g="dientes" d="${d}" fill="none" stroke="#7d8992" stroke-width="6" stroke-dasharray="3.2 3.8">${avanzar(70)}</path><path d="${d}" fill="none" stroke="#2b343a" stroke-width="2"/>`
const correaLisa = (d: string) =>
  `<path d="${d}" fill="none" stroke="#0f1316" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#56626b" stroke-width="6"/><path d="${d}" fill="none" stroke="#14181b" stroke-width="3.5"/><path d="${d}" fill="none" stroke="#56626b" stroke-width="1"/>`
const suelta = 'M0-38C20-38 24-24 20-8S12 14 14 26-4 42-12 30-8 10-18-6-20-38 0-38z'

const tornillos: readonly Punto[] = [[44, 20], [166, 20], [30, 140], [180, 140], [30, 294], [180, 294], [42, 112], [168, 112], [56, 308], [154, 308]]

export const dibujo: DibujoArmado = {
  caja: [0, 0, 210, 330],
  velocidad: 0.3,
  orden: ['grande', 'bomba', 'chico', 'tensor', 'rodillo', 'correa'],
  piezas: {
    grande: { caja: [-48, -48, 96, 96], d: girar(0, 0, engranaje(46,40,{rayos:5,centro:13})) },
    chico: { caja: [-25, -25, 50, 50], d: girar(0, 0, engranaje(23,20,{centro:10})) },
    bomba: { caja: [-25, -25, 50, 50], d: girar(0, 0, `<circle r="23" fill="url(#m-dis)" stroke="#2b343a" stroke-width="1.2"/><circle r="19" fill="url(#m-agu)" stroke="#39434a"/>${anillo(6,a=>`<path d="M0-5Q9-9 7-18" transform="rotate(${a})" stroke="#2f5f7a" stroke-width="3.5" fill="none"/>`)}<circle r="7" fill="url(#m-bol)" stroke="#2b343a"/>`, 2) },
    tensor: { caja: [-22, -22, 44, 56], d: hamacar(0, 27, 14, `<path d="M-6 0L-9 30q0 4 9 4t9-4L6 0z" fill="url(#m-osc)"/>${bulon(0,27,4)}<circle r="18" fill="url(#m-ace)" stroke="#2b343a" stroke-width="1.2"/><circle r="13" fill="url(#m-osc)"/><circle r="9" fill="url(#m-ace)"/>${bulon(0,0,5)}`) },
    rodillo: { caja: [-16, -16, 32, 32], d: girar(0, 0, `<circle r="12" fill="url(#m-ace)" stroke="#2b343a" stroke-width="1.2"/><circle r="8.5" fill="url(#m-osc)"/>${bulon(0,0,5)}`, 3) },
    correa: { caja: [-28, -45, 56, 88], d: correa(suelta) },
    lisa: { caja: [-28, -45, 56, 88], d: vibrar(correaLisa(suelta)) },
    bujia: ajena('bujia'),
    filtro: ajena('filtro'),
    freno: ajena('disco'),
    espiral: ajena('espiral'),
    caja: ajena('engranaje'),
  },
  enSitio: { correa: correa(recorrido()) },
  lugares: { grande: [54, 11, 102, 102], chico: [76, 254, 58, 58], bomba: [115, 156, 52, 52], rodillo: [129, 110, 36, 34], tensor: [36, 166, 42, 58], correa: [80, 118, 34, 132] },
  donde: { grande: 'arriba', chico: 'abajo', bomba: 'a la derecha', rodillo: 'a la derecha, arriba de la bomba', tensor: 'a la izquierda', correa: 'en el medio' },
  pose: (grados) => ({
    mover: {
      // La rueda de las levas gira a la mitad que el cigüeñal, como en un motor de verdad.
      grande: `translate(105 62) rotate(${grados / 2})`,
      chico: `translate(105 282) rotate(${grados})`,
      bomba: `translate(140 182) rotate(${grados})`,
      tensor: 'translate(59 188)',
      rodillo: `translate(147 126) rotate(${grados})`,
      correa: '',
    },
    dientes: (-grados * 23 * Math.PI) / 180,
  }),
  fondo:
    `<path d="M44 4H166Q176 4 176 14V112L194 132V300L178 326H32L16 300V132L34 112V14Q34 4 44 4z" fill="url(#m-blo)" stroke="#1f2d38" stroke-width="2.5"/><path d="M50 12H160Q167 12 167 19V116L185 136V296L173 317H37L25 296V136L43 116V19Q43 12 50 12z" fill="#4a5a66" stroke="#9fb0bc" stroke-width="1.5"/><path d="M34 124H176" stroke="#1f2d38" stroke-width="3"/><path d="M34 126.500H176" stroke="#9fb0bc"/><path d="M60 240h30M60 248h30M60 256h20M152 232h22M152 240h22" stroke="#3a4852" stroke-width="3"/><circle cx="105" cy="62" r="24" fill="#33414b"/><circle cx="105" cy="62" r="11" fill="url(#m-ace)"/><circle cx="105" cy="282" r="20" fill="#33414b"/><circle cx="105" cy="282" r="11" fill="url(#m-ace)"/><circle cx="140" cy="182" r="27" fill="#33414b"/><circle cx="140" cy="182" r="6" fill="url(#m-ace)"/><circle cx="59" cy="188" r="6" fill="url(#m-ace)"/>` +
    tornillos.map(([x, y]) => bulon(x, y, 4.5)).join(''),
}
