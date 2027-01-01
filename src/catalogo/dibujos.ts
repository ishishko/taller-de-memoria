import { anillo, bujia, bulon, engranaje, polar } from '../juegos/armado/metal'
import { avanzar, chispa, correr, destellar, estirar, girar, gota, hamacar, humo, vibrar } from './movimiento'

// CAT-02: dibujos propios, a color, en una caja de 100×100. Los metales salen de metal.ts; no llevan estilos ni
// identificadores. CAT-03: cada uno lleva su movimiento básico, con las piezas de movimiento.ts.

const TINTA = '#1d2429'
/** Forma con borde oscuro; `tono` es un metal (`ace`, `rojV`) o un color. */
const f = (d: string, tono: string, borde = 2) =>
  `<path d="${d}" fill="${tono.startsWith('#') ? tono : `url(#m-${tono})`}" fill-rule="evenodd"${borde ? ` stroke="${TINTA}" stroke-width="${borde}" stroke-linejoin="round"` : ''}/>`
/** Trazo sin relleno, para brillos, ranuras y caños. */
const t = (d: string, color: string, ancho = 2.5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`
const o = (x: number, y: number, r: number, tono: string, borde = 2) =>
  f(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, tono, borde)
const mover = (como: string, ...partes: string[]) => `<g transform="${como}">${partes.join('')}</g>`
const tubo = (d: string, color: string, luz: string, ancho: number) =>
  t(d, TINTA, ancho + 4) + t(d, color, ancho) + t(d, luz, ancho * 0.28)

const polarEn = (centro: number, r: number, grados: number): [number, number] => {
  const [x, y] = polar(r, grados)
  return [centro + x, centro + y]
}

const rueda = (x: number, r = 8.5) =>
  girar(x, 78, o(x, 78, r, '#15191c', 0) + o(x, 78, r * 0.62, 'dis', 1) + t(`M${x - 4} 78h8M${x} 74v8`, '#2b343a', 1.6), 2)
/** Camión sin marca, hacia la derecha: cambia la caja de atrás y el color de la cabina. */
const camion = (color: string, atras: string, ejes = [19, 38]) =>
  humo(64, 36, -6, -18) +
  atras +
  f('M1 69h97v6H1z', 'oscV', 1.5) +
  f('M66 72V41q0-3 3-3h14q5 0 7 5l5 12q3 1 3 5v12z', color) +
  f('M79 42h4q3 0 4.500 4l3.500 9H79z', 'agu', 1.5) +
  f('M70 42h6v13h-6z', 'agu', 1.5) +
  t('M70 60h5', TINTA, 2) +
  f('M93 62h5v5h-5z', '#ffe98a', 1.2) +
  ejes.map((x) => rueda(x)).join('') +
  rueda(82)

export const dibujos = {
  // Herramientas
  pinza: 
    hamacar(50, 44, -9, tubo('M54 48Q75 62 71 92', '#c8281e', '#ff9c8d', 9) + f('M58 53L34 35Q33 13 48 5l1 27z', 'ace') + t('M45 14v3M44 20v3', '#39434a', 2)) +
    hamacar(50, 44, 9, tubo('M46 48Q25 62 29 92', '#c8281e', '#ff9c8d', 9) + f('M42 53l24-18Q67 13 52 5l-1 27z', 'alu') + t('M55 14v3M56 20v3', '#39434a', 2)) +
    o(50, 44, 8, 'bol'),
  martillo: hamacar(50, 90, 16,f('M43 34h14l4 58q-11 6-22 0z', 'mad') +
    t('M46 60l-1 26', '#f0bd86', 2) +
    f('M28 15h36q18 0 25 19-13-9-26-5v9H37v-9h-9z', 'aceV') +
    f('M12 11h13q4 0 4 4v18q0 4-4 4H12q-3-13 0-26z', 'oscV')),
  llave: hamacar(50, 50, -18, mover(
    'rotate(32 50 50)',
    f('M43 34h14v36H43z', 'ace'),
    t('M50 40v24', '#56626b', 3),
    f('M37 3a21 21 0 1 0 26 0v19l-13 8-13-8z', 'alu'),
    f('M50 66a15 15 0 1 1 0 30 15 15 0 0 1 0-30zm0 7.500l-6.500 3.800v7.400l6.500 3.800 6.500-3.800v-7.400z', 'alu'),
  )),
  serrucho: correr(-6, 3, mover(
    'translate(1 4) scale(.94) rotate(-24 50 50)',
    f(
      `M2 42L66 30v36${Array.from({ length: 10 }, (_, i) => `L${62.8 - i * 6.4} ${(70.5 - i * 1.6).toFixed(1)}L${59.6 - i * 6.4} ${(64.5 - i * 1.6).toFixed(1)}`).join('')}z`,
      'aluV',
    ),
    f('M62 25h17q17 0 18 17l1 23q0 11-11 11H73q-11 0-11-11zm13 15v20q0 4 4 4h3q4 0 4-4V47q0-7-7-7z', 'mad'),
    bulon(68, 36, 3.5),
    bulon(68, 64, 3.5),
  )),
  linterna: mover(
    'translate(-2 6) scale(.92) rotate(-20 46 52)',
    f('M76 36l24-12v56L76 68z', '#ffe77a', 0),
    destellar(f('M76 36l34-20v72L76 68z', '#fff6c9', 0)),
    f('M4 42h46v20H4q-4-10 0-20z', 'negV'),
    t('M12 44v16M19 44v16M26 44v16M33 44v16', '#0e1113', 2),
    f('M48 42l20-12v44L48 62z', 'rojV'),
    f('M68 28h8v48h-8z', 'aluV'),
    f('M36 37h9v6h-9z', '#d8271c', 1.5),
  ),
  embudo:
    f('M10 22h80L61 60v24l-20 11V60z', 'roj') +
    f('M50 11c24 0 43 5 43 11s-19 11-43 11S7 28 7 22s19-11 43-11z', 'rojV') +
    f('M50 16c18 0 33 3 33 7s-15 7-33 7-33-3-33-7 15-7 33-7z', '#5c0c07', 0) +
    t('M28 36l18 24', '#ffb3a8', 3) +
    f('M88 20q12 2 8 12-3 6-9 4l2-5q4 0 3-4-1-2-5-3z', 'rojV', 1.5) +
    gota(49, 84, 16),
  barreta: hamacar(84, 42, 8,tubo('M18 88L62 28q9-12 20-5 8 6 3 15', '#2f6fb0', '#8fc0ec', 10) +
    f('M10 99l4-17 12 9z', 'ace') +
    f('M77 34l15 6-7 13q-2-5-8-5z', 'ace') +
    t('M84 42l-3 8', '#1d2429', 2)),
  francesa: mover(
    'rotate(34 50 50)',
    f('M42 42h16l3 46q0 9-11 9t-11-9zm8 40a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'ace'),
    t('M50 50v26', '#56626b', 4),
    f('M30 30V10q0-7 8-8v20h10V46q-18 0-18-16z', 'alu'),
    correr(6, 0, f('M50 22V9l13-5q9 4 9 18 0 22-22 24z', 'ace')),
    f('M50 30h13v8H50z', 'broV', 1.5),
    correr(2, 0, t('M53 30v8M56.500 30v8M60 30v8', '#6d4310', 1.5)),
  ),
  tenaza: 
    hamacar(50, 47, -8, tubo('M55 50l15 44', '#2f6fb0', '#8fc0ec', 9) + f('M58 54L42 50Q14 42 16 24 18 6 47 5v11Q31 18 31 27q0 9 14 12l18 8z', 'ace')) +
    hamacar(50, 47, 8, tubo('M45 50L30 94', '#2f6fb0', '#8fc0ec', 9) + f('M42 54l16-4q28-8 26-26Q82 6 53 5v11q16 2 16 11 0 9-14 12l-18 8z', 'alu')) +
    o(50, 47, 7.5, 'bol'),
  prensa:
    f('M12 14h58q10 0 10 10v10H60v-4H32v46h28v-4h20v14q0 10-10 10H12z', 'rojV') +
    t('M18 21h44M18 21v68', '#ffb3a8', 3) +
    correr(
      0,
      9,
      f('M65 34h10v22H65z', 'ace') +
        t('M65 40l10 3M65 46l10 3', '#39434a', 1.8) +
        f('M58 55h24v8H58z', 'aceV') +
        f('M66 6h8v9h-8z', 'ace') +
        tubo('M52 5h36', '#9aa6af', '#f2f6f8', 5),
    ),
  metro: 
    correr(-20, 0, f('M50 68h48v12H50z', '#fff6c9') + t('M72 69v5M78 69v8M84 69v5M90 69v8', '#1d2429', 1.8) + f('M95 64h4v20h-4z', 'ace', 1.5)) +
    f('M8 20h44q34 0 34 36v24H8z', 'ama') +
    o(44, 50, 21, 'oscV') +
    girar(44, 50, o(44, 50, 14, '#ffd21f') + t('M36 50h16M44 42v16', '#1d2429', 3.5), -1),
  aceitera:
    tubo('M50 44L86 12', '#a9b4bc', '#fff', 5) +
    f('M34 44h28l16 44q0 5-5 5H23q-5 0-5-5z', 'rojV') +
    f('M18 82h60l2 6q0 6-6 6H22q-6 0-6-6z', 'broV') +
    f('M36 34h22v10H36z', 'bro') +
    hamacar(34, 48, -12, tubo('M34 50Q8 48 10 66q2 14 14 13', '#d79a3f', '#ffdf9a', 5)) +
    t('M40 52l-9 26', '#ffb3a8', 3.5) +
    gota(88, 14, 62),

  criquet:
    f('M10 84h80v10H10z', 'rojV') +
    hamacar(24, 84, -7, tubo('M24 84L78 52', '#c8281e', '#ff9c8d', 9) + f('M66 36h26v9H66z', 'aceV') + f('M74 44h10v12H74z', 'ace')) +
    hamacar(24, 84, 9, tubo('M24 84L4 30', '#9aa6af', '#f2f6f8', 6)) +
    o(24, 84, 8, 'bol') +
    o(80, 94, 5, 'osc'),
  taladro:
    f('M70 24h12v14H70z', 'aceV') +
    f('M8 16h56q8 0 8 8v14q0 8-8 8H8q-4-15 0-30z', 'amaV') +
    f('M20 44h24l-5 40H16z', 'neg') +
    f('M10 80h36v14H10z', 'negV') +
    f('M42 48h8v12h-8z', '#d8271c', 1.5) +
    t('M14 24v14M21 24v14M28 24v14', '#946200', 3) +
    f('M82 28h14l4 3-4 3H82z', 'aceV') +
    vibrar(t('M85 28l4 6M91 28l4 6', '#39434a', 1.8), 3),
  tijera:
    hamacar(50, 52, -10, f('M46 54L66 4q8 4 4 14L56 58z', 'ace') + f('M44 54l8 6-8 12q6 20-10 23-16 0-14-15 2-12 17-10zm-12 22q-5 0-5 6t7 6q5-1 5-7-1-5-7-5z', 'roj')) +
    hamacar(50, 52, 10, f('M54 54L34 4q-8 4-4 14l14 40z', 'alu') + f('M56 54l-8 6 8 12q-6 20 10 23 16 0 14-15-2-12-17-10zm12 22q5 0 5 6t-7 6q-5-1-5-7 1-5 7-5z', 'roj')) +
    o(50, 53, 5, 'bol'),
  cepillo: correr(
    9,
    0,
    f('M12 58h56v24H12z', '#ffe98a') +
      t('M17 60v21M24 60v21M31 60v21M38 60v21M45 60v21M52 60v21M59 60v21M65 60v21', '#9c6a12', 2.5) +
      f('M6 44h62q8 0 14-8l10-10q6 4 2 12L82 54q-5 6-14 6H8q-5-8-2-16z', 'madV'),
  ),
  soplete:
    f('M10 46q0-12 15-12t15 12v42q0 7-7 7H17q-7 0-7-7z', 'azu') +
    f('M19 24h12v11H19z', 'bro') +
    tubo('M25 24V16q0-6 8-6h28', '#d79a3f', '#ffdf9a', 7) +
    f('M58 3h14v15H58z', 'broV') +
    estirar(72, 10, 1.35, 1.2, f('M72 4q16-2 24 7-10 8-24 6z', '#2f8fe0', 0) + f('M72 7q9-1 14 4-7 4-14 3z', '#dff4ff', 0)) +
    t('M17 52v32', '#8fc0ec', 3.5),
  lima: correr(
    -7,
    7,
    mover(
      'rotate(45 50 50)',
      f('M42 2h16l2 56H40z', 'ace') + t('M43 10l14 8M43 18l14 8M43 26l14 8M43 34l14 8M43 42l14 8M57 10l-14 8M57 18l-14 8M57 26l-14 8M57 34l-14 8M57 42l-14 8', '#39434a', 1.4),
      f('M43 58h14v7H43z', 'aceV'),
      f('M40 64h20l2 24q0 10-12 10T38 88z', 'rojV'),
    ),
  ),
  balde:
    hamacar(50, 30, 9, `<path d="M14 32Q50-26 86 32" fill="none" stroke="#39434a" stroke-width="5"/>`) +
    f('M12 30h76l-9 60q-1 6-7 6H28q-6 0-7-6z', 'azu') +
    f('M50 21c22 0 39 4 39 10s-17 10-39 10S11 37 11 31s17-10 39-10z', 'azuV') +
    f('M50 25c17 0 31 3 31 6s-14 6-31 6-31-3-31-6 14-6 31-6z', 'agu', 0) +
    t('M28 50l5 34', '#8fc0ec', 4) +
    gota(70, 38, 40, '#4ba6d6'),
  soldador:
    tubo('M84 96Q98 84 84 74L72 66', '#2b343a', '#8a969f', 4) +
    mover(
      'rotate(45 50 50)',
      f('M76 42h22v16H76q-6-8 0-16z', 'negV'),
      f('M50 40h28v20H50z', 'rojV'),
      f('M26 44h24v12H26z', 'aceV'),
      f('M4 50l10-5h12v10H14z', 'broV'),
      destellar(f('M4 50l10-5h12v10H14z', '#ff8a00')),
    ) +
    humo(16, 12, 10, -12),

  // Repuestos
  bateria:
    f('M6 32h88v56q0 4-4 4H10q-4 0-4-4z', 'negV') +
    f('M3 24h94v14H3z', 'rojV') +
    f('M16 12h16v12H16z', 'bro') +
    f('M68 12h16v12H68z', 'ace') +
    f('M14 48h72v30H14z', '#fff', 1.5) +
    t('M22 63h16M30 55v16', '#c8281e', 5) +
    t('M62 63h16', '#1d2429', 5) +
    chispa(50, 12, 13),
  cubierta: 
    girar(
      50,
      50,
      anillo(24, (g) => `<path d="M45 1h10v9H45z" fill="#0e1113" transform="rotate(${g} 50 50)"/>`) +
        o(50, 50, 45, 'neg') +
        o(50, 50, 37, '#1d2429', 0) +
        o(50, 50, 33, 'neg', 1) +
        t('M50 22v-4M78 50h4M50 78v4M22 50h-4', '#ffd21f', 3),
    ) +
    t('M24 32A32 32 0 0 1 44 19', '#aab4bb', 3) +
    o(50, 50, 21, '#e8f6fd'),
  volante: hamacar(50, 50, 40,f('M50 4a46 46 0 1 1 0 92 46 46 0 0 1 0-92zm0 11a35 35 0 1 0 0 70 35 35 0 0 0 0-70z', 'neg') +
    f('M15 44h70v10L62 62l-5 24H43l-5-24-23-8z', 'aceV') +
    o(50, 53, 13, 'rojV') +
    t('M43 53h14M46 48h8', '#fff', 2.5) +
    t('M17 30A39 39 0 0 1 38 13', '#aab4bb', 3)),
  espiral:
    estirar(50, 90, 1, 0.8, Array.from({ length: 5 }, (_, i) => t(`M24 ${20 + i * 14}Q50 ${33 + i * 14} 76 ${13 + i * 14}`, TINTA, 12)).join('') +
    Array.from({ length: 5 }, (_, i) =>
      t(`M24 ${20 + i * 14}Q50 ${33 + i * 14} 76 ${13 + i * 14}`, '#d8271c', 8) +
      t(`M30 ${20 + i * 14}Q50 ${29 + i * 14} 70 ${14 + i * 14}`, '#ff9c8d', 2.2),
    ).join('') + f('M18 4h64v9H18z', 'aceV')) +
    f('M18 88h64v9H18z', 'aceV'),
  piston:
    hamacar(50, 41, 13, f('M41 44h18l5 32H36z', 'ace') + f('M50 68a14 14 0 1 1 0 28 14 14 0 0 1 0-28zm0 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'bie')) +
    f('M20 10q0-4 4-4h52q4 0 4 4v42H64l-5-9H41l-5 9H20z', 'alu') +
    f('M20 14h60v4H20zM20 21h60v4H20zM20 28h60v4H20z', '#2b343a', 0) +
    o(50, 41, 7, 'bol'),
  tuerca: girar(50, 50,f('M50 4l40 23v46L50 96 10 73V27zm0 26a20 20 0 1 0 0 40 20 20 0 0 0 0-40z', 'ace') +
    f('M50 11l33 19v40L50 89 17 70V30zm0 16a23 23 0 1 0 0 46 23 23 0 0 0 0-46z', 'alu', 0) +
    t('M36 36a20 20 0 0 1 28 0M33 42a19 19 0 0 1 34 0', '#56626b', 2) +
    t('M19 32l29-17', '#fff', 3.5)),
  fusible:
    f('M24 52h15v42l-7.500 4-7.500-4zM61 52h15v42l-7.500 4-7.500-4z', 'ace') +
    f('M12 8q0-5 5-5h66q5 0 5 5v42q0 8-8 8H20q-8 0-8-8z', 'ama') +
    f('M24 18h52v28H24z', '#fff6c9', 1.5) +
    t('M31 45V32q0-7 7-7 6 0 8 7t8 7q7 0 7-7v-6q8-1 8 6v13', '#8a5a10', 4) +
    destellar(t('M31 45V32q0-7 7-7 6 0 8 7t8 7q7 0 7-7v-6q8-1 8 6v13', '#ff8a00', 6) + t('M31 45V32q0-7 7-7 6 0 8 7t8 7q7 0 7-7v-6q8-1 8 6v13', '#ffe25a', 2.5)) +
    t('M20 10h60', '#fff', 3),
  motor: vibrar(f('M28 10h44v14H28z', 'rojV') +
    t('M36 17h28', '#ffb3a8', 3) +
    f('M20 24h56v16H20z', 'aluV') +
    bulon(29, 32) + bulon(48, 32) + bulon(67, 32) +
    f('M16 40h64v34H16z', 'blo') +
    o(36, 57, 9, 'oscV') +
    o(60, 57, 9, 'oscV') +
    f('M22 74h52l-6 16H28z', 'negV') +
    f('M80 44h10v24H80z', 'aceV') +
    f('M90 38h7v36h-7z', 'negV') +
    f('M4 46h12v18H4z', 'broV') +
    tubo('M50 10Q52 3 62 4h10', '#2b343a', '#8a969f', 4)) + humo(76, 3, 16, -10),
  lamparita:
    o(50, 36, 31, '#fff1a8') +
    o(50, 36, 24, '#ffe25a', 0) +
    t('M40 60V40q0-6 5-6t5 6q0-6 5-6t5 6v20', '#b4570c', 3) +
    t('M29 32q3-14 16-17', '#fff', 5) +
    destellar(o(50, 36, 26, '#fffbe0', 0) + t('M40 60V40q0-6 5-6t5 6q0-6 5-6t5 6v20', '#ff8a00', 4) + t('M8 36H0M92 36h8M20 8l-6-6M80 8l6-6', '#f0a800', 4)) +
    f('M34 62h32v24H34z', 'ace') +
    t('M35 69l30 4M35 77l30 4', '#434c53', 2.5) +
    f('M41 86h18l-4 10H45z', 'bro'),
  palanca: 
    hamacar(50, 74, 16, f('M46 34h8l2 40H44z', 'ace') + o(50, 22, 18, 'neg') + t('M43 16v12M50 16v12M57 16v6M43 22h14', '#fff', 2.5)) +
    f('M20 90q0-28 30-28t30 28z', 'negV') +
    t('M28 82q22-10 44 0M34 73q16-7 32 0', '#0e1113', 3) +
    f('M12 88h76v8H12z', 'aceV'),
  escobilla: hamacar(74, 11, 9,tubo('M50 58L74 10', '#56626b', '#c9d2d8', 8) +
    o(74, 11, 8, 'osc') +
    tubo('M12 76Q20 56 50 58T88 76', '#9aa6af', '#fff', 5) +
    f('M3 76q47-7 94 0v6q-47-7-94 0z', 'negV') +
    f('M5 84q45-7 90 0l-1 6q-44-7-88 0z', '#2b343a', 0) +
    o(50, 58, 6, 'bol')),
  tornillo: mover(
    'rotate(24 50 50)',
    f('M42 30h16v56l-8 11-8-11z', 'ace'),
    correr(0, -8, t('M42 40l16 5M42 48l16 5M42 56l16 5M42 64l16 5M42 72l16 5M42 80l16 5', '#39434a', 2.5)),
    f('M28 22h44v10H28z', 'aceV'),
    f('M32 4h36l5 18H27z', 'alu'),
    t('M43 5l-2 16M58 5l2 16', '#69747c', 2),
  ),
  turbo:
    f('M44 14h50v22H66q12 10 12 26a32 32 0 1 1-34-32z', 'alu') +
    f('M90 9h8v32h-8z', 'aceV') +
    o(45, 62, 20, 'oscV') +
    girar(45, 62, anillo(8, (g) => `<path d="M45 62Q56 58 58 47" fill="none" stroke="#dfe5e9" stroke-width="3.500" stroke-linecap="round" transform="rotate(${g} 45 62)"/>`), 3) +
    o(45, 62, 5, 'bro') +
    bulon(20, 48, 3) + bulon(28, 86, 3) + bulon(68, 80, 3),
  llanta: girar(50, 50,o(50, 50, 46, 'alu') +
    o(50, 50, 38, '#2b343a', 1.5) +
    anillo(5, (g) => `<path d="M44 47L40 14h20l-4 33z" fill="url(#m-alu)" stroke="#1d2429" stroke-width="1.500" transform="rotate(${g} 50 50)"/>`) +
    o(50, 50, 12, 'rojV') +
    anillo(5, (g) => {
      const [x, y] = polar(17, g + 54)
      return o(50 + x, 50 + y, 2.6, 'bol', 1)
    })),
  engranaje: mover('translate(50 50) scale(1.14)', girar(0, 0, engranaje(42, 14, { rayos: 5, centro: 11 }))),
  bujia: mover('rotate(22 50 50) translate(50 2) scale(1.24)', bujia, chispa(0, 74, 9)),
  correa:
    f('M34 16h32a34 34 0 0 1 0 68H34a34 34 0 0 1 0-68zm0 13a21 21 0 0 0 0 42h32a21 21 0 0 0 0-42z', 'negV') +
    `<path d="M34 31h32a19 19 0 0 1 0 38H34a19 19 0 0 1 0-38z" fill="none" stroke="#6b767e" stroke-width="6" stroke-dasharray="5 5">${avanzar(80)}</path>` +
    t('M34 21h32', '#aab4bb', 3) +
    t('M34 79h32', '#ffd21f', 2.5),
  optica:
    f('M10 30q0-8 8-9l58-9q16 0 17 20l1 18q0 28-24 34l-44 4q-15 0-16-16z', 'aceV') +
    f('M17 34q0-5 6-6l50-7q12 0 13 14l1 15q0 21-19 26l-40 4q-11 0-11-11z', 'agu', 1.5) +
    o(38, 54, 16, 'dis') +
    o(38, 54, 8, '#fff6c9') +
    o(70, 44, 9, '#f28a1a') +
    destellar(o(38, 54, 16, '#fffbe0', 0) + o(70, 44, 9, '#ffd21f', 0)) +
    t('M26 38l22-4', '#fff', 4),
  radiador:
    f('M12 18h76v64H12z', '#2b343a') +
    Array.from({ length: 9 }, (_, i) => `<path d="M${16 + i * 8} 22h4.500v56h-4.500z" fill="url(#m-ace)"/>`).join('') +
    t('M12 38h76M12 50h76M12 62h76', '#39434a', 1.5) +
    f('M5 10h90v12H5zM5 78h90v12H5z', 'negV') +
    f('M40 2h20v8H40z', 'bro') +
    f('M95 13h4v7h-4zM1 80h4v7H1z', 'aceV', 1.2) +
    humo(48, 2, 14, -14, '#b9c9d3'),
  filtro:
    f('M16 20h68v60H16z', '#fff6c9') +
    t('M23 21v58M31 21v58M39 21v58M47 21v58M55 21v58M63 21v58M71 21v58M79 21v58', '#b98a3a', 2.8) +
    f('M10 8h80q4 0 4 7t-4 7H10q-4 0-4-7t4-7zM10 78h80q4 0 4 7t-4 7H10q-4 0-4-7t4-7z', 'rojV') +
    t('M16 13h66', '#ffb3a8', 2.5) +
    humo(4, 50, 86, 0, '#4ba6d6'),
  bocina: vibrar(f('M36 42Q66 38 80 10l12-2v84l-12-2Q66 62 36 58z', 'broV') +
    f('M92 6q6 44 0 88-10-44 0-88z', '#6d4310') +
    f('M14 36h24v28H14z', 'rojV') +
    f('M6 42h8v16H6z', 'ace') +
    t('M48 44q18-5 28-22', '#fff1c4', 3.5) +
    f('M22 64h8v20h-8z', 'ace'), 2) + destellar(t('M102 34q5 16 0 32M108 26q8 24 0 48', '#1d2429', 3)),
  espejo: hamacar(50, 94, 7,tubo('M50 78v10q0 6 8 6h20', '#2b343a', '#8a969f', 7) +
    f('M12 22Q12 8 27 8h46q15 0 15 14v38q0 18-17 18H29Q12 78 12 60z', 'negV') +
    f('M20 24q0-9 9-9h42q9 0 9 9v34q0 13-11 13H31Q20 71 20 58z', 'agu', 1.5) +
    correr(10, 0, t('M30 52l22-26M44 56l20-24', '#fff', 5))),
  disco: girar(50, 50,o(50, 50, 46, 'dis') +
    anillo(12, (g) => {
      const [x, y] = polar(37, g)
      const [a, b] = polar(29, g + 15)
      return o(50 + x, 50 + y, 2.4, '#39434a', 0) + o(50 + a, 50 + b, 2.4, '#39434a', 0)
    }) +
    o(50, 50, 21, 'aluV') +
    o(50, 50, 9, '#1d2429', 1) +
    anillo(5, (g) => {
      const [x, y] = polar(15, g - 90)
      return o(50 + x, 50 + y, 2.5, '#39434a', 0)
    })),
  cano:
    tubo('M2 36h16M76 62h12q5 0 5 5v7', '#9aa6af', '#f2f6f8', 9) +
    f('M22 26h48q12 0 12 12v24q0 12-12 12H22q-10 0-10-12V38q0-12 10-12z', 'aluV') +
    t('M28 27v46M66 27v46', '#56626b', 2.5) +
    t('M34 36h26', '#fff', 3.5) +
    f('M87 72h13v13H87z', 'aceV') +
    humo(92, 90, -6, 16),

  burro:
    f('M18 28h54q10 0 10 10v34q0 10-10 10H18z', 'aluV') +
    t('M30 30v50M39 30v50M48 30v50M57 30v50', '#56626b', 3) +
    f('M40 8h18v20H40zM40 82h18v12H40z', 'ace') +
    o(49, 16, 4, '#1d2429', 0) +
    f('M78 46h10v18H78z', 'aceV') +
    f('M4 32h14v46H4z', 'negV') +
    t('M5 39h12M5 47h12M5 55h12M5 63h12M5 71h12', '#8a969f', 2) +
    girar(92, 55, o(92, 55, 11, 'osc') + t('M85 55h14M92 48v14', '#c9d2d8', 2), 2) +
    chispa(10, 20, 11),
  inyector:
    f('M40 6h20v14H40z', 'negV') +
    f('M34 20h32v26H34z', 'azuV') +
    f('M60 24h22v14H60z', 'negV') +
    f('M40 46h20v22H40z', 'ace') +
    f('M36 44h28v6H36zM38 62h24v5H38z', 'neg', 1.5) +
    f('M45 68h10l-3 10h-4z', 'bro') +
    t('M41 24v17', '#8fc0ec', 3) +
    destellar(f('M49 79h2l15 20H34z', '#8fd0f2', 0) + t('M50 82v14M46 84l-5 12M54 84l5 12', '#2f6fb0', 2)),
  valvula: correr(
    0,
    7,
    f('M45 8h10v62H45z', 'ace') +
      f('M41 4h18v8H41z', 'aceV') +
      f('M45 58q-2 20-26 24v8h62v-8Q57 78 55 58z', 'alu') +
      f('M19 84h62v6H19z', 'osc', 1.5) +
      t('M48 16v40', '#fff', 2),
  ),
  ventilador:
    o(50, 50, 47, 'osc') +
    o(50, 50, 40, '#dfe6ea', 1.5) +
    girar(50, 50, anillo(5, (g) => `<path d="M46 42Q34 24 46 13q16-4 20 6-2 14-12 23z" fill="url(#m-neg)" stroke="#0e1113" transform="rotate(${g} 50 50)"/>`) + o(50, 50, 11, 'azu') + t('M50 43v6', '#fff', 3), 3),
  ruleman:
    o(50, 50, 46, 'ace') +
    o(50, 50, 36, '#2b343a', 1) +
    girar(50, 50, anillo(9, (g) => o(...polarEn(50, 29, g), 7.6, 'bol', 1)), 2) +
    o(50, 50, 21, 'alu') +
    o(50, 50, 13, '#e8f6fd'),
  biela: hamacar(
    50,
    16,
    12,
    f('M42 24h16l6 40H36z', 'bie') +
      f('M47 28h6l3 32H44z', '#56626b', 0) +
      o(50, 16, 13, 'bie') +
      o(50, 16, 6.5, '#e8f6fd', 1.5) +
      f('M22 66h12v24H22zM66 66h12v24H66z', 'ace', 1.5) +
      o(50, 76, 21, 'bie') +
      o(50, 76, 12, '#e8f6fd', 1.5) +
      t('M28 76h9M63 76h9', '#1d2429', 2),
  ),
  tanque:
    f('M10 30h66q10 0 12 10v36q0 12-12 12H18Q8 88 8 76V40q0-10 10-10z', 'rojV') +
    t('M30 32v54M62 32v54', '#7c120b', 3) +
    t('M16 42v26', '#ffb3a8', 3.5) +
    tubo('M68 30V16', '#9aa6af', '#f2f6f8', 9) +
    hamacar(82, 12, -28, f('M56 6h26v9H56z', 'negV')) +
    gota(46, 48, 22, '#ffd21f'),
  pastilla:
    correr(0, 7, f('M8 20Q50 2 92 20l-5 20Q50 24 13 40z', 'aceV') + f('M16 38Q50 24 84 38l-3 11Q50 36 19 49z', '#7a5a41') + t('M50 31v11', '#3b2a1e', 3)) +
    correr(0, -7, f('M8 80q42 18 84 0l-5-20Q50 76 13 60z', 'aceV') + f('M16 62q34 14 68 0l-3-11q-31 13-62 0z', '#7a5a41') + t('M50 58v11', '#3b2a1e', 3)),
  reloj:
    o(50, 50, 46, 'ace') +
    o(50, 50, 38, '#fff', 1.5) +
    anillo(12, (g) => (g > 30 && g < 150 ? '' : `<path d="M80 50h6" stroke="#1d2429" stroke-width="3" transform="rotate(${g} 50 50)"/>`)) +
    `<path d="M74 26A34 34 0 0 1 84 50" fill="none" stroke="#d8271c" stroke-width="5"/>` +
    hamacar(50, 50, 120, t('M50 50L27 34', '#d8271c', 4.5)) +
    o(50, 50, 6, 'osc') +
    f('M38 68h24v10H38z', '#1d2429', 0),

  // Camiones
  furgon: camion(
    'rojV',
    f('M2 22h60v48H2z', 'cer') + t('M12 24v44M22 24v44M32 24v44M42 24v44M52 24v44', '#a5afb6', 1.5) + f('M2 42h60v8H2z', '#d8271c', 0),
  ),
  cisterna: camion(
    'azuV',
    f('M14 34h40q10 0 10 17t-10 17H14Q2 68 2 51t12-17z', 'aluV') +
      t('M20 35v32M34 35v32M48 35v32', '#69747c', 2) +
      f('M28 26h12v8H28z', 'aceV') +
      t('M10 44h46', '#fff', 3),
  ),
  volcador: camion(
    'amaV',
    hamacar(
      6,
      68,
      -14,
      mover(
        'rotate(-12 6 68)',
      f('M6 34q10-14 20-8 10-12 20-2 10-4 12 10z', '#8a5a2b'),
      f('M0 32h64l-4 32H8z', 'amaV'),
      t('M16 36l2 24M32 36v24M48 36l-2 24', '#946200', 3),
      ),
    ) + t('M34 66l10-12', '#39434a', 4),
  ),
  auxilio: camion(
    'verV',
    f('M4 60h60v10H4z', 'verV') +
      tubo('M52 62L12 28', '#ffd21f', '#fff6c9', 7) +
      hamacar(12, 28, 24, t('M12 28v18', TINTA, 2.5) + t('M12 46q0 7-5 6t-3-5', TINTA, 3.5)) +
      f('M44 46h16v16H44z', 'amaV'),
  ),
  playo: camion('cerV', f('M1 60h63v10H1z', 'mad') + f('M58 40h6v22h-6z', 'aceV', 1.5) + t('M8 65h48', '#6d3c12', 1.5), [14, 33]),
  mixer: camion(
    'verV',
    t('M8 66h54', TINTA, 5) +
      f('M6 30L18 20l34 12q10 6 8 20-2 12-12 14L20 62Q6 56 6 30z', 'cerV') +
      correr(0, 6, t('M24 24q-6 18 4 36M38 29q-6 16 4 34', '#d8271c', 4.5)) +
      f('M1 18l16-2 1 12-12 4z', 'aceV'),
  ),
  grua: camion(
    'amaV',
    f('M2 60h62v10H2z', 'amaV') +
      f('M40 42h20v20H40z', 'amaV') +
      hamacar(50, 48, -7, tubo('M50 48L10 8', '#d8271c', '#ff9c8d', 7) + t('M10 8v26', TINTA, 2) + f('M4 34h12v9H4z', 'aceV')) +
      f('M44 46h10v9H44z', 'agu', 1.5),
  ),
  jaula: camion(
    'azuV',
    f('M2 24h60v46H2z', '#e8d3b0') +
      hamacar(30, 62, 7, f('M14 46h24l8-6 5 7-7 8v13h-5V58H21v10h-5z', '#6d4310', 1.5)) +
      t('M4 32h56M4 42h56M4 52h56M4 62h56', '#8a5a2b', 3) +
      t('M4 25v44M23 25v44M42 25v44M60 25v44', '#6d3c12', 3.5),
  ),
} satisfies Record<string, string>
