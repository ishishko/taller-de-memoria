import { ajena, type DibujoArmado } from '../armado/dibujo'
import { bujia, bulon, engranaje, resorte } from '../armado/metal'
import { chispa, correr, girar, gota, hamacar, vibrar } from '../../catalogo/movimiento'

const valvula = (color: string, ala: number) =>
  `<path d="M-2.3 8h4.6v50l${ala} 11v5h-${2 * ala + 4.6}v-5l${ala}-11z" fill="url(#m-ace)" stroke="#2b343a" stroke-width=".8"/><path d="M${-ala - 2.3} 69h${2 * ala + 4.6}v5h-${2 * ala + 4.6}z" fill="${color}"/>${resorte(0, 12, 17, 27, 4)}<path d="M-11 4h22v6h-22z" fill="url(#m-osc)"/><path d="M-8-3H8v8H-8z" fill="url(#m-ace)" stroke="#2b343a" stroke-width=".8"/>`

const leva =
  '<path d="M-13 0A13 13 0 0 1 13 0Q12 12 5 20 0 24-5 20-12 12-13 0z" fill="url(#m-osc)" stroke="#1d2429"/><path d="M-9-1A9 9 0 0 1 6-8" stroke="#dfe6ea" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle r="6.5" fill="url(#m-bol)"/><path d="M-1.5-7h3v5h-3z" fill="#1d2429"/>'

// Medidas del mecanismo: centro del cilindro, centro del cigüeñal, radio de giro y largo de la biela.
const CENTRO = 105
const EJE = 277
const RADIO = 28
const LARGO = 95

const AIRE = 7
const HUMO = 7
const GOTAS = 12
const CIRCUITO = 5
const bomba = `<path d="M-13-18H13Q17-18 17-13V13Q17 18 13 18H-13Q-17 18-17 13V-13Q-17-18-13-18z" fill="url(#m-osc)" stroke="#1d2429" stroke-width="1.200"/><path d="M-10 0A11 11 0 1 1 10 0 11 11 0 1 1-10 0z" fill="#8a5208" stroke="#1d2429"/><g data-g="bomba1" transform="translate(0 -7.5)">${girar(0, 0, `<g transform="scale(.42)">${engranaje(22, 8, { centro: 7 })}</g>`, 2)}</g><g data-g="bomba2" transform="translate(0 7.5) rotate(22.5)">${girar(0, 0, `<g transform="scale(.42)">${engranaje(22, 8, { centro: 7 })}</g>`, -2)}</g>${[[-13, -14], [13, -14], [-13, 14], [13, 14]].map(([x, y]) => bulon(x!, y!, 2.2)).join('')}`

const filtro = `<path d="M-9-27H9V-20H-9z" fill="url(#m-ace)" stroke="#1d2429"/><path d="M-15-21H15V19Q15 26 8 26H-8Q-15 26-15 19z" fill="url(#m-azu)" stroke="#1d2429" stroke-width="1.200"/><path d="M-12-16V16M-7-17V20M7-17V20M12-16V16" stroke="#123a63" stroke-width="1.200"/><path d="M-7-10H7V14H-7z" fill="#fff6c9" stroke="#1d2429"/>${gota(-1, -9, 8, '#5a3406')}${gota(1, 2, 6, '#ffc53d')}`

const mango = '<circle cy="-4" r="8" fill="none" stroke="#1d2429" stroke-width="6"/><circle cy="-4" r="8" fill="none" stroke="#ffd21f" stroke-width="3.500"/>'
/** Marcas de mínimo y máximo, con la mancha de aceite entre las dos. */
const marcas = (y: number, ancho: number) =>
  `<path d="M${-ancho / 2} ${y}h${ancho}v30h-${ancho}z" fill="url(#m-ace)" stroke="#1d2429"/><path d="M${-ancho / 2} ${y + 12}h${ancho}v18h-${ancho}z" fill="#a86a10"/><path d="M${-ancho / 2} ${y + 5}h${ancho}M${-ancho / 2} ${y + 24}h${ancho}" stroke="#d8271c" stroke-width="2"/>`
