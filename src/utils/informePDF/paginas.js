// ── Páginas del PDF del Informe de Gobierno ──────────────────────────────────
// Diseño editorial: Cormorant Garamond (títulos), Source Sans 3 (texto y
// cifras), guinda y dorado institucionales, y el color de cada eje en su
// capítulo. Carta vertical, medidas en mm.
import autoTable from 'jspdf-autotable'
import { F, RATIO } from './recursos.js'
import { artePortadaPrincipal, artePortadaEje, recortarFoto, fotoPDF, esDocumento, hexARgb, matiz } from './arte.js'
import { CENTRO } from './pictogramasSvg.js'
import { dibujarDiagrama, dibujarIcono, diagramaValido, DIAGRAMA_RATIO } from './diagramas.js'
import { pesos, PCT, porcentajes } from './formato.js'
import { proyectarIndicador, resumenGrupo, promedioAcotado, semaforoDeCumplimiento, MOTIVO } from '../informeProyeccion.js'
import { ocultaCifra } from './infografiasSvg.js'
import { T, D, MINIMO, escalones, espaciado } from './tipografia.js'
import {
  CABILDO, GABINETE, PRESENTACION_PARRAFOS, PRESENTACION_EJES, MENSAJE_PRESIDENTE, NOTA_METODOLOGICA, GLOSARIO,
  PRESENTACION_ADICIONALES_TEXTO, PRESENTACION_ADICIONALES, MENSAJE_LEMA, LEGAL, FUENTES_LOGRO, DESTACADOS_CON_FOTOS,
  INGRESOS_PROPIOS, AREA_PUBLICADA, OBJETIVO_EJE, RETOS_TITULO, AGENDA_NOTAS, AGENDA_NOTA_CIERRE, HACIENDA, PENDIENTE_TESORERIA, RESUMEN_INVERSION, CABILDO_PRESENTACION, ANEXO_PRESENTACION, LOGRO_ESTELAR, AGENDA_ANIO, AGENDA_DISENO, AGENDA_ENTRADILLA, AGENDA_PRINCIPAL, AGENDA_CIERRE, AGENDA_TRAMOS, AGENDA_EJES,
} from '../informeGobiernoContenido.js'

export const W = 215.9, H = 279.4, ML = 18, CW = W - ML * 2
const PIE = H - 16               // última línea útil antes del pie

export const GUINDA = [123, 31, 44]
const DORADO = [200, 169, 110], DORADO_CLARO = [226, 201, 152]
const TINTA = [36, 26, 28], SUB = [107, 94, 96], LINEA = [228, 220, 218], ALT = [249, 245, 244]
const BLANCO = [255, 255, 255]
export const SEM = [
  { k: 'ÓPTIMO', l: 'Óptimo', c: [4, 98, 5] },
  { k: 'ADECUADO', l: 'Adecuado', c: [0, 176, 80] },
  { k: 'RIESGO', l: 'Riesgo', c: [235, 175, 0] },
  { k: 'CRÍTICO', l: 'Crítico', c: [192, 0, 0] },
]

export const PERIODO_CORTO = 'sep 2025 – ago 2026'
export const PERIODO_LARGO = '1 de septiembre de 2025 – 31 de agosto de 2026'
// Un logro fechado el último día del periodo es un acumulado: se publica con
// el periodo en lugar de la fecha.
const PERIODO_FIN = '2026-08-31'

// ── Utilidades ───────────────────────────────────────────────────────────────
const pct = v => v == null ? '—' : `${(+v * 100).toFixed(1)}${PCT}`
const pctPMD = v => v == null ? '—' : `${(+v).toFixed(1)}${PCT}`
const num = v => Number(v || 0).toLocaleString('es-MX')
const fechaCorta = f => f ? new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : ''

function fuente(doc, fam, estilo, tam, color) {
  doc.setFont(fam, estilo)
  doc.setFontSize(Math.max(tam, MINIMO))
  if (color) doc.setTextColor(color[0], color[1], color[2])
}
const relleno = (doc, c) => doc.setFillColor(c[0], c[1], c[2])
const trazo = (doc, c) => doc.setDrawColor(c[0], c[1], c[2])
const altoLinea = (tam, f = 1.25) => tam * 0.3528 * f

function opacidad(doc, a, fn) {
  doc.setGState(new doc.GState({ opacity: a, 'stroke-opacity': a }))
  fn()
  doc.setGState(new doc.GState({ opacity: 1, 'stroke-opacity': 1 }))
}

// Texto en mayúsculas espaciadas (etiquetas). jsPDF no centra bien con
// charSpace, así que el ancho se calcula aquí.
function versalitas(doc, txt, x, y, { tam = T.ROTULO, color = SUB, cs = espaciado(tam), align = 'left', fam = F.SANS, estilo = 'bold' } = {}) {
  const s = String(txt).toUpperCase()
  fuente(doc, fam, estilo, tam, color)
  const w = doc.getTextWidth(s) + cs * (s.length - 1)
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x
  doc.text(s, x0, y, { charSpace: cs })
  return w
}

// Parte una etiqueta en versalitas en renglones que quepan con su tracking.
function lineasVersalitas(doc, txt, ancho, tam = T.ROTULO, cs = espaciado(tam)) {
  fuente(doc, F.SANS, 'bold', tam)
  const mide = t => doc.getTextWidth(t) + cs * (t.length - 1)
  const out = []
  let cur = ''
  String(txt).toUpperCase().split(/\s+/).forEach(p => {
    const prueba = cur ? cur + ' ' + p : p
    if (cur && mide(prueba) > ancho) { out.push(cur); cur = p } else cur = prueba
  })
  if (cur) out.push(cur)
  return out
}

function lineas(doc, txt, ancho, fam, estilo, tam) {
  fuente(doc, fam, estilo, tam)
  return doc.splitTextToSize(String(txt || ''), ancho)
}

// Renglón justificado: reparte el espacio sobrante entre las palabras. El
// último renglón de cada párrafo, y uno que quedaría demasiado abierto, va
// alineado a la izquierda. La fuente ya debe estar puesta.
function renglon(doc, l, x, y, ancho, justificar) {
  const p = String(l).trim().split(/ +/)
  const anchos = p.map(w => doc.getTextWidth(w))
  const esp = doc.getTextWidth(' ')
  const gap = p.length > 1 ? (ancho - anchos.reduce((t, w) => t + w, 0)) / (p.length - 1) : 0
  // En columnas angostas una palabra larga deja renglones abiertos; se
  // justifican igual (hasta ~7 espacios) para que el bloque se vea parejo.
  const justo = justificar && p.length > 1 && gap <= esp * 7
  marcarPendientes(doc, p, anchos, x, y, justo ? gap : esp)
  if (!justo) { doc.text(l, x, y); return }
  let xx = x
  p.forEach((w, i) => { doc.text(w, xx, y); xx += anchos[i] + gap })
}

// ── Pendientes de captura (texto de plantilla entre corchetes) ───────────────
// En el borrador se resaltan en amarillo; la versión final no se genera
// mientras existan. `dentro` sigue un marcador que continúa en otro renglón.
// `refEjes`: { código: nombre corto } de los ejes que tienen capítulo de
// logros, para las referencias cruzadas («Véase también…»).
const OPC = { borrador: false, debug: false, dentro: false, refEjes: {} }
export function opcionesInforme({ borrador = false, debug = false, refEjes = {} } = {}) { Object.assign(OPC, { borrador, debug, dentro: false, refEjes }) }
const nuevoCampo = () => { OPC.dentro = false }
function marcarPendientes(doc, palabras, anchos, x, y, sep) {
  if (!OPC.borrador) return
  const alto = doc.getFontSize() * 0.3528
  let xx = x, x0 = null, x1 = 0
  const cierra = () => {
    if (x0 == null) return
    doc.setFillColor(255, 243, 176); doc.rect(x0 - 0.3, y - alto * 0.8, x1 - x0 + 0.6, alto * 1.08, 'F'); x0 = null
  }
  palabras.forEach((w, i) => {
    const abre = w.lastIndexOf('['), fin = w.lastIndexOf(']')
    const marcada = OPC.dentro || abre >= 0
    if (abre > fin) OPC.dentro = true; else if (fin >= 0) OPC.dentro = false
    if (marcada) { if (x0 == null) x0 = xx; x1 = xx + anchos[i] } else cierra()
    xx += anchos[i] + sep
  })
  cierra()
}
// Texto de un renglón (sin justificar) con el resaltado de pendientes.
function texto(doc, l, x, y) {
  const p = String(l ?? '').split(' ')
  marcarPendientes(doc, p, p.map(w => doc.getTextWidth(w)), x, y, doc.getTextWidth(' '))
  doc.text(String(l ?? ''), x, y)
}
const PENDIENTE = /\[[^\]]{1,60}\]/g
const CAMPOS_PENDIENTES = [['accion', 'Título'], ['descripcion', 'Descripción'], ['lugar', 'Lugar'], ['pie_foto', 'Pie de foto'], ['cifra_valor', 'Cifra'], ['cifra_etiqueta', 'Rótulo de la cifra']]
// Registra los pendientes de la acción con la página donde se publica.
function anotarPendientes(doc, ctx, a, seccion, conPie = true) {
  if (!ctx.pendientes) return
  CAMPOS_PENDIENTES.forEach(([k, campo]) => (String(a[k] ?? '').match(PENDIENTE) || []).forEach(m =>
    ctx.pendientes.push({ pag: doc.getNumberOfPages(), eje: String(seccion).split(' · ')[0], logro: sinPunto(a.accion), campo, marca: m })))
  // La nota de fuente va en el pie de foto: un logro en renglón compacto no la lleva.
  if (conPie && fuenteDe(a)) anotarFijos(doc, ctx, fuenteDe(a), sinPunto(a.accion), 'Fuente')
}

// Marcadores del contenido fijo (fundamento legal, fuentes): se anotan como
// pendientes `fijo`, que además impiden la versión final.
function anotarFijos(doc, ctx, textos, logro, campo) {
  if (!ctx.pendientes) return
  ;[].concat(textos).forEach(t => (String(t ?? '').match(PENDIENTE) || []).forEach(m =>
    ctx.pendientes.push({ pag: doc.getNumberOfPages(), eje: '', logro, campo, marca: m, fijo: true })))
}
// Fuente externa de un logro (nota al pie), si la tiene.
const fuenteDe = a => FUENTES_LOGRO.find(f => f.re.test(`${a.accion || ''} ${a.cifra_etiqueta || ''} ${a.descripcion || ''}`))?.nota || ''

function marco(doc, color, inset, lw) {
  trazo(doc, color); doc.setLineWidth(lw)
  doc.rect(inset, inset, W - inset * 2, H - inset * 2, 'S')
}

// Encabezado de las páginas interiores.
function encabezado(doc, ctx, seccion, color = GUINDA) {
  const lh = 8.2
  doc.addImage(ctx.imgs.logoGuinda.data, 'PNG', ML, 9, lh * RATIO.logo, lh, 'logoGuinda', 'FAST')
  versalitas(doc, 'Segundo Informe de Gobierno · Apizaco', ML + lh * RATIO.logo + 3, 14.2, { color: GUINDA })
  versalitas(doc, seccion, W - ML, 14.2, { color, align: 'right' })
  trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, 19.5, W - ML, 19.5)
}

function nuevaPagina(doc, ctx, seccion, color) {
  doc.addPage('letter', 'portrait')
  encabezado(doc, ctx, seccion, color)
  return 30
}

// Apertura de sección: etiqueta, título y filete dorado. Devuelve la Y libre.
function apertura(doc, y, etiqueta, titulo, color = GUINDA, tamTitulo = T.PAGINA) {
  versalitas(doc, etiqueta, ML, y, { color })
  const ls = lineas(doc, titulo, CW, F.SERIF, 'normal', tamTitulo)
  const lh = altoLinea(tamTitulo, 1.05)
  doc.setTextColor(TINTA[0], TINTA[1], TINTA[2])
  ls.forEach((l, i) => doc.text(l, ML, y + 4 + lh * (i + 0.78)))
  const yr = y + 4 + lh * ls.length + 3
  relleno(doc, DORADO); doc.rect(ML, yr, 22, 0.9, 'F')
  return yr + 10
}

function parrafos(doc, ctx, textos, y, { tam = T.CUERPO, color = [58, 46, 48], seccion, gap = 4 } = {}) {
  const lh = altoLinea(tam, 1.45)
  textos.forEach(p => {
    const ls = lineas(doc, p, CW, F.SANS, 'normal', tam)
    ls.forEach((l, i) => {
      if (y > PIE - 4) y = nuevaPagina(doc, ctx, seccion)
      fuente(doc, F.SANS, 'normal', tam, color)
      renglon(doc, l, ML, y, CW, i < ls.length - 1)
      y += lh
    })
    y += gap
  })
  return y
}

// Franja de cifras clave: filete superior grueso, divisiones finas.
function franjaCifras(doc, y, cifras, color = GUINDA) {
  const cw = CW / cifras.length
  // Los rótulos van completos, hasta en tres renglones: la franja crece con ellos.
  const rotulos = cifras.map(([, l]) => lineasVersalitas(doc, l, cw - 7).slice(0, 3))
  const mas = Math.max(0, Math.max(...rotulos.map(r => r.length)) - 2) * 3.1
  trazo(doc, TINTA); doc.setLineWidth(0.6); doc.line(ML, y, W - ML, y)
  cifras.forEach(([v, l], i) => {
    const x = ML + i * cw
    if (i) { trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(x, y + 3, x, y + 19 + mas) }
    fuente(doc, F.LIGHT, 'normal', D.CIFRA, color)
    ajustar(doc, String(v), F.LIGHT, 'normal', D.CIFRA, cw - 7, T.SECCION)  // montos largos
    doc.text(String(v), x + (i ? 4 : 0), y + 11.5)
    rotulos[i].forEach((t, k) => versalitas(doc, t, x + (i ? 4 : 0), y + 16 + k * 3.1))
  })
  trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(ML, y + 23 + mas, W - ML, y + 23 + mas)
  return y + 31 + mas
}

// Datos de presentación de un eje a partir de v_resumen_ejes + catálogo.
export function datosEje(eje, catalogo) {
  const cod = eje.codigo
  // E1-E5 y transversales A/B son del PMD; los demás (MS, AJ) son ejes
  // adicionales de la administración: sin numeral y rotulados por su nombre.
  const pmd = /^(E\d+|T[A-Z])$/.test(cod)
  const n = pmd ? cod.slice(1) : ''
  const kick = cod.startsWith('E') && pmd ? `Eje ${n}` : pmd ? `Eje Transversal ${n}` : 'Eje adicional'
  const nombre = String(eje.eje || '').replace(/^Transversal [AB]\s*[–-]\s*/, '')
  const sem = [eje.optimo || 0, eje.adecuado || 0, eje.riesgo || 0, eje.critico || 0]
  const total = eje.total_indicadores || 0, sinMeta = eje.sin_meta || 0
  return {
    sinMeta, sinDato: eje.sin_dato ?? Math.max(0, total - sem.reduce((t, v) => t + v, 0) - sinMeta),
    cod, n, kick, corto: pmd ? kick : nombre, nombre, color: eje.color_hex || catalogo?.color_hex || '#7B1F2C',
    descripcion: OBJETIVO_EJE[cod] || catalogo?.descripcion || '', total: eje.total_indicadores || 0, pct: eje.pct_promedio, sem,
  }
}

// ── Portada principal ────────────────────────────────────────────────────────
export async function portadaPrincipal(doc, ctx) {
  doc.addImage(await artePortadaPrincipal(), 'JPEG', 0, 0, W, H, 'artePortada', 'FAST')
  ctx.portadas.add(doc.getNumberOfPages())
  marco(doc, DORADO, 10, 0.3)

  const eh = 74, ew = eh * RATIO.escudo
  doc.addImage(ctx.imgs.escudoDorado.data, 'PNG', (W - ew) / 2, 34, ew, eh, 'escudoDorado', 'SLOW')

  versalitas(doc, 'H. Ayuntamiento de Apizaco, Tlaxcala', W / 2, 124, { tam: T.CUERPO, color: DORADO_CLARO, align: 'center' })
  versalitas(doc, 'Administración 2024 – 2027', W / 2, 129.5, { color: [226, 196, 202], align: 'center', estilo: 'normal' })

  relleno(doc, DORADO); doc.rect(W / 2 - 8, 147, 16, 0.4, 'F')
  versalitas(doc, 'Segundo', W / 2, 160, { tam: T.SECCION, color: DORADO, cs: 2.4, align: 'center' })
  fuente(doc, F.SERIF, 'normal', D.PORTADA, BLANCO)
  doc.text('Informe de', W / 2, 184, { align: 'center' })
  doc.text('Gobierno', W / 2, 205.5, { align: 'center' })
  relleno(doc, DORADO); doc.rect(W / 2 - 20, 213, 40, 0.6, 'F')
  fuente(doc, F.SANS, 'normal', T.LOGRO, [238, 222, 225])
  doc.text(PERIODO_LARGO, W / 2, 223, { align: 'center' })

  trazo(doc, DORADO); doc.setLineWidth(0.2); doc.line(26, 241, W - 26, 241)
  const lh = 17
  // Sin nombre del Presidente en la portada (decisión del 8 dic 2026).
  doc.addImage(ctx.imgs.logoBlanco.data, 'PNG', (W - lh * RATIO.logo) / 2, 246, lh * RATIO.logo, lh, 'logoBlanco', 'FAST')
}

// ── Página legal (después de la portada) ─────────────────────────────────────
// Identificación del documento: Ayuntamiento, periodo, corte, fundamento,
// área integradora y leyenda de documento público. Sin encabezado ni folio.
export function paginaLegal(doc, ctx, { corteLargo, nLogros }) {
  doc.addPage('letter', 'portrait')
  const page = doc.getNumberOfPages()
  ctx.portadas.add(page)
  const eh = 20, ew = eh * RATIO.escudo, X = ML + 12, AN = CW - 24
  let y = 118
  doc.addImage(ctx.imgs.escudoGuinda.data, 'PNG', X, y, ew, eh, 'escudoGuinda', 'SLOW')
  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); doc.text(LEGAL.ayuntamiento, X + ew + 6, y + 9)
  versalitas(doc, LEGAL.administracion, X + ew + 6, y + 14.5, { color: GUINDA })
  y += eh + 9
  relleno(doc, DORADO); doc.rect(X, y, 22, 0.6, 'F')
  y += 9
  const valores = { periodo: `del ${PERIODO_LARGO.replace(' – ', ' al ')}`, corte: corteLargo, logros: nLogros === 1 ? 'Un logro' : `${nLogros} logros` }
  const wR = 44, lh = altoLinea(T.CUERPO, 1.4)
  LEGAL.filas.forEach(([rotulo, valor]) => {
    const t = valor.replace(/\{(periodo|corte|logros)\}/g, (_, k) => valores[k])
    anotarFijos(doc, ctx, t, 'Página legal', rotulo)
    versalitas(doc, rotulo, X, y)
    const ls = lineas(doc, t, AN - wR, F.SANS, 'normal', T.CUERPO)
    fuente(doc, F.SANS, 'normal', T.CUERPO, TINTA); nuevoCampo()
    ls.forEach((l, i) => texto(doc, l, X + wR, y + i * lh))
    y += ls.length * lh + 2.6
    trazo(doc, LINEA); doc.setLineWidth(0.15); doc.line(X, y - 1.6, X + AN, y - 1.6)
    y += 2.6
  })
  y += 4
  const ley = lineas(doc, LEGAL.leyenda, AN, F.SERIF, 'italic', T.LOGRO)
  fuente(doc, F.SERIF, 'italic', T.LOGRO, SUB)
  ley.forEach((l, i) => doc.text(l, X, y + i * altoLinea(T.LOGRO, 1.3)))
  return page
}

// Clave visible de un eje, como en la Presentación: 1 a 5 para los Ejes
// Rectores, A y B para los Ejes Transversales; los adicionales no llevan.
const claveVisible = cod => /^E(\d+)$/.exec(cod)?.[1] ?? /^T([A-Z])$/.exec(cod)?.[1] ?? ''

// ── Índice (se llena al final) ───────────────────────────────────────────
export function indice(doc, ctx, entradas, pagina = 2) {
  doc.setPage(pagina)
  encabezado(doc, ctx, 'Contenido')
  let y = apertura(doc, 34, 'Segundo Informe de Gobierno', 'Contenido')
  const fila = (e, conEje) => {
    const x = ML + (conEje ? 14 : 0)
    if (conEje) {
      relleno(doc, hexARgb(e.color)); doc.rect(ML, y - 3.6, 9, 4.6, 'F')
      versalitas(doc, claveVisible(e.cod), ML + 4.5, y - 0.4, { color: BLANCO, align: 'center' })
    }
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
    const t = doc.splitTextToSize(e.label, CW - 40 - (conEje ? 14 : 0))[0]
    doc.text(t, x, y)
    const tw = doc.getTextWidth(t)
    fuente(doc, F.SANS, 'bold', T.CUERPO, GUINDA)
    const pn = String(e.page)
    doc.text(pn, W - ML, y, { align: 'right' })
    doc.link(ML, y - 5, CW, 7, { pageNumber: e.page })
    trazo(doc, [200, 190, 188]); doc.setLineWidth(0.25); doc.setLineDashPattern([0.3, 1.2], 0)
    doc.line(x + tw + 3, y - 0.6, W - ML - doc.getTextWidth(pn) - 3, y - 0.6)
    doc.setLineDashPattern([], 0)
    y += 8.4
  }
  entradas.filter(e => !e.cod && !e.anexo && !e.cierre).forEach(e => fila(e, false))
  y += 4
  versalitas(doc, 'Ejes Rectores, Ejes Transversales y ejes adicionales', ML, y, { color: GUINDA })
  y += 9
  entradas.filter(e => e.cod).forEach(e => fila(e, true))
  // Lo que cierra los ejes (la agenda del tercer año) va tras ellos, como en el documento.
  const cierre = entradas.filter(e => e.cierre)
  if (cierre.length) { y += 4; cierre.forEach(e => fila(e, false)) }
  const anexos = entradas.filter(e => e.anexo)
  if (anexos.length) {
    y += 4
    versalitas(doc, 'Anexo', ML, y, { color: GUINDA })
    y += 9
    anexos.forEach(e => fila(e, false))
  }
}

// ── Presentación ─────────────────────────────────────────────────────────────
export function presentacion(doc, ctx, ejes) {
  let y = nuevaPagina(doc, ctx, 'Presentación')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'Segundo Informe de Gobierno', 'Presentación')
  anotarFijos(doc, ctx, PRESENTACION_PARRAFOS, 'Presentación', 'Fundamento legal')
  y = parrafos(doc, ctx, PRESENTACION_PARRAFOS, y, { seccion: 'Presentación' })
  y += 2
  PRESENTACION_EJES.forEach((l, i) => {
    const e = ejes[i]
    const col = e ? hexARgb(e.color_hex || '#7B1F2C') : GUINDA
    relleno(doc, col); doc.rect(ML, y - 3.4, 1.4, 4.6, 'F')
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
    doc.text(l.replace(/^(\d+|Transversal [AB])\.\s*/, ''), ML + 5, y)
    versalitas(doc, (l.match(/^(\d+|Transversal [AB])/)?.[0] || '').replace(/^(\d+)$/, 'Eje $1').replace('Transversal', 'Eje Transversal'), W - ML, y, { color: col, align: 'right' })
    y += 8.5
  })
  y += 3
  fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
  doc.text(PRESENTACION_ADICIONALES_TEXTO, ML, y)
  y += 9
  PRESENTACION_ADICIONALES.forEach((l, i) => {
    const e = ejes[PRESENTACION_EJES.length + i]
    const col = e ? hexARgb(e.color_hex || '#7B1F2C') : GUINDA
    relleno(doc, col); doc.rect(ML, y - 3.4, 1.4, 4.6, 'F')
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
    doc.text(l, ML + 5, y)
    versalitas(doc, 'Eje adicional', W - ML, y, { color: col, align: 'right' })
    y += 8.5
  })
  return page
}

// ── Mensaje del Presidente ───────────────────────────────────────────────────
export function mensajePresidente(doc, ctx) {
  let y = nuevaPagina(doc, ctx, 'Mensaje del Presidente Municipal')
  const page = doc.getNumberOfPages()

  // Foto oficial en retrato a la derecha del título y la cita (así el mensaje
  // cabe en una página); recorte centrado en el Presidente, filete dorado abajo.
  const foto = ctx.imgs.fotoPresidente
  const pw = foto ? 64 : 0, ph = 74, y0 = y
  if (foto) {
    doc.addImage(recortarFoto(foto.el, pw / ph, 1200, { x: 0.86, y: 0 }), 'JPEG', W - ML - pw, y0, pw, ph, 'fotoPresidente', 'FAST')
    relleno(doc, DORADO); doc.rect(W - ML - pw, y0 + ph, pw, 0.9, 'F')
  }
  y = apertura(doc, y + 4, 'Mensaje del', 'Presidente Municipal')

  // Cita de apertura junto a la foto; la firma va una sola vez, al final.
  const tw = foto ? CW - pw - 20 : 150, lhQ = altoLinea(T.SECCION, 1.3)
  fuente(doc, F.SERIF, 'normal', D.PORTADILLA, DORADO)
  doc.text('“', ML - 1, y + 10)
  const primero = lineas(doc, MENSAJE_PRESIDENTE[0], tw, F.SERIF, 'italic', T.SECCION)
  fuente(doc, F.SERIF, 'italic', T.SECCION, GUINDA)
  primero.forEach((l, i) => renglon(doc, l, ML + 12, y + 8 + i * lhQ, tw, i < primero.length - 1))
  y += 8 + primero.length * lhQ + 8
  if (foto) y = Math.max(y, y0 + ph + 8)
  const cuerpo = MENSAJE_PRESIDENTE.slice(1, -1)
  y = parrafos(doc, ctx, cuerpo, y, { seccion: 'Mensaje del Presidente Municipal' })
  if (y > PIE - 38) y = nuevaPagina(doc, ctx, 'Mensaje del Presidente Municipal')
  fuente(doc, F.SERIF, 'italic', T.SECCION, GUINDA)
  doc.text(MENSAJE_LEMA, ML, y + 5)
  y += 14
  trazo(doc, DORADO); doc.setLineWidth(0.3); doc.line(W - ML - 70, y, W - ML, y)
  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
  doc.text('Javier Rivera Bonilla', W - ML, y + 7, { align: 'right' })
  versalitas(doc, 'Presidente Municipal de Apizaco', W - ML, y + 12, { color: SUB, align: 'right' })
  fuente(doc, F.SANS, 'normal', T.TABLA, SUB)
  doc.text(MENSAJE_PRESIDENTE[MENSAJE_PRESIDENTE.length - 1], W - ML, y + 17, { align: 'right' })
  return page
}

// Tablas con el estilo del Informe.
function tabla(doc, ctx, seccion, color, opciones) {
  const { didParseCell, styles = {}, ...resto } = opciones
  autoTable(doc, {
    margin: { left: ML, right: ML, top: 28, bottom: 22 },
    styles: { font: F.SANS, fontSize: T.TABLA, cellPadding: { top: 2.4, bottom: 2.4, left: 2.5, right: 2.5 }, textColor: TINTA, lineColor: LINEA, lineWidth: { bottom: 0.15 }, valign: 'middle', overflow: 'linebreak', ...styles },
    headStyles: { font: F.SANS, fontStyle: 'bold', fillColor: color, textColor: BLANCO, fontSize: T.ROTULO, lineWidth: 0, halign: 'center' },
    alternateRowStyles: { fillColor: ALT },
    didDrawPage: data => { if (data.pageNumber > 1) encabezado(doc, ctx, seccion, color) },
    ...resto,
    // Los encabezados de columna van centrados aunque la columna se alinee distinto.
    didParseCell: data => {
      if (data.section === 'head') data.cell.styles.halign = 'center'
      didParseCell?.(data)
    },
  })
  return doc.lastAutoTable.finalY
}

export function cabildo(doc, ctx) {
  let y = nuevaPagina(doc, ctx, 'Integrantes del H. Cabildo')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'H. Ayuntamiento de Apizaco · 2024 – 2027', 'Integrantes del H. Cabildo')
  tabla(doc, ctx, 'Integrantes del H. Cabildo', GUINDA, {
    startY: y, head: [['Cargo', 'Nombre']], body: CABILDO,
    styles: { cellPadding: { top: 3, bottom: 3, left: 3, right: 3 } },
    columnStyles: { 0: { cellWidth: 92, textColor: SUB }, 1: { fontStyle: 'bold' } },
  })
  return page
}

export function gabinete(doc, ctx) {
  let y = nuevaPagina(doc, ctx, 'Gabinete Municipal')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'H. Ayuntamiento de Apizaco · 2024 – 2027', 'Gabinete Municipal')
  // Dos columnas: el directorio se reparte en dos tablas parejas, con aire
  // entre filas (en una sola no cabría sin apretar los renglones).
  const mitad = Math.ceil(GABINETE.length / 2), sep = 8, wc = (CW - sep) / 2
  const op = {
    startY: y, head: [['Cargo / Dependencia', 'Titular']],
    styles: { cellPadding: { top: 2, bottom: 2, left: 2.2, right: 2.2 } },
    columnStyles: { 0: { cellWidth: wc * 0.54, textColor: SUB }, 1: { fontStyle: 'bold' } },
  }
  tabla(doc, ctx, 'Gabinete Municipal', GUINDA, { ...op, body: GABINETE.slice(0, mitad), margin: { left: ML, right: ML + wc + sep, top: 28, bottom: 22 } })
  tabla(doc, ctx, 'Gabinete Municipal', GUINDA, { ...op, body: GABINETE.slice(mitad), margin: { left: ML + wc + sep, right: ML, top: 28, bottom: 22 } })
  return page
}

// ── Acciones del H. Cabildo ──────────────────────────────────────────────────
// Página ejecutiva de un integrante (informeCabildo.js arma la ficha). Cinco
// zonas bajo el encabezado corrido: banda guinda con rótulo, nombre y cifras;
// logro destacado con su fotografía; los montos por rubro (barra proporcional
// o recuadros); y las acciones en columnas temáticas, cada una con su foto.
// En las regidurías (`regiduria`) los montos son recursos gestionados, no
// inversión: cambian los rótulos y el bloque lleva una nota al pie.
//   ficha = { rotulo, nombre, adscripcion, regiduria, cifras: [[valor, rótulo]],
//     destacado: { antetitulo, titulo, texto, cifras, foto, pie },
//     montos: { total, rubros: [{ monto, nombre }] } | null,
//     columnas: [{ titulo, foto, etiquetaFoto, resumen, compacta, acciones: [{ titulo, detalle, monto }] }] }
// `foto` es la imagen ya cargada (o null). Medidas del diseño en puntos.
const CB = {
  MX: 36 * (25.4 / 72), DORADO: [201, 169, 97], DORADO_TXT: [227, 205, 151], ROSA: [180, 86, 106],
  FONDO: [247, 242, 234], LINEA: [236, 230, 226], Y_BANDA: 20.5, H_BANDA: 135 * (25.4 / 72),
}
const SEC_CABILDO = 'Honorable Cabildo de Apizaco'
const NOTA_REGIDURIA = 'Los montos corresponden a recursos del Ayuntamiento gestionados por la regiduría y ejercidos por la administración municipal conforme al Presupuesto de Egresos autorizado. Las regidurías no ejercen recursos públicos (art. 45, fr. XII, Ley Municipal del Estado de Tlaxcala).'

