// ── Plantillas SVG de los diagramas de las acciones del Informe ──────────────
// Las usa el PDF (diagramas.js, vía svg2pdf) y la vista previa de la tarjeta
// de la acción en el SIMA. Cada plantilla arma un SVG (lienzo 870 × 630, ≈ 10 unidades por mm en la
// celda del bloque destacado) que svg2pdf dibuja dentro del PDF como gráfico
// vectorial: nítido a cualquier zoom e impresión, con las mismas tipografías
// registradas en jsPDF (Sans, SansLight y Cormorant). Los datos vienen de
// la columna informe_acciones.diagrama ({ tipo, ...datos }; fase_informe_04).
import { F_SVG_SERIF } from './recursos.js'
import { esInfografia, svgInfografia } from './infografiasSvg.js'

export const DIAGRAMA_W = 870, DIAGRAMA_H = 630
export const DIAGRAMA_RATIO = DIAGRAMA_W / DIAGRAMA_H

const C = {
  g: '#7B1F2C', gd: '#51141D', gm: '#A52A3A', d: '#C8A96E', dd: '#9C7A3C', dl: '#E2C998',
  t: '#241A1C', s: '#6B5E60', l: '#E4DCDA', p: '#FBF8F5', b: '#FFFFFF', anillo: '#EDE5E2',
  sem: { optimo: '#046205', adecuado: '#00A04A', riesgo: '#E8A800', critico: '#C00000' },
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const num = n => typeof n === 'number' ? n.toLocaleString('es-MX') : esc(n)
const pct = v => `${Number(v).toLocaleString('es-MX', { maximumFractionDigits: 2 })}\u00A0%`

// Texto: varias líneas separadas por \n, con interlineado `lh` (en unidades).
function tx(x, y, txt, { s = 20, w = 'normal', f = 'Sans', c = C.t, a = 'start', lh = 1.22 } = {}) {
  return String(txt ?? '').split('\n').map((l, i) =>
    `<text x="${x}" y="${y + i * s * lh}" font-family="${f}" font-weight="${w}" font-size="${s}" fill="${c}" text-anchor="${a}">${esc(l)}</text>`).join('')
}
const caja = (x, y, w, h, { fill = C.b, stroke = C.l, sw = 2, r = 14 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`

// Arco de anillo desde las 12 en sentido horario (0 < p < 100).
function arco(cx, cy, r, p) {
  const a = (-90 + 360 * p / 100) * Math.PI / 180
  const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a)
  return `M ${cx} ${cy - r} A ${r} ${r} 0 ${p > 50 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`
}
function anillo(cx, cy, r, valor, etiqueta) {
  const p = Math.max(0, Math.min(100, Number(valor)))
  // El valor y su rótulo deben caber dentro del anillo: el rótulo largo se
  // parte en dos renglones por el espacio más cercano al centro.
  const txt = pct(valor), e = String(etiqueta || '').toUpperCase()
  const corte = e.length > 12 ? e.split(' ').reduce((best, _, i, a) => {
    const izq = a.slice(0, i).join(' ').length
    return i && Math.abs(izq - e.length / 2) < Math.abs(best - e.length / 2) ? izq : best
  }, 0) : 0
  const rot = corte ? `${e.slice(0, corte)}\n${e.slice(corte + 1)}` : e
  const prog = p >= 100
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.g}" stroke-width="26"/>`
    : `<path d="${arco(cx, cy, r, p)}" fill="none" stroke="${C.g}" stroke-width="26" stroke-linecap="round"/>`
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.anillo}" stroke-width="26"/>${prog}
    <circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="none" stroke="${C.d}" stroke-width="1.5" stroke-dasharray="2 7"/>
    ${tx(cx, cy + 10, txt, { s: txt.length > 5 ? 36 : 44, w: 'bold', c: C.g, a: 'middle' })}
    ${tx(cx, cy + 34, rot, { s: 12, w: 'bold', c: C.s, a: 'middle', lh: 1.25 })}`
}
const flecha = (x, y, w = 30) =>
  `<path d="M ${x} ${y} L ${x + w - 6} ${y} M ${x + w - 16} ${y - 10} L ${x + w - 4} ${y} L ${x + w - 16} ${y + 10}" fill="none" stroke="${C.d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
const marcaSem = (k, x, y) => ({
  optimo: `<circle cx="${x}" cy="${y}" r="8" fill="${C.sem.optimo}"/>`,
  adecuado: `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="${C.sem.adecuado}"/>`,
  riesgo: `<path d="M ${x} ${y - 9} L ${x + 9} ${y + 7} L ${x - 9} ${y + 7} Z" fill="${C.sem.riesgo}"/>`,
  critico: `<path d="M ${x} ${y - 9} L ${x + 9} ${y} L ${x} ${y + 9} L ${x - 9} ${y} Z" fill="${C.sem.critico}"/>`,
}[k])
const NOM_SEM = { optimo: 'Óptimo', adecuado: 'Adecuado', riesgo: 'Riesgo', critico: 'Crítico' }

// Marco común: fondo papel, filete guinda, encabezado y pie.
function marco(d, cuerpo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${DIAGRAMA_W}" height="${DIAGRAMA_H}" viewBox="0 0 ${DIAGRAMA_W} ${DIAGRAMA_H}">
  <defs>
    <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93283A"/><stop offset="1" stop-color="#4A111A"/></linearGradient>
    <linearGradient id="gGuinda" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93283A"/><stop offset="1" stop-color="#5A1622"/></linearGradient>
    <radialGradient id="gHub" cx="0.38" cy="0.32" r="0.78"><stop offset="0" stop-color="#B3323F"/><stop offset="1" stop-color="#4A111A"/></radialGradient>
  </defs>
  <rect x="0" y="0" width="${DIAGRAMA_W}" height="${DIAGRAMA_H}" fill="${C.p}"/>
  <path d="M ${DIAGRAMA_W} 0 L ${DIAGRAMA_W - 250} 0 A 250 250 0 0 0 ${DIAGRAMA_W} 250 Z" fill="${C.d}" fill-opacity="0.10"/>
  <rect x="0" y="0" width="10" height="${DIAGRAMA_H}" fill="url(#gBar)"/>
  ${tx(44, 54, String(d.etiqueta || '').toUpperCase(), { s: 19, w: 'bold', c: C.dd })}
  ${tx(44, 100, d.titulo, { s: 40, f: F_SVG_SERIF, c: C.g })}
  <rect x="44" y="116" width="56" height="4" fill="${C.d}"/>
  ${cuerpo}
  <line x1="44" y1="584" x2="826" y2="584" stroke="${C.l}" stroke-width="1.5"/>
  ${tx(44, 611, String(d.pie || '').toUpperCase(), { s: 16, w: 'bold', c: C.s })}
  ${tx(826, 611, String(d.pie_der || '').toUpperCase(), { s: 16, w: 'bold', c: C.g, a: 'end' })}
</svg>`
}

// ── Plantillas ───────────────────────────────────────────────────────────────

// Índice de cumplimiento: anillo, tres cifras, semáforo y flujo de uso.
function indice(d) {
  const k = d.kpis.slice(0, 3)
  const cw = (516 - 24) / 3
  const kpis = k.map(([v, l], i) => {
    const x = 310 + i * (cw + 12), lleno = i === 0
    return caja(x, 146, cw, 116, lleno ? { fill: 'url(#gGuinda)', stroke: null } : {}) +
      tx(x + cw / 2, 210, num(v), { s: 52, w: 'bold', c: lleno ? C.b : C.g, a: 'middle' }) +
      tx(x + cw / 2, 240, l, { s: 16, w: 'bold', c: lleno ? C.dl : C.s, a: 'middle' })
  }).join('')
  const s = d.semaforo, tot = Object.values(s).reduce((a, b) => a + b, 0) || 1
  let bx = 334
  const barra = Object.entries(s).map(([key, v]) => {
    const w = 468 * v / tot, r = `<rect x="${bx.toFixed(2)}" y="314" width="${w.toFixed(2)}" height="24" fill="${C.sem[key]}"/>`
    bx += w; return r
  }).join('')
  const cols = Object.entries(s).map(([key, v], i) => {
    const x = 334 + i * 117
    return tx(x, 386, num(v), { s: 34, w: 'bold', c: C.sem[key] }) + marcaSem(key, x + 8, 410) + tx(x + 24, 416, NOM_SEM[key], { s: 16, w: 'bold' })
  }).join('')
  const f = d.flujo || []
  const pills = f.map((p, i) => {
    const x = 44 + i * 276, ult = i === f.length - 1
    return caja(x, 478, 236, 56, { fill: ult ? 'url(#gGuinda)' : C.b, stroke: ult ? null : C.g, sw: 2.5, r: 28 }) +
      tx(x + 118, 513, p, { s: 19, w: 'bold', c: ult ? C.b : C.g, a: 'middle' }) + (ult ? '' : flecha(x + 242, 506, 30))
  }).join('')
  return marco(d, `${anillo(165, 300, 98, d.valor, d.valor_etiqueta)}${kpis}
    ${caja(310, 276, 516, 172)}
    ${tx(334, 302, String(d.semaforo_titulo || 'Semáforo').toUpperCase(), { s: 14, w: 'bold', c: C.s })}
    ${barra}${cols}${pills}`)
}

// Plataforma: núcleo con cuatro cifras en las esquinas.
function plataforma(d) {
  const cx = 435, cy = 352
  const pos = [[44, 146], [596, 146], [44, 452], [596, 452]]
  const esq = [[274, 266], [596, 266], [274, 452], [596, 452]]
  const lineas = esq.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${C.d}" stroke-width="3"/>`).join('')
  const nodos = d.nodos.slice(0, 4).map(([v, l], i) => {
    const [x, y] = pos[i], lleno = i >= 2
    return caja(x, y, 230, 120, lleno ? { fill: 'url(#gGuinda)', stroke: null } : {}) +
      tx(x + 115, y + 68, num(v), { s: 56, w: 'bold', c: lleno ? C.b : C.g, a: 'middle' }) +
      tx(x + 115, y + 100, l, { s: 18, w: 'bold', c: lleno ? C.dl : C.t, a: 'middle' })
  }).join('')
  return marco(d, `<circle cx="${cx}" cy="${cy}" r="168" fill="none" stroke="${C.d}" stroke-width="2.5" stroke-dasharray="3 10" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="124" fill="none" stroke="${C.l}" stroke-width="2"/>
    ${lineas}
    <circle cx="${cx}" cy="${cy}" r="98" fill="none" stroke="${C.d}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="90" fill="url(#gHub)"/>
    ${tx(cx, cy + 12, d.centro, { s: 54, w: 'bold', c: C.b, a: 'middle' })}
    ${tx(cx, cy + 44, String(d.centro_sub || '').toUpperCase(), { s: 15, w: 'bold', c: C.dl, a: 'middle' })}
    ${nodos}`)
}

// Proceso: pasos numerados en vertical y dos cifras de resultado.
function proceso(d) {
  const n = d.pasos.length, h = 86, gap = (392 - n * h) / Math.max(1, n - 1)
  const pasos = d.pasos.map(([tit, sub], i) => {
    const y = 146 + i * (h + gap), ult = i === n - 1
    return caja(44, y, 512, h) +
      `<circle cx="92" cy="${y + h / 2}" r="26" fill="${ult ? C.d : C.g}"/>` +
      tx(92, y + h / 2 + 9, i + 1, { s: 26, w: 'bold', c: ult ? C.gd : C.b, a: 'middle' }) +
      tx(140, y + h / 2 - 4, tit, { s: 23, w: 'bold' }) + tx(140, y + h / 2 + 22, sub, { s: 16, c: C.s })
  }).join('')
  const [k1, k2] = d.kpis
  return marco(d, `<line x1="92" y1="${146 + h / 2}" x2="92" y2="${538 - h / 2}" stroke="${C.d}" stroke-width="3" stroke-dasharray="5 6"/>
    ${pasos}
    ${caja(586, 146, 240, 186, { fill: 'url(#gGuinda)', stroke: null, r: 16 })}
    ${tx(706, 252, num(k1[0]), { s: 72, w: 'bold', c: C.b, a: 'middle' })}
    ${tx(706, 292, k1[1], { s: 19, w: 'bold', c: C.dl, a: 'middle' })}
    ${caja(586, 352, 240, 186, { stroke: C.g, sw: 3, r: 16 })}
    ${tx(706, 458, num(k2[0]), { s: 72, w: 'bold', c: C.g, a: 'middle' })}
    ${tx(706, 498, k2[1], { s: 19, w: 'bold', c: C.s, a: 'middle' })}`)
}

// Productos: un origen de datos que alimenta varios entregables.
function productos(d) {
  const doc = (x, y) => `<path d="M ${x} ${y} L ${x + 24} ${y} L ${x + 34} ${y + 10} L ${x + 34} ${y + 42} L ${x} ${y + 42} Z" fill="${C.g}"/>
    <path d="M ${x + 24} ${y} L ${x + 24} ${y + 10} L ${x + 34} ${y + 10}" fill="${C.dl}"/>
    <rect x="${x + 7}" y="${y + 20}" width="20" height="3" fill="${C.b}"/><rect x="${x + 7}" y="${y + 28}" width="14" height="3" fill="${C.b}"/>`
  const items = d.productos.slice(0, 3).map(([tit, sub], i) => {
    const y = 146 + i * 104
    return caja(350, y, 476, 86) + doc(374, y + 22) + tx(432, y + 40, tit, { s: 23, w: 'bold' }) + tx(432, y + 66, sub, { s: 16, c: C.s })
  }).join('')
  const ley = Object.keys(NOM_SEM).map((k, i) => marcaSem(k, 60 + i * 150, 527) + tx(76 + i * 150, 533, NOM_SEM[k], { s: 18, w: 'bold' })).join('')
  const [v, l] = d.origen
  return marco(d, `${caja(44, 146, 236, 294, { fill: 'url(#gGuinda)', stroke: null, r: 16 })}
    ${tx(162, 290, num(v), { s: 96, w: 'bold', c: C.b, a: 'middle' })}
    ${tx(162, 340, l, { s: 20, w: 'bold', c: C.dl, a: 'middle' })}
    ${flecha(292, 293, 46)}
    ${items}
    ${tx(44, 488, String(d.leyenda || 'Semáforo de cumplimiento').toUpperCase(), { s: 14, w: 'bold', c: C.s })}
    ${ley}`)
}

// Cascada: niveles que se van concretando, de lo general a lo medible.
function cascada(d) {
  const fills = [C.gd, C.g, C.gm, C.d]
  const niveles = d.niveles.slice(0, 4).map(([v, l], i) => {
    const w = 782 * (1 - i * 0.1), x = 435 - w / 2, y = 146 + i * 92, oscuro = i < 3
    return caja(x, y, w, 64, { fill: fills[i], stroke: null, r: 12 }) +
      tx(x + 30, y + 46, num(v), { s: 42, w: 'bold', c: oscuro ? C.b : C.gd }) +
      tx(x + 150, y + 42, l, { s: 24, w: 'bold', c: oscuro ? C.b : C.gd }) +
      (i < 3 ? `<path d="M ${435 - 14} ${y + 72} L 435 ${y + 84} L ${435 + 14} ${y + 72}" fill="none" stroke="${C.d}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : '')
  }).join('')
  const ch = d.chips || [], cw = 150, gap = 14, x0 = 435 - (ch.length * cw + (ch.length - 1) * gap) / 2
  const chips = ch.map((c, i) => caja(x0 + i * (cw + gap), 524, cw, 40, { stroke: C.g, sw: 2, r: 20 }) +
    tx(x0 + i * (cw + gap) + cw / 2, 550, c, { s: 18, w: 'bold', c: C.g, a: 'middle' })).join('')
  return marco(d, niveles + chips)
}

// Ciclo: etapas alrededor de una cifra central.
function ciclo(d) {
  const cx = 435, cy = 352, r = 176, et = d.etapas.slice(0, 6), n = et.length
  const ang = i => (-90 + i * 360 / n) * Math.PI / 180
  const flechas = et.map((_, i) => {
    const a = ang(i + 0.5), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), deg = (a * 180 / Math.PI) + 90
    return `<path d="M -11 -9 L 11 0 L -11 9 Z" fill="${C.d}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})"/>`
  }).join('')
  const pills = et.map((e, i) => {
    const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i)), w = 184
    const st = i === 0 ? { fill: C.gd, stroke: null } : i === n - 1 ? { fill: C.d, stroke: null } : { stroke: C.g, sw: 2.5 }
    const col = i === 0 ? C.b : i === n - 1 ? C.gd : C.g
    return caja(x - w / 2, y - 26, w, 52, { ...st, r: 26 }) + tx(x, y + 7, e, { s: 19, w: 'bold', c: col, a: 'middle' })
  }).join('')
  return marco(d, `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.d}" stroke-width="5"/>${flechas}
    <circle cx="${cx}" cy="${cy}" r="72" fill="url(#gGuinda)"/>
    ${tx(cx, cy + 16, num(d.valor), { s: 70, w: 'bold', c: C.b, a: 'middle' })}
    ${tx(cx, cy + 44, d.valor_etiqueta, { s: 16, w: 'bold', c: C.dl, a: 'middle' })}
    ${pills}`)
}

// Metodología: pasos en rejilla y panel con el universo que cubre.
function metodologia(d) {
  const pasos = d.pasos.slice(0, 6).map((p, i) => {
    const x = 44 + (i % 2) * 262, y = 146 + Math.floor(i / 2) * 134, ult = i === 5
    return caja(x, y, 248, 120) +
      `<circle cx="${x + 38}" cy="${y + 38}" r="22" fill="${ult ? C.d : C.g}"/>` +
      tx(x + 38, y + 46, i + 1, { s: 22, w: 'bold', c: ult ? C.gd : C.b, a: 'middle' }) +
      tx(x + 20, y + 86, p, { s: 19, w: 'bold', lh: 1.18 })
  }).join('')
  const cl = d.claves || []
  const claves = cl.map((c, i) => {
    const x = 594 + (i % 3) * 72, y = 372 + Math.floor(i / 3) * 46
    return `<rect x="${x}" y="${y}" width="62" height="36" rx="8" ry="8" fill="${C.b}" fill-opacity="0.16"/>` +
      tx(x + 31, y + 25, c, { s: 18, w: 'bold', c: C.b, a: 'middle' })
  }).join('')
  return marco(d, `${pasos}
    ${caja(572, 146, 254, 388, { fill: 'url(#gGuinda)', stroke: null, r: 16 })}
    ${tx(699, 262, num(d.valor), { s: 104, w: 'bold', c: C.b, a: 'middle' })}
    ${tx(699, 300, d.valor_etiqueta, { s: 19, w: 'bold', c: C.dl, a: 'middle', lh: 1.25 })}
    ${claves}${!cl.length && d.extra ? metodologiaExtra(d.extra) : ''}`)
}
// Cifra secundaria del panel cuando no hay claves: filete dorado, cifra y etiqueta.
const metodologiaExtra = ([v, l]) =>
  `<rect x="659" y="372" width="80" height="3" fill="${C.d}"/>` +
  tx(699, 450, v, { s: 58, w: 'bold', c: C.b, a: 'middle' }) +
  tx(699, 486, l, { s: 18, w: 'bold', c: C.dl, a: 'middle', lh: 1.25 })

// Reconocimiento: resultado, posición y lo evaluado.
function reconocimiento(d) {
  const m = d.lista || [], cw = (782 - 36) / 4
  const mods = m.slice(0, 8).map((t, i) => {
    const x = 44 + (i % 4) * (cw + 12), y = 470 + Math.floor(i / 4) * 54
    return caja(x, y, cw, 44, { r: 10 }) + tx(x + 16, y + 29, String(i + 1), { s: 16, w: 'bold', c: C.dd }) + tx(x + 38, y + 29, t, { s: 15.5, w: 'bold' })
  }).join('')
  const [b1, b2] = d.insignia
  return marco(d, `${anillo(165, 290, 98, d.valor, d.valor_etiqueta)}
    ${caja(310, 146, 516, 116, { fill: 'url(#gGuinda)', stroke: null, r: 16 })}
    ${tx(338, 212, b1, { s: 54, w: 'bold', c: C.b })}
    ${tx(340, 244, b2, { s: 20, w: 'bold', c: C.dl })}
    ${caja(310, 278, 516, 112, { stroke: C.g, sw: 3, r: 16 })}
    ${tx(338, 330, d.organismo, { s: 40, w: 'bold', c: C.g })}
    ${tx(338, 364, d.organismo_sub, { s: 17, c: C.s })}
    ${tx(44, 454, String(d.lista_titulo || '').toUpperCase(), { s: 15, w: 'bold', c: C.s })}
    ${mods}`)
}

// Parte un rótulo en renglones de hasta `max` caracteres (por palabras).
function partir(txt, max) {
  const out = []
  let cur = ''
  String(txt ?? '').split(/\s+/).filter(Boolean).forEach(p => {
    if (cur && (cur + ' ' + p).length > max) { out.push(cur); cur = p } else cur = cur ? cur + ' ' + p : p
  })
  if (cur) out.push(cur)
  return out
}
// Cuerpo que hace caber `txt` en `ancho` (Sans negrita ≈ 0.56 em por carácter).
const cabe = (txt, ancho, max, min = 22) => Math.max(min, Math.min(max, ancho / (0.56 * String(txt).length)))

// Cifras: la cifra principal en un panel guinda y, a la derecha, hasta cuatro
// cifras de apoyo y un desglose en barras o una lista de conceptos.
//   { valor, valor_etiqueta, kpis: [[v, l]], desglose: { titulo, items: [[l, n, texto?]] },
//     lista: { titulo, items: [t] } }
function cifras(d) {
  const v = String(d.valor), sv = cabe(v, 222, 92)
  const et = partir(d.valor_etiqueta, 19).slice(0, 4)
  const hero = caja(44, 146, 256, 414, { fill: 'url(#gGuinda)', stroke: null, r: 16 }) +
    `<circle cx="300" cy="146" r="120" fill="${C.b}" fill-opacity="0.05"/>` +
    tx(172, 330, v, { s: sv, w: 'bold', c: C.b, a: 'middle' }) +
    `<rect x="144" y="${352}" width="56" height="3" fill="${C.d}"/>` +
    tx(172, 392, et.join('\n'), { s: 19, w: 'bold', c: C.dl, a: 'middle', lh: 1.3 })

  const dg = d.desglose?.items?.length ? d.desglose : null
  const li = !dg && d.lista?.items?.length ? d.lista : null
  // Sin desglose ni lista, las cifras de apoyo ocupan toda la columna.
  const k = (d.kpis || []).slice(0, 4), kw = (506 - 14) / 2, filasK = Math.ceil(k.length / 2)
  const kh = dg || li ? 86 : Math.min(190, (414 - 14 * (filasK - 1)) / Math.max(1, filasK))
  const kpis = k.map(([kv, kl], i) => {
    const x = 320 + (i % 2) * (kw + 14), y = 146 + Math.floor(i / 2) * (kh + 14)
    const s = cabe(kv, kw - 36, kh > 120 ? 50 : 34, 18), ls = partir(kl, kh > 120 ? 24 : 29).slice(0, 2)
    const yv = kh > 120 ? y + kh / 2 + 4 : y + 38
    return caja(x, y, kw, kh, { r: 12 }) + `<rect x="${x}" y="${y + 14}" width="5" height="${kh - 28}" fill="${C.d}"/>` +
      tx(x + 22, yv, kv, { s, w: 'bold', c: C.g }) +
      tx(x + 22, yv + (kh > 120 ? 30 : 21), ls.join('\n'), { s: kh > 120 ? 16 : 13.5, w: 'bold', c: C.s, lh: 1.18 })
  }).join('')
  let y = 146 + filasK * (kh + 14) + (k.length ? 6 : 0)

  let extra = ''
  if (dg) {
    extra += tx(320, y + 12, String(dg.titulo || 'Desglose').toUpperCase(), { s: 14, w: 'bold', c: C.s })
    y += 26
    const it = dg.items.slice(0, 7), max = Math.max(...it.map(i => Number(i[1]) || 0)) || 1
    const rh = Math.min(84, (560 - y) / it.length)
    it.forEach(([l, n, t], i) => {
      const yy = y + i * rh, w = Math.max(8, 506 * (Number(n) || 0) / max)
      extra += tx(320, yy + 17, l, { s: 16, w: 'bold' }) +
        tx(826, yy + 17, t ?? num(Number(n)), { s: 17, w: 'bold', c: C.g, a: 'end' }) +
        `<rect x="320" y="${yy + 25}" width="506" height="11" rx="5.5" ry="5.5" fill="${C.anillo}"/>` +
        `<rect x="320" y="${yy + 25}" width="${w.toFixed(1)}" height="11" rx="5.5" ry="5.5" fill="${i === 0 ? C.g : C.gm}"/>`
    })
  } else if (li) {
    extra += tx(320, y + 12, String(li.titulo || '').toUpperCase(), { s: 14, w: 'bold', c: C.s })
    y += 24
    const it = li.items.slice(0, 8)
    // Dos columnas solo si son muchos conceptos cortos.
    const cols = it.length > 5 || (it.length > 4 && it.every(t => String(t).length <= 26)) ? 2 : 1, cw = cols === 2 ? (506 - 12) / 2 : 506
    const rh = Math.min(64, (562 - y) / Math.ceil(it.length / cols))
    it.forEach((t, i) => {
      const x = 320 + (i % cols) * (cw + 12), yy = y + Math.floor(i / cols) * rh, h = rh - 8
      const ls = partir(t, cols === 2 ? 23 : 54).slice(0, 2), s = ls.length > 1 ? 14 : 16
      extra += caja(x, yy, cw, h, { r: 10 }) +
        `<circle cx="${x + 18}" cy="${yy + h / 2}" r="5" fill="${C.d}"/>` +
        tx(x + 34, yy + h / 2 + s * 0.36 - (ls.length - 1) * s * 0.58, ls.join('\n'), { s, w: 'bold', lh: 1.16 })
    })
  }
  return marco(d, hero + kpis + extra)
}

// Serie mensual: barras por mes con el máximo resaltado y, a la derecha, la
// tabla de importes con su total.
//   { total, total_etiqueta, serie: [[mes, año, valor]], escala: 1e6, unidad: 'M' }
function serie(d) {
  const s = d.serie.slice(0, 12), esc = d.escala || 1e6, u = d.unidad || 'M'
  const vals = s.map(r => Number(r[2]) || 0), max = Math.max(...vals)
  const tope = Math.ceil(max / esc / 5) * 5 || 5
  const x0 = 96, x1 = 512, y0 = 176, y1 = 500, bw = (x1 - x0) / s.length
  let g = ''
  for (let t = 0; t <= tope; t += 5) {
    const y = y1 - (y1 - y0) * t / tope
    g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${t ? C.l : C.s}" stroke-width="${t ? 1.2 : 2}"${t ? ' stroke-dasharray="3 5"' : ''}/>` +
      tx(x0 - 10, y + 5, `${t} ${u}`, { s: 13, w: 'bold', c: C.s, a: 'end' })
  }
  const imax = vals.indexOf(max)
  const barras = s.map(([m], i) => {
    const h = (y1 - y0) * vals[i] / esc / tope, x = x0 + i * bw + bw * 0.18, w = bw * 0.64, top = i === imax
    return `<rect x="${x.toFixed(1)}" y="${(y1 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" ry="3" fill="${top ? 'url(#gGuinda)' : C.d}"/>` +
      tx(x + w / 2, y1 - h - 8, (vals[i] / esc).toLocaleString('es-MX', { maximumFractionDigits: 1, minimumFractionDigits: 1 }), { s: top ? 15 : 13, w: 'bold', c: top ? C.g : C.dd, a: 'middle' }) +
      tx(x + w / 2, y1 + 22, String(m).slice(0, 3).toUpperCase(), { s: 13, w: 'bold', c: top ? C.g : C.s, a: 'middle' })
  }).join('')
  // Años bajo los meses: una llave por cada año.
  const anios = []
  s.forEach(([, a], i) => { const ult = anios[anios.length - 1]; if (ult && ult.a === a) ult.f = i; else anios.push({ a, i, f: i }) })
  const llaves = anios.map(({ a, i, f }) => {
    const xa = x0 + i * bw + 6, xb = x0 + (f + 1) * bw - 6
    return `<path d="M ${xa} 532 L ${xa} 538 L ${xb} 538 L ${xb} 532" fill="none" stroke="${C.d}" stroke-width="2"/>` +
      tx((xa + xb) / 2, 558, a, { s: 14, w: 'bold', c: C.dd, a: 'middle' })
  }).join('')

  // Tabla
  const tx0 = 540, tw = 286, rh = (560 - 246) / (s.length + 0.2)
  const filas = s.map(([m, a], i) => {
    const y = 246 + i * rh, top = i === imax
    return (i % 2 ? '' : `<rect x="${tx0}" y="${y.toFixed(1)}" width="${tw}" height="${rh.toFixed(1)}" fill="${C.anillo}" fill-opacity="0.55"/>`) +
      tx(tx0 + 12, y + rh * 0.68, `${m} ${a}`, { s: 14, w: top ? 'bold' : 'normal', c: top ? C.g : C.t }) +
      tx(tx0 + tw - 10, y + rh * 0.68, '$' + vals[i].toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), { s: 14, w: 'bold', c: top ? C.g : C.t, a: 'end' })
  }).join('')
  const tot = String(d.total)
  return marco(d, `${g}${barras}${llaves}
    ${caja(tx0, 146, tw, 88, { fill: 'url(#gGuinda)', stroke: null, r: 14 })}
    ${tx(tx0 + tw / 2, 176, String(d.total_etiqueta || 'Total').toUpperCase(), { s: 13, w: 'bold', c: C.dl, a: 'middle' })}
    ${tx(tx0 + tw / 2, 216, tot, { s: cabe(tot, tw - 24, 34, 20), w: 'bold', c: C.b, a: 'middle' })}
    ${filas}
    <line x1="${tx0}" y1="560" x2="${tx0 + tw}" y2="560" stroke="${C.g}" stroke-width="2"/>`)
}

const PLANTILLAS = { indice, plataforma, proceso, productos, cascada, ciclo, metodologia, reconocimiento, cifras, serie }

export const diagramaValido = spec => !!(spec && (PLANTILLAS[spec.tipo] || esInfografia(spec)))

// `color`: color del eje (hex); lo usan las infografías de la familia editorial.
export function svgDiagrama(spec, color) {
  if (esInfografia(spec)) return svgInfografia(spec, color)
  return diagramaValido(spec) ? PLANTILLAS[spec.tipo](spec) : null
}