const varilla = `<g transform="rotate(38)">${correr(0, -13, `<g transform="translate(0 -28)">${mango}</g><path d="M-2-20H2V4H-2z" fill="url(#m-ace)" stroke="#1d2429"/>${marcas(4, 9)}`)}<path d="M-6-12H6V2H-6z" fill="url(#m-osc)" stroke="#1d2429"/></g>`
const varillaPuesta = `<path d="M-2 4H2V170H-2z" fill="url(#m-ace)" stroke="#1d2429" stroke-width=".8"/>${marcas(168, 5)}<path d="M-5 14H5V60H-5z" fill="url(#m-osc)" stroke="#1d2429"/>${mango}`

const circulos = (id: string, cantidad: number, r: number, color: string, borde: string) =>
  Array.from({ length: cantidad }, (_, i) => `<circle data-g="${id}${i}" r="${r}" fill="${color}" stroke="${borde}" stroke-width=".8" transform="scale(0)"/>`).join('')

/** Punto de un camino de dos tramos; `t` va de 0 a 1. */
const porCamino = (t: number, [a, b, c]: readonly [readonly [number, number], readonly [number, number], readonly [number, number]]) => {
  const [x, y] = [0, 1].map((e) => (1 - t) ** 2 * a[e]! + 2 * t * (1 - t) * b[e]! + t * t * c[e]!)
  return `translate(${x!.toFixed(1)} ${y!.toFixed(1)})`
}

/** Lo que se ve al andar, según el tiempo del motor: entra aire, explota, sale humo y salpica el aceite. */
function efectos(ciclo: number, techo: number, marcha: number): Record<string, string> {
  const salida: Record<string, string> = {}
  const nada = 'scale(0)'
  for (let i = 0; i < AIRE; i++) {
    const t = ((ciclo + 20 - i * 24 + 720) % 720) / 170
    const dentro = marcha && t > 0 && t < 1
    salida[`aire${i}`] = dentro ? `${porCamino(t, [[6, 47], [70, 40], [68 + i * 12, 128 + (i % 3) * 8]])} scale(${(0.7 + t * 0.6).toFixed(2)})` : nada
  }
  for (let i = 0; i < HUMO; i++) {
    const t = ((ciclo - 560 - i * 24 + 720) % 720) / 330
    salida[`humo${i}`] = marcha && t < 1 ? `${porCamino(t, [[134, 112], [140, 40], [208 - (i % 3) * 8, 44 - t * 70]])} scale(${(0.5 + t * 1.3).toFixed(2)})` : nada
  }
  // La llama llena la cámara y empuja el pistón hacia abajo.
  const fuego = (ciclo - 356) / 190
  const alto = Math.max(8, techo - 114)
  salida.fuego =
    marcha && fuego > 0 && fuego < 1
      ? `translate(${CENTRO} 112) scale(${Math.min(1, 0.35 + fuego * 4).toFixed(2)} ${((alto / 56) * (1 - fuego * 0.25)).toFixed(2)})`
      : nada
  for (let i = 0; i < GOTAS; i++) {
    const t = ((ciclo + i * 211) % 360) / 360
    const lado = i % 2 ? 1 : -1
    const x = CENTRO + lado * (24 + ((i * 17) % 40) + t * 16)
    const y = 332 - (44 + ((i * 23) % 52)) * 4 * t * (1 - t)
    salida[`gota${i}`] = marcha ? `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1.15 - t * 0.4).toFixed(2)})` : nada
  }
  // Del cárter a la bomba y al filtro va oscuro; del filtro para arriba, claro.
  for (let i = 0; i < CIRCUITO; i++) {
    const t = ((ciclo + (i * 720) / CIRCUITO) % 720) / 720
    salida[`sucio${i}`] = marcha ? porCamino(t, [[178, 334], [176, 290], [203, 262]]) : nada
    salida[`limpio${i}`] = marcha ? porCamino(t, [[203, 240], [186, 214], [187, 124]]) : nada
  }
  return salida
}