// Fotografía en su marco (regla de ajusteFoto). Sin foto: en el borrador, un
// recuadro punteado con su rótulo (y la anotación en pendientes); en la
// versión final no se dibuja nada. Devuelve si ocupó el espacio.
function fotoCabildo(doc, ctx, foto, x, y, w, h, rotulo, integrante) {
  if (foto) { dibujarFoto(doc, ctx, foto, x, y, w, h, { fondo: CB.FONDO, id: 'Cabildo', titulo: `${integrante} · ${rotulo}` }); return true }
  ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: 'Cabildo', logro: integrante, campo: 'Fotografía', marca: `[${rotulo}]` })
  if (!OPC.borrador) return false
  relleno(doc, CB.FONDO); doc.rect(x, y, w, h, 'F')
  trazo(doc, SUB); doc.setLineWidth(0.25); doc.setLineDashPattern([1.2, 1.2], 0); doc.rect(x, y, w, h, 'S'); doc.setLineDashPattern([], 0)
  const ls = lineas(doc, `[${rotulo}]`, w - 6, F.SANS, 'normal', T.PIE)
  fuente(doc, F.SANS, 'normal', T.PIE, SUB)
  ls.forEach((l, i) => doc.text(l, x + w / 2, y + h / 2 + (i - (ls.length - 1) / 2) * 3.4, { align: 'center' }))
  return true
}

function paginaCabildo(doc, ctx, f) {
  const MX = CB.MX, AW = W - MX * 2
  nuevaPagina(doc, ctx, SEC_CABILDO)
  const pend = (campo, t) => (String(t ?? '').match(PENDIENTE) || []).forEach(m =>
    ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: 'Cabildo', logro: f.nombre, campo, marca: m }))
  // Una acción con el monto sin capturar se imprime sin monto y se anota.
  const sinMonto = a => { if (a.sinMonto) ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: 'Cabildo', logro: f.nombre, campo: 'Monto', marca: `Monto no capturado: ${sinPunto(a.titulo)}` }) }

  // ── Zona B · Banda del titular ──
  let y = CB.Y_BANDA
  relleno(doc, GUINDA); doc.rect(0, y, W, CB.H_BANDA, 'F')
  versalitas(doc, f.rotulo, MX, y + 10.5, { color: CB.DORADO_TXT })
  ajustar(doc, f.nombre, F.SERIF, 'normal', T.PAGINA, AW, T.DESTACADO)
  doc.setTextColor(255, 255, 255); doc.text(f.nombre, MX, y + 23.5)
  if (f.adscripcion) {
    ajustar(doc, f.adscripcion, F.SANS, 'normal', T.CUERPO, AW, T.ROTULO)
    doc.setTextColor(255, 255, 255); nuevoCampo(); texto(doc, f.adscripcion, MX, y + 30.5); pend('Adscripción', f.adscripcion)
  }
  // Cifras a la derecha, alineadas abajo, con filete dorado a la izquierda.
  const anchoRot = t => { fuente(doc, F.SANS, 'bold', T.ROTULO); const s = String(t).toUpperCase(); return doc.getTextWidth(s) + espaciado(T.ROTULO) * (s.length - 1) }
  let xc = W - MX
  ;[...(f.cifras || [])].reverse().forEach(([v, l]) => {
    fuente(doc, F.SERIF, 'normal', D.CIFRA)
    const w = Math.max(doc.getTextWidth(String(v)), anchoRot(l)) + 4
    xc -= w
    relleno(doc, CB.DORADO); doc.rect(xc, y + CB.H_BANDA - 18.4, 0.55, 13.6, 'F')
    fuente(doc, F.SERIF, 'normal', D.CIFRA, BLANCO); nuevoCampo(); texto(doc, String(v), xc + 2.6, y + CB.H_BANDA - 10.6)
    versalitas(doc, l, xc + 2.6, y + CB.H_BANDA - 5.4, { color: CB.DORADO_TXT })
    pend('Cifra de la banda', v)
    xc -= 7
  })
  y += CB.H_BANDA + 5

  // ── Marcos de las fotografías ──
  // Las fotos llenan sus marcos (regla de altosMarco): la principal conserva
  // su ancho; las de las columnas comparten un solo alto. Como la página es una sola, los marcos crecen
  // hasta donde cabe todo: si no cabe, bajan por pasos hacia su alto de base.
  const d = f.destacado
  const FH = 138 * PT, FW = FH * 1.5, FH_COL = 78 * PT
  const inv = f.montos
  const notaReg = inv?.rubros?.length && f.regiduria ? lineas(doc, NOTA_REGIDURIA, AW, F.SANS, 'normal', T.NOTA) : []
  const altoD = inv?.rubros?.length ? 75 * PT - 1.5 + (notaReg.length ? notaReg.length * 2.9 + 0.7 : 0) : 0
  const cols = (f.columnas || []).filter(c => c.acciones?.length)
  const GAP_COL = 16 * PT, cw = cols.length ? (AW - GAP_COL * (cols.length - 1)) / cols.length : AW
  const hayFoto = c => !!c.foto || OPC.borrador
  const altoCol = (c, k, hF) => (hayFoto(c) ? hF + 2.2 : 0) + 10 + lineas(doc, c.titulo, cw, F.SERIF, 'normal', T.SECCION).slice(0, 2).length * 5.4 - 5.4 + (c.compacta
    ? (c.resumen ? 6.3 : 0) + Math.min(8, c.acciones.length) * 5.6 * k
    : c.acciones.slice(0, 5).reduce((t, a) => t + ((lineas(doc, sinPunto(a.titulo), cw, F.SANS, 'bold', T.TABLA).slice(0, 2).length - 1) * 3.5 + 9.6) * k, 0))
  const fotosCol = cols.map(c => c.foto).filter(Boolean)
  let hD = FH, hC = FH_COL, yCols = y
  for (const s of [1, 0.75, 0.5, 0.25, 0]) {
    hD = d?.foto ? acotar(FH * (1 + 0.3 * s), ...altosMarco([d.foto], FW)) : FH
    hC = fotosCol.length ? acotar(FH_COL + (Math.min(cw / 1.5, 45) - FH_COL) * s, ...altosMarco(fotosCol, cw, { rMax: 2.2 })) : FH_COL
    yCols = y + (d ? Math.max(hD, FH) + 10 : 0) + altoD
    if (!cols.length || Math.max(...cols.map(c => altoCol(c, 0.84, hC))) <= PIE - yCols) break
  }

  // ── Zona C · Logro destacado ──
  const HZ = Math.max(hD, FH)
  if (d) {
    const hay = fotoCabildo(doc, ctx, d.foto, MX, y, FW, hD, 'Fotografía 1 · acción principal', f.nombre)
    if (hay && d.pie) {
      // El pie va pegado a la foto, en uno o dos renglones.
      const lp = lineas(doc, d.pie, FW, F.SERIF, 'italic', T.PIE).slice(0, 2)
      fuente(doc, F.SERIF, 'italic', T.PIE, SUB); nuevoCampo(); lp.forEach((l, i) => texto(doc, l, MX, y + hD + 3.4 + i * 3)); pend('Pie de foto', d.pie)
    }
    const x = hay ? MX + FW + 6.5 : MX, w = W - MX - x
    versalitas(doc, d.antetitulo || 'Acción principal', x, y + 2.6, { color: GUINDA })
    // El título va en dos renglones: si no cabe, baja un escalón de la escala
    // (en el último admite tres) antes de cortarse.
    let tTit = T.DESTACADO, lt = []
    for (const paso of escalones(T.DESTACADO, T.SECCION)) { tTit = paso; lt = lineas(doc, d.titulo, w, F.SERIF, 'normal', tTit); if (lt.length <= 2) break }
    lt = lt.slice(0, tTit === T.SECCION ? 3 : 2)
    const pasoTit = 7.4 * tTit / 20
    fuente(doc, F.SERIF, 'normal', tTit, TINTA); nuevoCampo()
    lt.forEach((l, i) => texto(doc, l, x, y + 11 + i * pasoTit)); pend('Título del destacado', d.titulo)
    let yt = y + 11 + (lt.length - 1) * pasoTit + 6.2
    // El párrafo reduce su cuerpo hasta caber sobre las cifras del logro.
    const yCif = y + HZ - 7.4
    let tam = T.CUERPO, lp = []
    for (const paso of escalones(T.CUERPO, T.PIE)) { tam = paso; lp = lineas(doc, d.texto, w, F.SANS, 'normal', tam); if (yt + (lp.length - 1) * altoLinea(tam, 1.38) <= yCif - 2.2) break }
    fuente(doc, F.SANS, 'normal', tam, [58, 46, 48]); nuevoCampo()
    lp.forEach((l, i) => renglon(doc, l, x, yt + i * altoLinea(tam, 1.38), w, i < lp.length - 1)); pend('Texto del destacado', d.texto)
    ;(d.cifras || []).slice(0, 2).forEach(([v, l], i) => {
      const xx = x + i * (w / 2)
      fuente(doc, F.SANS, 'bold', T.LOGRO, GUINDA); nuevoCampo(); texto(doc, String(v), xx, yCif + 4.6)
      versalitas(doc, l, xx, yCif + 8.6, { color: SUB }); pend('Cifra del destacado', v)
    })
    y += HZ + 10
  }

  // Cuadre: el total por rubros es la suma de los montos de las acciones que
  // se listan (si todas caben en sus columnas). Si no coincide, se anota.
  if (inv?.rubros?.length) {
    const listadas = cols.flatMap(c => c.acciones.slice(0, c.compacta ? 8 : 5))
    const todas = cols.reduce((t, c) => t + c.acciones.length, 0)
    const suma = listadas.reduce((t, a) => t + Math.round(Number(a.monto) || 0), 0)
    const sumaRubros = inv.rubros.reduce((t, r) => t + Math.round(r.monto), 0)
    if (Math.round(inv.total) !== sumaRubros) ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: 'Cabildo', logro: f.nombre, campo: 'Cuadre', marca: `El total (${pesos(inv.total)}) no es la suma de los rubros (${pesos(sumaRubros)})` })
    if (listadas.length === todas && suma > 0 && suma !== sumaRubros) ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: 'Cabildo', logro: f.nombre, campo: 'Cuadre', marca: `Los rubros suman ${pesos(sumaRubros)} y las acciones listadas ${pesos(suma)}` })
  }

  // ── Zona D · Montos por rubro ──
  if (inv?.rubros?.length) {
    trazo(doc, CB.LINEA); doc.setLineWidth(0.25); doc.line(MX, y - 2, W - MX, y - 2)
    versalitas(doc, f.regiduria ? 'Recursos gestionados' : 'En qué se invirtió', MX, y + 3, { color: GUINDA })
    const tt = `${f.regiduria ? 'Recurso municipal gestionado' : 'Inversión total'}: ${pesos(inv.total)}`
    fuente(doc, F.SANS, 'bold', T.CUERPO, TINTA); doc.text(tt, W - MX, y + 3, { align: 'right' })
    const colores = [GUINDA, CB.ROSA, CB.DORADO]
    const comparables = inv.rubros.every(r => r.monto >= inv.total * 0.1)
    if (comparables) {
      const GAP = 0.8, util = AW - GAP * (inv.rubros.length - 1)
      let x = MX
      inv.rubros.forEach((r, i) => {
        const w = util * r.monto / inv.total
        relleno(doc, colores[i % 3]); doc.rect(x, y + 6.5, w, 9 * PT, 'F')
        fuente(doc, F.SANS, 'bold', T.CUERPO, TINTA); doc.text(pesos(r.monto), x, y + 15)
        const ln = lineas(doc, r.nombre, Math.max(w - 2, 30), F.SANS, 'normal', T.TABLA).slice(0, 2)
        fuente(doc, F.SANS, 'normal', T.TABLA, SUB); nuevoCampo(); ln.forEach((l, k) => texto(doc, l, x, y + 18.6 + k * 3.3))
        x += w + GAP
      })
    } else {
      const GAP = 4, w = (AW - GAP * (inv.rubros.length - 1)) / inv.rubros.length
      inv.rubros.forEach((r, i) => {
        const x = MX + i * (w + GAP)
        relleno(doc, CB.FONDO); doc.rect(x, y + 5.5, w, 15.5, 'F')
        relleno(doc, colores[i % 3]); doc.rect(x, y + 5.5, 0.7, 15.5, 'F')
        fuente(doc, F.SERIF, 'normal', D.CIFRA_MENOR, GUINDA); doc.text(pesos(r.monto), x + 3.5, y + 12.6)
        const ln = lineas(doc, r.nombre, w - 6, F.SANS, 'normal', T.TABLA).slice(0, 2)
        fuente(doc, F.SANS, 'normal', T.TABLA, SUB); nuevoCampo(); ln.forEach((l, k) => texto(doc, l, x + 3.5, y + 16.3 + k * 3.2))
      })
    }
    y += 75 * PT - 1.5
    // Regidurías: nota al pie del bloque.
    if (f.regiduria) {
      const ln = notaReg
      fuente(doc, F.SANS, 'normal', T.NOTA, SUB)
      ln.forEach((l, k) => doc.text(l, MX, y - 1.1 + k * 2.9))
      y += ln.length * 2.9 + 0.7
    }
  }

  // ── Zona E · Acciones en columnas temáticas ──
  if (cols.length) {
    const GAP = GAP_COL
    const colores = [GUINDA, CB.ROSA, CB.DORADO]
    // Las listas aprietan su separación (no el cuerpo) hasta caber sobre el pie.
    let fe = 1
    while (fe > 0.84 && Math.max(...cols.map(c => altoCol(c, fe, hC))) > PIE - y) fe -= 0.02
    cols.forEach((c, i) => {
      const x = MX + i * (cw + GAP)
      let yy = y
      if (fotoCabildo(doc, ctx, c.foto, x, yy, cw, hC, c.etiquetaFoto || `Fotografía ${i + 2} · ${c.titulo.toLowerCase()}`, f.nombre)) yy += hC + 2.2
      relleno(doc, colores[i % 3]); doc.rect(x, yy, cw, 2 * PT, 'F')
      const lt = lineas(doc, c.titulo, cw, F.SERIF, 'normal', T.SECCION).slice(0, 2)
      fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); nuevoCampo()
      lt.forEach((l, k) => texto(doc, l, x, yy + 6.6 + k * 5.4))
      yy += 6.6 + (lt.length - 1) * 5.4 + 3.4
      if (c.compacta) {
        // Lista compacta: frase de resumen y una línea por acción con su monto.
        if (c.resumen) {
          const lr = lineas(doc, c.resumen, cw, F.SERIF, 'italic', T.CUERPO).slice(0, 2)
          fuente(doc, F.SERIF, 'italic', T.CUERPO, SUB); nuevoCampo(); lr.forEach((l, k) => texto(doc, l, x, yy + 2.6 + k * 3.7))
          yy += lr.length * 3.7 + 2.6
        }
        c.acciones.slice(0, 8).forEach(a => {
          trazo(doc, CB.LINEA); doc.setLineWidth(0.2); doc.line(x, yy, x + cw, yy)
          // Sin monto: «sin erogación», en gris y más chico; sin capturar, nada.
          const conMonto = a.monto > 0, m = conMonto ? pesos(a.monto) : (a.nota || '')
          fuente(doc, F.SANS, conMonto ? 'bold' : 'normal', conMonto ? T.TABLA : T.ROTULO, conMonto ? TINTA : SUB); const wm = m ? doc.getTextWidth(m) + 2 : 0
          if (m) doc.text(m, x + cw, yy + 3.9, { align: 'right' })
          sinMonto(a)
          ajustar(doc, sinPunto(a.titulo), F.SANS, 'normal', T.TABLA, cw - wm, T.ROTULO)
          doc.setTextColor(TINTA[0], TINTA[1], TINTA[2]); nuevoCampo(); texto(doc, sinPunto(a.titulo), x, yy + 3.9); pend('Acción', a.titulo)
          yy += 5.6 * fe
        })
      } else {
        c.acciones.slice(0, 5).forEach((a, k) => {
          if (k) { trazo(doc, CB.LINEA); doc.setLineWidth(0.2); doc.line(x, yy, x + cw, yy) }
          const la = lineas(doc, sinPunto(a.titulo), cw, F.SANS, 'bold', T.TABLA).slice(0, 2)
          fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); nuevoCampo()
          la.forEach((l, j) => texto(doc, l, x, yy + (3.7 + j * 3.5) * fe)); pend('Acción', a.titulo)
          yy += (3.7 + (la.length - 1) * 3.5) * fe
          // El detalle (fecha · monto y, si la lleva, una nota) baja de renglón si no cabe.
          const ld = lineas(doc, a.detalle || '', cw, F.SANS, 'normal', T.PIE).slice(0, 3)
          fuente(doc, F.SANS, 'normal', T.PIE, SUB); nuevoCampo(); ld.forEach((l, j) => texto(doc, l, x, yy + (3.6 + j * 3.1) * fe)); pend('Acción', a.detalle); sinMonto(a)
          yy += (5.9 + Math.max(0, ld.length - 1) * 3.1) * fe
        })
      }
    })
  }
  return doc.getNumberOfPages()
}

// Página de presentación del Cabildo y una página por ficha, en el orden
// recibido. La presentación lleva la fotografía del Cabildo, el texto y la
// integración de quienes enviaron información, con la página de cada uno.
// indice: [[cargo, nombre, comisión o comunidad, posición de su página o −1]]
// de todo el directorio; faltantes: [[cargo, nombre]] sin acciones (solo se
// anotan en los pendientes del borrador). Devuelve la página de presentación.
export async function accionesCabildo(doc, ctx, fichas, { indice = [], faltantes = [] } = {}) {
  let y = nuevaPagina(doc, ctx, SEC_CABILDO)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'H. Ayuntamiento de Apizaco · 2024 – 2027', SEC_CABILDO)
  const foto = ctx.imgs.fotoCabildo
  if (foto) {
    const RATIO_PLENO = 3.5, fh = CW / RATIO_PLENO
    doc.addImage(recortarFoto(foto.el, RATIO_PLENO, 1800, { x: 0.5, y: 0.15 }), 'JPEG', ML, y - 3, CW, fh, 'fotoCabildo', 'FAST')
    fuente(doc, F.SERIF, 'italic', T.PIE, SUB)
    doc.text('Integrantes del Honorable Cabildo de Apizaco, en la Sala de Cabildo.', ML, y - 3 + fh + 3.8)
    y += fh + 7
  }
  y = parrafos(doc, ctx, CABILDO_PRESENTACION, y, { seccion: SEC_CABILDO, gap: 2.5 })
  versalitas(doc, 'Integración del Honorable Cabildo', ML, y + 1.5, { color: GUINDA })
  y += 4.5
  // Cada integrante ocupa una sola página: su folio se conoce de antemano.
  // Solo se listan quienes enviaron información (tienen página propia); el
  // Presidente Municipal encabeza la integración.
  const filas = [[CABILDO[0][0], CABILDO[0][1], 'Preside el Honorable Cabildo', ''],
    ...indice.filter(([, , , i]) => i >= 0).map(([cargo, nombre, adscripcion, i]) => [cargo, nombre, adscripcion, String(page + 1 + i)])]
  faltantes.forEach(([cargo, nombre]) => ctx.pendientes?.push({ pag: page, eje: 'Cabildo', logro: nombre, campo: cargo, marca: 'No envió información para este espacio (participación voluntaria)' }))
  tabla(doc, ctx, SEC_CABILDO, GUINDA, {
    startY: y, margin: { left: ML, right: ML, top: 28, bottom: 15 }, head: [['Cargo', 'Integrante', 'Comisión o comunidad', 'Página']], body: filas,
    styles: { cellPadding: { top: 0.6, bottom: 0.6, left: 2.5, right: 2.5 } },
    columnStyles: { 0: { cellWidth: 40, textColor: SUB }, 1: { cellWidth: 47, fontStyle: 'bold' }, 3: { cellWidth: 14, halign: 'center' } },
  })
  // Si la tabla no cupo en la página, los folios anunciados ya no valen.
  if (doc.getNumberOfPages() !== page) throw new Error('La página de presentación del Cabildo no cupo en una hoja.')
  for (const f of fichas) paginaCabildo(doc, ctx, f)
  return page
}

// ── Portada de eje ───────────────────────────────────────────────────────────
// Arriba, el diagrama conceptual del eje (pictograma central y sus programas
// del PMD); abajo, numeral, nombre, descripción y cifras.
// `cifras`: hasta dos pares [valor, rótulo] del pie de la portada (logros e
// inversión del eje); sin cifras, el pie queda solo con su filete.
export async function portadaEje(doc, ctx, d, foto, satelites = [], cifras = []) {
  doc.addPage('letter', 'portrait')
  const page = doc.getNumberOfPages()
  ctx.portadas.add(page)

  // 1) Medidas del bloque de texto, de abajo hacia arriba.
  const X = 21
  const pie = H - 15, yb = pie - 9, yn = yb - 9, ysep = yn - 15
  const anchoDesc = W - X * 2 - 24
  const desc = lineas(doc, d.descripcion, anchoDesc, F.SERIF, 'italic', T.SECCION)
  const lhd = altoLinea(T.SECCION, 1.3)
  const yDescFin = ysep - 9
  const yDescIni = yDescFin - (desc.length - 1) * lhd
  const nom = lineas(doc, d.nombre, W - X * 2 - 12, F.SERIF, 'normal', D.PORTADILLA)
  const lhn = altoLinea(D.PORTADILLA, 1.02)
  const yNomFin = yDescIni - (desc.length ? 10 : 2)
  const yNomIni = yNomFin - (nom.length - 1) * lhn
  const yRegla = yNomIni - altoLinea(D.PORTADILLA, 0.78) - 5
  const tamN = d.n.length > 1 ? D.MARCA : D.NUMERAL
  const yKick = d.n ? yRegla - 5 - tamN * 0.3528 * 0.68 - 6 : yRegla - 6

  // 2) Diagrama en el espacio libre entre el encabezado y el numeral: los
  // satélites se reparten parejo en una órbita elíptica alrededor del centro.
  // Con número par se gira medio paso para que ninguno quede justo arriba o
  // abajo (con 2 quedan a izquierda y derecha); con impar, uno va arriba.
  const top = 48, bottom = yKick - 8
  const rS = 7.2, cx = W / 2, cy = (top + bottom) / 2, mitad = (bottom - top) / 2
  const n = satelites.length
  const paso = 360 / Math.max(n, 1)
  const inicio = n % 2 === 0 ? -90 + paso / 2 : -90
  const ry = Math.max(17, Math.min(33, mitad - rS - 7))
  const rx = Math.min(60, ry * 1.85)
  const rC = Math.max(9.5, Math.min(14.5, ry - rS - 4))
  const sats = satelites.map((st, i) => {
    const a = (inicio + i * paso) * Math.PI / 180
    return { ...st, a, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }
  })
  const arte = await artePortadaEje(d.color, foto, { cx, cy, rx, ry, rC, rS, centro: CENTRO[d.cod] || CENTRO.E5, satelites: sats })
  doc.addImage(arte, 'JPEG', 0, 0, W, H, `arteEje${d.cod}`, 'FAST')
  marco(doc, DORADO_CLARO, 9, 0.25)
  // Rótulos hacia afuera de la órbita: arriba o abajo de los satélites cercanos
  // al eje vertical, al costado en los demás (sin salirse del marco).
  const LH_R = 3.1, ROTULO = [250, 244, 236]
  sats.forEach(st => {
    const cos = Math.cos(st.a), sin = Math.sin(st.a)
    const vertical = Math.abs(cos) < 0.34
    const derecha = cos > 0
    const xLado = derecha ? st.x + rS + 3.2 : st.x - rS - 3.2
    const ancho = vertical ? 38 : Math.max(20, Math.min(34, derecha ? W - 13 - xLado : xLado - 13))
    const ls = lineasVersalitas(doc, st.rotulo, ancho).slice(0, 2)
    const op = { color: ROTULO }
    ls.forEach((l, k) => {
      if (vertical) {
        const y = sin < 0 ? st.y - rS - 3.4 - (ls.length - 1 - k) * LH_R : st.y + rS + 5.2 + k * LH_R
        versalitas(doc, l, st.x, y, { ...op, align: 'center' })
      } else {
        versalitas(doc, l, xLado, st.y + 0.8 - (ls.length - 1) * LH_R / 2 + k * LH_R, { ...op, align: derecha ? 'left' : 'right' })
      }
    })
  })

  // 3) Encabezado: escudo, leyenda y logo.
  const eh = 25, ew = eh * RATIO.escudo
  doc.addImage(ctx.imgs.escudoBlanco.data, 'PNG', X, 18, ew, eh, 'escudoBlanco', 'SLOW')
  versalitas(doc, 'H. Ayuntamiento de Apizaco', X + ew + 5, 26.5, { color: DORADO_CLARO })
  fuente(doc, F.SERIF, 'normal', T.SECCION, BLANCO)
  doc.text('Segundo Informe de Gobierno', X + ew + 5, 33)
  opacidad(doc, 0.75, () => versalitas(doc, PERIODO_CORTO, X + ew + 5, 38, { color: BLANCO, estilo: 'normal' }))
  const lh = 17
  doc.addImage(ctx.imgs.logoBlanco.data, 'PNG', W - X - lh * RATIO.logo, 20, lh * RATIO.logo, lh, 'logoBlanco', 'FAST')

  // 4) Bloque inferior.
  opacidad(doc, 0.7, () => {
    versalitas(doc, PERIODO_CORTO, X, pie, { color: BLANCO, estilo: 'normal' })
    versalitas(doc, d.cod, W - X, pie, { color: BLANCO, align: 'right', estilo: 'normal' })
  })
  opacidad(doc, 0.5, () => { relleno(doc, DORADO_CLARO); doc.rect(X, yb + 0.6, W - X * 2, 0.5, 'F') })
  cifras.slice(0, 2).forEach(([v, l], i) => {
    const xx = i ? W / 2 : X
    fuente(doc, F.LIGHT, 'normal', T.PAGINA, BLANCO)
    ajustar(doc, String(v), F.LIGHT, 'normal', T.PAGINA, W / 2 - X - 6, T.SECCION)  // montos largos
    doc.text(String(v), xx, yn)
    opacidad(doc, 0.78, () => versalitas(doc, l, xx, yn + 4.6, { color: BLANCO }))
  })
  opacidad(doc, 0.35, () => { trazo(doc, BLANCO); doc.setLineWidth(0.2); doc.line(X, ysep, W - X, ysep) })

  fuente(doc, F.SERIF, 'italic', T.SECCION, [247, 236, 238])
  desc.forEach((l, i) => renglon(doc, l, X, yDescIni + i * lhd, anchoDesc, i < desc.length - 1))
  fuente(doc, F.SERIF, 'normal', D.PORTADILLA, BLANCO)
  nom.forEach((l, i) => doc.text(l, X, yNomIni + i * lhn))
  relleno(doc, DORADO); doc.rect(X, yRegla, 34, 1.1, 'F')
  if (d.n) { fuente(doc, F.LIGHT, 'normal', tamN, BLANCO); doc.text(d.n, X - 2, yRegla - 5) }
  versalitas(doc, d.kick, X, yKick, { tam: T.CUERPO, color: DORADO_CLARO, cs: 1.3 })
  return page
}

// ── Anexo estadístico ────────────────────────────────────────────────────────
// Indicadores del ejercicio acumulados al corte del Informe. El semáforo se
// lee por color y por forma; los indicadores sin captura ("sin dato") y los
// que no tienen meta programada ("sin meta") se muestran, no se omiten.
const SIN_META = 'SIN META'
const GRIS_META = [176, 164, 162], GRIS_DATO = [232, 225, 223]
const ESTADOS = [
  ...SEM.map(s => ({ k: s.k, l: s.l, c: s.c })),
  { k: SIN_META, l: 'Sin meta', c: GRIS_META },
  { k: null, l: 'Sin dato', c: GRIS_DATO },
]
const numDec = v => v == null ? '—' : Number(v).toLocaleString('es-MX', { maximumFractionDigits: 2 })

// Marca del semáforo centrada en (x, y): círculo, cuadro, triángulo, rombo;
// cuadro hueco para "sin meta" y círculo hueco para "sin dato".
function marcaSem(doc, k, x, y, t = 2.6) {
  const h = t / 2
  if (k === 'ÓPTIMO') { relleno(doc, SEM[0].c); doc.circle(x, y, h, 'F') }
  else if (k === 'ADECUADO') { relleno(doc, SEM[1].c); doc.rect(x - h, y - h, t, t, 'F') }
  else if (k === 'RIESGO') { relleno(doc, SEM[2].c); doc.triangle(x, y - h, x + h * 1.1, y + h, x - h * 1.1, y + h, 'F') }
  else if (k === 'CRÍTICO') {
    relleno(doc, SEM[3].c)
    doc.triangle(x, y - h * 1.15, x + h * 1.15, y, x - h * 1.15, y, 'F'); doc.triangle(x, y + h * 1.15, x + h * 1.15, y, x - h * 1.15, y, 'F')
  } else {
    trazo(doc, [140, 128, 128]); doc.setLineWidth(0.35)
    if (k === SIN_META) doc.rect(x - h * 0.85, y - h * 0.85, t * 0.85, t * 0.85, 'S')
    else doc.circle(x, y, h * 0.85, 'S')
  }
}

// Conteos en el orden de ESTADOS.
const conteosDe = d => [...d.sem, d.sinMeta, d.sinDato]

// Barra apilada del semáforo; con `numeros`, la cifra dentro de cada tramo.
function barraSem(doc, x, y, w, h, conteos, numeros = false) {
  const total = conteos.reduce((s, v) => s + v, 0)
  if (!total) { relleno(doc, GRIS_DATO); doc.rect(x, y, w, h, 'F'); return }
  let xx = x
  conteos.forEach((v, i) => {
    if (!v) return
    const ww = w * v / total
    relleno(doc, ESTADOS[i].c); doc.rect(xx, y, ww, h, 'F')
    if (xx > x) { relleno(doc, BLANCO); doc.rect(xx - 0.2, y, 0.4, h, 'F') }
    if (numeros && ww > 5) {
      fuente(doc, F.SANS, 'bold', T.TABLA, i < 4 ? BLANCO : TINTA)
      doc.text(String(v), xx + ww / 2, y + h / 2 + 1.1, { align: 'center' })
    }
    xx += ww
  })
}

function leyendaSem(doc, x, y, ancho, conteos) {
  const visibles = ESTADOS.map((e, i) => ({ ...e, v: conteos[i] })).filter((e, i) => i < 4 || e.v > 0)
  const cw = ancho / visibles.length
  visibles.forEach((e, i) => {
    const xx = x + i * cw
    marcaSem(doc, e.k, xx + 1.4, y - 1, 2.8)
    fuente(doc, F.SANS, 'normal', T.TABLA, TINTA); doc.text(e.l, xx + 4.6, y)
    const wl = doc.getTextWidth(e.l)
    fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); doc.text(String(e.v), xx + 4.6 + wl + 1.6, y)
  })
}

const verdeDe = d => {
  const con = d.sem.reduce((s, v) => s + v, 0)
  return { con, verde: d.sem[0] + d.sem[1], txt: con ? `${Math.round((d.sem[0] + d.sem[1]) / con * 100)}${PCT}` : '—' }
}
const NOTA_ANEXO = '«Evaluables» son los indicadores con meta programada y resultado al corte; sobre ellos se calculan «en verde» (óptimo y adecuado) y el avance promedio: el promedio del avance de cada indicador (resultado acumulado entre meta acumulada), con tope de 150 % por indicador. «Proyección al cierre» es una estimación estadística del avance al 31 de diciembre, con el mismo método; no es un resultado (ver la nota metodológica). «Sin meta» son indicadores que no tienen meta programada al corte, aunque reporten resultado: no se califican ni entran en los promedios. «Sin dato» son los que el área no ha reportado. Un programa del Plan tiene avance si al menos uno de sus indicadores es evaluable.'

