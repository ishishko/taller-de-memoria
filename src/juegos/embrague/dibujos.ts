import { ajena, type DibujoArmado } from '../armado/dibujo'
import { anillo, bujia, bulon, polar } from '../armado/metal'
import { chispa, correr, girar, hamacar, vibrar } from '../../catalogo/movimiento'

/** Cada disco visto de frente, centrado en 0,0. */
const caras = {
  volante:`<circle r="82" fill="none" stroke="#39434a" stroke-width="8" stroke-dasharray="4.3 4.290"/><circle r="79" fill="url(#m-dis)" stroke="#2b343a" stroke-width="1.5"/><circle r="66" fill="#cfd6db" stroke="#7d8890"/><circle r="58" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><circle r="50" fill="none" stroke="#98a3ab" stroke-width="1.5"/><circle r="40" fill="url(#m-osc)"/>${anillo(6,a=>bulon(...polar(28, a), 5.5))}${anillo(6,a=>{const[x,y]=polar(73,a+30);return`<circle cx="${x}" cy="${y}" r="3.5" fill="#2b343a"/>`})}<circle r="13" fill="#1d2429"/>`,
disco:`<circle r="66" fill="#7a5a41" stroke="#2b211a" stroke-width="1.5"/>${anillo(16,a=>`<path d="M44 0H66" transform="rotate(${a})" stroke="#3b2a1e" stroke-width="3"/><circle cx="${polar(55,a+11)[0]}" cy="${polar(55,a+11)[1]}" r="2.8" fill="url(#m-bro)"/>`)}<circle r="43" fill="url(#m-dis)" stroke="#2b343a"/>${anillo(4,a=>`<g transform="rotate(${a}) translate(27 0)"><rect x="-6.5" y="-13" width="13" height="26" rx="4" fill="#2b343a"/>${vibrar('<rect x="-4.5" y="-11" width="9" height="22" rx="3" fill="#ffc53d"/><path d="M-4.5-6l9 3M-4.5-1l9 3M-4.5 4l9 3" stroke="#6d4310" stroke-width="2"/>', 5)}</g>`)}<circle r="14" fill="url(#m-osc)"/><circle r="9" fill="#1d2429" stroke="#c9d2d8" stroke-width="3" stroke-dasharray="2.5 2.2"/>`,
plato:`<circle r="76" fill="url(#m-tap)" stroke="#1d2429" stroke-width="2"/>${anillo(6,a=>bulon(...polar(69, a), 5))}${anillo(6,a=>{const[x,y]=polar(66,a+30);return`<circle cx="${x}" cy="${y}" r="6" fill="#1d2429"/>`})}<circle r="54" fill="#1d2429"/><circle r="51" fill="url(#m-dis)"/>${anillo(18,a=>`<path d="M17 0H45" transform="rotate(${a})" stroke="#2b343a" stroke-width="2.8"/><circle cx="${polar(45,a)[0]}" cy="${polar(45,a)[1]}" r="2.6" fill="#2b343a"/>`)}<circle r="17" fill="#1d2429"/>`,
crapodina:`<circle r="31" fill="url(#m-ace)" stroke="#2b343a" stroke-width="1.5"/><circle r="25" fill="#39434a"/>${anillo(10,a=>`<circle cx="${polar(20.5,a)[0]}" cy="${polar(20.5,a)[1]}" r="4.8" fill="url(#m-bol)"/>`)}<circle r="15.5" fill="url(#m-ace)"/><circle r="10" fill="#1d2429"/>`,
}

/** Cuánto se achica el ancho de un disco visto casi de costado. */
const ESCORZO = 0.3
const deCostado = (id: keyof typeof caras, r: number, espesor: number, metal: string, vueltas = 0) =>
  `<path d="M0-${r}H-${espesor}A${r * ESCORZO} ${r} 0 0 0-${espesor} ${r}H0z" fill="url(#m-${metal}V)" stroke="#1d2429" stroke-width="1.2"/><g transform="scale(${ESCORZO} 1)"><g data-g="giro">${vueltas ? girar(0, 0, caras[id], vueltas) : caras[id]}</g></g><ellipse rx="${r * ESCORZO}" ry="${r}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`

/** Campana que cubre el embrague, abierta hacia el motor: se ve el borde con sus bulones y el agujero del eje. */
const carcasa = `<path d="M0-88H10Q22-86 30-52L40-36V36L30 52Q22 86 10 88H0z" fill="url(#m-aluV)" stroke="#1d2429" stroke-width="1.5"/><path d="M14-70Q24-60 30-40M12 74Q22 62 30 42M18-22H37M18 22H37" stroke="#56626b" stroke-width="3" fill="none"/><ellipse rx="26" ry="88" fill="url(#m-alu)" stroke="#1d2429" stroke-width="1.5"/><ellipse rx="20" ry="74" fill="#39434a" stroke="#1d2429"/><ellipse cx="4" rx="12" ry="48" fill="#56626b"/><ellipse cx="7" rx="6" ry="20" fill="#1d2429"/>${anillo(8, (a) => bulon(+(polar(23, a + 22)[0]).toFixed(1), polar(81, a + 22)[1], 3.6))}`