export const dibujo: DibujoArmado = {
  caja: [0, -14, 220, 382],
  velocidad: 0.42,
  orden: ['tapa', 'carter', 'varilla', 'bomba', 'filtro', 'ciguenal', 'biela', 'piston', 'admision', 'escape', 'bujia', 'levas'],
  piezas: {
    piston: { caja: [-53, -31, 106, 66], d: correr(0, 9, '<path d="M-51-27q0-3 3-3h96q3 0 3 3v54q0 6-6 6H28L20 14h-40l-8 19h-17q-6 0-6-6z" fill="url(#m-alu)" stroke="#56626b"/><path d="M-51-19H51v4H-51zM-51-10.500H51v4H-51zM-51-2H51v4H-51z" fill="#2b343a"/><path d="M-51-18.500H51M-51-10H51M-51-1.500H51" stroke="#aeb8bf" stroke-width="1.2"/><path d="M-34-30q34 7 68 0" fill="#8a959d"/><circle r="12" cy="9" fill="url(#m-osc)"/><circle r="8" cy="9" fill="url(#m-ace)"/><circle r="3.5" cy="9" fill="#2b343a"/>') },
    biela: { caja: [-28, -17, 56, 142], d: hamacar(0, 0, 11, '<path d="M-9 6L-14 76h28L9 6z" fill="url(#m-bie)" stroke="#2b343a"/><path d="M-4 16L-7 70H7L4 16z" fill="#56626b"/><path d="M-4 16L-7 70" stroke="#1d2429" stroke-width="1.5"/><path d="M4 16L7 70" stroke="#dfe6ea" stroke-width="1.2"/><circle r="14" fill="url(#m-bie)" stroke="#2b343a"/><circle r="9" fill="url(#m-bro)"/><circle r="6.5" fill="#434c53"/><path d="M-24 84h9v22h-9zM15 84h9v22h-9z" fill="url(#m-ace)" stroke="#2b343a" stroke-width=".8"/><circle cy="95" r="22" fill="url(#m-bie)" stroke="#2b343a"/><path d="M-24 95h48" stroke="#1d2429" stroke-width="1.6"/><circle cy="95" r="14" fill="url(#m-bro)"/><circle cy="95" r="11" fill="#434c53"/><path d="M-22 106h6v5h-6zM16 106h6v5h-6z" fill="url(#m-bol)"/>') },
    ciguenal: { caja: [-52, -43, 104, 95], d: girar(0, 0, '<path d="M-14-36Q0-46 14-36L24-8Q50-2 49 20 42 50 0 50T-49 20Q-50-2-24-8z" fill="url(#m-cig)" stroke="#1f2d38" stroke-width="1.2"/><path d="M-41 20Q-34 42 0 43T41 20" fill="none" stroke="#dce6ee" stroke-opacity=".45" stroke-width="2.5"/><path d="M-12-32L-21-5M12-32L21-5" stroke="#1f2d38" stroke-opacity=".5" stroke-width="2"/><circle r="17" fill="url(#m-osc)"/><circle r="14" fill="url(#m-ace)"/><circle r="4" fill="#2b343a"/><circle cy="-28" r="11" fill="url(#m-ace)" stroke="#2b343a"/><circle cy="-28" r="2.5" fill="#2b343a"/><circle cx="-28" cy="26" r="4" fill="#2f4252"/><circle cx="28" cy="26" r="4" fill="#2f4252"/>') },
    bujia: { caja: [-14, -4, 28, 84], d: bujia + chispa(0, 74, 10) },
    admision: { caja: [-18, -6, 36, 84], d: correr(0, 6, valvula('#3d8fc4', 12)) },
    escape: { caja: [-18, -6, 36, 84], d: correr(0, 6, valvula('#b5532a', 10)) },
    levas: { caja: [-58, -16, 116, 44], d: `<path d="M-33-3h66v6h-66z" fill="url(#m-aceV)"/><g data-g="leva1" transform="translate(-33 0)">${girar(0, 0, leva)}</g><g data-g="leva2" transform="translate(33 0)">${girar(0, 0, leva)}</g>` },
    carter: { caja: [-102, -3, 204, 50], d: '<path d="M-101 0h202v9h-202z" fill="url(#m-osc)"/><path d="M-94 9H94L86 36q-2 8-12 8h-148q-10 0-12-8z" fill="url(#m-aceV)" stroke="#2b343a"/><path d="M-86 17H86L79 34q-2 4-8 4H-71q-6 0-8-4z" fill="url(#m-oil)"/>'+'<g data-g="ola">'+correr(8, 0, '<path d="M-74 18q9-6 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0" fill="none" stroke="#ffe3a0" stroke-width="3.500" stroke-linecap="round"/><path d="M-50 27h22M-6 30h26M40 26h18" stroke="#ffcf6b" stroke-width="2" stroke-linecap="round"/>')+'</g>'+gota(-20, 0, 8)+gota(30, -4, 12)+'<path d="M-60 40v4M-30 40v4M30 40v4M60 40v4" stroke="#39434a" stroke-width="3"/>'+[-92,-46,0,46,92].map(x=>bulon(x,4.5,3.4)).join('') },
    tapa: { caja: [-80, -14, 160, 58], d: vibrar('<path d="M-22-14h44v8h-44z" fill="url(#m-rojV)" stroke="#1d2429"/><path d="M-77 42V12Q-77-7-59-7H59Q77-7 77 12V42z" fill="url(#m-oscV)" stroke="#1d2429" stroke-width="2"/><path d="M-69 42V14Q-69 0-57 0H57Q69 0 69 14V42z" fill="url(#m-int)"/><path d="M-50-3H50" stroke="#dfe6ea" stroke-width="2" opacity=".6"/>' + [-73, 73].map((x) => bulon(x, 36, 3.2)).join('')) },
    bomba: { caja: [-19, -21, 38, 42], d: bomba },
    filtro: { caja: [-18, -28, 36, 56], d: filtro },
    varilla: { caja: [-30, -40, 60, 80], d: varilla },
    radiador: ajena('radiador'),
    fusible: ajena('fusible'),
    espiral: ajena('espiral'),
    freno: ajena('disco'),
    turbo: ajena('turbo'),
    correa: ajena('correa'),
  },
  enSitio: { varilla: varillaPuesta },
  lugares: { bomba: [156, 276, 38, 42], filtro: [184, 219, 36, 56], varilla: [-2, 126, 36, 190], tapa: [28, -8, 154, 46], levas: [42, -5, 126, 40], admision: [54, 37, 34, 74], bujia: [89, 31, 32, 80], escape: [122, 37, 34, 74], piston: [52, 124, 106, 62], biela: [76, 190, 58, 42], ciguenal: [46, 236, 118, 80], carter: [6, 319, 198, 44] },
  donde: { bomba: 'abajo a la derecha', filtro: 'afuera, a la derecha', varilla: 'a la izquierda', tapa: 'arriba de todo', levas: 'arriba, sobre las válvulas', admision: 'arriba a la izquierda', bujia: 'arriba en el centro', escape: 'arriba a la derecha', piston: 'adentro del cilindro', biela: 'en el medio', ciguenal: 'abajo en el centro', carter: 'abajo de todo' },
  // El pistón, la biela y las válvulas salen del ángulo del cigüeñal: así las piezas nunca se separan.
  pose(grados, marcha) {
    const a = (grados * Math.PI) / 180
    const munon = { x: CENTRO + RADIO * Math.sin(a), y: EJE - RADIO * Math.cos(a) }
    const perno = munon.y - Math.sqrt(LARGO ** 2 - (munon.x - CENTRO) ** 2)
    const ciclo = ((grados % 720) + 720) % 720
    const alza = (punto: number) => {
      const distancia = Math.abs(((ciclo - punto + 1080) % 720) - 360)
      return distancia < 95 ? 8 * Math.cos(((distancia / 95) * Math.PI) / 2) : 0
    }
    const inclinacion = (-Math.atan2(munon.x - CENTRO, munon.y - perno) * 180) / Math.PI
    return {
      mover: {
        ciguenal: `translate(${CENTRO} ${EJE}) rotate(${grados})`,
        biela: `translate(${CENTRO} ${perno}) rotate(${inclinacion})`,
        piston: `translate(${CENTRO} ${perno - 9})`,
        admision: `translate(72 ${39 + alza(90)})`,
        escape: `translate(138 ${39 + alza(630)})`,
        bujia: `translate(${CENTRO} 34)`,
        levas: `translate(${CENTRO} 21)`,
        leva1: `translate(-33 0) rotate(${(ciclo - 90) / 2})`,
        leva2: `translate(33 0) rotate(${(ciclo - 630) / 2})`,
        carter: `translate(${CENTRO} 318)`,
        tapa: `translate(${CENTRO} 0)`,
        bomba: `translate(175 298)`,
        bomba1: `translate(0 -7.5) rotate(${marcha ? grados : 0})`,
        bomba2: `translate(0 7.5) rotate(${marcha ? 22.5 - grados : 22.5})`,
        filtro: 'translate(203 251)',
        varilla: 'translate(12 140)',
        // El aceite se mece a la mitad que el motor.
        ola: `translate(${marcha ? (7 * Math.sin(a / 2)).toFixed(1) : 0} 0)`,
        ...efectos(ciclo, perno - 40, marcha),
      },
      chispa: marcha > 0 && ciclo > 352 && ciclo < 415,
    }
  },
  fondo: `<path d="M20 40H190V114H20z" fill="url(#m-cor)" stroke="#2b343a" stroke-width="1.5"/><path d="M14 58Q58 52 64 102H84Q80 64 72 58 50 34 14 38z" fill="url(#m-agu)" stroke="#2b343a"/><path d="M196 58Q152 52 146 102H126Q130 64 138 58 160 34 196 38z" fill="#8a6a55" stroke="#2b343a"/><path d="M14 48h22m-7-6l8 6-8 6" stroke="#0b4f7a" stroke-width="3" fill="none"/><path d="M172 48h22m-7-6l8 6-8 6" stroke="#fff" stroke-width="3" fill="none"/><path d="M69 40h6v62h-6zM135 40h6v62h-6z" fill="#dfe5e9"/><path d="M97 40h16v66H97z" fill="#39434a"/><path d="M53 114Q58 101 74 101H136Q152 101 157 114z" fill="url(#m-int)"/>
<path d="M14 114H196v7H14z" fill="url(#m-bro)" stroke="#2b343a" stroke-width=".8"/><path d="M53 113h104v9H53z" fill="#dbe2e7"/>
<path d="M18 121H53V212Q20 236 20 277V318H6V277Q6 234 18 214zM192 121H157V212Q190 236 190 277V318H204V277Q204 234 192 214z" fill="url(#m-cor)" stroke="#2b343a" stroke-width="1.5"/><path d="M29 130H43V196Q29 206 29 200zM181 130H167V196Q181 206 181 200z" fill="url(#m-agu)" stroke="#2b343a"/>
<path d="M53 121H157V212Q190 236 190 277V318H20V277Q20 236 53 212z" fill="url(#m-int)"/><path d="M53 121V212M157 121V212" stroke="#fff" stroke-width="2"/><path d="M20 318h170v34H20z" fill="#b9c4cc"/><g data-g="fuego" transform="scale(0)"><path d="M-52 0H52V58H-52z" fill="#ffd98a"/><path d="M-50 0H50Q54 26 38 40 34 32 28 48 18 42 12 60 4 48-6 58-14 44-22 50-30 36-40 42-54 24-50 0z" fill="#e8481c"/><path d="M-40 0H40Q42 20 28 30 20 26 14 42 4 34-4 44-12 30-20 36-42 22-40 0z" fill="#ff9a1f"/><path d="M-26 0H26Q28 14 14 20 6 18 0 30-8 18-16 20-28 12-26 0z" fill="#fff3a6"/></g><path d="M178 318V300M190 268Q186 262 197 262M203 232Q186 214 187 124" fill="none" stroke="#3a1710" stroke-width="7" stroke-linecap="round"/>${circulos('sucio', CIRCUITO, 3, '#5a3406', '#1d2429')}${circulos('limpio', CIRCUITO, 3, '#ffc53d', '#7a4a06')}${circulos('aire', AIRE, 7, '#6cc4f5', '#1f6fa3')}${circulos('humo', HUMO, 8, '#7c8083', '#5a5f63')}${circulos('gota', GOTAS, 5, '#e0961c', '#7a4a06')}<path data-g="chispa" d="M105 104l6 8 11-3-6 9 8 8-12-1-3 9-7-8-10 4 3-10-9-6 11-2z" fill="#ffd21f" stroke="#ff8a00" opacity="0"/>`,
}