// ── Presentación del anexo: la MIR por nivel y su vínculo con el Plan ───────
// d: cifras calculadas de los indicadores del Informe (ver ANEXO_PRESENTACION).
export function presentacionAnexo(doc, ctx, d) {
  const A = ANEXO_PRESENTACION
  const r = t => porcentajes(String(t).replace(/\{(\w+)\}/g, (m, k) => d[k] == null ? m : typeof d[k] === 'number' ? num(d[k]) : String(d[k])))
  const CUERPO_C = [58, 46, 48]
  let y = nuevaPagina(doc, ctx, 'Anexo estadístico')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'Anexo estadístico', A.titulo) - 3

  const lhE = altoLinea(T.LOGRO, 1.3)
  fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
  lineas(doc, r(A.entradilla), CW, F.SERIF, 'italic', T.LOGRO).forEach(l => { doc.text(l, ML, y + lhE * 0.75); y += lhE })
  y += 10

  // Escalera de la matriz: del Fin (impacto) a las Actividades (gestión).
  const xN = ML + 6, xM = ML + 42, wM = 74, xI = ML + 122, xT = ML + 150, wT = W - ML - xT
  versalitas(doc, 'Nivel', xN, y)
  versalitas(doc, 'Qué mide', xM, y)
  versalitas(doc, 'Indicadores', xI, y - 3.1)
  versalitas(doc, 'y evaluables', xI, y)
  versalitas(doc, 'Medición', xT, y)
  trazo(doc, TINTA); doc.setLineWidth(0.4); doc.line(ML, y + 2, W - ML, y + 2)
  y += 2
  const tonos = [GUINDA, [163, 82, 94], DORADO, DORADO_CLARO]
  const lhT = altoLinea(T.TABLA, 1.35)
  A.niveles.forEach((nv, i) => {
    const mide = lineas(doc, nv.mide, wM, F.SANS, 'normal', T.TABLA)
    const med = lineas(doc, nv.medicion, wT, F.SANS, 'normal', T.TABLA)
    const h = Math.max(14, 5 + Math.max(mide.length, med.length) * lhT)
    relleno(doc, tonos[i]); doc.rect(ML, y + 2.5, 2.2, h - 5, 'F')
    fuente(doc, F.SERIF, 'normal', T.LOGRO, TINTA); doc.text(nv.nombre, xN, y + 6.2)
    versalitas(doc, nv.tipo, xN, y + 10.4, { color: GUINDA })
    fuente(doc, F.SANS, 'normal', T.TABLA, CUERPO_C)
    mide.forEach((l, k) => doc.text(l, xM, y + 5.6 + k * lhT))
    fuente(doc, F.LIGHT, 'normal', D.CIFRA_MENOR, GUINDA); doc.text(num(d[nv.n] || 0), xI, y + 7.8)
    versalitas(doc, `${num(d[nv.ev] || 0)} ${d[nv.ev] === 1 ? "evaluable" : "evaluables"}`, xI, y + 11.6)
    fuente(doc, F.SANS, 'normal', T.TABLA, CUERPO_C)
    med.forEach((l, k) => doc.text(l, xT, y + 5.6 + k * lhT))
    y += h
    trazo(doc, LINEA); doc.setLineWidth(0.15); doc.line(ML, y, W - ML, y)
  })
  versalitas(doc, 'Lógica vertical: Actividades → Componentes → Propósito → Fin', ML, y + 4.5, { tam: T.NOTA })
  y += 11

  // Fin y Propósito / Componentes y Actividades, en dos columnas.
  const cw = (CW - 10) / 2, lh = altoLinea(T.CUERPO, 1.45)
  const alto = A.secciones.map((s, i) => {
    const x = ML + i * (cw + 10)
    const tt = lineas(doc, s.titulo, cw, F.SERIF, 'normal', T.LOGRO)
    fuente(doc, F.SERIF, 'normal', T.LOGRO, TINTA)
    tt.forEach((l, k) => doc.text(l, x, y + k * altoLinea(T.LOGRO, 1.2)))
    let yy = y + tt.length * altoLinea(T.LOGRO, 1.2) + 2
    const ls = lineas(doc, r(s.texto), cw, F.SANS, 'normal', T.CUERPO)
    fuente(doc, F.SANS, 'normal', T.CUERPO, CUERPO_C)
    ls.forEach((l, k) => { renglon(doc, l, x, yy, cw, k < ls.length - 1); yy += lh })
    return yy - y
  })
  y += Math.max(...alto) + 4

  // Vinculación con el Plan: cadena de cuatro eslabones y texto.
  const V = A.vinculacion
  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); doc.text(V.titulo, ML, y)
  y += 5
  const gap = 8, wb = (CW - gap * (V.cadena.length - 1)) / V.cadena.length, hb = 15
  V.cadena.forEach(([v0, l0], i) => {
    const x = ML + i * (wb + gap), v = r(v0), l = r(l0)
    relleno(doc, ALT); doc.rect(x, y, wb, hb, 'F')
    relleno(doc, GUINDA); doc.rect(x, y, wb, 0.8, 'F')
    if (/^[\d,]+$/.test(v)) {
      fuente(doc, F.LIGHT, 'normal', D.CIFRA_MENOR, GUINDA); doc.text(v, x + 3.5, y + 8.5)
      versalitas(doc, l, x + 3.5, y + 12.4)
    } else {
      const ls = lineas(doc, v, wb - 7, F.SERIF, 'normal', T.TABLA)
      fuente(doc, F.SERIF, 'normal', T.TABLA, TINTA)
      ls.slice(0, 2).forEach((t, k) => doc.text(t, x + 3.5, y + 5 + k * 3.3))
      versalitas(doc, l, x + 3.5, y + 12.4)
    }
    if (i) { fuente(doc, F.SANS, 'normal', T.LOGRO, DORADO); doc.text('→', x - gap / 2, y + hb / 2 + 1.5, { align: 'center' }) }
  })
  y += hb + 5
  const lsV = lineas(doc, r(V.texto), CW, F.SANS, 'normal', T.CUERPO)
  fuente(doc, F.SANS, 'normal', T.CUERPO, CUERPO_C)
  lsV.forEach((l, k) => { renglon(doc, l, ML, y, CW, k < lsV.length - 1); y += lh })
  if (y > PIE) ctx.pendientes?.push({ pag: page, eje: 'Anexo', logro: 'Presentación del anexo', campo: 'Maquetación', marca: `El texto rebasa la página por ${(y - PIE).toFixed(1)} mm` })
  return page
}

export function resumenEjecutivo(doc, ctx, { ejes, catalogo, pmdTotal, pmdConAvance, corteTexto, proyEje = {}, total: totalInforme = null }) {
  let y = nuevaPagina(doc, ctx, 'Anexo estadístico')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'Anexo estadístico', 'Indicadores de desempeño')
  fuente(doc, F.SANS, 'normal', T.CUERPO, SUB)
  doc.text(`Indicadores del ejercicio ${corteTexto.anio}, con corte al ${corteTexto.largo}. Fuente: SIMA.`, ML, y - 3)
  y += 4

  const ds = ejes.map(e => datosEje(e, catalogo.find(c => c.codigo === e.codigo)))
  const tot = ds.reduce((t, d) => t.map((v, i) => v + conteosDe(d)[i]), [0, 0, 0, 0, 0, 0])
  const total = tot.reduce((s, v) => s + v, 0), con = tot[0] + tot[1] + tot[2] + tot[3], verde = tot[0] + tot[1]
  y = franjaCifras(doc, y, [
    [num(total), 'Indicadores de desempeño'],
    [`${con} de ${total}`, 'Evaluables al corte'],
    [con ? `${Math.round(verde / con * 100)}${PCT}` : '—', `En verde (${verde} de ${con})`],
    [`${pmdConAvance} de ${pmdTotal}`, 'Programas del Plan con avance'],
  ])

  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
  doc.text(`¿Cómo van los ${total} indicadores?`, ML, y)
  barraSem(doc, ML, y + 4, CW, 7, tot, true)
  leyendaSem(doc, ML, y + 17, CW, tot)
  y += 29

  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
  doc.text('Resultados por eje', ML, y)
  y += 6.5
  const xb = ML + 76, wb = 34, x1 = ML + 128, x2 = ML + 143, x3 = ML + 160, x4 = W - ML
  versalitas(doc, 'Eje', ML, y)
  versalitas(doc, 'Semáforo al corte', xb, y)
  versalitas(doc, 'Evaluables', x1, y, { align: 'right' })
  versalitas(doc, 'En verde', x2, y, { align: 'right' })
  // Dos renglones: el avance es real al corte; la otra columna es una
  // proyección estadística, no un resultado.
  versalitas(doc, 'Avance', x3, y - 3.1, { align: 'right' })
  versalitas(doc, 'al corte', x3, y, { align: 'right' })
  versalitas(doc, 'Proyección', x4, y - 3.1, { align: 'right' })
  versalitas(doc, 'al cierre', x4, y, { align: 'right' })
  trazo(doc, TINTA); doc.setLineWidth(0.4); doc.line(ML, y + 2, W - ML, y + 2)
  y += 2
  const filaH = 10.6
  ds.forEach(d => {
    const col = hexARgb(d.color), v = verdeDe(d)
    relleno(doc, col); doc.rect(ML, y + 3, 9, 4.6, 'F')
    versalitas(doc, claveVisible(d.cod), ML + 4.5, y + 6.2, { color: BLANCO, align: 'center' })
    const nl = lineas(doc, d.nombre, 62, F.SANS, 'normal', T.TABLA).slice(0, 2)
    fuente(doc, F.SANS, 'normal', T.TABLA, TINTA)
    nl.forEach((l, i) => doc.text(l, ML + 12, y + (nl.length > 1 ? 4.6 : 6.4) + i * 3.6))
    barraSem(doc, xb, y + 3.4, wb, 3.8, conteosDe(d))
    fuente(doc, F.SANS, 'normal', T.TABLA, TINTA)
    doc.text(`${v.con} de ${d.total}`, x1, y + 6.4, { align: 'right' })
    fuente(doc, F.SANS, 'bold', T.TABLA, TINTA)
    doc.text(v.txt, x2, y + 6.4, { align: 'right' })
    doc.text(pct(d.pct), x3, y + 6.4, { align: 'right' })
    fuente(doc, F.SANS, 'normal', T.TABLA, TINTA)
    doc.text(pct(proyEje[d.cod]?.cierre), x4, y + 6.4, { align: 'right' })
    y += filaH
    trazo(doc, LINEA); doc.setLineWidth(0.15); doc.line(ML, y, W - ML, y)
  })
  // Total del Informe: mismo método que cada eje (promedio con tope).
  if (totalInforme) {
    trazo(doc, TINTA); doc.setLineWidth(0.35); doc.line(ML, y, W - ML, y)
    fuente(doc, F.SANS, 'bold', T.TABLA, TINTA)
    doc.text('Total del Informe', ML + 12, y + 5.6)
    doc.text(`${con} de ${total}`, x1, y + 5.6, { align: 'right' })
    doc.text(con ? `${Math.round(verde / con * 100)}${PCT}` : '—', x2, y + 5.6, { align: 'right' })
    doc.text(pct(totalInforme.avance), x3, y + 5.6, { align: 'right' })
    doc.text(pct(totalInforme.cierre), x4, y + 5.6, { align: 'right' })
    y += 9
  }
  y += 5
  fuente(doc, F.SANS, 'normal', T.NOTA, SUB)
  doc.text(doc.splitTextToSize(NOTA_ANEXO, CW), ML, y)
  return page
}

// Tablas del semáforo: la marca va por forma y color, el rótulo en tinta.
const celdaSem = {
  didParseCell: (data, col) => {
    if (data.section === 'body' && data.column.index === col) { data.cell.styles.fontSize = T.ROTULO; data.cell.styles.textColor = TINTA }
  },
  didDrawCell: (doc, data, col, claves) => {
    if (data.section === 'body' && data.column.index === col) marcaSem(doc, claves[data.row.index], data.cell.x + 3, data.cell.y + data.cell.height / 2, 2.4)
  },
}
const rotuloSem = k => ESTADOS.find(e => e.k === (k ?? null))?.l || 'Sin dato'

// Ocupación mínima de una página interior (fracción del alto útil).
const OCUPA_MIN = 0.4

// ── Anexo estadístico de un eje: por programa del PMD ────────────────────────
// Hoja de panorama (avance al corte → proyección al cierre de cada programa) y
// fichas de programa con la trayectoria y la proyección de cada indicador.
// Método en informeProyeccion.js. `programas`: [{ numero, nombre, inds }] en
// el orden del Plan (los indicadores sin programa van al final); cada
// indicador ya trae `proy` (proyectarIndicador) y su serie mensual.
const NOTA_PROYECCION = 'Proyección estadística con base en el comportamiento al corte; no sustituye el resultado del ejercicio.'
const colorSem = k => SEM.find(s => s.k === k)?.c || GRIS_META
const pctCorto = v => v == null ? '—' : `${Math.round(v * 100)}${PCT}`

// Gráfica de la proyección de un programa: escala de 40 a 160 % con las zonas
// del semáforo; círculo hueco = avance al corte, lleno = proyección, barra = rango.
const ESC0 = 0.4, ESC1 = 1.6
function escalaProyeccion(doc, x, y, w, h, g) {
  const X = v => x + (Math.max(ESC0, Math.min(ESC1, v)) - ESC0) / (ESC1 - ESC0) * w
  ;[[ESC0, 0.7, [251, 233, 233]], [0.7, 0.9, [253, 244, 223]], [0.9, 1.1, [230, 244, 234]], [1.1, ESC1, [220, 239, 225]]]
    .forEach(([a, b, c]) => { relleno(doc, c); doc.rect(X(a), y, X(b) - X(a), h, 'F') })
  trazo(doc, GRIS_META); doc.setLineWidth(0.2); doc.setLineDashPattern([0.6, 0.6], 0); doc.line(X(1), y, X(1), y + h); doc.setLineDashPattern([], 0)
  if (!g) return
  const yc = y + h / 2
  if (g.cierre != null) {
    const c = colorSem(semaforoDeCumplimiento(g.cierre))
    opacidad(doc, 0.3, () => { relleno(doc, c); doc.rect(X(g.cierreBajo), yc - 1.1, Math.max(0.6, X(g.cierreAlto) - X(g.cierreBajo)), 2.2, 'F') })
    if (g.avance != null) { trazo(doc, TINTA); doc.setLineWidth(0.25); doc.line(X(g.avance), yc, X(g.cierre), yc) }
    relleno(doc, c); doc.circle(X(g.cierre), yc, 1.25, 'F')
  }
  if (g.avance != null) { relleno(doc, BLANCO); trazo(doc, TINTA); doc.setLineWidth(0.3); doc.circle(X(g.avance), yc, 1.1, 'FD') }
}

// Trayectoria de un indicador: meta acumulada (gris), resultado acumulado
// (color del eje), proyección punteada al cierre con su rango sombreado.
function trayectoria(doc, x, y, w, h, p, mes, col) {
  const top = Math.max(p.acM[11] || 0, p.alto, ...p.acR) * 1.06 || 1
  const X = k => x + 1 + k / 11 * (w - 2), Y = v => y + h - 1 - v / top * (h - 2)
  trazo(doc, [230, 222, 220]); doc.setLineWidth(0.2); doc.line(X(mes - 1), y, X(mes - 1), y + h)
  trazo(doc, GRIS_META); doc.setLineWidth(0.3)
  for (let k = 1; k < 12; k++) doc.line(X(k - 1), Y(p.acM[k - 1]), X(k), Y(p.acM[k]))
  const c = colorSem(semaforoDeCumplimiento(p.cierre)), R = p.acR[mes - 1] ?? 0
  if (mes < 12) opacidad(doc, 0.22, () => { relleno(doc, c); doc.triangle(X(mes - 1), Y(R), X(11), Y(p.alto), X(11), Y(p.bajo), 'F') })
  trazo(doc, col); doc.setLineWidth(0.5)
  for (let k = 1; k < mes; k++) doc.line(X(k - 1), Y(p.acR[k - 1]), X(k), Y(p.acR[k]))
  if (mes < 12) { doc.setLineWidth(0.35); doc.setLineDashPattern([0.8, 0.6], 0); doc.line(X(mes - 1), Y(R), X(11), Y(p.P)); doc.setLineDashPattern([], 0) }
  relleno(doc, c); doc.circle(X(11), Y(p.P), 0.75, 'F')
}

export function resultadosEje(doc, ctx, d, indicadores, programas = [], mes = 8, corteLargo = '') {
  const col = hexARgb(d.color), seccion = `Anexo · ${d.corto}`
  const nueva = () => nuevaPagina(doc, ctx, seccion, col)
  let y = nueva()
  ;(ctx.pagAnexo ||= {})[d.cod] = doc.getNumberOfPages()
  y = apertura(doc, y + 4, `Anexo estadístico · ${d.kick}`, d.nombre, col) - 4
  const g = resumenGrupo(indicadores)
  const v = verdeDe(d)
  fuente(doc, F.SANS, 'normal', T.TABLA, SUB)
  doc.text(`Avance al ${corteLargo} y proyección al 31 de diciembre, por programa del Plan Municipal de Desarrollo.`, ML, y)
  y = franjaCifras(doc, y + 3, [
    [num(d.total), 'Indicadores'],
    [`${v.con} de ${d.total}`, 'Evaluables al corte'],
    [v.txt, `En verde al corte (${v.verde} de ${v.con})`],
    [pct(g.avance), 'Avance promedio al corte'],
    [pct(g.cierre), g.cierre == null ? 'Proyección al cierre' : `Proyección al cierre (${pctCorto(g.cierreBajo)} – ${pctCorto(g.cierreAlto)})`],
  ], col)
  // Cuadre: los indicadores de los programas suman el total del eje.
  const enProgramas = programas.reduce((t, p) => t + p.inds.length, 0)
  if (enProgramas !== indicadores.length) ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: d.corto, logro: 'Anexo estadístico', campo: 'Cuadre', marca: `Los programas suman ${enProgramas} indicadores y el eje tiene ${indicadores.length}` })

  versalitas(doc, 'Semáforo al corte', ML, y, { color: col })
  barraSem(doc, ML, y + 3, CW, 6, conteosDe(d), true)
  leyendaSem(doc, ML, y + 14, CW, conteosDe(d))
  y += 23

  // ── Panorama por programa ──
  const XN = ML + 6, WN = 70, XG = ML + 80, WG = 58, XA = ML + 158, XP = W - ML
  const cab = yy => {
    versalitas(doc, '#', ML, yy); versalitas(doc, 'Programa del Plan Municipal de Desarrollo', XN, yy)
    versalitas(doc, 'Al corte → al cierre', XG, yy); versalitas(doc, 'Avance', XA, yy, { align: 'right' }); versalitas(doc, 'Proyección', XP, yy, { align: 'right' })
    trazo(doc, TINTA); doc.setLineWidth(0.35); doc.line(ML, yy + 1.8, W - ML, yy + 1.8)
    return yy + 2.4
  }
  if (programas.length) {
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); doc.text('Programas: avance al corte y proyección al cierre', ML, y)
    y = cab(y + 6.5)
    programas.forEach((p, i) => {
      p.g = resumenGrupo(p.inds)
      const ln = lineas(doc, p.nombre, WN, F.SANS, 'bold', T.TABLA).slice(0, 2)
      const h = Math.max(9, ln.length * 3.4 + 5)
      if (y + h > PIE - 14) { y = cab(nueva() + 4) }
      fuente(doc, F.SANS, 'bold', T.CUERPO, col); doc.text(p.numero == null ? '—' : String(i + 1), ML, y + 4.2)
      fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); ln.forEach((l, k) => doc.text(l, XN, y + 3.8 + k * 3.4))
      fuente(doc, F.SANS, 'normal', T.ROTULO, SUB)
      doc.text(p.inds.length ? `${p.inds.length} indicador${p.inds.length > 1 ? 'es' : ''} · ${p.g.evaluables} evaluable${p.g.evaluables === 1 ? '' : 's'}` : 'Sin indicadores asignados', XN, y + 3.8 + ln.length * 3.4)
      const yg = y + (h - 5) / 2
      if (p.g.avance == null && p.g.cierre == null) {
        escalaProyeccion(doc, XG, yg, WG, 5, null)
        fuente(doc, F.SERIF, 'italic', T.PIE, SUB); doc.text(p.inds.length ? 'Se mide al cierre o sin meta al corte' : 'Sin indicadores', XG + 2, yg + 3.4)
      } else escalaProyeccion(doc, XG, yg, WG, 5, p.g)
      fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); doc.text(pct(p.g.avance), XA, y + 4.2, { align: 'right' })
      fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text('al corte', XA, y + 7.4, { align: 'right' })
      if (p.g.cierre != null) {
        const k = semaforoDeCumplimiento(p.g.cierre)
        fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); doc.text(pct(p.g.cierre), XP, y + 4.2, { align: 'right' })
        fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text(`${rotuloSem(k)} al cierre`, XP, y + 7.4, { align: 'right' })
      } else { fuente(doc, F.SERIF, 'italic', T.PIE, SUB); doc.text('Sin proyección', XP, y + 5, { align: 'right' }) }
      y += h
      trazo(doc, LINEA); doc.setLineWidth(0.15); doc.line(ML, y, W - ML, y)
    })
    // Escala y leyenda.
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB)
    ;[0.4, 0.7, 0.9, 1.1, 1.6].forEach(t => doc.text(`${Math.round(t * 100)}${PCT}`, XG + (t - ESC0) / (ESC1 - ESC0) * WG, y + 3.2, { align: 'center' }))
    y += 7
    relleno(doc, BLANCO); trazo(doc, TINTA); doc.setLineWidth(0.3); doc.circle(ML + 1.2, y - 1, 1.1, 'FD')
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text('Avance al corte', ML + 3.5, y)
    relleno(doc, SEM[1].c); doc.circle(ML + 31, y - 1, 1.2, 'F'); doc.text('Proyección al cierre (color: semáforo pronosticado)', ML + 33.5, y)
    opacidad(doc, 0.3, () => { relleno(doc, SEM[1].c); doc.rect(ML + 104, y - 2.1, 6, 2.2, 'F') }); doc.text('Rango probable (80 %)', ML + 111.5, y)
    y += 4.5
    lineas(doc, `${g.verdeCierre} de ${g.proyectables} indicadores proyectables cerrarían en verde. ${NOTA_PROYECCION}`, CW, F.SANS, 'normal', T.NOTA).forEach(l => { fuente(doc, F.SANS, 'normal', T.NOTA, SUB); doc.text(l, ML, y); y += 3 })
    y += 6
  }

  // ── Ficha de cada programa con sus indicadores ──
  const IX = ML, IW = 60, UX = ML + 63, AX = ML + 106, TX = ML + 110, TW = 32, CX = W - ML
  const cabInd = yy => {
    versalitas(doc, 'Indicador', IX, yy); versalitas(doc, 'Unidad · sentido', UX, yy); versalitas(doc, 'Al corte', AX, yy, { align: 'right' })
    versalitas(doc, `Ene → Dic`, TX, yy); versalitas(doc, 'Proyección al cierre', CX, yy, { align: 'right' })
    trazo(doc, TINTA); doc.setLineWidth(0.3); doc.line(ML, yy + 1.8, W - ML, yy + 1.8)
    return yy + 2.6
  }
  programas.forEach((p, i) => {
    if (!p.inds.length) return
    const tt = lineas(doc, p.nombre, CW, F.SERIF, 'normal', T.SECCION)
    const altoCab = 6 + tt.length * 5.4 + 9 + 5
    const primera = medirInd(doc, p.inds[0], IW)
    if (y + altoCab + primera > PIE) y = nueva() + 2
    versalitas(doc, p.numero == null ? 'Sin programa del Plan' : `Programa ${i + 1} del Plan Municipal de Desarrollo`, ML, y + 2, { color: col })
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); tt.forEach((l, k) => doc.text(l, ML, y + 8 + k * 5.4))
    y += 8 + (tt.length - 1) * 5.4 + 3.5
    fuente(doc, F.SANS, 'normal', T.TABLA, [58, 46, 48])
    const rango = p.g.cierre == null ? '' : ` (rango ${pctCorto(p.g.cierreBajo)} – ${pctCorto(p.g.cierreAlto)})`
    doc.text(`${p.inds.length} indicador${p.inds.length > 1 ? 'es' : ''} · ${p.g.evaluables} evaluable${p.g.evaluables === 1 ? '' : 's'} · avance al corte ${pct(p.g.avance)} · proyección al cierre ${pct(p.g.cierre)}${rango}`, ML, y)
    y = cabInd(y + 6)
    p.inds.forEach(ind => {
      const h = medirInd(doc, ind, IW)
      if (y + h > PIE) y = cabInd(nueva() + 4)
      filaInd(doc, ind, y, h, { IX, IW, UX, AX, TX, TW, CX, mes, col })
      y += h
      trazo(doc, LINEA); doc.setLineWidth(0.15); doc.line(ML, y, W - ML, y)
    })
    y += 7
  })
  // Leyenda de la trayectoria, al pie del eje.
  // Basta con que quepa su renglón; si no, se acorta el espacio tras la tabla.
  if (y > PIE) y -= 4
  if (y > PIE) y = nueva() + 2
  fuente(doc, F.SANS, 'normal', T.ROTULO, SUB)
  trazo(doc, col); doc.setLineWidth(0.5); doc.line(ML, y - 1, ML + 5, y - 1); doc.text('Resultado acumulado', ML + 6.5, y)
  doc.setLineDashPattern([0.8, 0.6], 0); doc.line(ML + 36, y - 1, ML + 41, y - 1); doc.setLineDashPattern([], 0); doc.text('Proyección', ML + 42.5, y)
  trazo(doc, GRIS_META); doc.setLineWidth(0.3); doc.line(ML + 60, y - 1, ML + 65, y - 1); doc.text('Meta acumulada', ML + 66.5, y)
  opacidad(doc, 0.25, () => { relleno(doc, SEM[1].c); doc.rect(ML + 90, y - 2.2, 5, 2.4, 'F') }); doc.text('Rango probable (80 %) · línea vertical: corte', ML + 96.5, y)
  return doc.getNumberOfPages()
}

function medirInd(doc, ind, IW) {
  const ln = lineas(doc, ind.indicador || '—', IW, F.SANS, 'bold', T.TABLA).slice(0, 4)
  return Math.max(12, ln.length * 3.3 + 6.5 + (pieInd(doc, ind, IW).length - 1) * 3)
}

// Clave y área del indicador, en el ancho de su columna.
function pieInd(doc, ind, IW) {
  return lineas(doc, `${ind.clave || '—'} · ${AREA_PUBLICADA[ind.area] || ind.area || '—'}`, IW, F.SANS, 'normal', T.ROTULO)
}

function filaInd(doc, ind, y, h, { IX, IW, UX, AX, TX, TW, CX, mes, col }) {
  const ln = lineas(doc, ind.indicador || '—', IW, F.SANS, 'bold', T.TABLA).slice(0, 4)
  fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); ln.forEach((l, k) => doc.text(l, IX, y + 3.6 + k * 3.3))
  fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); pieInd(doc, ind, IW).forEach((l, k) => doc.text(l, IX, y + 3.6 + ln.length * 3.3 + k * 3))
  // Unidad de medida y sentido del indicador (catálogo de la MIR).
  fuente(doc, F.SANS, 'normal', T.TABLA, TINTA); doc.text(ind.unidad_medida || '—', UX, y + 3.8)
  fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text(ind.sentido || '—', UX, y + 7)
  // Al corte: marca del semáforo, avance y resultado de la meta.
  if (ind.pct_cumplimiento != null) {
    fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); const t = pct(ind.pct_cumplimiento)
    doc.text(t, AX, y + 3.8, { align: 'right' })
    marcaSem(doc, ind.semaforo, AX - doc.getTextWidth(t) - 2.4, y + 2.8, 2.2)
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text(`${numDec(ind.resultado)} de ${numDec(ind.meta_evaluable)}`, AX, y + 7, { align: 'right' })
  } else {
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text(ind.resultado != null ? `Resultado ${numDec(ind.resultado)}` : '—', AX, y + 3.8, { align: 'right' })
  }
  const p = ind.proy
  if (p?.tipo === 'proyectable') {
    trayectoria(doc, TX, y + 1.2, TW, h - 2.4, p, mes, col)
    const k = semaforoDeCumplimiento(p.cierre)
    fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); const t = pct(p.cierre)
    doc.text(t, CX, y + 3.8, { align: 'right' })
    relleno(doc, colorSem(k)); doc.circle(CX - doc.getTextWidth(t) - 2.2, y + 2.8, 1.05, 'F')
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB)
    doc.text(`${pctCorto(p.cierreBajo)} – ${pctCorto(p.cierreAlto)} · ${rotuloSem(k)}`, CX, y + 7, { align: 'right' })
    doc.text(`Confianza ${p.confianza} · meta ${numDec(p.anual)}`, CX, y + 10, { align: 'right' })
  } else {
    fuente(doc, F.SERIF, 'italic', T.PIE, SUB)
    const motivo = lineas(doc, MOTIVO[p?.tipo] || MOTIVO.sin_dato, CX - TX, F.SERIF, 'italic', T.PIE)
    motivo.forEach((l, k) => doc.text(l, TX, y + 4.2 + k * 3.2))
  }
}

// ── Eje sin logros capturados ────────────────────────────────────────────────
// Sección breve, con su entrada en el Contenido: los indicadores del eje, su
// avance por área y la meta programada del año siguiente. El detalle de cada
// indicador sigue en el anexo estadístico.
export function ejeSinLogros(doc, ctx, d, indicadores, metas = {}, remisiones = [], retos = null) {
  const col = hexARgb(d.color), seccion = `${d.corto} · Indicadores`
  let y = nuevaPagina(doc, ctx, seccion, col)
  const page = doc.getNumberOfPages()
  if (ctx.pagEje) ctx.pagEje[d.cod] = page
  y = apertura(doc, y + 4, d.kick, d.nombre, col) - 3
  if (d.descripcion) {
    const lh = altoLinea(T.LOGRO, 1.3)
    fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
    lineas(doc, d.descripcion, CW, F.SERIF, 'italic', T.LOGRO).forEach(l => { doc.text(l, ML, y + lh * 0.75); y += lh })
    y += 6
  }
  const v = verdeDe(d)
  versalitas(doc, 'Indicadores del periodo', ML, y, { color: col })
  y = franjaCifras(doc, y + 3, [
    [num(d.total), 'Indicadores'], [`${v.con} de ${d.total}`, 'Evaluables al corte'],
    [v.txt, `En verde (${v.verde} de ${v.con})`], [pct(d.pct), 'Avance promedio'],
  ], col)
  const porArea = new Map()
  indicadores.forEach(i => {
    const r = porArea.get(i.area) || { n: 0, con: 0, pcts: [] }
    r.n++
    if (i.pct_cumplimiento != null) { r.con++; r.pcts.push(i.pct_cumplimiento) }
    porArea.set(i.area, r)
  })
  tabla(doc, ctx, seccion, col, {
    startY: y, head: [['Área', 'Indicadores', 'Evaluables', 'Avance promedio']],
    body: [...porArea.entries()].map(([a, r]) => [AREA_PUBLICADA[a] || a || '—', r.n, r.con, pct(promedioAcotado(r.pcts))]),
    columnStyles: { 0: { cellWidth: 'auto' }, 1: { cellWidth: 30, halign: 'center' }, 2: { cellWidth: 34, halign: 'center' }, 3: { cellWidth: 38, halign: 'right', fontStyle: 'bold' } },
  })
  y = doc.lastAutoTable.finalY + 12
  const mRetos = medirRetos(doc, retos)
  if (mRetos) y = dibujarRetos(doc, mRetos, y - 4, col) + 6
  // Meta programada del año siguiente (la misma de «La agenda del tercer año»).
  const ms = (AGENDA_EJES[d.cod]?.metas || []).filter(([clave]) => metas[clave] > 0).slice(0, 3)
  if (ms.length) {
    versalitas(doc, `Metas programadas · MIR ${AGENDA_ANIO}`, ML, y, { color: col })
    y += 3
    const cw = CW / ms.length
    trazo(doc, TINTA); doc.setLineWidth(0.6); doc.line(ML, y, W - ML, y)
    ms.forEach(([clave, rotulo], i) => {
      const x = ML + i * cw + (i ? 4 : 0)
      if (i) { trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(ML + i * cw, y + 3, ML + i * cw, y + 19) }
      fuente(doc, F.LIGHT, 'normal', D.CIFRA, col); doc.text(cifraAgenda(metas[clave]), x, y + 11.5)
      lineasVersalitas(doc, rotulo, cw - 7).slice(0, 3).forEach((t, k) => versalitas(doc, t, x, y + 16 + k * 3.1))
    })
    y += 30
  }
  // Remisiones: lo que el eje presenta en otra sección (la Sindicatura).
  if (remisiones.length) {
    versalitas(doc, 'También en este eje', ML, y, { color: col })
    y += 5
    fuente(doc, F.SERIF, 'italic', T.CUERPO, TINTA)
    remisiones.forEach(r => lineas(doc, r, CW, F.SERIF, 'italic', T.CUERPO).forEach(l => { doc.text(l, ML, y); y += 4.4 }))
    y += 6
  }
  fuente(doc, F.SERIF, 'italic', T.PIE, col)
  const t = 'El detalle de cada indicador está en el anexo estadístico'
  doc.text(t, ML, y)
  ctx.refs?.push({ pag: page, x: ML + doc.getTextWidth(t), y, col, tipo: 'anexo', a: d.cod })
  return page
}