/** Lugar de cada pieza sobre el eje: separada para armar y junta cuando anda. */
const separada: Record<string, number> = { volante: 44, disco: 96, plato: 154, crapodina: 198, horquilla: 228, carcasa: 282 }
const junta: Record<string, number> = { volante: 44, disco: 66, plato: 96, crapodina: 130, horquilla: 162, carcasa: 270 }

export const dibujo: DibujoArmado = {
  caja: [0, 0, 370, 200],
  ancho: true,
  velocidad: 0.34,
  orden: ['carcasa', 'horquilla', 'volante', 'disco', 'plato', 'crapodina'],
  piezas: {
    carcasa: { caja: [-30, -92, 74, 184], d: vibrar(carcasa) },
    volante: { caja: [-41, -88, 68, 176], d: deCostado('volante',82,14,'osc', 1) },
    disco: { caja: [-28, -70, 50, 140], d: deCostado('disco',66,6,'bro') },
    plato: { caja: [-43, -80, 68, 160], d: correr(0, 9, deCostado('plato',76,18,'osc')) },
    crapodina: { caja: [-24, -34, 36, 68], d: deCostado('crapodina',31,12,'ace', 4) },
    horquilla: { caja: [-20, -34, 40, 130], d: hamacar(0, 82, -10, '<path d="M-15-24Q-19 14-6 24L-7 78Q-7 92 0 92T7 78L6 24Q19 14 15-24L8-27Q11 6 0 12-11 6-8-27z" fill="url(#m-osc)" stroke="#1d2429" stroke-width="1.2"/><path d="M-12-20Q-14 12-2 22L-3 76" stroke="#c9d2d8" stroke-width="2" fill="none" opacity=".7"/><circle cy="44" r="6" fill="url(#m-bol)" stroke="#1d2429"/><circle cy="82" r="4" fill="#dfe6ea" stroke="#1d2429"/>') },
    bujia: { caja: [-14, -4, 28, 84], d: bujia + chispa(0, 74, 9) },
    espiral: ajena('espiral'),
    freno: ajena('disco'),
    filtro: ajena('filtro'),
    piston: ajena('piston'),
    correa: ajena('correa'),
  },
  lugares: { volante: [8, 12, 54, 176], disco: [66, 30, 48, 140], plato: [118, 20, 54, 160], crapodina: [175, 62, 34, 76], horquilla: [212, 68, 34, 126], carcasa: [254, 10, 62, 180] },
  donde: { volante: 'primero', disco: 'segundo', plato: 'tercero', crapodina: 'cuarto', horquilla: 'quinto', carcasa: 'contra la caja' },
  pose(grados, marcha) {
    const mover = Object.fromEntries(
      Object.entries(separada).map(([id, x]) => [
        id,
        `translate(${x + (junta[id]! - x) * marcha} ${id === 'horquilla' ? 104 : 100})`,
      ]),
    )
    return { mover: { ...mover, giro: `rotate(${grados})` } }
  },
  fondo: `<g transform="translate(-38 0)"><path d="M-4 14H30Q40 14 40 24V176Q40 186 30 186H-4z" fill="url(#m-blo)" stroke="#1f2d38" stroke-width="2"/><path d="M4 30h22M4 42h22M4 54h22M4 146h22M4 158h22M4 170h22" stroke="#33414b" stroke-width="4"/>${[[32,24],[32,176]].map(([x, y]) => bulon(x!, y!, 4)).join('')}<path d="M30 78h20v44H30z" fill="url(#m-aceV)"/><ellipse cx="50" cy="100" rx="8" ry="22" fill="url(#m-dis)" stroke="#2b343a"/></g>
<path d="M0 93H330v14H0z" fill="url(#m-aceV)" stroke="#2b343a"/><path d="M72 96h150M72 100h150M72 104h150" stroke="#56626b"/><g transform="translate(40 0)"><path d="M334 34H306Q292 36 290 56V144Q292 164 306 166H334z" fill="url(#m-blo)" stroke="#1f2d38" stroke-width="2"/><path d="M306 52h26M306 66h26M306 134h26M306 148h26" stroke="#33414b" stroke-width="4"/><ellipse cx="292" cy="100" rx="7" ry="24" fill="url(#m-osc)"/></g>`,
  // Volante de frente: la marca amarilla gira con él y la roja queda fija.
  marcas: {
    caja: [-100, -112, 200, 212],
    fondo: `<path d="M-96 100V-40Q-90-106 0-108 90-106 96-40V100z" fill="url(#m-blo)" stroke="#1f2d38" stroke-width="2"/><circle r="88" fill="#26323a"/>`,
    gira: `${caras.volante}<path d="M-5-80H5V-60H-5z" fill="#ffd21f" stroke="#1d2429"/>`,
    frente: `<path d="M-26-106h52v22q-26-6-52 0z" fill="url(#m-blo)" stroke="#1f2d38"/><path d="M-11-104H11L0-81z" fill="#e02d1f" stroke="#fff" stroke-width="2"/><path d="M-60-40Q-30-70 10-66" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".3"/>`,
  },
}