// ── Retos y pendientes del eje ───────────────────────────────────────────────
// Al cierre del eje: filete, rótulo, frase de entrada y una viñeta por
// indicador en riesgo o crítico. medirRetos da las líneas y el alto; dibujarRetos
// lo pone en la página a partir de y.
const LH_RETO = altoLinea(T.CUERPO, 1.45), SANGRIA_RETO = 4
function medirRetos(doc, r) {
  if (!r) return null
  const intro = lineas(doc, r.intro, CW, F.SANS, 'normal', T.CUERPO)
  const items = r.items.map(([, t]) => lineas(doc, t, CW - SANGRIA_RETO, F.SANS, 'normal', T.CUERPO))
  const alto = 10 + intro.length * LH_RETO + items.reduce((t, ls) => t + ls.length * LH_RETO + 1.2, 0) + 4
  return { intro, items, alto }
}
function dibujarRetos(doc, m, y, col) {
  trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, y + 0.5, W - ML, y + 0.5)
  versalitas(doc, RETOS_TITULO, ML, y + 5, { color: col })
  let yy = y + 10
  fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48]); nuevoCampo()
  m.intro.forEach((l, i) => { renglon(doc, l, ML, yy, CW, i < m.intro.length - 1); yy += LH_RETO })
  m.items.forEach(ls => {
    yy += 1.2
    relleno(doc, col); doc.circle(ML + 1.2, yy - 1.1, 0.7, 'F')
    fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
    ls.forEach((l, i) => { renglon(doc, l, ML + SANGRIA_RETO, yy, CW - SANGRIA_RETO, i < ls.length - 1); yy += LH_RETO })
  })
  return y + m.alto
}

// ── Logros del eje ───────────────────────────────────────────────────────────
// El Informe destaca logros: cada acción se publica con su cifra principal,
// lugar y pie de foto (fase_informe_05). Se agrupan por tema; las que aún no
// lo tienen, por programa del PMD. Las claves y niveles de la MIR no se
// imprimen aquí: van en el anexo estadístico.
const fechaLarga = f => f ? new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
const sinPunto = t => String(t || '').trim().replace(/\.$/, '')

// Reduce el cuerpo, de escalón en escalón de la escala, hasta que el texto
// quepa en `ancho` (o hasta `min`). Deja la fuente puesta.
function ajustar(doc, txt, fam, estilo, tam, ancho, min = T.CUERPO) {
  const pasos = escalones(tam, min)
  let t = pasos[0] ?? tam
  doc.setFont(fam, estilo)
  for (const paso of pasos) { t = paso; doc.setFontSize(t); if (doc.getTextWidth(String(txt)) <= ancho) break }
  return t
}

// Cifra principal del logro; si no se capturó, los beneficiarios (nunca cero).
function cifraDe(a) {
  if (a.cifra_valor) return { v: String(a.cifra_valor).trim(), l: a.cifra_etiqueta || '' }
  if (a.beneficiarios > 0) return { v: num(a.beneficiarios), l: 'personas beneficiadas' }
  return null
}
// Con fondo de financiamiento (fase 53), el rótulo lo nombra: «Inversión · FAISM».
const inversionDe = a => {
  if (!(a.monto != null && Number(a.monto) > 0)) return null
  const f = String(a.fuente_financiamiento || '').trim()
  return { v: pesos(a.monto), l: f ? `Inversión · ${f}` : 'Inversión', f }
}
const inversionTexto = inv => `Inversión: ${inv.v}${inv.f ? ` (${inv.f})` : ''}`
// Si la infografía ya muestra la cifra protagonista, la columna no la repite.
// Si la cifra principal es el mismo monto que la inversión, se publica una
// sola vez, con el rótulo más descriptivo.
function cifrasDe(a) {
  const c = ocultaCifra(a.diagrama) ? null : cifraDe(a), inv = inversionDe(a)
  if (c && inv) {
    const n = Number(String(c.v).replace(/[$,\s]/g, ''))
    if (/^\$/.test(c.v) && Number.isFinite(n) && Math.abs(n - Number(a.monto)) < 1) return [{ v: inv.v, l: c.l || inv.l }]
  }
  return [c, inv].filter(Boolean)
}
const aHex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('')
// Línea de metadatos, igual en todas las fichas: área · periodo o fecha · lugar.
const esAcumulado = a => String(a.fecha || '').slice(0, 10) === PERIODO_FIN
// Nombre del área como se publica (el del Gabinete Municipal, fase 3).
const areaPub = a => AREA_PUBLICADA[a.area] || a.area
const metaAccion = a => [areaPub(a), esAcumulado(a) ? PERIODO_CORTO : fechaLarga(a.fecha), a.lugar].filter(Boolean).join('  ·  ')
const lineasMeta = (doc, a, ancho, tam = T.PIE) => lineas(doc, metaAccion(a), ancho, F.SANS, 'normal', tam)

// Referencia cruzada a otro eje que trata el mismo tema. El número de página
// se escribe al final (resolverReferencias), cuando ya se conoce.
const refDe = a => (a.eje_referencia_codigo && OPC.refEjes[a.eje_referencia_codigo]) ? `Véase también ${OPC.refEjes[a.eje_referencia_codigo]}` : ''
function ponerRef(doc, ctx, a, x, y, col) {
  const t = refDe(a)
  if (!t) return
  fuente(doc, F.SERIF, 'italic', T.PIE, col)
  doc.text(t, x, y)
  ctx.refs?.push({ pag: doc.getNumberOfPages(), x: x + doc.getTextWidth(t), y, col, tipo: 'eje', de: a.eje_codigo, a: a.eje_referencia_codigo })
}
// Anota en qué página quedó cada logro (para las referencias cruzadas).
function anotarLogro(doc, ctx, a) {
  ctx.logros?.push({ id: a.id, eje: a.eje_codigo, ref: a.eje_referencia_codigo || null, pag: doc.getNumberOfPages() })
}
// Completa las referencias con su página: la del logro del otro eje que
// remite de vuelta a este; si no lo hay, donde empiezan los logros de ese eje.
export function resolverReferencias(doc, ctx) {
  const ultima = doc.getNumberOfPages()
  ;(ctx.refs || []).forEach(r => {
    const p = r.tipo === 'agenda' ? ctx.pagAgenda : r.tipo === 'anexo' ? ctx.pagAnexo?.[r.a]
      : (ctx.logros.find(l => l.eje === r.a && l.ref === r.de)?.pag ?? ctx.pagEje?.[r.a])
    if (!p) return
    doc.setPage(r.pag)
    fuente(doc, F.SERIF, 'italic', T.PIE, r.col)
    doc.text(`, p. ${p}`, r.x, r.y)
  })
  doc.setPage(ultima)
}
// Pie de foto: siempre presente y siempre con el área y la fecha (el periodo,
// si el logro es un acumulado). Delante va el pie capturado; en la versión
// final, un pie con texto de plantilla se omite y queda solo el dato.
const datoPie = a => [areaPub(a), esAcumulado(a) ? PERIODO_CORTO : fechaCorta(a.fecha)].filter(Boolean).join(' · ')
const pieDe = a => {
  const cap = (a.pie_foto && /\[/.test(a.pie_foto) && !OPC.borrador) ? '' : sinPunto(a.pie_foto)
  return [cap && `${cap}.`, datoPie(a) + (fuenteDe(a) ? '.' : ''), fuenteDe(a)].filter(Boolean).join(' ')
}

// Bloques narrativos del eje, en su orden editorial (catálogo informe_bloques).
// Dentro del bloque: área → orden manual → fecha. Las áreas van en el orden
// de su primer logro según el orden manual, cada una en un solo tramo. El
// título sale del catálogo, nunca del texto capturado. Un logro sin bloque
// cae en «Sin clasificar», que solo existe en el borrador.
export const SIN_CLASIFICAR = 'Sin clasificar'
export function bloquesDe(acciones, catalogo = []) {
  const m = new Map()
  acciones.forEach(a => {
    const b = catalogo.find(c => c.id === a.bloque_id && c.activo !== false)
    const k = b ? b.id : 0
    if (!m.has(k)) m.set(k, { id: k, nombre: b ? b.titulo : SIN_CLASIFICAR, puente: b?.texto_puente || '', orden: b ? b.orden : 9999, filas: [] })
    m.get(k).filas.push(a)
  })
  const man = a => a.orden_en_bloque ?? 9999
  const porFecha = (x, y) => (x.fecha || '').localeCompare(y.fecha || '') || x.id - y.id
  return [...m.values()].map(g => {
    const areas = new Map()
    g.filas.forEach(a => {
      const k = a.area_id ?? a.area, v = areas.get(k)
      if (!v || man(a) < v.man || (man(a) === v.man && porFecha(a, v.a) < 0)) areas.set(k, { man: man(a), a })
    })
    const pos = a => areas.get(a.area_id ?? a.area)
    const filas = [...g.filas].sort((x, y) =>
      pos(x).man - pos(y).man || porFecha(pos(x).a, pos(y).a) || man(x) - man(y) || porFecha(x, y))
    return { ...g, filas }
  }).sort((x, y) => x.orden - y.orden || x.id - y.id)
}

// Altos de los textos de enlace: frase puente del bloque, rótulo «En breve» y
// frase de cierre del eje (mm).
const LH_PUENTE = 4.8, ALTO_BREVE = 6, LH_CIERRE = 5.2

// Máximo de fotos que el Informe publica por acción: con dos se ven grandes.
export const FOTOS_INFORME = 2

// Diagrama vectorial de la acción (columna informe_acciones.diagrama).
const diagramaDe = a => diagramaValido(a.diagrama) ? a.diagrama : null

// Renglones de cifras (valor grande + etiqueta) repartidos en `ancho`. Una
// sola cifra ocupa todo el ancho.
function dibujarCifras(doc, cifras, x, y, ancho, col, tam = D.CIFRA_MENOR) {
  const cw = ancho / (cifras.length === 1 ? 1 : Math.max(2, cifras.length))
  cifras.forEach((c, i) => {
    const xx = x + i * cw
    ajustar(doc, c.v, F.LIGHT, 'normal', tam, Math.min(cw, ancho / 2) - 4)
    doc.setTextColor(col[0], col[1], col[2]); nuevoCampo(); texto(doc, c.v, xx, y + 8)
    lineasVersalitas(doc, c.l, cw - 4).slice(0, 3)
      .forEach((t, k) => versalitas(doc, t, xx, y + 12.2 + k * 3.1))
  })
}
const ALTO_CIFRAS = 21.5  // hasta tres renglones de rótulo

// Medidas de maquetación (mm).
const PT = 25.4 / 72
const SEP_LOGROS = 9, HUECO = 2.5   // entre logros: dos líneas base
const acotar = (v, min, max) => Math.max(min, Math.min(max, v))
// ── Retícula del Informe ─────────────────────────────────────────────────────
// Seis columnas en la caja de 179.9 mm, con medianil de 5 mm, y línea base de
// 4.5 mm (cuerpo de 9 pt con interlínea de 12.8 pt). Todo se alinea a ella:
//   · el texto corrido mide 3 columnas (87.4 mm) o 4 (118.3 mm: apertura del
//     eje y renglones «En breve»); solo títulos y franjas van a 6;
//   · las fotos miden 2, 3, 4 o 6 columnas;
//   · las separaciones verticales son múltiplos de la línea base.
export const GUT = 5, COL = (CW - 5 * GUT) / 6
export const colW = n => n * COL + (n - 1) * GUT
export const colX = i => ML + i * (COL + GUT)
const W2 = colW(2), W3 = colW(3), W4 = colW(4)
const BASE = 4.5
// Medidas de texto corrido permitidas (la revisión marca cualquier otra).
const MEDIDAS_TEXTO = [W3, W4, CW]

// ── Fotografías: marcos de proporción acotada ────────────────────────────────
// Toda foto llena su marco: nunca va «completa» con bandas de fondo a los
// lados. Se recorta alrededor de su punto focal, como máximo 35 % del lado que
// pierde. Por eso cada foto admite un intervalo de proporciones de marco, entre
// 3:2 (la base, la más baja) y 2:3 (la más alta): una foto horizontal crece
// hacia 1:1, una vertical nunca entra en un marco 3:2. Las fotos de una fila
// comparten alto; las capturas y documentos van completos sobre blanco con
// borde fino. `bmp.foco` ('arriba' | 'centro' | 'abajo') fija a mano el ancla.
const RECORTE_MAX = 0.35
const ALTO_MIN_FOTO = 30   // mm: ningún marco baja de aquí
const ALTO_MAX_FOTO = 130  // mm: ni sube de aquí (salvo la foto a página)
const R_BASE = 1.5, R_ALTA = 2 / 3
const FOCO_Y = { arriba: 0, centro: 0.5, abajo: 1 }
const razon = bmp => bmp.width / bmp.height
// Proporciones de marco [más alta, más baja] (ancho/alto) que admite una foto.
// `rMax` permite marcos más apaisados que 3:2 (franjas del Cabildo, foto a página).
function proporciones(bmp, rMax = R_BASE, rMin = R_ALTA) {
  if (esDocumento(bmp)) return [rMin, rMax]
  const r = razon(bmp)
  return [Math.max(rMin, r * (1 - RECORTE_MAX)), Math.min(rMax, r / (1 - RECORTE_MAX))]
}
// Altos [mín, máx] de un marco de ancho `w` que comparten las fotos `bmps`
// (una fila). Si sus intervalos no se cruzan, un solo alto: el intermedio.
function altosMarco(bmps, w, { rMax = R_BASE, rMin = R_ALTA, hMax = ALTO_MAX_FOTO } = {}) {
  const rs = bmps.map(b => proporciones(b, rMax, rMin))
  const lo = Math.max(...rs.map(r => r[0])), hi = Math.min(...rs.map(r => r[1]))
  const [a, b] = lo <= hi ? [w / hi, w / lo] : [2 * w / (lo + hi), 2 * w / (lo + hi)]
  return [Math.min(a, hMax), Math.min(b, hMax)]
}
// Pila de fotos en una columna de ancho `w`: cada una con su intervalo.
function rangoPila(bmps, w, opciones) {
  const rs = bmps.map(b => altosMarco([b], w, opciones))
  const gaps = GUT * Math.max(0, bmps.length - 1)
  return { rs, lo: rs.reduce((t, r) => t + r[0], 0) + gaps, hi: rs.reduce((t, r) => t + r[1], 0) + gaps }
}
// Reparte el alto total de la pila entre sus fotos, en la misma proporción.
function altosPila(p, h) {
  const t = p.hi > p.lo ? acotar((h - p.lo) / (p.hi - p.lo), 0, 1) : 0
  return p.rs.map(([l, m]) => l + (m - l) * t)
}
// Recorte de una foto para su marco (siempre lo llena) y ancla del recorte:
// una foto que pierde alto se ancla hacia arriba (no se cortan cabezas).
export function ajusteFoto(bmp, w, h) {
  const r = razon(bmp), rf = w / h
  const recorte = r > rf ? 1 - rf / r : 1 - r / rf
  const fy = FOCO_Y[bmp.foco] ?? (r < rf ? 0.3 : 0.5)
  return { modo: 'recorte', recorte, foco: { x: 0.5, y: fy }, iw: w, ih: h, dx: 0, dy: 0 }
}
// Dibuja la foto en su marco y la anota (modo, recorte y resolución efectiva)
// para la revisión.
function dibujarFoto(doc, ctx, bmp, x, y, w, h, { id, titulo } = {}) {
  const anota = (modo, recorte, anchoMm, px) => {
    if (ctx.lay) (ctx.lay.fotos ||= []).push({ pag: doc.getNumberOfPages(), id, titulo, modo, recorte: Math.round(recorte * 1000) / 10, ppp: Math.round(px / (anchoMm / 25.4)), px: `${bmp.width}×${bmp.height}`, documento: modo === 'documento' })
  }
  const r = razon(bmp)
  if (esDocumento(bmp)) {
    relleno(doc, BLANCO); trazo(doc, [196, 190, 188]); doc.setLineWidth(0.5 * PT); doc.rect(x, y, w, h, 'FD')
    let iw = w - 1.4, ih = iw / r
    if (ih > h - 1.4) { ih = h - 1.4; iw = ih * r }
    doc.addImage(fotoPDF(bmp, r, iw), 'JPEG', x + (w - iw) / 2, y + (h - ih) / 2, iw, ih, undefined, 'FAST')
    return anota('documento', 0, iw, bmp.width)
  }
  const aj = ajusteFoto(bmp, w, h)
  doc.addImage(fotoPDF(bmp, w / h, w, aj.foco), 'JPEG', x, y, w, h, undefined, 'FAST')
  anota(aj.recorte > RECORTE_MAX + 0.01 ? 'recorte alto' : 'recorte', aj.recorte, w, Math.min(bmp.width, bmp.height * (w / h)))
}

// ── Registro de la maquetación (modo ?debugLayout=1 y revisión automática) ───
function registrar(doc, ctx, a, tipo, x, y, w, h) {
  if (ctx.lay) ctx.lay.rects.push({ pag: doc.getNumberOfPages(), id: a.id, tipo, x, y, w, h })
}
// Cierra una página de logros: anota el espacio libre al pie y, en modo
// debug, lo pinta de azul.
function cierraPagina(doc, ctx, y, ultima = false) {
  if (!ctx.lay) return
  const libre = Math.max(0, PIE - y)
  ctx.lay.paginas.push({ pag: doc.getNumberOfPages(), libre: libre / (PIE - 30), ultima })
  // Más de 40 mm sin llenar: aviso para Planeación (agregar foto, reordenar).
  if (!ultima && libre > 40) ctx.pendientes?.push({ pag: doc.getNumberOfPages(), eje: ctx.ejeActual || '', logro: '—', campo: 'Maquetación', marca: `${Math.round(libre)} mm libres al pie` })
  if (OPC.debug && libre > 1) opacidad(doc, 0.18, () => { relleno(doc, [30, 90, 220]); doc.rect(ML, y, CW, libre, 'F') })
}

// Interlínea del pie de foto (mm).
const LH_PIE = 3.3

// Coloca la foto de un logro en su marco (regla de ajusteFoto).
function ponerFoto(doc, ctx, a, f, x, y, w, h) {
  dibujarFoto(doc, ctx, f.bmp, x, y, w, h, { id: a.id, titulo: sinPunto(a.accion) })
  registrar(doc, ctx, a, 'foto', x, y, w, h)
}

function pieFoto(doc, lineasPie, x, y) {
  fuente(doc, F.SERIF, 'italic', T.PIE, SUB)
  nuevoCampo()
  lineasPie.forEach((l, i) => texto(doc, l, x, y + i * LH_PIE))
}

// ── Módulos de logro ─────────────────────────────────────────────────────────
// Cada logro con foto o infografía se compone con uno de cuatro módulos de la
// retícula; ninguno inventa anchos:
//   A  foto y texto: pila de fotos a 3 columnas junto al texto a 3 columnas;
//      alterna de lado. La pila nunca es más baja que el texto.
//   B  texto y franja: título a 6 columnas, texto en dos columnas de 3 y una
//      franja de dos fotos de 3 columnas con el mismo alto.
//   C  infografía: tarjeta a 4 columnas con los datos al costado (2), y debajo
//      el texto con sus fotos (fila A) o en dos columnas con franja.
//   D  logro a página: foto a 6 columnas y el texto debajo. Solo entra cuando
//      la página tiene espacio que los otros módulos no llenan.
// Cada módulo tiene un alto mínimo (fotos en 3:2) y uno máximo (fotos en su
// proporción más alta). planBloque elige el módulo y el alto: con objetivo 0,
// el más compacto; con objetivo, el que lo alcanza (en orden de preferencia:
// A o C, luego B, y D al final; con dos fotos, A solo si nada más alcanza).
const ANCHO_INFOGRAFIA = W4
const ESCALA_INFO_MIN = 0.85
const altoPie = t => t.length ? 2 + t.length * LH_PIE : 0

// Texto de un logro en una columna de ancho `tw`: título, datos (área · fecha ·
// lugar), párrafo y cifras; cada parte se puede omitir.
function columnaTexto(doc, a, tw, { titulo = true, meta = true, cuerpo = true, cifras = true } = {}) {
  const lhT = altoLinea(T.LOGRO, 1.2), lhM = altoLinea(T.PIE, 1.35), lhD = altoLinea(T.CUERPO, 1.42)
  const tTit = titulo ? lineas(doc, sinPunto(a.accion), tw, F.SANS, 'bold', T.LOGRO) : []
  const tMeta = meta ? lineasMeta(doc, a, tw) : [], nRef = meta && refDe(a) ? 1 : 0
  const tDesc = cuerpo ? lineas(doc, a.descripcion, tw, F.SANS, 'normal', T.CUERPO) : []
  const cf = cifras ? cifrasDe(a) : []
  const alto = (tTit.length ? tTit.length * lhT + 0.5 : 0) + (tMeta.length + nRef ? (tMeta.length + nRef) * lhM + 2.5 : 0)
    + tDesc.length * lhD + (cf.length ? ALTO_CIFRAS + 2 : 0)
  return { tw, tTit, tMeta, nRef, tDesc, cifras: cf, lhT, lhM, lhD, alto }
}
function dibujarColumna(doc, ctx, a, c, x, y, col) {
  let yt = y + (c.tTit.length ? c.lhT : c.tMeta.length ? c.lhM : c.lhD) * 0.8
  if (c.tTit.length) {
    fuente(doc, F.SANS, 'bold', T.LOGRO, TINTA); nuevoCampo()
    c.tTit.forEach(l => { texto(doc, l, x, yt); yt += c.lhT })
    yt += 0.5
  }
  if (c.tMeta.length + c.nRef) {
    fuente(doc, F.SANS, 'normal', T.PIE, col); nuevoCampo()
    c.tMeta.forEach(l => { texto(doc, l, x, yt); yt += c.lhM })
    if (c.nRef) { ponerRef(doc, ctx, a, x, yt, col); yt += c.lhM }
    yt += 2.5
  }
  if (c.tDesc.length) {
    fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48]); nuevoCampo()
    c.tDesc.forEach((l, i) => { renglon(doc, l, x, yt, c.tw, i < c.tDesc.length - 1); yt += c.lhD })
  }
  if (c.cifras.length) {
    yt += 1 - c.lhD * 0.8
    trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(x, yt, x + c.tw, yt)
    dibujarCifras(doc, c.cifras, x, yt, c.tw, col)
  }
  if (c.tDesc.length || c.cifras.length) registrar(doc, ctx, a, 'texto', x, y, c.tw, c.alto)
  return y + c.alto
}

// Párrafo en dos columnas de 3. Las cifras van bajo la columna derecha (la
// más corta), no en una banda propia: el reparto de renglones las cuenta para
// que las dos columnas terminen juntas. `texto` sustituye a la descripción.
function medirDos(doc, a, conCifras = true, texto = a.descripcion) {
  const lhD = altoLinea(T.CUERPO, 1.42)
  const ls = lineas(doc, texto, W3, F.SANS, 'normal', T.CUERPO)
  const cifras = conCifras ? cifrasDe(a) : []
  const hC = cifras.length ? ALTO_CIFRAS + 3 : 0
  const nI = Math.min(ls.length, Math.ceil((ls.length + hC / lhD) / 2))
  const nD = ls.length - nI
  return { ls, nI, nD, lhD, cifras, hC, alto: Math.max(nI * lhD, nD * lhD + hC) }
}
function dibujarDos(doc, ctx, a, m, y, col) {
  fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48]); nuevoCampo()
  m.ls.forEach((l, i) => {
    const der = i >= m.nI
    renglon(doc, l, der ? colX(3) : ML, y + m.lhD * (0.8 + (der ? i - m.nI : i)), W3, i < m.ls.length - 1)
  })
  if (m.ls.length) registrar(doc, ctx, a, 'texto', ML, y, m.nD || m.hC ? CW : W3, m.alto)
  if (m.cifras.length) {
    const yt = y + m.nD * m.lhD + (m.nD ? 1 : 0)
    trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(colX(3), yt, W - ML, yt)
    dibujarCifras(doc, m.cifras, colX(3), yt, W3, col)
  }
  return y + m.alto
}

// Columna lateral de la infografía (2 columnas): datos del logro y cifras.
function medirLado(doc, a, w) {
  const lhM = altoLinea(T.PIE, 1.35)
  const tMeta = lineasMeta(doc, a, w), nRef = refDe(a) ? 1 : 0
  const cifras = cifrasDe(a).map(c => ({ ...c, et: lineasVersalitas(doc, c.l, w).slice(0, 3) }))
  const alto = (tMeta.length + nRef) * lhM + 1 + cifras.reduce((t, c) => t + 15 + c.et.length * 3.1 + 3, 0)
  return { w, lhM, tMeta, nRef, cifras, alto }
}
function dibujarLado(doc, ctx, a, s, x, y, col) {
  let yt = y + s.lhM * 0.8
  fuente(doc, F.SANS, 'normal', T.PIE, col); nuevoCampo()
  s.tMeta.forEach(l => { texto(doc, l, x, yt); yt += s.lhM })
  if (s.nRef) { ponerRef(doc, ctx, a, x, yt, col); yt += s.lhM }
  let ys = yt - s.lhM * 0.8 + 1
  s.cifras.forEach((c, i) => {
    trazo(doc, i ? LINEA : col); doc.setLineWidth(i ? 0.2 : 0.35); doc.line(x, ys, x + s.w, ys)
    ajustar(doc, c.v, F.LIGHT, 'normal', D.CIFRA_MENOR, s.w)
    doc.setTextColor(col[0], col[1], col[2]); nuevoCampo(); texto(doc, c.v, x, ys + 10)
    c.et.forEach((t, k) => versalitas(doc, t, x, ys + 14.5 + k * 3.1))
    ys += 15 + c.et.length * 3.1 + 3
  })
  registrar(doc, ctx, a, 'texto', x, y, s.w, s.alto)
}

// Fila A: columna de texto (3 col.) junto a la pila de fotos (3 col.).
// Regla: las fotos nunca rebasan al texto de su fila (a lo más una línea
// base). Toman el alto del texto, entre su mínimo (16:9) y ese tope; si ni en
// su mínimo caben junto al texto (texto < 60 % de la pila), la fila queda
// «desbalanceada» y planBloque solo la usa como último recurso.
function filaA(c, pila, pie) {
  const ap = altoPie(pie)
  const hi = Math.min(pila.hi, Math.max(pila.lo, c.alto - ap + BASE))
  const hMin = acotar(c.alto - ap, pila.lo, hi)
  return {
    min: Math.max(hMin + ap, c.alto), max: Math.max(hi + ap, c.alto),
    desbalance: c.alto < 0.6 * (pila.lo + ap),
    en: obj => { const h = acotar(obj - ap, hMin, hi); return { c, pie, h, hs: altosPila(pila, h), alto: Math.max(h + ap, c.alto) } },
  }
}

// Franjas y fotos junto al texto admiten marcos de hasta 16:9: más bajos que
// 3:2, para que quepan dos o tres logros por página.
const R16 = 16 / 9, BAJA = { rMax: R16 }

function planBloque(doc, a, fotos, objetivo = 0, { apretado = false } = {}) {
  const dg = diagramaDe(a), bmps = fotos.map(f => f.bmp), n = bmps.length
  const pie = ancho => lineas(doc, pieDe(a), ancho, F.SERIF, 'italic', T.PIE).slice(0, ancho > W3 ? 2 : 3)
  const formas = []

  if (dg) {
    // Con autorización del 8 dic 2026, la tarjeta puede reducirse hasta 15 %
    // (la columna lateral se ensancha) cuando así cabe el logro siguiente. La
    // forma reducida solo se usa si la de tamaño completo no llena la página.
    for (const esc of [1, ESCALA_INFO_MIN]) {
      const n0 = formas.length
      // C: título a 6, tarjeta a 4 y, al costado (2 col.), los datos y debajo
      // la primera foto hasta la base de la tarjeta. Sin foto, el texto empieza
      // en esa columna y sigue debajo en dos columnas.
      const tit = columnaTexto(doc, a, CW, { meta: false, cuerpo: false, cifras: false })
      const ac = ANCHO_INFOGRAFIA * esc, wl = CW - ac - GUT, xl = ML + ac + GUT
      const dh = ac / DIAGRAMA_RATIO
      const lado = medirLado(doc, a, wl)
      const libreLado = dh - lado.alto - BASE
      let fotoLado = null
      if (n) {
        const pl = pie(wl), [lo, hi] = altosMarco([bmps[0]], wl, BAJA), h = Math.min(hi, libreLado - altoPie(pl))
        if (h >= lo) fotoLado = { h, pie: pl }
      }
      const lhD = altoLinea(T.CUERPO, 1.42)
      let textoLado = null, resto = a.descripcion
      if (!n) {
        const ls = lineas(doc, a.descripcion, wl, F.SANS, 'normal', T.CUERPO), k = Math.floor(libreLado / lhD)
        if (k >= 4) {
          textoLado = ls.slice(0, k)
          resto = ls.slice(k).join(' ')
        }
      }
      const altoLado = lado.alto + (fotoLado ? BASE + fotoLado.h + altoPie(fotoLado.pie) : textoLado ? BASE + textoLado.length * lhD : 0)
      const fila = Math.max(dh, altoLado)
      const base = tit.alto + 1 + fila + BASE
      const comun = { con: 'C', tit, ac, xl, wl, dh, lado, fotoLado, textoLado, lhD, fila }
      const quedan = fotoLado ? bmps.slice(1) : bmps
      if (quedan.length) {
        const c = columnaTexto(doc, a, W3, { titulo: false, meta: false, cifras: false })
        const f = filaA(c, rangoPila(quedan, W3, BAJA), fotoLado ? [] : pie(W3))
        formas.push({ tipo: 'C', pref: f.desbalance ? 4 : quedan.length === 2 ? 1 : 0, min: base + f.min, max: base + f.max, plan: obj => { const r = f.en(obj - base); return { ...comun, fA: r, alto: base + r.alto } } })
        if (quedan.length === 2) {
          const dos = medirDos(doc, a, false), pieF = pie(CW)
          const [lo, hi] = altosMarco(quedan, W3, BAJA), b2 = base + (dos.ls.length ? dos.alto + BASE : 0), ap = altoPie(pieF)
          formas.push({ tipo: 'C2', pref: 0, min: b2 + lo + ap, max: b2 + hi + ap, plan: obj => { const h = acotar(obj - b2 - ap, lo, hi); return { ...comun, dos, franja: h, pieF, alto: b2 + h + ap } } })
        }
        if (quedan.length === 1) {
          // C3: texto en dos columnas y la foto a 6 columnas (de 16:9 a 3:2).
          // Solo cuando la página tiene espacio que las otras formas no llenan.
          const [hLo, hHi] = altosMarco(quedan, CW, { rMax: R16, rMin: 1.5, hMax: 125 })
          const dos = medirDos(doc, a, false), pieH = pie(CW), ap = altoPie(pieH)
          const b3 = base + (dos.ls.length ? dos.alto + BASE : 0)
          if (hHi > hLo + 1) formas.push({ tipo: 'C3', pref: 2, min: b3 + hLo + ap, max: b3 + hHi + ap, plan: obj => { const h = acotar(obj - b3 - ap, hLo, hHi); return { ...comun, dos, heroe: h, pieH, alto: b3 + h + ap } } })
        }
      } else {
        const dos = medirDos(doc, a, false, resto), alto = base - (dos.ls.length ? 0 : BASE) + dos.alto
        formas.push({ tipo: 'C', pref: 0, min: alto, max: alto, plan: () => ({ ...comun, dos, alto }) })
        if (fotoLado) {
          // C3 con la única foto: en vez de ir junto a la tarjeta, baja a 6
          // columnas bajo el texto, para llenar una página que quedaría con hueco.
          const [hLo, hHi] = altosMarco(bmps, CW, { rMax: R16, rMin: 1.5, hMax: 125 })
          const filaS = Math.max(dh, lado.alto), baseS = tit.alto + 1 + filaS + BASE
          const dosS = medirDos(doc, a, false), pieH = pie(CW), ap = altoPie(pieH)
          const b3 = baseS + (dosS.ls.length ? dosS.alto + BASE : 0)
          if (hHi > hLo + 1) formas.push({ tipo: 'C3', pref: 2, min: b3 + hLo + ap, max: b3 + hHi + ap, plan: obj => { const h = acotar(obj - b3 - ap, hLo, hHi); return { ...comun, fotoLado: null, fila: filaS, dos: dosS, heroe: h, pieH, alto: b3 + h + ap } } })
        }
      }
      if (esc < 1) formas.slice(n0).forEach(fm => { fm.pref = fm.pref >= 4 ? fm.pref + 1 : Math.min(3.9, 3 + fm.pref * 0.3) })
    }
  } else if (n) {
    // A: foto y texto, medio y medio; las fotos no rebasan al texto.
    const c = columnaTexto(doc, a, W3), f = filaA(c, rangoPila(bmps, W3, BAJA), pie(W3))
    formas.push({ tipo: 'A', pref: f.desbalance ? 4 : n === 2 ? 1 : 0, min: f.min, max: f.max, plan: obj => ({ con: 'A', ...f.en(obj) }) })
    const cab = columnaTexto(doc, a, CW, { cuerpo: false, cifras: false })
    const pieF = pie(CW), ap = altoPie(pieF)
    const dos = medirDos(doc, a), base = cab.alto + 1 + dos.alto + BASE
    // B: texto en dos columnas (cifras bajo la derecha) y, debajo, la franja
    // de dos fotos de 3 columnas con el mismo alto.
    if (n === 2) {
      const [lo, hi] = altosMarco(bmps, W3, BAJA)
      formas.push({ tipo: 'B', pref: 0, min: base + lo + ap, max: base + hi + ap, plan: obj => { const h = acotar(obj - base - ap, lo, hi); return { con: 'B', cab, dos, franja: h, pieF, alto: base + h + ap } } })
    }
    // D: foto a 6 columnas (de 16:9 a 3:2) y el texto debajo. Solo cuando la
    // página tiene espacio que los otros módulos no llenan.
    const [hLo, hHi] = altosMarco([bmps[0]], CW, { rMax: R16, rMin: 1.5, hMax: 125 })
    if (hHi > hLo + 1) {
      const pieH = pie(CW), bD = cab.alto + 1 + altoPie(pieH) + BASE
      if (n === 1) {
        const b1 = bD + dos.alto
        formas.push({ tipo: 'D', pref: 2, min: b1 + hLo, max: b1 + hHi, plan: obj => { const h = acotar(obj - b1, hLo, hHi); return { con: 'D', cab, heroe: h, pieH, dos, alto: b1 + h } } })
      } else {
        const c2 = columnaTexto(doc, a, W3, { titulo: false, meta: false }), f2 = filaA(c2, rangoPila([bmps[1]], W3, BAJA), [])
        formas.push({ tipo: 'D', pref: f2.desbalance ? 5 : 2, min: bD + hLo + f2.min, max: bD + hHi + f2.max, plan: obj => {
          const h = acotar(obj - bD - f2.min, hLo, hHi), r = f2.en(obj - bD - h)
          return { con: 'D', cab, heroe: h, pieH, fA: r, alto: bD + h + r.alto }
        } })
      }
    }
  }

  const altoMax = Math.max(...formas.map(f => f.max))
  // Compacta: la más baja entre las balanceadas (si hay alguna).
  const bal = formas.filter(x => x.pref < 4)
  const compacta = [...(bal.length ? bal : formas)].sort((p, q) => p.min - q.min || p.pref - q.pref)[0]
  let f = compacta
  if (apretado) f = [...formas].sort((p, q) => p.min - q.min)[0]
  if (objetivo > 0) {
    const caben = formas.filter(x => x.min <= objetivo + 0.05)
    const llegan = caben.filter(x => x.max >= objetivo - 0.05).sort((p, q) => p.pref - q.pref)
    // Una forma desbalanceada solo se usa si es la compacta.
    const buena = llegan.find(x => x.pref < 4 || x === compacta)
    f = buena ?? caben.filter(x => x.pref < 4 || x === compacta).sort((p, q) => q.max - p.max)[0] ?? compacta
  }
  const p = f.plan(objetivo > 0 ? Math.max(objetivo, f.min) : f.min)
  return { ...p, tipo: f.tipo, desbalance: f.pref >= 4, altoMax: Math.max(...formas.filter(x => x.pref < 4 || x === compacta).map(x => x.max)) || altoMax }
}

// Dibuja el bloque en `y` (ya se comprobó que cabe). Devuelve la Y siguiente.
async function dibujarBloque(doc, ctx, a, fotos, m, y, lado, col, seccion) {
  anotarPendientes(doc, ctx, a, seccion)
  if (OPC.debug) { trazo(doc, [220, 30, 30]); doc.setLineWidth(0.25); doc.rect(ML, y, CW, m.alto, 'S') }
  registrar(doc, ctx, a, 'bloque', ML, y, CW, m.alto)
  anotarLogro(doc, ctx, a)
  // Fila A: fotos a un lado, texto al otro.
  const fila = (r, yy, fs, izq) => {
    const px = izq ? ML : colX(3), tx = izq ? colX(3) : ML
    let yf = yy
    fs.forEach((f, i) => { ponerFoto(doc, ctx, a, f, px, yf, W3, r.hs[i]); yf += r.hs[i] + GUT })
    if (r.pie.length) pieFoto(doc, r.pie, px, yy + r.h + 4.2)
    dibujarColumna(doc, ctx, a, r.c, tx, yy, col)
    if (ctx.lay) (ctx.lay.filas ||= []).push({ pag: doc.getNumberOfPages(), id: a.id, texto: r.c.alto, fotos: r.h })
  }
  const franja = (h, pieF, yy, fs) => {
    fs.forEach((f, i) => ponerFoto(doc, ctx, a, f, colX(3 * i), yy, W3, h))
    if (pieF.length) pieFoto(doc, pieF, ML, yy + h + 4.2)
  }

  if (m.con === 'A') {
    fila(m, y, fotos, lado === 'izq')
  } else if (m.con === 'B') {
    let yy = dibujarColumna(doc, ctx, a, m.cab, ML, y, col) + 1
    yy = dibujarDos(doc, ctx, a, m.dos, yy, col) + BASE
    franja(m.franja, m.pieF, yy, fotos)
  } else if (m.con === 'D') {
    let yy = dibujarColumna(doc, ctx, a, m.cab, ML, y, col) + 1
    ponerFoto(doc, ctx, a, fotos[0], ML, yy, CW, m.heroe)
    if (m.pieH.length) pieFoto(doc, m.pieH, ML, yy + m.heroe + 4.2)
    yy += m.heroe + altoPie(m.pieH) + BASE
    if (m.dos) dibujarDos(doc, ctx, a, m.dos, yy, col)
    else fila(m.fA, yy, fotos.slice(1), false)
  } else {
    let yy = dibujarColumna(doc, ctx, a, m.tit, ML, y, col) + 1
    await dibujarDiagrama(doc, diagramaDe(a), ML, yy, m.ac, m.dh, aHex(col))
    registrar(doc, ctx, a, 'tarjeta', ML, yy, m.ac, m.dh)
    const xl = m.xl
    dibujarLado(doc, ctx, a, m.lado, xl, yy, col)
    let yl = yy + m.lado.alto + BASE
    if (m.fotoLado) {
      ponerFoto(doc, ctx, a, fotos[0], xl, yl, m.wl, m.fotoLado.h)
      if (m.fotoLado.pie.length) pieFoto(doc, m.fotoLado.pie, xl, yl + m.fotoLado.h + 4.2)
    } else if (m.textoLado) {
      fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48]); nuevoCampo()
      m.textoLado.forEach((l, i) => texto(doc, l, xl, yl + m.lhD * (0.8 + i)))
      registrar(doc, ctx, a, 'texto', xl, yl, m.wl, m.textoLado.length * m.lhD)
    }
    yy += m.fila + BASE
    const quedan = m.fotoLado ? fotos.slice(1) : fotos
    if (m.fA) fila(m.fA, yy, quedan, false)
    else {
      if (m.dos.ls.length) yy = dibujarDos(doc, ctx, a, m.dos, yy, col) + (m.franja || m.heroe ? BASE : 0)
      if (m.franja) franja(m.franja, m.pieF, yy, quedan)
      if (m.heroe) {
        ponerFoto(doc, ctx, a, quedan[0], ML, yy, CW, m.heroe)
        if (m.pieH.length) pieFoto(doc, m.pieH, ML, yy + m.heroe + 4.2)
      }
    }
  }
  return y + m.alto
}

// Logro sin foto ni infografía: renglón compacto con la fecha al margen
// (2 columnas) y el texto a 4 columnas.
function medirRenglon(doc, a) {
  const cw = W4
  const tTit = lineas(doc, sinPunto(a.accion), cw, F.SANS, 'bold', T.CUERPO)
  const tDesc = lineas(doc, a.descripcion, cw, F.SANS, 'normal', T.TABLA)
  const inv = inversionDe(a), ci = cifraDe(a)
  const mismo = ci && inv && ci.v === inv.v
  const nRef = refDe(a) ? 1 : 0
  const extras = [areaPub(a), a.lugar, ci && `${ci.v} ${ci.l}`.trim(), inv && !mismo && inversionTexto(inv)].filter(Boolean).join('  ·  ')
  const tMeta = lineas(doc, extras, cw, F.SANS, 'normal', T.PIE)
  const lhT = altoLinea(T.CUERPO, 1.25), lhD = altoLinea(T.TABLA, 1.4), lhM = altoLinea(T.PIE, 1.35)
  return { renglon: true, cw, tTit, tDesc, tMeta, lhT, lhD, lhM, alto: tTit.length * lhT + 1 + tDesc.length * lhD + 1.5 + (tMeta.length + nRef) * lhM + 4 }
}

function renglonAccion(doc, ctx, a, m, y, col, seccion) {
  anotarPendientes(doc, ctx, a, seccion, false)
  if (OPC.debug) { trazo(doc, [220, 30, 30]); doc.setLineWidth(0.25); doc.rect(ML, y, CW, m.alto, 'S') }
  registrar(doc, ctx, a, 'bloque', ML, y, CW, m.alto)
  anotarLogro(doc, ctx, a)
  const cx = colX(2)
  fuente(doc, F.SANS, 'bold', T.PIE, SUB)
  // Al margen, la fecha; si el logro es un acumulado, el periodo en dos renglones.
  if (esAcumulado(a)) PERIODO_CORTO.split(' – ').forEach((p, i, ps) => doc.text(i < ps.length - 1 ? `${p} –` : p, ML, y + m.lhT * 0.8 + i * 3.3))
  else doc.text(fechaCorta(a.fecha), ML, y + m.lhT * 0.8)
  let yy = y + m.lhT * 0.8
  fuente(doc, F.SANS, 'bold', T.CUERPO, TINTA); nuevoCampo(); m.tTit.forEach(l => { texto(doc, l, cx, yy); yy += m.lhT })
  yy += 0.6
  fuente(doc, F.SANS, 'normal', T.TABLA, [70, 58, 60]); nuevoCampo(); m.tDesc.forEach((l, i) => { renglon(doc, l, cx, yy, m.cw, i < m.tDesc.length - 1); yy += m.lhD })
  yy += 1
  fuente(doc, F.SANS, 'normal', T.PIE, col); nuevoCampo(); m.tMeta.forEach(l => { texto(doc, l, cx, yy); yy += m.lhM })
  ponerRef(doc, ctx, a, cx, yy, col)
  registrar(doc, ctx, a, 'texto', cx, y, m.cw, m.alto - 4)
  trazo(doc, LINEA); doc.setLineWidth(0.2); doc.setLineDashPattern([0.4, 0.9], 0)
  doc.line(ML, y + m.alto - 1.5, W - ML, y + m.alto - 1.5); doc.setLineDashPattern([], 0)
  return y + m.alto + 2
}

// Apertura del capítulo: el logro que Planeación marcó para abrir el eje, con
// su foto o diagrama, y al costado las cifras de resultado del eje.
// Cifras de resultado del eje: primero la del logro que lo abre, luego las de
// los logros del año y el resto en su orden; al final, la inversión del eje.
function cifrasEje(acciones, primero, max = 4) {
  const otras = acciones.filter(x => x !== primero && x.cifra_valor)
    .sort((p, q) => (q.destacado_informe ? 1 : 0) - (p.destacado_informe ? 1 : 0))
  const cifras = [primero, ...otras].filter(Boolean).map(cifraDe).filter(Boolean).slice(0, max)
  const montoEje = acciones.reduce((t, x) => t + (Number(x.monto) || 0), 0)
  if (montoEje > 0) cifras.push({ v: pesos(montoEje), l: 'Inversión en el eje' })
  return cifras
}

// Logro destacado del eje (el que Planeación marcó para abrirlo), con su foto
// o diagrama, y al costado las cifras de resultado del eje. Se dibuja desde
// `y`, debajo de la entradilla.
// `indiceLateral(x, y, ancho)` dibuja el índice de bloques en la columna si
// cabe y devuelve la Y siguiente (o null).
async function aperturaLogros(doc, ctx, d, a, fotos, acciones, y, indiceLateral, siguiente = 0) {
  const col = hexARgb(d.color), seccion = `${d.corto} · Logros`
  anotarPendientes(doc, ctx, a, seccion); nuevoCampo()
  anotarLogro(doc, ctx, a)
  versalitas(doc, 'Logro destacado', ML, y, { color: col })
  const tTit = lineas(doc, sinPunto(a.accion), CW, F.SERIF, 'normal', T.DESTACADO)
  const lhTit = altoLinea(T.DESTACADO, 1.08)
  fuente(doc, F.SERIF, 'normal', T.DESTACADO, TINTA)
  tTit.forEach((l, i) => texto(doc, l, ML, y + 3 + lhTit * (i + 0.8)))
  y += 3 + lhTit * tTit.length + 3.5
  const dg = diagramaDe(a)
  // Retícula: foto o infografía y texto a 4 columnas; resultados del eje a 2.
  const mw = W4, sx = colX(4), sw = W2
  const invA = inversionDe(a)
  const tMeta = lineas(doc, [metaAccion(a), invA && inversionTexto(invA)].filter(Boolean).join('  ·  '), CW, F.SANS, 'normal', T.PIE)
  fuente(doc, F.SANS, 'normal', T.PIE, col)
  tMeta.forEach(l => { doc.text(l, ML, y); y += altoLinea(T.PIE, 1.35) })
  if (refDe(a)) { ponerRef(doc, ctx, a, ML, y, col); y += altoLinea(T.PIE, 1.35) }
  y += 2.5
  const yTop = y

  // Si lo que sigue (el primer bloque) no cabe en esta página, la foto crece
  // hacia su proporción más alta hasta llenarla: la apertura no deja hueco.
  const lh = altoLinea(T.CUERPO, 1.45)
  const parrafosDesc = String(a.descripcion || '').split(/\n+/).filter(p => p.trim()).map(p => lineas(doc, p.trim(), mw, F.SANS, 'normal', T.CUERPO))
  const altoDesc = parrafosDesc.reduce((t, ls) => t + ls.length * lh + 3, 0)
  // La apertura del eje va sin pie de foto (área y fecha): solo un respiro.
  const altoPieA = 5
  if (dg) {
    const h = mw / DIAGRAMA_RATIO
    await dibujarDiagrama(doc, dg, ML, y, mw, h, d.color); y += h
  } else if (fotos[0]) {
    const [lo, hi] = altosMarco([fotos[0].bmp], mw)
    const libre = PIE - (y + lo + altoPieA + altoDesc + 6)
    const h = lo + (libre > 0 && libre < siguiente ? Math.min(hi - lo, libre) : 0)
    ponerFoto(doc, ctx, a, fotos[0], ML, y, mw, h); y += h
  }
  if (dg || fotos[0]) y += altoPieA
  parrafosDesc.forEach(ls => {
    ls.forEach((l, i) => {
      if (y > PIE - 4) y = nuevaPagina(doc, ctx, seccion, col)
      fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
      renglon(doc, l, ML, y, mw, i < ls.length - 1); y += lh
    })
    y += 3
  })
  // Destacados con infografía de DESTACADOS_CON_FOTOS: la primera foto va
  // debajo del texto si cabe en la página
  // (crece hasta llenarla solo cuando lo que sigue no cabría de todos modos);
  // si no cabe, abre la página siguiente a todo el ancho.
  let fotoSigue = false
  if (dg && fotos[0] && DESTACADOS_CON_FOTOS.includes(a.id)) {
    const [lo, hi] = altosMarco([fotos[0].bmp], mw)
    const libre = PIE - (y + 1 + lo)
    if (libre >= 0) {
      const h = lo + (libre < siguiente ? Math.min(hi - lo, libre) : 0)
      ponerFoto(doc, ctx, a, fotos[0], ML, y + 1, mw, h); y += 1 + h + 3
    } else fotoSigue = true
  }

  // Columna lateral: cifras de los logros del eje (primero la de este logro).
  // Con índice de bloques debajo, la columna lleva una cifra menos.
  const cifras = cifrasEje(acciones, a, indiceLateral ? 3 : 4)
  let ys = yTop
  if (cifras.length) {
    versalitas(doc, 'Resultados del eje', sx, ys + 2.5, { color: col })
    ys += 6
    cifras.forEach((c, i) => {
      if (i) { trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(sx, ys, sx + sw, ys) }
      ajustar(doc, c.v, F.LIGHT, 'normal', D.CIFRA_MENOR, sw)
      doc.setTextColor(col[0], col[1], col[2]); doc.text(c.v, sx, ys + 10)
      const et = lineasVersalitas(doc, c.l, sw).slice(0, 3)
      et.forEach((t, k) => versalitas(doc, t, sx, ys + 14.5 + k * 3.1))
      ys += 15 + et.length * 3.1 + 3
    })
  }
  const h2 = !dg && fotos[1] ? altosMarco([fotos[1].bmp], sw)[0] : 0
  if (h2 && ys + h2 < PIE) {
    ponerFoto(doc, ctx, a, fotos[1], sx, ys + 2, sw, h2); ys += h2 + 4
  }
  ys = indiceLateral?.(sx, ys + 3, sw) ?? ys
  if (cifras.length) { trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(sx - GUT / 2, yTop, sx - GUT / 2, Math.max(ys, yTop + 40)) }
  if (fotoSigue) {
    cierraPagina(doc, ctx, Math.max(y, ys))
    const y2 = nuevaPagina(doc, ctx, seccion, col)
    // Página de fotos del logro: sus fotos a todo el ancho, una bajo otra,
    // con el alto repartido para llenar la página.
    const op = { rMax: 2.4, hMax: PIE - y2 }
    let pila = fotos.slice(0, 2)
    let p = rangoPila(pila.map(f => f.bmp), CW, op)
    if (p.lo > PIE - y2) { pila = pila.slice(0, 1); p = rangoPila(pila.map(f => f.bmp), CW, op) }
    const hs = altosPila(p, Math.min(p.hi, PIE - y2))
    let yy = y2
    pila.forEach((f, i) => { ponerFoto(doc, ctx, a, f, ML, yy, CW, hs[i]); yy += hs[i] + GUT })
    return yy + 8 - GUT
  }
  return Math.max(y, ys) + 6
}

// Capítulo de logros de un eje. Devuelve la página donde empieza.
// `bloques`: catálogo de bloques del eje; `textos`: { entradilla, cierre }.
// Todos los ejes abren igual: entradilla → logro destacado (si lo hay) →
// resultados del eje → índice de bloques «En este eje».
export async function logrosEje(doc, ctx, d, acciones, fotosPorAccion, { bloques = [], textos = {} } = {}) {
  const col = hexARgb(d.color)
  const seccion = `${d.corto} · Logros`
  ctx.ejeActual = d.corto
  const fotosDe = a => (fotosPorAccion.get(a.id) || []).slice(0, FOTOS_INFORME)
  // «En breve» (en_breve): renglón compacto aunque tenga foto o infografía.
  const destacada = a => !a.en_breve && (fotosDe(a).length > 0 || !!diagramaDe(a))
  // Todos los ejes abren igual: si Planeación no marcó un logro destacado, se
  // toma el primer logro con foto del primer bloque (y se anota en pendientes).
  let principal = acciones.find(a => a.destacado_eje)
  if (!principal) {
    principal = bloquesDe(acciones, bloques).flatMap(g => g.filas).find(a => !a.en_breve && fotosDe(a).length)
    if (principal) ctx.pendientes?.push({ pag: doc.getNumberOfPages() + 1, eje: d.corto, logro: sinPunto(principal.accion), campo: 'Logro destacado', marca: 'Sin logro destacado marcado: se tomó el primero con foto' })
  }
  const resto = acciones.filter(a => a !== principal)
  const grupos = bloquesDe(resto, bloques)
  let y = nuevaPagina(doc, ctx, seccion, col)
  const pagInicio = doc.getNumberOfPages()
  if (ctx.pagEje) ctx.pagEje[d.cod] = pagInicio
  y = apertura(doc, y + 4, `${d.kick} · ${d.nombre}`, 'Logros', col) - 3

  if (textos.entradilla) {
    const lhE = altoLinea(T.LOGRO, 1.3)
    fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
    lineas(doc, textos.entradilla, CW, F.SERIF, 'italic', T.LOGRO).forEach(l => { doc.text(l, ML, y + lhE * 0.75); y += lhE })
    y += 6
  }

  // Índice de bloques: el número de página se escribe al final del capítulo.
  // Con logro destacado va en su columna lateral, bajo los resultados del eje;
  // si no cabe ahí (o no hay destacado), a todo el ancho.
  const indiceBloques = []
  const indiceLateral = (x, y1, w) => {
    if (grupos.length < 2) return null
    const lh = 3.6
    const filas = grupos.map(g => lineas(doc, g.nombre, w - 12, F.SANS, 'normal', T.TABLA))
    const alto = 8 + filas.reduce((s, l) => s + l.length * lh + 1.8, 0)
    if (y1 + alto > PIE) return null
    versalitas(doc, 'En este eje', x, y1 + 2.5, { color: col })
    let yy = y1 + 9
    grupos.forEach((g, i) => {
      fuente(doc, F.SANS, 'bold', T.TABLA, col); doc.text(String(i + 1), x, yy)
      fuente(doc, F.SANS, 'normal', T.TABLA, TINTA)
      filas[i].forEach((l, k) => doc.text(l, x + 5, yy + k * lh))
      indiceBloques.push({ g, pag: doc.getNumberOfPages(), x: x + w, y: yy })
      yy += filas[i].length * lh + 1.8
    })
    return y1 + alto
  }

  if (principal) {
    // Alto de lo que sigue: subtítulo del primer bloque y su primer logro.
    const g0 = grupos[0], a0 = g0?.filas[0]
    const siguiente = a0 ? 20 + lineas(doc, g0.nombre, CW, F.SERIF, 'normal', T.SECCION).length * 6
      + (g0.puente ? lineas(doc, g0.puente, CW, F.SERIF, 'italic', T.LOGRO).length * LH_PUENTE : 0)
      + Math.max(140 * PT, (destacada(a0) ? planBloque(doc, a0, fotosDe(a0)) : medirRenglon(doc, a0)).alto) : 0
    y = await aperturaLogros(doc, ctx, d, principal, fotosDe(principal), acciones, y, grupos.length > 1 ? indiceLateral : null, siguiente)
  } else {
    const cifras = cifrasEje(acciones, null)
    if (cifras.length) {
      versalitas(doc, 'Resultados del eje', ML, y, { color: col })
      y = franjaCifras(doc, y + 3, cifras.map(c => [c.v, c.l]), col) - 2
    }
  }

  if (grupos.length > 1 && !indiceBloques.length) {
    const filasInd = Math.ceil(grupos.length / 2), altoInd = 7 + filasInd * 5.6 + 6
    if (y + altoInd > PIE) { cierraPagina(doc, ctx, y); y = nuevaPagina(doc, ctx, seccion, col) }
    versalitas(doc, 'En este eje', ML, y + 1, { color: col })
    trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, y + 3.4, W - ML, y + 3.4)
    const wc = (CW - 10) / 2
    grupos.forEach((g, i) => {
      const x = ML + Math.floor(i / filasInd) * (wc + 10), yy = y + 8.6 + (i % filasInd) * 5.6
      fuente(doc, F.SANS, 'bold', T.CUERPO, col); doc.text(String(i + 1), x, yy)
      ajustar(doc, g.nombre, F.SANS, 'normal', T.CUERPO, wc - 16, T.PIE)
      doc.setTextColor(TINTA[0], TINTA[1], TINTA[2]); doc.text(g.nombre, x + 6, yy)
      indiceBloques.push({ g, pag: doc.getNumberOfPages(), x: x + wc, y: yy })
    })
    y += altoInd
  }
  if (resto.length && y + 60 > PIE) { cierraPagina(doc, ctx, y); y = nuevaPagina(doc, ctx, seccion, col) }

  // Paginación en tres pasos. (1) Plan: el contenido se reparte en páginas con
  // los logros en su forma más compacta (fotos a 120 pt), siempre en el orden
  // editorial del bloque. (2) Equilibrio: una página que quedaría casi vacía
  // toma el último logro de la anterior. (3) Dibujo: el espacio que sobra en
  // cada página se reparte entre las fotos de sus logros, que crecen hasta su
  // tamaño máximo. Así no quedan huecos al pie ni fotos miniatura.
  let lado = 'izq'
  const medir = (a, objetivo = 0) => destacada(a) ? planBloque(doc, a, fotosDe(a), objetivo) : medirRenglon(doc, a)
  const altoItem = m => m.alto + (m.renglon ? 2 : SEP_LOGROS)
  let buf = [], usado = 0, y0 = y
  const libre = () => PIE - y0 - usado
  // Plan: cada página es { y0, items }; cada elemento lleva en `h` el alto que ocupa.
  const paginas = []
  const cierra = () => { paginas.push({ y0, items: buf }); buf = []; usado = 0; y0 = 30 }
  const dibujaPagina = async (ultima) => {
    // Regla de llenado: la página termina en el pie. El sobrante se reparte
    // entre los logros que pueden crecer: sus fotos pasan de 3:2 hacia su
    // proporción más alta y, si aun así sobra, un logro puede pasar al módulo D
    // (foto a 6 columnas). Se reparte en vueltas, porque un logro que llega a
    // su máximo deja el resto a los demás.
    const sobra = Math.max(0, libre())
    const planes = buf.map(it => it.min)
    const crece = i => buf[i].a && !buf[i].min.renglon && !buf[i].apretado
    let resto = sobra
    for (let vuelta = 0; vuelta < 4 && resto > 0.5; vuelta++) {
      const idx = buf.map((_, i) => i).filter(i => crece(i) && planes[i].alto < buf[i].min.altoMax - 0.05)
      const margen = idx.reduce((t, i) => t + buf[i].min.altoMax - planes[i].alto, 0)
      if (margen <= 0) break
      const parte = Math.min(1, resto / margen)
      idx.forEach(i => {
        const p = medir(buf[i].a, planes[i].alto + (buf[i].min.altoMax - planes[i].alto) * parte)
        if (p.alto >= planes[i].alto) planes[i] = p
      })
      resto = sobra - buf.reduce((t, it, i) => t + (crece(i) ? planes[i].alto - it.min.alto : 0), 0)
    }
    // Lo poco que quede se reparte como aire entre logros: a lo más una línea
    // base por espacio, nunca huecos.
    const espacios = buf.filter((it, i) => it.a && i < buf.length - 1).length
    const extra = !ultima && espacios ? Math.min(BASE, Math.max(0, resto) / espacios) : 0
    let yy = y0
    for (let i = 0; i < buf.length; i++) {
      const it = buf[i]
      if (it.titulo) {
        // Encabezado de bloque: título editorial y, debajo, la frase puente.
        it.titulo.pag = doc.getNumberOfPages()
        yy += 4.5
        fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
        it.tt.forEach((l, k) => doc.text(l, ML, yy + k * altoLinea(T.SECCION, 1.1)))
        yy += (it.tt.length - 1) * altoLinea(T.SECCION, 1.1) + 2.5
        trazo(doc, col); doc.setLineWidth(0.35); doc.line(ML, yy, W - ML, yy)
        yy += 7
        if (it.tp.length) {
          fuente(doc, F.SERIF, 'italic', T.LOGRO, SUB)
          it.tp.forEach((l, k) => doc.text(l, ML, yy - 2 + k * LH_PUENTE))
          yy += it.tp.length * LH_PUENTE + 1.5
        }
      } else if (it.remision) {
        trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, yy + 0.5, W - ML, yy + 0.5)
        versalitas(doc, 'También en este eje', ML, yy + 5, { color: col })
        fuente(doc, F.SERIF, 'italic', T.CUERPO, TINTA)
        let yr = yy + 9.6
        it.remision.forEach(ls => ls.forEach(l => { doc.text(l, ML, yr); yr += LH_REM }))
        yy += it.alto
      } else if (it.retos) {
        yy = dibujarRetos(doc, it.retos, yy, col)
      } else if (it.breve) {
        versalitas(doc, 'En breve', ML, yy + 2.2, { color: col })
        yy += ALTO_BREVE
      } else if (it.cierre) {
        // La frase de cierre del eje se ancla al pie de su página.
        if (ultima) yy = PIE - it.alto
        relleno(doc, DORADO); doc.rect(ML, yy + 2, 22, 0.6, 'F')
        fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
        it.cierre.forEach((l, k) => doc.text(l, ML, yy + 8 + k * LH_CIERRE))
        const yr = yy + 8 + it.cierre.length * LH_CIERRE
        fuente(doc, F.SERIF, 'italic', T.PIE, col)
        const t = 'Continúa en «La agenda del tercer año»'
        doc.text(t, ML, yr)
        ctx.refs?.push({ pag: doc.getNumberOfPages(), x: ML + doc.getTextWidth(t), y: yr, col, tipo: 'agenda' })
        yy += it.alto
      } else if (it.min.renglon) {
        yy = renglonAccion(doc, ctx, it.a, it.min, yy, col, seccion)
        // Los renglones compactos seguidos van juntos: el espacio sobrante
        // solo se reparte antes de una ficha completa.
        if (i < buf.length - 1 && !buf[i + 1].min?.renglon) yy += extra
      } else {
        const m = planes[i], ex = i < buf.length - 1 ? extra : 0
        yy = await dibujarBloque(doc, ctx, it.a, fotosDe(it.a), m, yy, lado, col, seccion)
        if (m.con === 'fotos') lado = lado === 'izq' ? 'der' : 'izq'
        // Separación entre logros: dos líneas base (más lo repartido) con un filete fino al centro.
        const sigue = buf[i + 1]
        if (sigue && sigue.a && yy + SEP_LOGROS + ex < PIE) {
          trazo(doc, LINEA); doc.setLineWidth(0.5 * PT); doc.line(ML, yy + (SEP_LOGROS + ex) / 2, W - ML, yy + (SEP_LOGROS + ex) / 2)
        }
        yy += SEP_LOGROS + ex
      }
    }
    cierraPagina(doc, ctx, Math.min(yy, PIE), ultima)
  }

  for (const g of grupos) {
    const pend = g.filas.map(a => ({ a, min: medir(a) }))
    const hayFichas = pend.some(it => !it.min.renglon)
    const tt = lineas(doc, g.nombre, CW, F.SERIF, 'normal', T.SECCION)
    const tp = g.puente ? lineas(doc, g.puente, CW, F.SERIF, 'italic', T.LOGRO) : []
    const altoTitulo = 4.5 + (tt.length - 1) * altoLinea(T.SECCION, 1.1) + 2.5 + 7 + (tp.length ? tp.length * LH_PUENTE + 1.5 : 0)
    // El subtítulo nunca queda solo al pie: necesita 140 pt libres después y
    // que quepa al menos un logro de su grupo.
    const tras = libre() - altoTitulo
    // Basta con que quepa alguno de sus logros: el más grande que quepa se
    // adelanta dentro del mismo bloque (decisión del 8 dic 2026).
    const cabe = pend.some(p => p.min.alto <= tras)
    if (buf.length && (tras < 140 * PT || !cabe)) cierra()
    else if (!buf.length && y0 > 31 && (tras < 140 * PT || !cabe)) cierra()
    buf.push({ titulo: g, tt, tp, h: altoTitulo }); usado += altoTitulo

    while (pend.length) {
      let i = 0
      if (pend[0].min.alto > libre()) {
        // Para no dejar huecos al pie, se adelanta el logro más grande del
        // mismo bloque que sí cabe (decisión del 8 dic 2026). Nunca se toma
        // un logro de otro bloque ni de otro eje.
        i = -1
        pend.forEach((p, j) => { if (j && p.min.alto <= libre() && (i < 0 || p.min.alto > pend[i].min.alto)) i = j })
        if (i < 0) {
          // Nada cabe: página nueva. Si la página ya solo tiene el subtítulo
          // o está vacía, el logro se coloca aunque no quepa completo.
          if (buf.some(it => it.a)) { cierra(); continue }
          // La página queda solo con la apertura; el subtítulo pasa a la siguiente.
          if (y0 > 31 && buf.every(it => it.titulo)) { paginas.push({ y0, items: [] }); y0 = 30; if (pend[0].min.alto <= libre()) continue }
          i = 0
        }
      }
      const it = pend.splice(i, 1)[0]
      // «En breve»: rótulo antes de cada tramo de logros en formato compacto,
      // cuando el bloque también lleva fichas completas.
      const previo = buf[buf.length - 1]
      if (it.min.renglon && hayFichas && !(previo?.a && previo.min.renglon) && !previo?.breve) {
        if (libre() < ALTO_BREVE + altoItem(it.min) && buf.some(x => x.a)) cierra()
        buf.push({ breve: true, h: ALTO_BREVE }); usado += ALTO_BREVE
      }
      buf.push({ ...it, h: altoItem(it.min), conBreve: hayFichas }); usado += altoItem(it.min)
    }
    usado += 2; buf[buf.length - 1].h += 2
  }

  // Remisiones: lo que el eje presenta en otra sección (la Sindicatura, en las
  // páginas del Cabildo), después del último logro.
  const LH_REM = 4.4
  if (textos.remisiones?.length) {
    const tr = textos.remisiones.map(t => lineas(doc, t, CW, F.SERIF, 'italic', T.CUERPO))
    const alto = 9 + tr.reduce((t, l) => t + l.length * LH_REM, 0) + 2
    if (libre() < alto && buf.some(x => x.a)) cierra()
    buf.push({ remision: tr, alto, h: alto }); usado += alto
  }

  // Retos y pendientes del eje, antes de la frase de cierre.
  // Si los retos o la frase de cierre quedarían solos en una página, el
  // último logro de la página pasa a su forma más baja (aunque la foto quede
  // más alta que el texto) para que quepan (decisión del 8 dic 2026).
  const apretar = falta => {
    const i = buf.map(it => !!it.a && !it.min.renglon).lastIndexOf(true)
    if (i < 0) return false
    const it = buf[i], m = planBloque(doc, it.a, fotosDe(it.a), 0, { apretado: true })
    const ahorro = it.min.alto - m.alto
    if (ahorro < falta) return false
    usado -= ahorro; it.h -= ahorro; it.min = m; it.apretado = true
    return true
  }
  const mRetos = medirRetos(doc, textos.retos)
  if (mRetos) {
    if (libre() + SEP_LOGROS < mRetos.alto && buf.some(x => x.a) && !apretar(mRetos.alto - libre() - SEP_LOGROS)) cierra()
    buf.push({ retos: mRetos, alto: mRetos.alto, h: mRetos.alto }); usado += mRetos.alto
  }

  // Cierre del eje: la frase que enlaza con su compromiso del año siguiente.
  if (textos.cierre) {
    const tc = lineas(doc, textos.cierre, CW, F.SERIF, 'italic', T.LOGRO)
    const alto = 8 + tc.length * LH_CIERRE + 5
    // La separación tras el último logro no se dibuja: la frase puede ocuparla.
    if (libre() + SEP_LOGROS < alto && buf.some(x => x.a) && !apretar(alto - libre() - SEP_LOGROS)) cierra()
    buf.push({ cierre: tc, alto, h: alto }); usado += alto
  }
  if (buf.length || !paginas.length) cierra()

  // Equilibrio: ninguna página interior con menos del 40 % ocupado. La que
  // quedaría casi vacía toma, de uno en uno, los últimos logros de la página
  // anterior (con su subtítulo o su rótulo «En breve» si quedarían solos),
  // mientras la anterior conserve también ese mínimo.
  const altoDe = items => items.reduce((t, it) => t + it.h, 0)
  const ultimoLote = items => {
    const i = items.length - 1
    if (i < 0 || !items[i].a) return null
    let desde = i, breveNuevo = false
    if (items[i].min.renglon) {
      if (items[i - 1]?.breve) desde = i - 1
      else if (items[i - 1]?.a && items[i - 1].min.renglon && items[i].conBreve) breveNuevo = true
    }
    if (items[desde - 1]?.titulo) desde--
    return { desde, breveNuevo }
  }
  for (let k = 1; k < paginas.length; k++) {
    const pg = paginas[k], prev = paginas[k - 1]
    for (let vuelta = 0; vuelta < 8 && pg.items.length && altoDe(pg.items) / (PIE - pg.y0) < OCUPA_MIN; vuelta++) {
      const lote = ultimoLote(prev.items)
      if (!lote) break
      const queda = prev.items.slice(0, lote.desde)
      let pasa = prev.items.slice(lote.desde), sigue = pg.items
      // Un tramo «En breve» que continúa lleva un solo rótulo, al inicio.
      if (pasa[pasa.length - 1].min.renglon) {
        if (sigue[0]?.breve) sigue = sigue.slice(1)
        if ((lote.breveNuevo || pg.items[0]?.breve) && !pasa.some(x => x.breve)) pasa = [...pasa.slice(0, -1), { breve: true, h: ALTO_BREVE }, pasa[pasa.length - 1]]
      }
      const nueva = [...pasa, ...sigue]
      if (altoDe(nueva) > PIE - pg.y0) break
      // La anterior no se queda con un solo logro: crecería hasta llenar la
      // página con un logro aislado (fotos enormes junto a un texto corto).
      // (Excepción: una página que solo tendría la frase de cierre.)
      if ((queda.filter(it => it.a).length < 2 && pg.items.some(it => it.a)) || altoDe(queda) / (PIE - prev.y0) < OCUPA_MIN) break
      prev.items = queda; pg.items = nueva
    }
  }

  // Dibujo, página por página.
  for (let k = 0; k < paginas.length; k++) {
    const pg = paginas[k]
    y0 = k ? nuevaPagina(doc, ctx, seccion, col) : pg.y0
    if (!pg.items.length) { cierraPagina(doc, ctx, y0); continue }
    buf = pg.items; usado = altoDe(buf)
    await dibujaPagina(k === paginas.length - 1)
  }

  // Páginas del índice «En este eje», ya conocidas.
  const ultima = doc.getNumberOfPages()
  indiceBloques.forEach(e => {
    if (!e.g.pag) return
    doc.setPage(e.pag)
    fuente(doc, F.SANS, 'normal', T.TABLA, SUB)
    doc.text(String(e.g.pag), e.x, e.y, { align: 'right' })
  })
  doc.setPage(ultima)
  return pagInicio
}

// Página del borrador con los textos de plantilla que faltan por capturar.
// `continuidad`: avisos del validador de continuidad (informeContinuidad.js),
// filas { eje, tipo, detalle }. Van en la misma sección, bajo su subtítulo.
export function pendientesCaptura(doc, ctx, continuidad = []) {
  const filas = ctx.pendientes || []
  if (!filas.length && !continuidad.length) return null
  let y = nuevaPagina(doc, ctx, 'Pendientes de captura')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'Solo en el borrador', 'Pendientes de captura')
  if (filas.length) {
    fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
    const nCorchetes = filas.filter(f => /^\[/.test(String(f.marca))).length, nAvisos = filas.length - nCorchetes
    doc.text(`${nCorchetes} textos de plantilla entre corchetes. La versión final no se genera mientras existan.${nAvisos ? ` Además, ${nAvisos} avisos de maquetación y captura.` : ''}`, ML, y - 3)
    tabla(doc, ctx, 'Pendientes de captura', GUINDA, {
      startY: y + 2,
      head: [['Pág.', 'Eje', 'Logro', 'Campo', 'Pendiente']],
      body: filas.map(f => [f.pag, f.eje, f.logro, f.campo, f.marca]),
      columnStyles: { 0: { cellWidth: 11, halign: 'center' }, 1: { cellWidth: 24 }, 2: { cellWidth: 'auto' }, 3: { cellWidth: 26 }, 4: { cellWidth: 44 } },
    })
    y = (doc.lastAutoTable?.finalY ?? y) + 16
  }
  if (continuidad.length) {
    if (y + 45 > PIE) y = nuevaPagina(doc, ctx, 'Pendientes de captura') + 6
    fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA); doc.text('Continuidad', ML, y)
    relleno(doc, DORADO); doc.rect(ML, y + 2.5, 22, 0.6, 'F')
    const sinBloque = continuidad.filter(f => f.tipo === 'Logro sin bloque').length
    fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
    doc.text(`${continuidad.length} ${continuidad.length === 1 ? 'aviso' : 'avisos'} sobre el orden y el enlace de los logros.` +
      (sinBloque ? ` La versión final no se genera con logros sin bloque (${sinBloque}).` : ' Ninguno impide generar la versión final.'), ML, y + 9)
    tabla(doc, ctx, 'Pendientes de captura', GUINDA, {
      startY: y + 13,
      head: [['Eje', 'Aviso', 'Detalle']],
      body: continuidad.map(f => [f.eje, f.tipo, f.detalle]),
      columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: 36 }, 2: { cellWidth: 'auto' } },
    })
  }
  return page
}

// Revisión automática de la maquetación de los logros. Devuelve los avisos
// (también van a la consola): fotos de menos de 120 pt de alto, elementos que
// se enciman y páginas con más de 20 % libre al pie.
export function revisarMaquetacion(ctx) {
  const lay = ctx.lay
  if (!lay) return null
  const avisos = []
  lay.rects.filter(r => r.tipo === 'foto' && r.h < ALTO_MIN_FOTO - 0.2)
    .forEach(r => avisos.push(`p. ${r.pag} · logro ${r.id}: foto de ${Math.round(r.h / PT)} pt de alto`))
  const hojas = lay.rects.filter(r => r.tipo !== 'bloque')
  const toca = (p, q) => p.x < q.x + q.w - 0.3 && q.x < p.x + p.w - 0.3 && p.y < q.y + q.h - 0.3 && q.y < p.y + p.h - 0.3
  for (let i = 0; i < hojas.length; i++) {
    for (let k = i + 1; k < hojas.length; k++) {
      const p = hojas[i], q = hojas[k]
      if (p.pag === q.pag && toca(p, q)) avisos.push(`p. ${p.pag}: ${p.tipo} del logro ${p.id} se encima con ${q.tipo} del logro ${q.id}`)
    }
  }
  // Retícula: hueco al pie mayor de tres líneas base, texto corrido fuera de
  // las medidas de la retícula y fotos recortadas más de lo permitido.
  lay.paginas.filter(p => !p.ultima && p.libre * (PIE - 30) > 3 * BASE)
    .forEach(p => avisos.push(`p. ${p.pag}: ${Math.round(p.libre * (PIE - 30))} mm libres al pie (${Math.round(p.libre * 100)} %)`))
  const medidas = [W2, ...MEDIDAS_TEXTO]
  lay.rects.filter(r => r.tipo === 'texto' && !medidas.some(m => Math.abs(r.w - m) < 0.5))
    .forEach(r => avisos.push(`p. ${r.pag} · logro ${r.id}: texto de ${r.w.toFixed(1)} mm fuera de la retícula`))
  ;(lay.filas || []).filter(f => f.texto < 0.6 * f.fotos)
    .forEach(f => avisos.push(`p. ${f.pag} · logro ${f.id}: el texto mide ${Math.round(f.texto)} mm junto a ${Math.round(f.fotos)} mm de fotos`))
  const porPag = {}
  lay.rects.filter(r => r.tipo === 'bloque').forEach(r => { porPag[r.pag] = (porPag[r.pag] || 0) + 1 })
  const unLogro = Object.entries(porPag).filter(([, k]) => k === 1).map(([p]) => +p)
  if (unLogro.length) avisos.push(`${unLogro.length} páginas con un solo logro (${unLogro.slice(0, 12).join(', ')}${unLogro.length > 12 ? '…' : ''})`)
  ;(lay.fotos || []).filter(f => f.modo === 'recorte alto')
    .forEach(f => avisos.push(`p. ${f.pag} · ${f.titulo || f.id}: foto recortada ${f.recorte} % (revisar su punto focal o cambiarla)`))
  const fotos = lay.rects.filter(r => r.tipo === 'foto')
  const resumen = {
    fotosBajas: (lay.fotos || []).filter(f => f.ppp < 120).sort((x, y) => x.ppp - y.ppp),
    documentos: (lay.fotos || []).filter(f => f.documento),
    paginasFoto: (lay.fotos || []).map(f => ({ id: f.id, pag: f.pag })),
    ajustes: (lay.fotos || []).map(f => ({ pag: f.pag, id: f.id, titulo: f.titulo, modo: f.modo, recorte: f.recorte, ppp: f.ppp, px: f.px })),
    avisos, fotos: fotos.length, fotoMinPt: fotos.length ? Math.round(Math.min(...fotos.map(r => r.h)) / PT) : null,
    paginas: lay.paginas.map(p => ({ pag: p.pag, libre: Math.round(p.libre * 100), ultima: p.ultima })),
  }
  avisos.forEach(t => console.warn(`[Informe · maquetación] ${t}`))
  return resumen
}

// ── Los logros del año ───────────────────────────────────────────────────────
// Página inicial con los logros que Planeación marcó ("Va en los logros del
// año"): uno principal a todo el ancho y hasta nueve en mosaico. El principal
// es LOGRO_ESTELAR; si no está marcado, el primero que además abre su eje y,
// si ninguno, el primero por eje y fecha.
export const MAX_LOGROS_INFORME = 10
const NUM_LETRA = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']

export function logrosDelAnio(acciones, ordenEje = {}) {
  const ord = a => ordenEje[a.eje_codigo] ?? 99
  const sel = acciones.filter(a => a.destacado_informe)
    .sort((x, y) => ord(x) - ord(y) || (x.fecha || '').localeCompare(y.fecha || ''))
  const principal = sel.find(a => a.id === LOGRO_ESTELAR) || sel.find(a => a.destacado_eje && cifraDe(a)) || sel.find(a => cifraDe(a)) || sel[0]
  return principal ? [principal, ...sel.filter(a => a !== principal)].slice(0, MAX_LOGROS_INFORME) : []
}

// Nombre breve de cada eje. Solo lo usan los diseños alternos de la agenda
// (v1 y v2, AGENDA_DISENO); el Informe publica siempre el nombre oficial.
const EJE_CORTO = {
  E1: 'Seguridad y justicia', E2: 'Bienestar', E3: 'Infraestructura y servicios', E4: 'Desarrollo económico',
  E5: 'Gobernanza y transparencia', TA: 'Medio ambiente', TB: 'Igualdad sustantiva', MS: 'Municipio solidario', AJ: 'Procuración de justicia',
}
// Ícono lineal según de qué trata el logro; el primero que coincide. Sin
// coincidencia, la tarjeta va sin ícono.
const ICONO_LOGRO = [
  [/patrulla|polic/i, 'local_police'], [/c[áa]mara|videovigil/i, 'videocam'], [/luminaria|alumbrado/i, 'lightbulb'],
  [/baliz|señaliz/i, 'signpost'], [/paviment|bache/i, 'add_road'], [/edificio/i, 'apartment'], [/tractocami|cami[oó]n|unidades recolectoras/i, 'local_shipping'],
  [/residuos|recolecci|barred/i, 'delete'], [/agua|saneamiento|drenaje/i, 'water_drop'],
  [/desfile|evento|festival|concurso/i, 'festival'], [/tur[íi]st|barrio m[áa]gico/i, 'map'],
  [/predial|recaud/i, 'payments'], [/aplicaci[oó]n|parqu[íi]metro/i, 'touch_app'], [/constancia|tr[áa]mite|cartilla/i, 'receipt_long'],
  [/inafed|desempeño|primer lugar|1er lugar/i, 'trophy'],
]
const iconoLogro = a => (ICONO_LOGRO.find(([re]) => re.test(`${a.accion} ${a.cifra_etiqueta || ''}`)) || [])[1] || ''

// Monto de una cifra capturada como dinero ("$24,660,599"); null si no lo es.
const dinero = s => { const m = String(s || '').match(/^\$\s*([\d,]+(?:\.\d+)?)$/); return m ? Number(m[1].replace(/,/g, '')) : null }
// Montos de esta página en pesos cerrados, como en el resto del Informe.
// (Antes se abreviaban en millones con un decimal: las tarjetas redondeadas
// sumaban $39.57 millones y el encabezado decía $39.5.)
const montoCorto = n => pesos(n)

// Lo que publica la tarjeta de un logro. La cifra protagonista es la capturada;
// si es dinero, el pie no la repite: lleva el lugar. Si no, el pie es la inversión.
function tarjetaLogro(a) {
  const ci = cifraDe(a), din = ci ? dinero(ci.v) : null, monto = Number(a.monto) || 0
  return {
    cifra: ci ? (din != null ? montoCorto(din) : ci.v) : '',
    rotulo: ci ? ci.l : '',
    texto: sinPunto(a.accion),
    pie: din != null ? sinPunto(a.lugar) : monto > 0 ? `Inversión: ${montoCorto(monto)}` : '',
    peso: Math.max(monto, din || 0),
    icono: iconoLogro(a),
  }
}

export async function diezLogros(doc, ctx, logros, ejesDatos) {
  const n = logros.length, enLetra = NUM_LETRA[n] || String(n)
  const titulo = n >= 2 ? `El segundo año en ${enLetra} logros` : 'El logro del año'
  ctx.tituloLogros = titulo
  let y = nuevaPagina(doc, ctx, titulo)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, PERIODO_LARGO, titulo) - 6.5
  const [h, ...resto] = logros

  // ── Franja de cifras-resumen: todo se calcula de los logros publicados ─────
  // El total es la suma exacta de las inversiones que se leen en la página:
  // el logro estelar va sin inversión y una tarjeta cuya cifra es dinero
  // lleva el lugar en el pie, así que ninguno de los dos suma.
  const total = resto.filter(a => tarjetaLogro(a).pie.startsWith('Inversión')).reduce((t, a) => t + (Number(a.monto) || 0), 0)
  const resumen = [
    total > 0 && [montoCorto(total), n >= 2 ? `de inversión en los ${enLetra} logros` : 'de inversión'],
    [String(new Set(logros.map(a => a.eje_codigo)).size), 'ejes de gobierno con logros destacados'],
    [String(new Set(logros.map(a => a.area_id)).size), 'áreas municipales responsables'],
  ].filter(Boolean)
  const wr = CW / resumen.length
  trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, y, W - ML, y); doc.line(ML, y + 13, W - ML, y + 13)
  resumen.forEach(([v, l], i) => {
    const x = ML + i * wr + (i ? 5 : 0)
    if (i) { trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML + i * wr, y + 2.8, ML + i * wr, y + 10.2) }
    const [num1, ...uni] = v.split(' ')
    fuente(doc, F.LIGHT, 'normal', D.CIFRA_MENOR, GUINDA); doc.text(num1, x, y + 9.2)
    let xl = x + doc.getTextWidth(num1) + 2.5
    if (uni.length) { fuente(doc, F.SANS, 'normal', T.CUERPO, GUINDA); doc.text(uni.join(' '), xl - 1, y + 9.2); xl += doc.getTextWidth(uni.join(' ')) + 2 }
    const ls = lineasVersalitas(doc, l, ML + (i + 1) * wr - xl - 3).slice(0, 3)
    const y0 = y + 7.4 - (ls.length - 1) * 1.55
    ls.forEach((t, k) => versalitas(doc, t, xl, y0 + k * 3.1))
  })
  y += 15.5

  // ── Logro estelar: cifra, rótulo y texto completo; sin inversión ───────────
  const c = cifraDe(h)
  const tx = c ? ML + 80 : ML + 9, tw = W - ML - 8 - tx
  let tamH = T.LOGRO, tl
  for (const paso of escalones(T.LOGRO, T.CUERPO)) {
    tamH = paso; tl = lineas(doc, sinPunto(h.accion), tw, F.SANS, 'normal', tamH)
    if (tl.length <= 4) break
  }
  const lhH = altoLinea(tamH, 1.4)
  const etH = c ? lineasVersalitas(doc, c.l, 62) : []
  const altoT = tl.length * lhH
  const hh = Math.max(28, altoT + 11, 19 + etH.length * 3.2 + 9)
  relleno(doc, GUINDA); doc.rect(ML, y, CW, hh, 'F')
  relleno(doc, DORADO); doc.rect(ML, y, 1.6, hh, 'F')
  if (c) {
    const yc = y + (hh - (19 + etH.length * 3.2)) / 2
    ajustar(doc, c.v, F.SERIF, 'normal', T.PAGINA, 62, T.SECCION)
    doc.setTextColor(255, 255, 255); doc.text(c.v, ML + 9, yc + 12)
    etH.forEach((t, k) => versalitas(doc, t, ML + 9, yc + 18.5 + k * 3.2, { color: DORADO_CLARO }))
    opacidad(doc, 0.35, () => { trazo(doc, DORADO_CLARO); doc.setLineWidth(0.2); doc.line(tx - 6, y + 6, tx - 6, y + hh - 6) })
  }
  fuente(doc, F.SANS, 'normal', tamH, BLANCO)
  const y0 = y + (hh - altoT) / 2 + lhH * 0.72
  tl.forEach((l, i) => doc.text(l, tx, y0 + i * lhH))
  y += hh + 3.4

  // ── Tarjetas: tres destacadas (las de mayor monto) y el resto, compactas ───
  // Cada tarjeta lleva su texto completo, siempre en los tamaños de la escala.
  // La fila toma el alto de su tarjeta más larga.
  const vm = resto.map(a => ({ a, ...tarjetaLogro(a) }))
  const top = [...vm].sort((p, q) => q.peso - p.peso).slice(0, 3)
  const orden = [...top, ...vm.filter(v => !top.includes(v))]
  const gap = 3.2, cw = (CW - gap * 2) / 3, pad = 4, tw2 = cw - pad * 2, IC = 5, SUP = 3.6, ALTO_CIERRE = 11
  const medir = (v, grande) => {
    const tamC = grande ? D.CIFRA : D.CIFRA_MENOR, tamE = T.CUERPO, tamD = T.TABLA
    if (!v.cifra) {
      const tamT = T.LOGRO
      const ds = lineas(doc, v.texto, tw2, F.SANS, 'bold', tamT)
      return { tamT, ds, alto: SUP + IC + 7 + (ds.length - 1) * altoLinea(tamT, 1.25) + (v.pie ? 10 : 5) }
    }
    const et = lineas(doc, v.rotulo, tw2, F.SANS, 'bold', tamE)
    const ds = lineas(doc, v.texto, tw2, F.SANS, 'normal', tamD)
    const yC = SUP + IC + 2.2 + tamC * 0.3528 * 0.74
    const alto = yC + 2 + et.length * altoLinea(tamE, 1.2) + 0.8 + ds.length * altoLinea(tamD, 1.3) + (v.pie ? 8.8 : 2.6)
    return { tamC, tamE, tamD, et, ds, yC, alto }
  }
  const disponible = PIE - 2 - y - ALTO_CIERRE
  const med = orden.map((v, i) => medir(v, i < 3))
  let filas = []
  for (let i = 0; i < med.length; i += 3) filas.push(Math.max(i < 3 ? 38 : 32, ...med.slice(i, i + 3).map(m => m.alto)))
  // El sobrante se reparte entre las filas (hasta 5 mm cada una).
  const libre = disponible - filas.reduce((t, f) => t + f, 0) - gap * (filas.length - 1)
  if (libre > 0 && filas.length) { const extra = Math.min(5, libre / filas.length); filas = filas.map(f => f + extra) }
  const yFila = filas.map((_, f) => y + filas.slice(0, f).reduce((t, v) => t + v + gap, 0))

  for (let i = 0; i < orden.length; i++) {
    const v = orden[i], m = med[i], th = filas[Math.floor(i / 3)]
    const x = ML + (i % 3) * (cw + gap), yy = yFila[Math.floor(i / 3)]
    const e = ejesDatos[v.a.eje_codigo], hex = e?.color || '#7B1F2C', col = hexARgb(hex)
    relleno(doc, ALT); doc.rect(x, yy, cw, th, 'F')
    relleno(doc, col); doc.rect(x, yy, cw, 0.9, 'F')
    // Ícono y rótulo del eje (número y nombre breve).
    const conIcono = v.icono && await dibujarIcono(doc, v.icono, x + pad - 0.4, yy + SUP, IC, '#7B1F2C')
    if (e) {
      // Rótulo del eje: «Eje 3», «Eje Transversal A» o, en los adicionales,
      // su nombre oficial (nunca una abreviatura).
      const pmd = e.kick !== 'Eje adicional'
      const maxChip = tw2 - (conIcono ? IC + 2.5 : 0)
      fuente(doc, F.SANS, 'bold', T.ROTULO)
      let chip = pmd ? e.kick : e.nombre
      if (doc.getTextWidth(chip) + 3.6 > maxChip) chip = e.kick
      const wc = doc.getTextWidth(chip) + 3.6
      relleno(doc, hexARgb(matiz(hex, 0.86))); doc.roundedRect(x + cw - pad - wc, yy + SUP + 0.3, wc, 4.4, 1.1, 1.1, 'F')
      fuente(doc, F.SANS, 'bold', T.ROTULO, col); doc.text(chip, x + cw - pad - wc + 1.8, yy + SUP + 3.5)
    }
    if (v.cifra) {
      // La unidad («millones») va en cuerpo menor junto al número.
      const [num1, ...uni] = /^\$[\d.]+ /.test(v.cifra) ? v.cifra.split(' ') : [v.cifra]
      const unidad = uni.join(' ')
      fuente(doc, F.SANS, 'normal', T.CUERPO)
      const wu = unidad ? doc.getTextWidth(unidad) + 1.6 : 0
      ajustar(doc, num1, F.LIGHT, 'normal', m.tamC, tw2 - wu, T.LOGRO)
      doc.setTextColor(GUINDA[0], GUINDA[1], GUINDA[2]); doc.text(num1, x + pad, yy + m.yC)
      if (unidad) { const wn = doc.getTextWidth(num1); fuente(doc, F.SANS, 'normal', T.CUERPO, GUINDA); doc.text(unidad, x + pad + wn + 1.6, yy + m.yC) }
      let ty = yy + m.yC + 2 + altoLinea(m.tamE, 1.2) * 0.8
      fuente(doc, F.SANS, 'bold', m.tamE, TINTA)
      m.et.forEach(l => { doc.text(l, x + pad, ty); ty += altoLinea(m.tamE, 1.2) })
      ty += 0.8
      fuente(doc, F.SANS, 'normal', m.tamD, [74, 66, 68])
      m.ds.forEach(l => { doc.text(l, x + pad, ty); ty += altoLinea(m.tamD, 1.3) })
    } else {
      fuente(doc, F.SANS, 'bold', m.tamT, TINTA)
      m.ds.forEach((l, j) => doc.text(l, x + pad, yy + SUP + IC + 6 + j * altoLinea(m.tamT, 1.25)))
    }
    if (v.pie) {
      ajustar(doc, v.pie, F.SANS, 'bold', T.PIE, tw2, T.ROTULO)
      if (doc.getTextWidth(v.pie) <= tw2) {
        trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(x + pad, yy + th - 6.9, x + cw - pad, yy + th - 6.9)
        doc.setTextColor(SUB[0], SUB[1], SUB[2]); doc.text(v.pie, x + pad, yy + th - 3.1)
      }
    }
  }
  y = (yFila[yFila.length - 1] ?? y) + (filas[filas.length - 1] ?? 0)

  // ── Cierre ────────────────────────────────────────────────────────────────
  // La fuente va a la derecha de la frase si cabe en el mismo renglón; si no,
  // en uno propio debajo (antes se encimaban).
  const frase = n >= 2 ? `Los ${enLetra} logros se detallan en los capítulos de cada eje.` : 'El logro se detalla en el capítulo de su eje.'
  const fuentes = [...new Set(logros.map(fuenteDe).filter(Boolean))]
  const tFuente = fuentes.join(' · ')
  fuente(doc, F.SERIF, 'italic', T.LOGRO); const wFrase = doc.getTextWidth(frase)
  fuente(doc, F.SANS, 'normal', T.NOTA); const wFuente = doc.getTextWidth(tFuente)
  const lsFuente = fuentes.length && wFrase + 6 + wFuente > CW ? lineas(doc, tFuente, CW, F.SANS, 'normal', T.NOTA) : []
  const yc = Math.min(Math.max(y + 4.5, PIE - 2 - ALTO_CIERRE + 4), PIE - 7 - lsFuente.length * 3.1)
  relleno(doc, DORADO); doc.rect(ML, yc, 22, 0.6, 'F')
  fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
  doc.text(frase, ML, yc + 5.8)
  if (fuentes.length) {
    anotarFijos(doc, ctx, fuentes, titulo, 'Fuente')
    fuente(doc, F.SANS, 'normal', T.NOTA, SUB); nuevoCampo()
    if (lsFuente.length) lsFuente.forEach((l, k) => texto(doc, l, ML, yc + 9.6 + k * 3.1))
    else texto(doc, tFuente, W - ML - wFuente, yc + 5.8)
  }
  return page
}

// ── Hacienda municipal: ingresos propios ─────────────────────────────────────
// Una página: cifra protagonista y crecimiento a la izquierda (2 columnas); a
// la derecha (4), el contraste de los tres años en columnas —el periodo del
// Informe en guinda, los anteriores en gris— con el crecimiento entre ellos;
// debajo, la serie mensual con el promedio y los dos meses más altos; al pie,
// el texto en dos columnas y la nota.
export function ingresosPropios(doc, ctx) {
  const IP = INGRESOS_PROPIOS, SECCION = 'Hacienda municipal'
  const DORADO_OSC = [150, 116, 60]
  let y = nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, `Ingresos propios · ${PERIODO_CORTO}`, SECCION) - 2
  const mill = v => `$${(v / 1e6).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`
  const tanto = v => `${(v * 100).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${PCT}`
  const per = IP.periodos, n = per.length
  const actual = per[n - 1][1], previo = per[n - 2][1], inicial = per[0][1]
  const total = IP.meses.reduce((t, m) => t + m[2], 0)
  const orden = [...IP.meses].sort((a, b) => b[2] - a[2])
  const NOMBRE = { Ene: 'enero', Feb: 'febrero', Mar: 'marzo', Abr: 'abril', May: 'mayo', Jun: 'junio', Jul: 'julio', Ago: 'agosto', Sep: 'septiembre', Oct: 'octubre', Nov: 'noviembre', Dic: 'diciembre' }
  const mesLargo = m => `${NOMBRE[m[0]]} de ${m[1]}`
  const valores = {
    total: pesos(total), crecimiento: tanto(actual / previo - 1), dosAnios: tanto(actual / inicial - 1),
    maximo: pesos(orden[0][2]), segundo: pesos(orden[1][2]), promedio: pesos(total / IP.meses.length),
    mesMaximo: mesLargo(orden[0]).replace(/^./, c => c.toUpperCase()), mesSegundo: mesLargo(orden[1]),
  }
  const llenar = t => t.replace(/\{(\w+)\}/g, (m, k) => valores[k] ?? m)

  // ── Cifra protagonista (2 columnas) ─────────────────────────────────────────
  const yA = y, xL = ML, hA = 80
  versalitas(doc, 'Ingresos propios del periodo', xL, y + 2.5, { color: GUINDA })
  fuente(doc, F.LIGHT, 'normal', D.PORTADILLA, GUINDA); doc.text(mill(actual), xL, y + 17)
  versalitas(doc, 'millones de pesos', xL, y + 22.5)
  fuente(doc, F.SANS, 'normal', T.PIE, SUB); doc.text(`${pesos(actual)} sin participaciones`, xL, y + 27)
  const kpi = (v, l, yy) => {
    trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(xL, yy, xL + W2, yy)
    fuente(doc, F.LIGHT, 'normal', D.CIFRA, DORADO_OSC); doc.text(`+${v}`, xL, yy + 10)
    lineasVersalitas(doc, l, W2).slice(0, 2).forEach((t, k) => versalitas(doc, t, xL, yy + 14.5 + k * 3.1))
  }
  kpi(valores.crecimiento, `más que en ${per[n - 2][0]}`, y + 34)
  kpi(valores.dosAnios, `más que en ${per[0][0]}`, y + 56)

  // ── Contraste de los tres años (4 columnas) ─────────────────────────────────
  const xC = colX(2), wC = W4, base = yA + hA - 7, alto = hA - 24
  const max = Math.max(...per.map(p => p[1]))
  const paso = wC / n, wb = paso * 0.52
  versalitas(doc, 'Ingresos propios por año · millones de pesos', xC, yA + 2.5)
  trazo(doc, LINEA); doc.setLineWidth(0.3); doc.line(xC, base, xC + wC, base)
  per.forEach(([anio, v], i) => {
    const h = alto * v / max, x = xC + paso * i + (paso - wb) / 2, esActual = i === n - 1
    relleno(doc, esActual ? GUINDA : i === n - 2 ? [196, 170, 175] : [224, 213, 215]); doc.rect(x, base - h, wb, h, 'F')
    fuente(doc, F.SANS, esActual ? 'bold' : 'normal', esActual ? T.LOGRO : T.CUERPO, esActual ? GUINDA : SUB)
    doc.text(`${mill(v)} M`, x + wb / 2, base - h - 2.2, { align: 'center' })
    fuente(doc, F.SANS, esActual ? 'bold' : 'normal', T.CUERPO, esActual ? TINTA : SUB)
    doc.text(String(anio), x + wb / 2, base + 4.8, { align: 'center' })
    // Crecimiento respecto al año anterior: ficha dorada entre las columnas.
    if (i) {
      const xm = xC + paso * i, ym = base - alto * per[i - 1][1] / max - 12
      const t = `+${tanto(v / per[i - 1][1] - 1)}`
      fuente(doc, F.SANS, 'bold', T.TABLA); const wt = doc.getTextWidth(t) + 4
      relleno(doc, DORADO); doc.roundedRect(xm - wt / 2, ym - 3.6, wt, 5.2, 1.2, 1.2, 'F')
      doc.setTextColor(255, 255, 255); doc.text(t, xm, ym + 0.2, { align: 'center' })
    }
  })
  y = yA + hA + 5

  // ── Serie mensual del periodo (6 columnas) ──────────────────────────────────
  versalitas(doc, 'Mes a mes · millones de pesos', ML, y + 2.5, { color: GUINDA })
  trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, y + 4.5, W - ML, y + 4.5)
  const yS = y + 8, hS = 54, baseS = yS + hS, maxM = orden[0][2]
  const pm = CW / IP.meses.length, wm = pm * 0.62, prom = total / IP.meses.length
  const altos = new Set([orden[0], orden[1]])
  // Promedio mensual: línea punteada dorada detrás de las columnas, con su
  // rótulo a la izquierda, sobre los meses bajos.
  const yP = baseS - (hS - 8) * prom / maxM
  trazo(doc, DORADO); doc.setLineWidth(0.35); doc.setLineDashPattern([1.2, 0.9], 0); doc.line(ML, yP, W - ML, yP); doc.setLineDashPattern([], 0)
  fuente(doc, F.SANS, 'bold', T.ROTULO, DORADO_OSC); doc.text(`Promedio mensual: ${mill(prom)} M`, ML, yP - 1.8)
  trazo(doc, LINEA); doc.setLineWidth(0.3); doc.line(ML, baseS, W - ML, baseS)
  IP.meses.forEach((m, i) => {
    const h = (hS - 8) * m[2] / maxM, x = ML + pm * i + (pm - wm) / 2, destaca = altos.has(m)
    relleno(doc, destaca ? GUINDA : [214, 196, 199]); doc.rect(x, baseS - h, wm, h, 'F')
    // El valor, sobre un fondo blanco para que la línea del promedio no lo cruce.
    const t = mill(m[2])
    fuente(doc, F.SANS, destaca ? 'bold' : 'normal', T.ROTULO, destaca ? GUINDA : SUB)
    const wt = doc.getTextWidth(t) + 1.6
    relleno(doc, BLANCO); doc.rect(x + wm / 2 - wt / 2, baseS - h - 4.4, wt, 3.4, 'F')
    doc.text(t, x + wm / 2, baseS - h - 1.6, { align: 'center' })
    fuente(doc, F.SANS, 'normal', T.ROTULO, SUB); doc.text(m[0], x + wm / 2, baseS + 4, { align: 'center' })
    if (i === 0 || m[0] === 'Ene') { fuente(doc, F.SANS, 'bold', T.ROTULO, TINTA); doc.text(String(m[1]), x + wm / 2, baseS + 7.4, { align: 'center' }) }
  })
  y = baseS + 13

  // ── Texto institucional (dos columnas) y nota ───────────────────────────────
  const lh = altoLinea(T.CUERPO, 1.45)
  const cols = IP.textos.map(t => lineas(doc, llenar(t), W3, F.SANS, 'normal', T.CUERPO))
  fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48]); nuevoCampo()
  cols.forEach((ls, c) => ls.forEach((l, i) => renglon(doc, l, colX(3 * c), y + lh * (i + 0.8), W3, i < ls.length - 1)))
  y += Math.max(...cols.map(l => l.length)) * lh + 5
  relleno(doc, DORADO); doc.rect(ML, y, 22, 0.6, 'F')
  fuente(doc, F.SANS, 'normal', T.NOTA, SUB)
  const nota = lineas(doc, IP.nota, CW, F.SANS, 'normal', T.NOTA)
  nota.forEach((l, i) => doc.text(l, ML, y + 4.5 + i * 3))
  if (y + 4.5 + nota.length * 3 > PIE) throw new Error('La página «Ingresos propios» no cabe en una hoja: hay que acortar el texto.')
  return page
}

// ── Hacienda municipal: finanzas del periodo ─────────────────────────────────
// Segunda página de la sección: ingresos por fuente, presupuesto del ejercicio,
// egresos por capítulo, deuda y la nota sobre CAPAMA. Lo que Tesorería no ha
// entregado se publica como «Pendiente de Tesorería» y detiene la versión final
// (faltantesHacienda).
export function faltantesHacienda() {
  const H = HACIENDA, f = []
  H.ingresos.forEach(([n, v]) => { if (v == null) f.push(`Ingresos: ${n}`) })
  if (H.presupuesto.aprobado == null) f.push('Presupuesto aprobado')
  if (H.presupuesto.modificado == null) f.push('Presupuesto modificado')
  H.egresos.forEach(([c, n, v]) => { if (v == null) f.push(`Egresos: capítulo ${c}`) })
  if (H.deuda == null) f.push('Deuda pública')
  if (!H.notaCapama) f.push('Nota sobre los ingresos de CAPAMA')
  return f
}

export function haciendaFinanzas(doc, ctx) {
  const H = HACIENDA, SECCION = 'Hacienda municipal', PEND = PENDIENTE_TESORERIA
  let y = nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, `Hacienda municipal · ${PERIODO_CORTO}`, 'Finanzas del periodo') - 2
  const faltan = faltantesHacienda()
  if (faltan.length) ctx.pendientes.push({ pag: page, eje: '', logro: SECCION, campo: 'Datos de Tesorería', marca: `${PEND}: ${faltan.join('; ')}.` })
  const monto = v => v == null ? PEND : pesos(v)
  // Celdas pendientes en cursiva gris; la fila de total, en negritas.
  const estilo = (filaTotal) => data => {
    if (data.section !== 'body') return
    if (data.cell.raw === PEND) { data.cell.styles.fontStyle = 'italic'; data.cell.styles.textColor = SUB }
    if (filaTotal != null && data.row.index === filaTotal) { if (data.cell.raw !== PEND) data.cell.styles.fontStyle = 'bold' }
  }
  const COMPACTA = { cellPadding: { top: 1.5, bottom: 1.5, left: 2.5, right: 2.5 } }
  const subtitulo = t => { versalitas(doc, t, ML, y, { color: GUINDA }); y += 3 }

  // 1) Ingresos por fuente: los propios salen del mismo dato de la página anterior.
  const propios = INGRESOS_PROPIOS.periodos[INGRESOS_PROPIOS.periodos.length - 1][1]
  const ing = [['Ingresos propios', propios], ...H.ingresos]
  const totalIng = ing.some(r => r[1] == null) ? null : ing.reduce((t, r) => t + r[1], 0)
  subtitulo(`Ingresos del periodo por fuente · ${H.periodo.toLowerCase()}`)
  y = tabla(doc, ctx, SECCION, GUINDA, {
    startY: y, styles: COMPACTA, head: [['Fuente', 'Monto']], body: [...ing.map(([n, v]) => [n, monto(v)]), ['Total de ingresos', monto(totalIng)]],
    columnStyles: { 1: { cellWidth: 52, halign: 'right' } }, didParseCell: estilo(ing.length),
  }) + 7

  // 2) Presupuesto del ejercicio.
  const P = H.presupuesto
  subtitulo(`Presupuesto de egresos ${P.anio}`)
  y = tabla(doc, ctx, SECCION, GUINDA, {
    startY: y, styles: COMPACTA, head: [['Aprobado', 'Modificado', `Ejercido al ${P.ejercidoCorte}`]],
    body: [[monto(P.aprobado), monto(P.modificado), `${pesos(P.ejercido)} (${P.ejercidoPct}${PCT} del aprobado)`]],
    columnStyles: { 0: { halign: 'center' }, 1: { halign: 'center' }, 2: { halign: 'center' } }, didParseCell: estilo(),
  }) + 7

  // 3) Egresos ejercidos por capítulo del gasto.
  const totalEg = H.egresos.some(r => r[2] == null) ? null : H.egresos.reduce((t, r) => t + r[2], 0)
  subtitulo(`Egresos ejercidos por capítulo del gasto · al ${P.ejercidoCorte}`)
  y = tabla(doc, ctx, SECCION, GUINDA, {
    startY: y, styles: COMPACTA, head: [['Capítulo', 'Concepto', 'Ejercido']],
    body: [...H.egresos.map(([c, n, v]) => [c, n, monto(v)]), ['', 'Total de egresos ejercidos', monto(totalEg)]],
    columnStyles: { 0: { cellWidth: 20, halign: 'center' }, 2: { cellWidth: 52, halign: 'right' } }, didParseCell: estilo(H.egresos.length),
  }) + 7

  // 4) Deuda pública y nota sobre CAPAMA.
  subtitulo('Deuda pública')
  y += 2.5
  const deuda = H.deuda == null ? PEND : H.deuda === 0 ? 'El municipio no tiene deuda pública contratada al 31 de agosto de 2026.' : `Saldo de la deuda pública al 31 de agosto de 2026: ${pesos(H.deuda)}.`
  fuente(doc, F.SANS, H.deuda == null ? 'italic' : 'normal', T.CUERPO, H.deuda == null ? SUB : [58, 46, 48]); doc.text(deuda, ML, y)
  y += 9
  subtitulo('Ingresos de CAPAMA')
  y += 2.5
  const capama = lineas(doc, H.notaCapama || PEND, CW, F.SANS, H.notaCapama ? 'normal' : 'italic', T.CUERPO)
  fuente(doc, F.SANS, H.notaCapama ? 'normal' : 'italic', T.CUERPO, H.notaCapama ? [58, 46, 48] : SUB)
  capama.forEach(l => { doc.text(l, ML, y); y += altoLinea(T.CUERPO, 1.45) })
  y += 4
  relleno(doc, DORADO); doc.rect(ML, y, 22, 0.6, 'F')
  fuente(doc, F.SANS, 'normal', T.NOTA, SUB); doc.text(H.fuente, ML, y + 4.5)
  if (doc.getNumberOfPages() !== page || y + 4.5 > PIE) throw new Error('La página «Finanzas del periodo» no cabe en una hoja.')
  return page
}

// ── La inversión del año por eje ─────────────────────────────────────────────
// Junto a los diez logros: por eje, los logros, cuántos reportan inversión y su
// monto. Suma lo mismo que los pies de las portadas de eje (sin el Cabildo).
// `filas`: [{ d (datos del eje), logros, conInversion, monto }]
export function resumenInversion(doc, ctx, filas) {
  const R = RESUMEN_INVERSION, SECCION = R.titulo
  let y = nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, PERIODO_LARGO, R.titulo)
  const tot = filas.reduce((t, f) => ({ logros: t.logros + f.logros, con: t.con + f.conInversion, monto: t.monto + f.monto }), { logros: 0, con: 0, monto: 0 })
  const llenar = t => t.replace(/\{(\w+)\}/g, (m, k) => ({ logros: num(tot.logros), conInversion: num(tot.con), sinInversion: num(tot.logros - tot.con), total: pesos(tot.monto) })[k] ?? m)
  y = parrafos(doc, ctx, [llenar(R.entradilla)], y, { seccion: SECCION }) + 2
  const pct = v => tot.monto > 0 ? `${(v / tot.monto * 100).toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${PCT}` : '—'
  const body = [
    ...filas.map(f => [f.d.kick, f.d.nombre, num(f.logros), num(f.conInversion), f.monto > 0 ? pesos(f.monto) : '—', f.monto > 0 ? pct(f.monto) : '—']),
    ['', 'Total', num(tot.logros), num(tot.con), pesos(tot.monto), pct(tot.monto)],
  ]
  y = tabla(doc, ctx, SECCION, GUINDA, {
    startY: y, head: [['Eje', 'Nombre', 'Logros', 'Con inversión', 'Inversión reportada', '% del total']], body,
    columnStyles: { 0: { cellWidth: 26, fontStyle: 'bold' }, 2: { cellWidth: 16, halign: 'center' }, 3: { cellWidth: 21, halign: 'center' }, 4: { cellWidth: 34, halign: 'right' }, 5: { cellWidth: 19, halign: 'right' } },
    didParseCell: data => {
      if (data.section !== 'body') return
      if (data.row.index === filas.length) data.cell.styles.fontStyle = 'bold'
      else if (data.column.index === 0) data.cell.styles.textColor = colorTexto(hexARgb(filas[data.row.index].d.color))
    },
  }) + 6
  relleno(doc, DORADO); doc.rect(ML, y, 22, 0.6, 'F')
  const nota = lineas(doc, llenar(R.nota), CW, F.SANS, 'normal', T.NOTA)
  fuente(doc, F.SANS, 'normal', T.NOTA, SUB)
  nota.forEach((l, i) => doc.text(l, ML, y + 4.5 + i * 3))
  if (doc.getNumberOfPages() !== page) throw new Error('«La inversión del año por eje» no cabe en una hoja.')
  return page
}

// ── La agenda del tercer año ─────────────────────────────────────────────────
// Cierra los capítulos de los ejes: los compromisos del año siguiente y sus
// metas de la MIR, cuyo número llega de SIMA en `metas` ({ clave: meta anual }).
// Tres diseños con los mismos datos (AGENDA_DISENO): 'v3', tablero de
// tarjetas por eje; 'v2', hoja de ruta; 'v1', mosaico como «Los logros del año».
const cifraAgenda = v => Number(v).toLocaleString('es-MX', { maximumFractionDigits: 2 })
const esPendiente = t => /\[[^\]]{1,60}\]/.test(String(t))

// Datos de la página: por eje, sus metas con valor y su compromiso ya con las
// cifras de SIMA en lugar de las marcas {m1}, {metas}, {areas}, {anio}.
function datosAgenda(ejesDatos, metas) {
  const base = ejesDatos.filter(d => AGENDA_EJES[d.cod]).map(d => {
    const ag = AGENDA_EJES[d.cod]
    return { d, ag, col: hexARgb(d.color), ms: ag.metas.filter(([clave]) => metas[clave] > 0).slice(0, 3) }
  })
  const claves = base.flatMap(it => it.ms.map(m => m[0]))
  const globales = { metas: claves.length, areas: new Set(claves.map(c => c.split('-')[1])).size, anio: AGENDA_ANIO }
  const llenar = (t, it) => String(t).replace(/\{(m[123]|metas|areas|anio)(:letra)?\}/g, (_, k, letra) => {
    // {m1} busca la meta por su lugar en el contenido, aunque otra falte en SIMA.
    const v = /^m\d$/.test(k) ? metas[it?.ag.metas[+k[1] - 1]?.[0]] : globales[k]
    if (!(v > 0)) return '[meta sin capturar]'
    if (k === 'anio') return String(v)
    return letra && Number.isInteger(v) && v <= 9 ? NUM_LETRA[v] : cifraAgenda(v)
  })
  return {
    items: base.map(it => ({ ...it, txt: llenar(it.ag.compromiso, it) })),
    principal: llenar(AGENDA_PRINCIPAL), entradilla: llenar(AGENDA_ENTRADILLA), claves, ...globales,
  }
}

// `ref`: resultado 2026 al corte por clave, que se publica junto a cada meta.
export async function agendaTercerAnio(doc, ctx, ejesDatos, metas = {}, ref = {}) {
  if (AGENDA_DISENO === 'v1') return agendaTarjetas(doc, ctx, ejesDatos, metas)
  // La página «Metas 2027 y resultados 2026» (agendaContraResultado) se retiró
  // del Informe por decisión del 8 dic 2026.
  return AGENDA_DISENO === 'v2' ? agendaRuta(doc, ctx, ejesDatos, metas) : agendaTablero(doc, ctx, ejesDatos, metas)
}

// Página que sigue al tablero: cada meta del año siguiente junto al resultado
// 2026 al 31 de agosto del indicador con la misma clave (decisión del 8 dic
// 2026). Donde la meta es menor que ese resultado, la columna «Nota» lleva la
// explicación del usuario (AGENDA_NOTAS); sin ella, la versión final se detiene.
function agendaContraResultado(doc, ctx, ejesDatos, metas, ref) {
  const SECCION = 'La agenda del tercer año'
  const { items } = datosAgenda(ejesDatos, metas)
  const filas = items.flatMap(it => it.ms.map(([clave, rotulo]) => ({ it, clave, rotulo })))
  const menor = f => ref[f.clave] != null && metas[f.clave] < ref[f.clave]
  const nota = f => String(AGENDA_NOTAS[f.clave] || AGENDA_NOTA_CIERRE || '').trim()
  const sinNota = filas.filter(f => menor(f) && !nota(f))
  if (!OPC.borrador && sinNota.length) throw new Error(`La agenda del tercer año: faltan ${sinNota.length} nota(s) donde la meta ${AGENDA_ANIO} es menor que el resultado 2026 (${sinNota.map(f => f.clave).join(', ')}).`)
  let y = nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, `La agenda del tercer año · MIR ${AGENDA_ANIO}`, `Metas ${AGENDA_ANIO} y resultados 2026`) - 2
  const cuerpo = filas.map(f => [EJE_CORTO[f.it.d.cod] || f.it.d.corto, f.rotulo.replace(/^./, c => c.toUpperCase()), cifraAgenda(metas[f.clave]),
    ref[f.clave] != null ? cifraAgenda(ref[f.clave]) : '—',
    menor(f) ? (nota(f) || '[nota pendiente]') : ''])
  tabla(doc, ctx, SECCION, GUINDA, {
    startY: y, head: [['Eje', 'Meta', `Meta ${AGENDA_ANIO}`, 'Resultado 2026 al 31 de agosto', 'Nota']], body: cuerpo,
    styles: { fontSize: T.PIE, cellPadding: { top: 1.1, bottom: 1.1, left: 2, right: 2 } },
    columnStyles: { 0: { cellWidth: 40, textColor: SUB }, 1: { cellWidth: 58 }, 2: { cellWidth: 17, halign: 'right', fontStyle: 'bold' }, 3: { cellWidth: 24, halign: 'right' }, 4: { cellWidth: 'auto' } },
    didParseCell: data => { if (data.section === 'body' && data.column.index === 4 && String(data.cell.raw).startsWith('[')) { data.cell.styles.fillColor = OPC.borrador ? [255, 243, 176] : data.cell.styles.fillColor } },
  })
  if (doc.getNumberOfPages() !== page) throw new Error(`La agenda del tercer año: la tabla «Metas ${AGENDA_ANIO} y resultados 2026» no cabe en una hoja.`)
  sinNota.forEach(f => ctx.pendientes?.push({ pag: page, eje: f.it.d.corto, logro: SECCION, campo: `Nota · ${f.clave}`, marca: `[nota pendiente] Meta ${AGENDA_ANIO}: ${cifraAgenda(metas[f.clave])}; resultado 2026 al 31 de agosto: ${cifraAgenda(ref[f.clave])}.` }))
  const yN = doc.lastAutoTable.finalY + 6
  relleno(doc, DORADO); doc.rect(ML, yN, 22, 0.6, 'F')
  fuente(doc, F.SANS, 'normal', T.NOTA, SUB)
  lineas(doc, `Resultado 2026: acumulado al 31 de agosto de 2026 del indicador con la misma clave en la MIR 2026. «—»: la meta no tiene indicador equivalente en 2026. Fuente: SIMA.`, CW, F.SANS, 'normal', T.NOTA).forEach((l, i) => doc.text(l, ML, yN + 4.5 + i * 3))
  return page
}

// Color del eje apto para texto sobre blanco: se oscurece hasta cumplir el
// contraste AA (4.5 : 1).
function colorTexto(rgb) {
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  let c = rgb
  for (let i = 0; i < 5 && 1.05 / (lum(c) + 0.05) < 4.5; i++) c = c.map(v => Math.round(v * 0.85))
  return c
}

// v2 · Hoja de ruta: apertura con el año monumental, franja del compromiso
// principal con las cifras clave y los compromisos como estaciones sobre una
// línea, en renglones sin cajas. El color de cada eje va solo en su punto de
// la ruta, su rótulo y su ícono.
async function agendaRuta(doc, ctx, ejesDatos, metas) {
  const SECCION = 'La agenda del tercer año'
  const A = datosAgenda(ejesDatos, metas)
  // Tamaños de la página (pt): título, cifras, itálica, entradilla, texto y versales.
  const A_T = { tit: D.PORTADILLA, cif: D.CIFRA, it: T.SECCION, ent: T.CUERPO, txt: T.CUERPO, ver: T.ROTULO }
  const CUERPO = [58, 46, 48], LIMITE = PIE
  nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  const anota = (eje, t) => { if (esPendiente(t) && ctx.pendientes) ctx.pendientes.push({ pag: page, eje, logro: SECCION, campo: 'Compromiso', marca: (String(t).match(/\[[^\]]{1,60}\]/) || [''])[0] }) }
  // Ajuste: parte el texto en su zona y avisa con un error claro si no cabe,
  // en lugar de encimarlo o de reducir la letra.
  const encaja = (nombre, txt, ancho, max, fam, estilo, tam) => {
    const ls = lineas(doc, txt, ancho, fam, estilo, tam)
    if (ls.length > max) throw new Error(`La agenda del tercer año: «${nombre}» ocupa ${ls.length} renglones y solo caben ${max}. Hay que acortar el texto.`)
    return ls
  }

  // ── Apertura ───────────────────────────────────────────────────────────────
  let y = 28
  versalitas(doc, `Agenda del tercer año · MIR ${AGENDA_ANIO}`, ML, y, { color: GUINDA })
  // El año, monumental y solo en contorno dorado; sale un poco de la caja.
  fuente(doc, F.SERIF, 'normal', D.MARCA)
  const wA = doc.getTextWidth(String(AGENDA_ANIO)), xA = W - ML + 4.5 - wA
  trazo(doc, DORADO); doc.setLineWidth(0.28)
  doc.text(String(AGENDA_ANIO), xA, y + 31, { renderingMode: 'stroke' })
  const titulo = `Metas programadas para ${AGENDA_ANIO}`
  const tit = encaja('título', titulo, CW, 1, F.SERIF, 'normal', A_T.tit)
  fuente(doc, F.SERIF, 'normal', A_T.tit, TINTA); doc.text(tit[0], ML, y + 13)
  relleno(doc, DORADO); doc.rect(ML, y + 16.6, 22, 0.9, 'F')
  const wE = xA - 7 - ML, lhE = altoLinea(A_T.ent, 1.3)
  const ent = encaja('entradilla', A.entradilla, wE, 5, F.SANS, 'normal', A_T.ent)
  fuente(doc, F.SANS, 'normal', A_T.ent, CUERPO); nuevoCampo()
  ent.forEach((l, i) => renglon(doc, l, ML, y + 22.6 + i * lhE, wE, false))
  anota('', A.entradilla)
  y = Math.max(y + 22.6 + (ent.length - 1) * lhE + 4.4, y + 40.5)

  // ── Compromiso principal y cifras clave ────────────────────────────────────
  const xK = ML + 127, hK = 7.5, wP = xK - 9 - ML, lhP = altoLinea(A_T.it, 1.2)
  const pr = encaja('compromiso principal', A.principal, wP, 4, F.SERIF, 'italic', A_T.it)
  relleno(doc, DORADO); doc.rect(ML, y, CW, 0.7, 'F')
  versalitas(doc, `Tercer año de gobierno · MIR ${AGENDA_ANIO}`, ML, y + 4.9, { color: GUINDA })
  fuente(doc, F.SERIF, 'italic', A_T.it, TINTA); nuevoCampo()
  pr.forEach((l, i) => renglon(doc, l, ML, y + 10.6 + i * lhP, wP, false))
  anota('', A.principal)
  const nPmd = A.items.filter(it => it.d.kick !== 'Eje adicional').length, nAd = A.items.length - nPmd
  const clave = [
    [cifraAgenda(A.metas), `metas programadas en la MIR ${AGENDA_ANIO}`],
    [nAd ? `${nPmd} + ${nAd}` : String(nPmd), nAd ? 'ejes del PMD y ejes adicionales' : 'ejes del PMD'],
    [cifraAgenda(A.areas), 'áreas municipales responsables'],
  ]
  const xEt = xK + 21
  clave.forEach(([v, l], i) => {
    const yk = y + 1.6 + i * hK
    if (i) { trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(xK, yk, W - ML, yk) }
    fuente(doc, F.SERIF, 'normal', A_T.cif, GUINDA); doc.text(v, xK, yk + 5.3)
    const ls = lineasVersalitas(doc, l, W - ML - xEt)
    if (ls.length > 2) throw new Error(`La agenda del tercer año: el rótulo «${l}» no cabe junto a su cifra.`)
    ls.forEach((t, k) => versalitas(doc, t, xEt, yk + (ls.length > 1 ? 3.4 : 4.8) + k * 2.9))
  })
  trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(xK - 4.5, y + 3, xK - 4.5, y + 1.6 + hK * 3)
  y += Math.max(10.6 + (pr.length - 1) * lhP + 3.8, 1.6 + hK * 3 + 2.2)

  // ── La ruta: un renglón por compromiso ─────────────────────────────────────
  // Zonas: eje · meta · compromiso · otras metas del año.
  const xR = ML + 2.2, x0 = ML + 8
  const Z = { id: [x0, 22], me: [x0 + 25, 33], co: [x0 + 61, 78], cm: [x0 + 142, W - ML - x0 - 142] }
  const lhT = altoLinea(A_T.txt, 1.3), lhV = 2.95, wNum = 8.2
  const KICK = d => d.kick === 'Eje adicional' ? '' : d.kick.replace('Eje Transversal', 'Eje')
  const filas = A.items.map(it => {
    const nom = encaja(`nombre del eje ${it.d.cod}`, EJE_CORTO[it.d.cod] || it.d.nombre, Z.id[1], 2, F.SANS, 'normal', A_T.ver)
    const uni = it.ms[0] ? encaja(`unidad de la meta de ${it.d.cod}`, it.ms[0][2] || it.ms[0][1], Z.me[1], 2, F.SANS, 'bold', A_T.txt) : []
    const co = encaja(`compromiso de ${it.d.cod}`, it.txt, Z.co[1], 3, F.SANS, 'normal', A_T.txt)
    const cm = it.ms.slice(1).map(m => ({ v: cifraAgenda(metas[m[0]]), ls: encaja(`meta complementaria de ${it.d.cod}`, m[2] || m[1], Z.cm[1] - wNum, 2, F.SANS, 'normal', A_T.ver) }))
    const hId = 5.4 + nom.length * lhV, hMe = it.ms[0] ? 9 + uni.length * lhT : 0, hCo = co.length * lhT
    const hCm = cm.reduce((t, c) => t + c.ls.length * lhV, 0) + Math.max(0, cm.length - 1) * 1.1
    return { it, nom, uni, co, cm, hId, hMe, hCo, hCm, alto: Math.max(hId, hMe, hCo, hCm) + 2.3 }
  })
  const tramos = AGENDA_TRAMOS.map(t => ({ ...t, filas: filas.filter(f => t.ejes.includes(f.it.d.cod)) })).filter(t => t.filas.length)
  const ALTO_CAB = 5, ALTO_TRAMO = 4.4, ALTO_CIERRE = 9
  const total = ALTO_CAB + tramos.length * ALTO_TRAMO + filas.reduce((t, f) => t + f.alto, 0) + ALTO_CIERRE
  if (y + total > LIMITE + 0.05) throw new Error(`La agenda del tercer año no cabe en una página: sobran ${(y + total - LIMITE).toFixed(1)} mm. Hay que acortar textos o quitar un renglón.`)
  // El espacio que sobra se reparte entre los renglones (hasta 2.5 mm cada uno).
  const extra = Math.min(2.5, (LIMITE - y - total) / Math.max(1, filas.length))

  // Cabecera de las zonas.
  ;[['Eje', Z.id], [`Meta ${AGENDA_ANIO}`, Z.me], ['Meta programada', Z.co], [`También en ${AGENDA_ANIO}`, Z.cm]]
    .forEach(([t, z]) => versalitas(doc, t, z[0], y + 3))
  trazo(doc, TINTA); doc.setLineWidth(0.3); doc.line(x0, y + ALTO_CAB - 0.4, W - ML, y + ALTO_CAB - 0.4)
  y += ALTO_CAB
  const yRuta = y + 1.2, puntos = []

  for (const tramo of tramos) {
    versalitas(doc, tramo.rotulo, x0, y + 3.3, { color: GUINDA })
    y += ALTO_TRAMO
    for (const f of tramo.filas) {
      const { it } = f, h = f.alto + extra, yc = y + h / 2, tinta = colorTexto(it.col)
      trazo(doc, LINEA); doc.setLineWidth(0.14); doc.line(x0, y, W - ML, y)
      puntos.push([yc, it.col])
      // Eje: ícono, rótulo en el color del eje y nombre breve.
      let t = yc - f.hId / 2
      const hex = `#${tinta.map(v => v.toString(16).padStart(2, '0')).join('')}`
      const conIcono = it.ag.icono && await dibujarIcono(doc, it.ag.icono, Z.id[0] - 0.4, t, 4.6, hex)
      if (KICK(it.d)) versalitas(doc, KICK(it.d), Z.id[0] + (conIcono ? 5.7 : 0), t + 3.5, { color: tinta })
      fuente(doc, F.SANS, 'normal', A_T.ver, SUB)
      f.nom.forEach((l, k) => doc.text(l, Z.id[0], t + 5.4 + lhV * (k + 0.8)))
      // Meta: la cifra y su unidad debajo.
      if (it.ms[0]) {
        t = yc - f.hMe / 2
        fuente(doc, F.SERIF, 'normal', A_T.cif, GUINDA); doc.text(cifraAgenda(metas[it.ms[0][0]]), Z.me[0], t + 5.9)
        fuente(doc, F.SANS, 'bold', A_T.txt, TINTA)
        f.uni.forEach((l, k) => doc.text(l, Z.me[0], t + 9 + lhT * (k + 0.78)))
      }
      // Compromiso.
      t = yc - f.hCo / 2
      fuente(doc, F.SANS, 'normal', A_T.txt, CUERPO); nuevoCampo()
      f.co.forEach((l, k) => renglon(doc, l, Z.co[0], t + lhT * (k + 0.78), Z.co[1], false))
      anota(it.d.corto, it.txt)
      // Otras metas del año: cifra en negrita y descriptor.
      t = yc - f.hCm / 2
      f.cm.forEach(c => {
        fuente(doc, F.SANS, 'bold', A_T.ver, GUINDA); doc.text(c.v, Z.cm[0] + wNum - 1.6, t + lhV * 0.8, { align: 'right' })
        fuente(doc, F.SANS, 'normal', A_T.ver, SUB)
        c.ls.forEach((l, k) => doc.text(l, Z.cm[0] + wNum, t + lhV * (k + 0.8)))
        t += c.ls.length * lhV + 1.1
      })
      y += h
    }
    trazo(doc, LINEA); doc.setLineWidth(0.14); doc.line(x0, y, W - ML, y)
  }
  // La ruta y sus estaciones, encima de los filetes.
  trazo(doc, DORADO); doc.setLineWidth(0.35); doc.line(xR, yRuta, xR, y)
  puntos.forEach(([yp, col]) => { relleno(doc, BLANCO); doc.circle(xR, yp, 2.1, 'F'); relleno(doc, col); doc.circle(xR, yp, 1.35, 'F') })
  relleno(doc, DORADO); doc.circle(xR, yRuta, 0.75, 'F'); doc.circle(xR, y, 0.75, 'F')

  // ── Cierre ────────────────────────────────────────────────────────────────
  const cierre = encaja('frase de cierre', AGENDA_CIERRE.replace('{anio}', AGENDA_ANIO), W - ML - x0, 1, F.SERIF, 'italic', A_T.it)
  relleno(doc, DORADO); doc.rect(x0, y + 3, 22, 0.6, 'F')
  fuente(doc, F.SERIF, 'italic', A_T.it, TINTA); doc.text(cierre[0], x0, y + 8.6)
  return page
}

// v3 · Tablero: banda guinda a todo el ancho (como las páginas del Cabildo)
// con el título, la entradilla y las cifras clave; debajo, una tarjeta por eje
// en la retícula (3 × 2 columnas), todas con la misma anatomía: filete del
// color del eje, ícono y eje, la meta principal en cifra grande (versión de
// cifras alineadas, legible), su unidad, el compromiso y las otras metas del
// año. Las tarjetas de una fila miden lo mismo; el sobrante se reparte entre
// filas. Cierra el compromiso de evaluación y la nota de la MIR.
async function agendaTablero(doc, ctx, ejesDatos, metas) {
  const SECCION = 'La agenda del tercer año'
  const A = datosAgenda(ejesDatos, metas)
  const CUERPO = [58, 46, 48], FONDO = [248, 244, 242]
  nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  const anota = (eje, t) => { if (esPendiente(t) && ctx.pendientes) ctx.pendientes.push({ pag: page, eje, logro: SECCION, campo: 'Compromiso', marca: (String(t).match(/\[[^\]]{1,60}\]/) || [''])[0] }) }
  const encaja = (nombre, txt, ancho, max, fam, estilo, tam) => {
    const ls = lineas(doc, txt, ancho, fam, estilo, tam)
    if (ls.length > max) throw new Error(`La agenda del tercer año: «${nombre}» ocupa ${ls.length} renglones y solo caben ${max}. Hay que acortar el texto.`)
    return ls
  }

  // ── Banda de apertura ──────────────────────────────────────────────────────
  const yB = 20.5, xC = colX(4), wC = W2
  const lhE = altoLinea(T.CUERPO, 1.42)
  const ent = encaja('entradilla', A.entradilla, W4 - 4, 5, F.SANS, 'normal', T.CUERPO)
  const clave = [
    [cifraAgenda(A.metas), `metas programadas en la MIR ${AGENDA_ANIO}`],
    [String(A.items.length), 'ejes de gobierno con meta'],
    [cifraAgenda(A.areas), 'áreas municipales responsables'],
  ]
  const hClave = 8.6
  const yCont = yB + 28
  const hB = Math.max(yCont + (ent.length - 1) * lhE + 2, yCont - 5 + clave.length * hClave) - yB + 4
  relleno(doc, GUINDA); doc.rect(0, yB, W, hB, 'F')
  versalitas(doc, `La agenda del tercer año · MIR ${AGENDA_ANIO}`, ML, yB + 9, { color: DORADO_CLARO })
  const tit = encaja('título', `Metas programadas para ${AGENDA_ANIO}`, CW, 1, F.SERIF, 'normal', T.PAGINA)
  fuente(doc, F.SERIF, 'normal', T.PAGINA, BLANCO); doc.text(tit[0], ML, yB + 18)
  relleno(doc, DORADO); doc.rect(ML, yB + 21.2, 22, 0.8, 'F')
  fuente(doc, F.SANS, 'normal', T.CUERPO, [244, 230, 232]); nuevoCampo()
  ent.forEach((l, i) => texto(doc, l, ML, yCont + i * lhE))
  anota('', A.entradilla)
  // Cifras clave en la columna derecha (2 col.), con filete dorado a la izquierda.
  relleno(doc, DORADO); doc.rect(xC - GUT / 2, yCont - 5, 0.5, clave.length * hClave - 2, 'F')
  clave.forEach(([v, l], i) => {
    const yk = yCont - 5 + i * hClave
    fuente(doc, F.LIGHT, 'normal', D.CIFRA_MENOR, BLANCO); doc.text(v, xC + 1, yk + 5.2)
    const xl = xC + 1 + doc.getTextWidth(v) + 2.5
    const ls = lineasVersalitas(doc, l, W - ML - xl).slice(0, 2)
    ls.forEach((t, k) => versalitas(doc, t, xl, yk + (ls.length > 1 ? 2.6 : 4.2) + k * 2.7, { color: DORADO_CLARO }))
  })
  let y = yB + hB + 4

  // ── Tarjetas ───────────────────────────────────────────────────────────────
  const SEP_FILA = 4
  const PAD = 2.8, wI = W2 - PAD * 2, lhT = altoLinea(T.TABLA, 1.3), lhR = 2.9
  const RAMO = d => d.kick
  const tarjetas = A.items.map(it => {
    const m0 = it.ms[0]
    const nom = encaja(`nombre del eje ${it.d.cod}`, it.d.nombre, wI - 6.6, 2, F.SANS, 'bold', T.TABLA)
    // La unidad va junto a la cifra si cabe; si no, debajo.
    let uni = [], enLinea = false
    if (m0) {
      fuente(doc, F.LIGHT, 'normal', D.CIFRA)
      const wv = doc.getTextWidth(cifraAgenda(metas[m0[0]])) + 2
      const u = m0[2] || m0[1]
      const l1 = lineas(doc, u, wI - wv, F.SANS, 'bold', T.TABLA)
      enLinea = l1.length <= 2
      uni = enLinea ? l1 : encaja(`unidad de la meta de ${it.d.cod}`, u, wI, 2, F.SANS, 'bold', T.TABLA)
      uni.wv = wv
    }
    const co = encaja(`compromiso de ${it.d.cod}`, it.txt, wI, 5, F.SANS, 'normal', T.TABLA)
    fuente(doc, F.SANS, 'bold', T.PIE)
    const otras = it.ms.slice(1).map(m => {
      const v = cifraAgenda(metas[m[0]]), wv = doc.getTextWidth(v) + 1.4
      return { v, wv, ls: encaja(`meta complementaria de ${it.d.cod}`, m[2] || m[1], wI - wv, 2, F.SANS, 'normal', T.PIE) }
    })
    const hCab = 7.2 + (nom.length - 1) * lhT
    const hCifra = m0 ? (enLinea ? 9.5 : 9.5 + uni.length * lhT) : 0
    const hCo = co.length * lhT
    const hOtras = otras.length ? 2.6 + otras.reduce((t, o) => t + o.ls.length * lhR + 0.5, 0) : 0
    return { it, m0, nom, uni, enLinea, co, otras, hCab, hCifra, hCo, hOtras, alto: 1.2 + PAD + hCab + 1 + hCifra + 1.5 + hCo + hOtras + PAD }
  })
  const filas = []
  for (let i = 0; i < tarjetas.length; i += 3) filas.push(tarjetas.slice(i, i + 3))
  // En una fila, la cabecera mide lo mismo en las tres tarjetas (nombres de
  // uno o dos renglones): las cifras grandes quedan a la misma altura.
  for (const f of filas) {
    const m = Math.max(...f.map(t => t.hCab))
    f.forEach(t => { t.alto += m - t.hCab; t.hCab = m })
  }
  // Cierre: compromiso de evaluación y nota.
  const lhC = altoLinea(T.LOGRO, 1.3)
  const pr = encaja('compromiso principal', A.principal, CW, 2, F.SERIF, 'italic', T.LOGRO)
  const nota = AGENDA_CIERRE.replace('{anio}', AGENDA_ANIO)
  const hCierre = 4 + pr.length * lhC + 4
  const altos = filas.map(f => Math.max(...f.map(t => t.alto)))
  const libre = PIE - y - hCierre - GUT - altos.reduce((t, h) => t + h, 0) - SEP_FILA * (filas.length - 1)
  if (libre < -0.05) throw new Error(`La agenda del tercer año no cabe en una página: sobran ${(-libre).toFixed(1)} mm. Hay que acortar textos o quitar una meta.`)
  const extra = Math.min(12, libre / filas.length)
  for (const [k, fila] of filas.entries()) {
    const h = altos[k] + extra, hOtrasFila = Math.max(...fila.map(t => t.hOtras))
    for (const [c, t] of fila.entries()) {
      const { it } = t, x = colX(2 * c), tinta = colorTexto(it.col), hex = aHex(tinta)
      relleno(doc, FONDO); doc.rect(x, y, W2, h, 'F')
      registrar(doc, ctx, { id: it.d.cod }, 'tarjeta', x, y, W2, h)
      relleno(doc, it.col); doc.rect(x, y, W2, 1.2, 'F')
      let yy = y + 1.2 + PAD
      // Ícono, rótulo del eje y nombre breve.
      const conIcono = it.ag.icono && await dibujarIcono(doc, it.ag.icono, x + PAD - 0.3, yy + 0.4, 5, hex)
      const xt = x + PAD + (conIcono ? 6.6 : 0)
      versalitas(doc, RAMO(it.d), xt, yy + 2.3, { color: tinta })
      fuente(doc, F.SANS, 'bold', T.TABLA, TINTA); t.nom.forEach((l, i) => doc.text(l, xt, yy + 6.2 + i * lhT))
      yy += t.hCab + 1
      // Meta principal: cifra grande y su unidad (al lado o debajo).
      if (t.m0) {
        fuente(doc, F.LIGHT, 'normal', D.CIFRA, tinta)
        doc.text(cifraAgenda(metas[t.m0[0]]), x + PAD, yy + 7.6)
        fuente(doc, F.SANS, 'bold', T.TABLA, TINTA)
        if (t.enLinea) t.uni.forEach((l, i) => doc.text(l, x + PAD + t.uni.wv, yy + 7.6 - (t.uni.length - 1 - i) * lhT))
        else t.uni.forEach((l, i) => doc.text(l, x + PAD, yy + 9.5 + lhT * (i + 0.75)))
        yy += t.hCifra + 1.5
      }
      // Compromiso.
      fuente(doc, F.SANS, 'normal', T.TABLA, CUERPO); nuevoCampo()
      t.co.forEach((l, i) => texto(doc, l, x + PAD, yy + lhT * (i + 0.75)))
      anota(it.d.corto, it.txt)
      yy += t.hCo
      // Otras metas del año, al pie de la tarjeta: sus filetes coinciden en
      // toda la fila.
      if (t.otras.length) {
        yy = y + h - PAD - hOtrasFila + 1
        trazo(doc, [222, 212, 210]); doc.setLineWidth(0.2); doc.line(x + PAD, yy, x + W2 - PAD, yy)
        yy += 1.6
        t.otras.forEach(o => {
          fuente(doc, F.SANS, 'bold', T.PIE, tinta); doc.text(o.v, x + PAD, yy + lhR * 0.8)
          fuente(doc, F.SANS, 'normal', T.PIE, SUB)
          o.ls.forEach((l, i) => doc.text(l, x + PAD + o.wv, yy + lhR * (i + 0.8)))
          yy += o.ls.length * lhR + 0.5
        })
      }
    }
    y += h + SEP_FILA
  }
  y -= SEP_FILA

  // ── Cierre ─────────────────────────────────────────────────────────────────
  y = PIE - hCierre
  relleno(doc, DORADO); doc.rect(ML, y + 1.5, 22, 0.6, 'F')
  fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA); nuevoCampo()
  pr.forEach((l, i) => texto(doc, l, ML, y + 5.8 + i * lhC))
  anota('', A.principal)
  fuente(doc, F.SANS, 'normal', T.PIE, SUB)
  doc.text(nota, ML, y + 5.8 + pr.length * lhC + 0.6)
  return page
}

// v1 · Mosaico de tarjetas, con el diseño de «Los logros del año»: franja de
// cifras, banda guinda con el compromiso principal y una tarjeta por eje.
async function agendaTarjetas(doc, ctx, ejesDatos, metas) {
  const cifra = cifraAgenda
  const { items, principal } = datosAgenda(ejesDatos, metas)
  const n = items.length + 1, enLetra = NUM_LETRA[n] || String(n)
  const titulo = `El tercer año en ${enLetra} compromisos`, SECCION = 'La agenda del tercer año'
  let y = nuevaPagina(doc, ctx, SECCION)
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, `Rumbo a ${AGENDA_ANIO}`, titulo) - 6.5
  const anota = (eje, marca) => {
    if (esPendiente(marca) && ctx.pendientes) ctx.pendientes.push({ pag: page, eje, logro: SECCION, campo: 'Compromiso', marca })
  }

  // ── Franja de cifras-resumen ───────────────────────────────────────────────
  const claves = items.flatMap(it => it.ms.map(m => m[0]))
  const resumen = [
    claves.length > 0 && [String(claves.length), `metas programadas en la MIR ${AGENDA_ANIO}`],
    [String(items.length), 'ejes de gobierno con compromiso'],
    claves.length > 0 && [String(new Set(claves.map(c => c.split('-')[1])).size), 'áreas municipales responsables'],
  ].filter(Boolean)
  const wr = CW / resumen.length
  trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML, y, W - ML, y); doc.line(ML, y + 13, W - ML, y + 13)
  resumen.forEach(([v, l], i) => {
    const x = ML + i * wr + (i ? 5 : 0)
    if (i) { trazo(doc, LINEA); doc.setLineWidth(0.25); doc.line(ML + i * wr, y + 2.8, ML + i * wr, y + 10.2) }
    fuente(doc, F.LIGHT, 'normal', D.CIFRA_MENOR, GUINDA); doc.text(v, x, y + 9.2)
    const xl = x + doc.getTextWidth(v) + 2.5
    const ls = lineasVersalitas(doc, l, ML + (i + 1) * wr - xl - 3).slice(0, 3)
    const y0 = y + 7.4 - (ls.length - 1) * 1.55
    ls.forEach((t, k) => versalitas(doc, t, xl, y0 + k * 3.1))
  })
  y += 15.5

  // ── Compromiso principal: el año a la izquierda, el texto a la derecha ─────
  const tx = ML + 80, tw = W - ML - 8 - tx
  let tamH = T.LOGRO, tl
  for (const paso of escalones(T.LOGRO, T.CUERPO)) {
    tamH = paso; tl = lineas(doc, sinPunto(principal), tw, F.SANS, 'normal', tamH)
    if (tl.length <= 4) break
  }
  const lhH = altoLinea(tamH, 1.4), altoT = tl.length * lhH, hh = Math.max(28, altoT + 11)
  relleno(doc, GUINDA); doc.rect(ML, y, CW, hh, 'F')
  relleno(doc, DORADO); doc.rect(ML, y, 1.6, hh, 'F')
  const yc0 = y + (hh - 22.2) / 2
  fuente(doc, F.SERIF, 'normal', T.PAGINA, BLANCO); doc.text(String(AGENDA_ANIO), ML + 9, yc0 + 12)
  versalitas(doc, 'Tercer año de gobierno', ML + 9, yc0 + 18.5, { color: DORADO_CLARO })
  versalitas(doc, 'Compromiso principal', ML + 9, yc0 + 21.7, { color: DORADO_CLARO })
  opacidad(doc, 0.35, () => { trazo(doc, DORADO_CLARO); doc.setLineWidth(0.2); doc.line(tx - 6, y + 6, tx - 6, y + hh - 6) })
  const yt = y + (hh - altoT) / 2 + lhH * 0.72
  // En el borrador, el pendiente va sobre una placa clara para que se lea.
  const placa = OPC.borrador && esPendiente(principal)
  tl.forEach((l, i) => {
    fuente(doc, F.SANS, 'normal', tamH, placa ? GUINDA : BLANCO)
    if (placa) { relleno(doc, [255, 243, 176]); doc.rect(tx - 0.8, yt + i * lhH - lhH * 0.7, doc.getTextWidth(l) + 1.6, lhH * 0.96, 'F') }
    doc.text(l, tx, yt + i * lhH)
  })
  anota('', principal)
  y += hh + 3.4

  // ── Una tarjeta por eje ────────────────────────────────────────────────────
  const gap = 3.2, cw = (CW - gap * 2) / 3, pad = 4, tw2 = cw - pad * 2, IC = 5, SUP = 3.6, ALTO_CIERRE = 11, TAM_P = T.ROTULO
  const medir = it => {
    const tamC = D.CIFRA, tamE = T.CUERPO, tamD = T.TABLA
    const et = it.ms[0] ? lineas(doc, it.ms[0][1], tw2, F.SANS, 'bold', tamE) : []
    const ds = lineas(doc, sinPunto(it.txt), tw2, F.SANS, 'normal', tamD)
    const yC = SUP + IC + 2.2 + (it.ms[0] ? tamC * 0.3528 * 0.74 : 0)
    const pie = Math.max(0, it.ms.length - 1)
    const alto = yC + 2 + et.length * altoLinea(tamE, 1.2) + 1.6 + ds.length * altoLinea(tamD, 1.3) + (pie ? 4.6 + pie * 3.5 : 2.6)
    return { tamC, tamE, tamD, et, ds, yC, alto, pie }
  }
  const disponible = PIE - 2 - y - ALTO_CIERRE
  const med = items.map(it => medir(it))
  let filas = []
  for (let i = 0; i < med.length; i += 3) filas.push(Math.max(34, ...med.slice(i, i + 3).map(m => m.alto)))
  const libre = disponible - filas.reduce((t, f) => t + f, 0) - gap * (filas.length - 1)
  if (libre > 0 && filas.length) { const extra = Math.min(6, libre / filas.length); filas = filas.map(f => f + extra) }
  const yFila = filas.map((_, f) => y + filas.slice(0, f).reduce((t, v) => t + v + gap, 0))

  for (let i = 0; i < items.length; i++) {
    const { d, ag, ms, col } = items[i], m = med[i], th = filas[Math.floor(i / 3)]
    const x = ML + (i % 3) * (cw + gap), yy = yFila[Math.floor(i / 3)]
    relleno(doc, ALT); doc.rect(x, yy, cw, th, 'F')
    relleno(doc, col); doc.rect(x, yy, cw, 0.9, 'F')
    // Ícono y rótulo del eje.
    const conIcono = ag.icono && await dibujarIcono(doc, ag.icono, x + pad - 0.4, yy + SUP, IC, '#7B1F2C')
    const corto = EJE_CORTO[d.cod], pmd = d.kick !== 'Eje adicional', maxChip = tw2 - (conIcono ? IC + 2.5 : 0)
    fuente(doc, F.SANS, 'bold', T.ROTULO)
    let chip = pmd && corto ? `${d.kick} · ${corto}` : corto || d.corto
    if (doc.getTextWidth(chip) + 3.6 > maxChip) chip = pmd ? d.kick : chip
    const wc = doc.getTextWidth(chip) + 3.6
    relleno(doc, hexARgb(matiz(d.color, 0.86))); doc.roundedRect(x + cw - pad - wc, yy + SUP + 0.3, wc, 4.4, 1.1, 1.1, 'F')
    fuente(doc, F.SANS, 'bold', T.ROTULO, col); doc.text(chip, x + cw - pad - wc + 1.8, yy + SUP + 3.5)
    // Meta protagonista: cifra, «meta 2027» junto al número y su rótulo.
    let ty = yy + m.yC + 2
    if (ms[0]) {
      const v = cifra(metas[ms[0][0]])
      fuente(doc, F.LIGHT, 'normal', m.tamC, GUINDA); doc.text(v, x + pad, yy + m.yC)
      versalitas(doc, `Meta ${AGENDA_ANIO}`, x + pad + doc.getTextWidth(v) + 2, yy + m.yC, { color: SUB, estilo: 'normal' })
      fuente(doc, F.SANS, 'bold', m.tamE, TINTA)
      m.et.forEach((l, j) => doc.text(l, x + pad, ty + altoLinea(m.tamE, 1.2) * (j + 0.8)))
      ty += m.et.length * altoLinea(m.tamE, 1.2)
    }
    // Compromiso del eje.
    ty += 1.6 + altoLinea(m.tamD, 1.3) * 0.8
    fuente(doc, F.SANS, 'normal', m.tamD, [74, 66, 68]); nuevoCampo()
    m.ds.forEach(l => { renglon(doc, l, x + pad, ty, tw2, false); ty += altoLinea(m.tamD, 1.3) })
    anota(d.corto, items[i].txt)
    // Pie: las otras metas, una por renglón, con el número en negrita.
    if (m.pie) {
      const yp = yy + th - 2.6 - (m.pie - 1) * 3.5
      trazo(doc, LINEA); doc.setLineWidth(0.2); doc.line(x + pad, yp - 3.9, x + cw - pad, yp - 3.9)
      ms.slice(1).forEach(([clave, l], j) => {
        const v = cifra(metas[clave])
        fuente(doc, F.SANS, 'bold', TAM_P, GUINDA); doc.text(v, x + pad, yp + j * 3.5)
        const wv = doc.getTextWidth(v) + 1.3
        ajustar(doc, l, F.SANS, 'normal', TAM_P, tw2 - wv, T.ROTULO)
        doc.setTextColor(SUB[0], SUB[1], SUB[2]); doc.text(l, x + pad + wv, yp + j * 3.5)
      })
    }
  }
  y = (yFila[yFila.length - 1] ?? y) + (filas[filas.length - 1] ?? 0)

  // ── Cierre ────────────────────────────────────────────────────────────────
  const yc = Math.min(Math.max(y + 4.5, PIE - 2 - ALTO_CIERRE + 4), PIE - 7)
  relleno(doc, DORADO); doc.rect(ML, yc, 22, 0.6, 'F')
  fuente(doc, F.SERIF, 'italic', T.LOGRO, TINTA)
  doc.text(`${enLetra.charAt(0).toUpperCase()}${enLetra.slice(1)} compromisos para que el tercer año también se vea en las calles de Apizaco.`, ML, yc + 5.8)
  return page
}

// ── Nota metodológica y glosario (anexo) ─────────────────────────────────────
export function notaMetodologica(doc, ctx, corteLargo) {
  let y = nuevaPagina(doc, ctx, 'Anexo estadístico')
  const page = doc.getNumberOfPages()
  y = apertura(doc, y + 4, 'Anexo estadístico', 'Cómo se midieron los resultados')
  const cw = (CW - 10) / 2, x2 = ML + cw + 10, lh = altoLinea(T.CUERPO, 1.45)
  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
  doc.text('Nota metodológica', ML, y); doc.text('Glosario', x2, y)
  let y1 = y + 7
  NOTA_METODOLOGICA.forEach(p => {
    const ls = lineas(doc, porcentajes(p.replace('{corte}', corteLargo)), cw, F.SANS, 'normal', T.CUERPO)
    fuente(doc, F.SANS, 'normal', T.CUERPO, [58, 46, 48])
    ls.forEach((l, i) => { renglon(doc, l, ML, y1, cw, i < ls.length - 1); y1 += lh })
    y1 += 3
  })
  let y2 = y + 7
  GLOSARIO.forEach(([t, d]) => {
    const tt = lineas(doc, t, cw, F.SANS, 'bold', T.CUERPO)
    fuente(doc, F.SANS, 'bold', T.CUERPO, TINTA)
    tt.forEach(l => { doc.text(l, x2, y2); y2 += lh })
    const ls = lineas(doc, d, cw, F.SANS, 'normal', T.CUERPO)
    fuente(doc, F.SANS, 'normal', T.CUERPO, [70, 58, 60])
    ls.forEach(l => { doc.text(l, x2, y2); y2 += lh })
    y2 += 3
  })
  return page
}

// ── Colofón y contraportada ──────────────────────────────────────────────────
export function colofon(doc, ctx) {
  nuevaPagina(doc, ctx, 'Colofón')
  const cx = W / 2, eh = 26, ew = eh * RATIO.escudo
  let y = 150
  doc.addImage(ctx.imgs.escudoGuinda.data, 'PNG', cx - ew / 2, y, ew, eh, 'escudoGuinda', 'SLOW')
  y += eh + 9
  fuente(doc, F.SERIF, 'normal', T.SECCION, TINTA)
  doc.text('Segundo Informe de Gobierno', cx, y, { align: 'center' })
  versalitas(doc, 'H. Ayuntamiento de Apizaco, Tlaxcala · Administración 2024 – 2027', cx, y + 6, { color: GUINDA, align: 'center' })
  relleno(doc, DORADO); doc.rect(cx - 11, y + 11, 22, 0.6, 'F')
  y += 19
  // Sin fecha de generación: el periodo, el corte y el área integradora van
  // en la página legal.
  const texto = ['Apizaco, Tlaxcala']
  fuente(doc, F.SANS, 'normal', T.CUERPO, SUB)
  texto.forEach(t => {
    const ls = doc.splitTextToSize(t, 120)
    doc.text(ls, cx, y, { align: 'center' }); y += ls.length * altoLinea(T.CUERPO, 1.45) + 2.5
  })
}

export async function contraportada(doc, ctx) {
  doc.addPage('letter', 'portrait')
  ctx.portadas.add(doc.getNumberOfPages())
  doc.addImage(await artePortadaPrincipal(), 'JPEG', 0, 0, W, H, 'artePortada', 'FAST')
  marco(doc, DORADO, 10, 0.3)
  const eh = 58, ew = eh * RATIO.escudo
  doc.addImage(ctx.imgs.escudoDorado.data, 'PNG', (W - ew) / 2, 92, ew, eh, 'escudoDorado', 'SLOW')
  versalitas(doc, 'H. Ayuntamiento de Apizaco, Tlaxcala', W / 2, 166, { tam: T.CUERPO, color: DORADO_CLARO, align: 'center' })
  versalitas(doc, 'Administración 2024 – 2027', W / 2, 171.5, { color: [226, 196, 202], align: 'center', estilo: 'normal' })
  const lh = 17
  doc.addImage(ctx.imgs.logoBlanco.data, 'PNG', (W - lh * RATIO.logo) / 2, 236, lh * RATIO.logo, lh, 'logoBlanco', 'FAST')
}

// ── Pie de página (todas menos las portadas) ─────────────────────────────────
// Con `borrador`, cada página (también las portadas) lleva la marca de agua.
export function pies(doc, ctx, textoCentro, borrador = false) {
  const total = doc.getNumberOfPages()
  for (let p = 1; p <= total; p++) {
    if (borrador) {
      doc.setPage(p)
      opacidad(doc, 0.08, () => {
        // Centrada en la página: jsPDF gira el texto desde su punto de inicio.
        fuente(doc, F.SANS, 'bold', D.MARCA, [70, 60, 62])
        const ang = 52 * Math.PI / 180, w = doc.getTextWidth('BORRADOR')
        doc.text('BORRADOR', W / 2 - w / 2 * Math.cos(ang), H / 2 + w / 2 * Math.sin(ang), { angle: 52 })
      })
    }
    if (ctx.portadas.has(p)) continue
    doc.setPage(p)
    // Folio al centro, entre dos filetes dorados; debajo, la institución a la
    // izquierda y el periodo a la derecha (diseño del 8 dic 2026).
    const yF = H - 11.8, num = String(p)
    fuente(doc, F.SERIF, 'normal', T.CUERPO + 1, GUINDA)
    const hueco = doc.getTextWidth(num) / 2 + 4
    trazo(doc, DORADO); doc.setLineWidth(0.25)
    doc.line(ML, yF, W / 2 - hueco, yF); doc.line(W / 2 + hueco, yF, W - ML, yF)
    doc.text(num, W / 2, yF + 1.2, { align: 'center' })
    versalitas(doc, 'H. Ayuntamiento de Apizaco · 2024 – 2027', ML, H - 6.6, { color: SUB, estilo: 'normal' })
    fuente(doc, F.SERIF, 'italic', T.PIE, SUB)
    doc.text(textoCentro, W - ML, H - 6.6, { align: 'right' })
  }
}

export { matiz }
