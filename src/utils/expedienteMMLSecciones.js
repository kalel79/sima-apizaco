// ── Secciones del Expediente MML — una función por formato PP-FM ─────────────
// Mismo patrón que informePDF/paginas.js: cada función dibuja un bloque
// visual completo sobre un `doc` de jsPDF ya posicionado en la página correcta.
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { LOGO_BASE64 } from '../logo.js'
import { GUINDA, DORADO, GRIS, BLANCO, ENTIDAD_NOMBRE, setColor, setFill, setDraw } from './reportesBase.js'
import {
  CATEGORIA_INVOLUCRADOS_LABEL, INDICE_FORMATOS, etiquetaNivelMIR,
  resolverFicha, resolverFichaIndicador, pesos, subtituloEjercicioFiscal, unirOraciones, subtituloAnteproyecto,
  resultadoTexto, numeroTexto,
} from './expedienteMMLContenido.js'

const ML = 14
const FIRMAS_MARGEN_INF = 34 // espacio reservado abajo para que rol+nombre+cargo no se corten
// Margen inferior de las tablas que pueden desbordar de página: unos mm MÁS
// que FIRMAS_MARGEN_INF, porque drawFirmasMML dibuja la línea de roles
// justo EN esa cota — con el mismo valor, la última fila de la tabla queda
// encimada con "AUTORIZÓ / VO. BO. / ...".
const TABLA_MARGEN_INF = FIRMAS_MARGEN_INF + 5
const BANNER_H = 24 // antes 20 — se agrandó para el logo más grande + la línea de subtítulo

// ── Encabezado institucional (banner guinda + logo + título + folio) ─────────
export function drawEncabezado(doc, titulo, folio, subtitulo) {
  const W = doc.internal.pageSize.width
  setFill(doc, GUINDA); doc.rect(0, 0, W, BANNER_H, 'F')
  try { doc.addImage(LOGO_BASE64, 'PNG', ML, 4, 16, 16) } catch { /* logo opcional */ }
  doc.setFontSize(10); doc.setFont('helvetica', 'bold'); setColor(doc, BLANCO)
  doc.text(ENTIDAD_NOMBRE.toUpperCase(), W / 2, 7, { align: 'center' })
  doc.setFontSize(8.5)
  doc.text(titulo, W / 2, 13, { align: 'center' })
  if (subtitulo) {
    doc.setFontSize(7); doc.setFont('helvetica', 'normal')
    doc.text(subtitulo, W / 2, 18.5, { align: 'center' })
  }
  if (folio) {
    doc.setFontSize(6.5); doc.setFont('helvetica', 'normal')
    doc.text(folio, W - ML, BANNER_H - 2, { align: 'right' })
  }
  return BANNER_H + 6 // Y donde puede empezar el contenido
}

// ── Bloque de datos de identificación (Eje/Programa/Unidad) ──────────────────
export function drawDatosPrograma(doc, datos, startY) {
  const W = doc.internal.pageSize.width
  const p = datos.programa || {}
  const rows = [
    ['Eje:', `${p.eje_id ?? ''} — ${datos.ejeNombre || ''}`],
    ['Programa:', `${p.clave || ''} ${p.nombre || ''}`],
    ['Unidad Responsable:', p.unidad_resp || '—'],
    // Solo el acuse por área (acuseMIRPOA.js) trae areaAcuse.
    ...(datos.areaAcuse ? [['Área:', datos.areaAcuse]] : []),
  ]
  autoTable(doc, {
    startY, margin: { left: ML, right: ML },
    body: rows, theme: 'plain',
    styles: { fontSize: 7.5, cellPadding: 1 },
    columnStyles: { 0: { fontStyle: 'bold', textColor: GUINDA, cellWidth: 38 } },
  })
  return doc.lastAutoTable.finalY + 3
}

// ── Firmas (4 columnas: Autorizó / Vo.Bo. / Elaboró / Responsable del Proyecto) ──
export function drawFirmasMML(doc, datos, y) {
  const W = doc.internal.pageSize.width
  const p = datos.programa || {}
  const f = datos.firmas || {}
  const firmantes = [
    { rol: 'AUTORIZÓ', nombre: f.AUTORIZA?.nombre || '—', cargo: f.AUTORIZA?.cargo || '' },
    { rol: 'VO. BO.', nombre: f.VOBO?.nombre || '—', cargo: f.VOBO?.cargo || '' },
    { rol: 'ELABORÓ', nombre: f.ELABORO_PRESUPUESTAL?.nombre || '—', cargo: f.ELABORO_PRESUPUESTAL?.cargo || '' },
    // Preferir el catálogo firmas_programa (rol ELABORO, con override por
    // programa) y usar programas.elaboro_* como respaldo si ese rol no está
    // sembrado para este programa.
    { rol: 'RESPONSABLE DEL PROYECTO', nombre: f.ELABORO?.nombre || p.elaboro_nombre || '—', cargo: f.ELABORO?.cargo || p.elaboro_cargo || '' },
  ]
  const colW = (W - ML * 2 - 9) / 4
  doc.setFontSize(6.2)
  firmantes.forEach((fm, i) => {
    const xL = ML + i * (colW + 3), xC = xL + colW / 2, lineY = y + 15
    doc.setFont('helvetica', 'bold'); setColor(doc, GUINDA)
    doc.text(fm.rol, xC, y, { align: 'center' })
    setDraw(doc, [150, 150, 150]); doc.setLineWidth(0.3)
    doc.line(xL + 2, lineY, xL + colW - 2, lineY)
    doc.setFont('helvetica', 'bold'); setColor(doc, [30, 30, 30])
    const nLines = doc.splitTextToSize(fm.nombre, colW - 4)
    doc.text(nLines, xC, lineY + 4, { align: 'center' })
    doc.setFont('helvetica', 'normal'); setColor(doc, GRIS)
    const cLines = doc.splitTextToSize(fm.cargo, colW - 4)
    doc.text(cLines, xC, lineY + 4 + nLines.length * 3.2, { align: 'center' })
  })
}

// ── Página 1: Ficha de Proyecto (9 apartados del formato oficial) ────────────
const FICHA_FS = 6.4    // tamaño base de las tablas de la ficha
const CASILLA = 2.8     // lado del cuadro de las opciones marcables

// Barra guinda con el número y el nombre de cada uno de los 9 apartados.
function drawApartadoFicha(doc, numero, titulo, y, W) {
  setFill(doc, GUINDA); doc.rect(ML, y, W - ML * 2, 4.4, 'F')
  doc.setFontSize(6.6); doc.setFont('helvetica', 'bold'); setColor(doc, BLANCO)
  doc.text(`${numero}. ${titulo.toUpperCase()}`, ML + 2, y + 3.1)
  return y + 4.4 + 1.4
}

// Fila de opciones marcables repartida a lo ancho de `ancho`. La opción
// marcada se rellena de guinda (no una "X": los fonts estándar de jsPDF
// centran mal los glifos dentro de un cuadro tan chico). Devuelve el alto
// consumido, ya contando las etiquetas que necesitaron 2 renglones.
function drawCasillasFicha(doc, opciones, x, y, ancho) {
  const colW = ancho / opciones.length
  let maxLineas = 1
  opciones.forEach((op, i) => {
    const xi = x + i * colW
    setDraw(doc, GUINDA); doc.setLineWidth(0.25); setFill(doc, BLANCO)
    doc.rect(xi, y, CASILLA, CASILLA, 'FD')
    if (op.marcado) { setFill(doc, GUINDA); doc.rect(xi + 0.65, y + 0.65, CASILLA - 1.3, CASILLA - 1.3, 'F') }
    doc.setFontSize(5.9); doc.setFont('helvetica', op.marcado ? 'bold' : 'normal')
    setColor(doc, op.marcado ? [25, 25, 25] : GRIS)
    const lineas = doc.splitTextToSize(op.label, colW - CASILLA - 3)
    doc.text(lineas, xi + CASILLA + 1.5, y + 2.2)
    maxLineas = Math.max(maxLineas, lineas.length)
  })
  return maxLineas * 2.6 + 1.8
}

// Rótulo dorado + su fila de casillas debajo — el patrón que usan las
// opciones que el formato agrupa bajo un subtítulo (Nivel MIR, Sentido,
// Dimensión, Frecuencia, y los 2 grupos de la Clasificación Económica).
function subApartadoCasillas(doc, titulo, opciones, y, ancho) {
  doc.setFontSize(6.2); doc.setFont('helvetica', 'bold'); setColor(doc, DORADO)
  doc.text(titulo, ML, y + 2.2)
  y += 3.8
  return y + drawCasillasFicha(doc, opciones, ML + 3, y, ancho - 3)
}

// Tabla etiqueta/valor de la ficha — `cols` es el total de columnas del body
// (2 = un par por renglón, 4 = dos pares), y las columnas pares son las
// etiquetas.
function tablaFicha(doc, y, body, { anchoLabel = 34, cols = 2 } = {}) {
  const columnStyles = {}
  for (let i = 0; i < cols; i += 2) {
    columnStyles[i] = { fontStyle: 'bold', textColor: GUINDA, cellWidth: anchoLabel, fillColor: [250, 248, 245] }
  }
  autoTable(doc, {
    startY: y, margin: { left: ML, right: ML },
    body, theme: 'grid',
    styles: { fontSize: FICHA_FS, cellPadding: 1.1, lineColor: [205, 205, 205], lineWidth: 0.15, textColor: [25, 25, 25] },
    columnStyles,
  })
  return doc.lastAutoTable.finalY + 2
}

export function drawFichaProyecto(doc, datos, anio) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  const usable = W - ML * 2
  let y = drawEncabezado(doc, 'FICHA DE PROYECTO', null, subtituloAnteproyecto(anio))
  const f = resolverFicha(datos, anio)

  // 1. Nombre ─────────────────────────────────────────────────────────────
  y = drawApartadoFicha(doc, 1, 'Nombre', y, W)
  y = tablaFicha(doc, y, [['Programa Presupuestal', f.nombre]], { anchoLabel: 40 })

  // 2. Tipo de Proyecto ───────────────────────────────────────────────────
  y = drawApartadoFicha(doc, 2, 'Tipo de Proyecto', y, W)
  y += drawCasillasFicha(doc, f.tiposProyecto, ML, y, usable)

  // 3. Clasificación Administrativa ───────────────────────────────────────
  y = drawApartadoFicha(doc, 3, 'Clasificación Administrativa', y, W)
  y = tablaFicha(doc, y, [
    ['Ramo', f.administrativa.ramo],
    ['Municipio', f.administrativa.municipio],
    ['Unidad Responsable', f.administrativa.unidadResp],
  ], { anchoLabel: 40 })

  // 4. Clasificación Económica ────────────────────────────────────────────
  y = drawApartadoFicha(doc, 4, 'Clasificación Económica', y, W)
  f.economica.forEach(g => {
    doc.setFontSize(6.2); doc.setFont('helvetica', 'bold'); setColor(doc, DORADO)
    doc.text(g.grupo, ML, y + 2.2)
    y += 3.8
    y += drawCasillasFicha(doc, g.opciones, ML + 3, y, usable - 3)
  })

  // 5. Clasificación Funcional-Programática ───────────────────────────────
  y = drawApartadoFicha(doc, 5, 'Clasificación Funcional-Programática', y, W)
  // Dos pares por renglón: los 6 conceptos caben en 3 renglones en vez de 6.
  const fun = f.funcional
  y = tablaFicha(doc, y, [
    [fun[0].label, fun[0].valor, fun[1].label, fun[1].valor],
    [fun[2].label, fun[2].valor, fun[3].label, fun[3].valor],
    [fun[4].label, fun[4].valor, fun[5].label, fun[5].valor],
  ], { anchoLabel: 32, cols: 4 })

  // 6. Clasificación Regional ─────────────────────────────────────────────
  y = drawApartadoFicha(doc, 6, 'Clasificación Regional', y, W)
  const reg = f.regional
  y = tablaFicha(doc, y, [
    [reg[0].label, reg[0].valor, reg[1].label, reg[1].valor],
    [reg[2].label, reg[2].valor, reg[3].label, reg[3].valor],
  ], { anchoLabel: 32, cols: 4 })

  // 7. Fuente de Financiamiento ───────────────────────────────────────────
  // Dos tablas lado a lado (capítulos a la izquierda, "especificar fuente" a
  // la derecha), igual que el formato impreso: se logra con los márgenes de
  // autoTable, que es lo que define el ancho real de cada una.
  y = drawApartadoFicha(doc, 7, 'Fuente de Financiamiento', y, W)
  const anchoIzq = 94, GAP_TABLAS = 4
  const yTablas = y
  autoTable(doc, {
    startY: yTablas, margin: { left: ML, right: W - ML - anchoIzq },
    head: [['Capítulo', 'Importe']],
    body: [
      ...f.capitulos.map(c => [`${c.capitulo} ${c.label}`, pesos(c.importe)]),
      ['Total', pesos(f.totalCapitulos)],
    ],
    theme: 'grid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: FICHA_FS, halign: 'center' },
    styles: { fontSize: FICHA_FS, cellPadding: 1.1, lineColor: [205, 205, 205], lineWidth: 0.15 },
    columnStyles: { 1: { cellWidth: 27, halign: 'right' } },
    didParseCell(d) {
      if (d.section === 'body' && d.row.index === f.capitulos.length) {
        d.cell.styles.fontStyle = 'bold'; d.cell.styles.fillColor = DORADO
      }
    },
  })
  const finalIzq = doc.lastAutoTable.finalY

  autoTable(doc, {
    startY: yTablas, margin: { left: ML + anchoIzq + GAP_TABLAS, right: ML },
    head: [['Especificar fuente de financiamiento', '', 'Importe']],
    body: f.fuentes.map(fu => [fu.label, fu.marcado ? 'X' : '', pesos(fu.importe)]),
    theme: 'grid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: FICHA_FS, halign: 'center' },
    styles: { fontSize: FICHA_FS, cellPadding: 1.1, lineColor: [205, 205, 205], lineWidth: 0.15 },
    columnStyles: { 1: { cellWidth: 6, halign: 'center', fontStyle: 'bold', textColor: GUINDA }, 2: { cellWidth: 25, halign: 'right' } },
  })
  y = Math.max(finalIzq, doc.lastAutoTable.finalY) + 5

  // "Dejando dos filas de espacio": el Presupuesto Estimado va separado de las
  // tablas y repite el total de la columna Importe como cifra de control.
  doc.setFontSize(7.5); doc.setFont('helvetica', 'bold'); setColor(doc, GUINDA)
  doc.text('Presupuesto Estimado:', ML, y)
  setColor(doc, [25, 25, 25])
  doc.text(pesos(f.presupuestoEstimado), ML + 42, y)
  y += 4

  // 8. Periodo de Ejecución ───────────────────────────────────────────────
  y = drawApartadoFicha(doc, 8, 'Periodo de Ejecución', y, W)
  y = tablaFicha(doc, y, [['Fecha de inicio', f.periodo.inicio, 'Fecha de término', f.periodo.termino]],
    { anchoLabel: 32, cols: 4 })

  // 9. Datos del Líder/Responsable ────────────────────────────────────────
  y = drawApartadoFicha(doc, 9, 'Datos del Líder/Responsable', y, W)
  tablaFicha(doc, y, [
    ['Nombre', f.lider.nombre, 'Cargo', f.lider.cargo],
    ['Tel. y Fax', f.lider.tel, 'Correo electrónico', f.lider.email],
  ], { anchoLabel: 32, cols: 4 })

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// ── Páginas 2 y 3: Descripción de Programa / de Proyectos ────────────────────
// Mismo formato con distinto título (DESCRIPCION_HOJAS) — el documento
// oficial pide las dos hojas con idéntico contenido.
export function drawDescripcion(doc, datos, anio, titulo) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  const subtitulo = subtituloEjercicioFiscal(anio)
  let y = drawEncabezado(doc, titulo, null, subtitulo)
  const f = resolverFicha(datos, anio)
  const diag = (datos.diagnostico || [])[0]
  const niveles = datos.mirNiveles || []
  const proposito = niveles.find(n => n.tipo === 'PROPOSITO')
  const fin = niveles.find(n => n.tipo === 'FIN')

  // Cuando una tabla se desborda a la página siguiente, esa página nueva
  // nacería sin banner. Se le vuelve a dibujar el encabezado la primera vez
  // que se cae en ella (y solo esa vez, de ahí el Set): autoTable llama a
  // didDrawPage después de pintar las filas, así que el banner queda arriba
  // sin encimarse con el contenido, que arranca en margin.top.
  const conEncabezado = new Set([doc.internal.getCurrentPageInfo().pageNumber])
  const encabezadoContinuacion = () => {
    const n = doc.internal.getCurrentPageInfo().pageNumber
    if (conEncabezado.has(n)) return
    conEncabezado.add(n)
    drawEncabezado(doc, titulo, null, subtitulo)
  }
  const margenTabla = { left: ML, right: ML, top: BANNER_H + 6, bottom: TABLA_MARGEN_INF }

  // Los 2 renglones de identificación que el formato pide antes de la prosa.
  autoTable(doc, {
    startY: y, margin: { left: ML, right: ML },
    body: [
      ['Eje Rector o Programa del PMD', f.ejePmd],
      ['Programa Según Catálogo OFS', f.programaOfs],
    ],
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5, lineColor: [205, 205, 205], lineWidth: 0.15, textColor: [25, 25, 25] },
    columnStyles: { 0: { fontStyle: 'bold', textColor: GUINDA, cellWidth: 55, fillColor: [250, 248, 245] } },
  })
  y = doc.lastAutoTable.finalY + 5

  function bloque(tituloBloque, texto) {
    doc.setFontSize(8); doc.setFont('helvetica', 'bold'); setColor(doc, GUINDA)
    doc.text(tituloBloque, ML, y)
    y += 4
    doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); setColor(doc, [30, 30, 30])
    const lines = doc.splitTextToSize(texto || '—', W - ML * 2)
    doc.text(lines, ML, y)
    y += lines.length * 3.6 + 6
  }

  bloque('DESCRIPCIÓN', diag?.transformacion_deseada)
  bloque('JUSTIFICACIÓN', diag?.situacion_actual)
  bloque('OBJETIVOS ESTRATÉGICOS', unirOraciones([proposito?.resumen_narrativo, fin?.resumen_narrativo]))

  // METAS y PRINCIPALES INDICADORES: mismos niveles y mismo orden del formato
  // (Fin, Propósito, C1..CN, C1A1..CNAN), que es el que ya trae
  // derivarNivelesMIR() desde fase_mml_15. El título de cada tabla va en una
  // celda que cubre las 2 columnas (colSpan) — si no, cae en la columna
  // angosta del nivel y se parte en 2 renglones.
  const tablaNiveles = (encabezado, valorDe) => {
    autoTable(doc, {
      startY: y, margin: margenTabla,
      head: [[{ content: encabezado, colSpan: 2 }]],
      body: niveles.map(n => [etiquetaNivelMIR(n), valorDe(n)]),
      theme: 'grid',
      headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: 8, halign: 'left' },
      styles: { fontSize: 7 },
      columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' } },
      didDrawPage: encabezadoContinuacion,
    })
    y = doc.lastAutoTable.finalY + 5
  }
  tablaNiveles('METAS', n => n.resumen_narrativo || '—')
  tablaNiveles('PRINCIPALES INDICADORES', n => n.indicador?.nombre || '— sin vincular —')

  // margin.bottom mantiene las tablas fuera del pie de firmas: si no caben,
  // saltan de página (programas con muchos niveles MIR, ej. 26 en 037/012) y
  // las firmas se dibujan al pie de la última.
  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// ── Índice ─────────────────────────────────────────────────────────────────
export function drawIndice(doc) {
  let y = drawEncabezado(doc, 'ÍNDICE — FORMATOS PROGRAMÁTICOS', null)
  autoTable(doc, {
    startY: y, margin: { left: ML, right: ML },
    head: [['No.', 'Formato', 'Folio']],
    body: INDICE_FORMATOS.map(f => [String(f.no), f.formato, f.folio]),
    theme: 'grid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: 8, halign: 'center' },
    styles: { fontSize: 8 },
  })
}

// ── PP-FM-03: Transformación Deseada ─────────────────────────────────────────
export function drawTransformacionDeseada(doc, datos) {
  const H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'TRANSFORMACIÓN DESEADA', 'PP-FM-03-00', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)
  const filas = (datos.diagnostico || []).map(d => [d.situacion_actual, d.transformacion_deseada || '—'])
  autoTable(doc, {
    startY: y, margin: { left: ML, right: ML },
    head: [['Diagnóstico (Situación Actual)', 'Transformación Deseada']],
    body: filas.length ? filas : [['—', '—']],
    theme: 'grid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: 8, halign: 'center' },
    styles: { fontSize: 7.5, cellPadding: 2 },
  })
  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// Tamaño de fuente más grande posible (hasta fontMax) para que `texto` llene
// el alto disponible sin desbordarlo — mismo criterio de proporción que
// alturaCajaDinamica pero al revés: aquí el cuadro es de tamaño fijo y se
// ajusta la fuente, no la caja, para que las 4 categorías se vean parejas
// entre sí sin importar cuánto contenido tenga cada una.
function textoAutoFit(doc, texto, w, hMax, { fontMax = 9.5, fontMin = 6.5 } = {}) {
  const RATIO_LINEA = 2.5 / 6 // mismo interlineado que usa drawCaja (2.5mm a 6pt)
  let fontSize = fontMax, lineas
  doc.setFont('helvetica', 'normal')
  do {
    doc.setFontSize(fontSize)
    lineas = doc.splitTextToSize(texto, w)
    if (lineas.length * fontSize * RATIO_LINEA <= hMax || fontSize <= fontMin) break
    fontSize -= 0.5
  } while (true)
  return { fontSize, lineas, lineHeight: fontSize * RATIO_LINEA }
}

// ── PP-FM-05: Mapa de Relaciones / Involucrados ──────────────────────────────
export function drawInvolucrados(doc, datos) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'ANÁLISIS DE INVOLUCRADOS', 'PP-FM-05-00', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const categorias = ['BENEFICIARIO', 'EJECUTOR', 'OPOSITOR', 'INDIFERENTE']
  const colW = (W - ML * 2 - 9) / 2
  const rowH = 55
  const CABECERA_H = 13 // título de categoría + línea divisoria
  const PAD_INF = 4
  categorias.forEach((cat, i) => {
    const col = i % 2, row = Math.floor(i / 2)
    const x = ML + col * (colW + 3), yBox = y + row * (rowH + 3)
    setDraw(doc, GUINDA); doc.setLineWidth(0.3)
    setFill(doc, [250, 248, 245]); doc.roundedRect(x, yBox, colW, rowH, 1.5, 1.5, 'FD')

    doc.setFontSize(12); doc.setFont('helvetica', 'bold'); setColor(doc, GUINDA)
    doc.text(CATEGORIA_INVOLUCRADOS_LABEL[cat], x + colW / 2, yBox + 8, { align: 'center' })
    setDraw(doc, [210, 190, 180]); doc.setLineWidth(0.25)
    doc.line(x + 8, yBox + 10.5, x + colW - 8, yBox + 10.5)

    const actores = (datos.involucrados || []).filter(a => a.categoria === cat).map(a => `• ${a.actor}`)
    const hDisponible = rowH - CABECERA_H - PAD_INF
    const { fontSize, lineas, lineHeight } = textoAutoFit(doc, actores.join('\n') || '—', colW - 12, hDisponible)
    setColor(doc, [30, 30, 30])
    // Bloque de texto centrado verticalmente en el espacio disponible, para
    // que quede armonioso aunque una categoría tenga pocos o muchos actores.
    const bloqueAlto = lineas.length * lineHeight
    const yInicio = yBox + CABECERA_H + Math.max(0, (hDisponible - bloqueAlto) / 2) + fontSize * 0.35
    doc.setFontSize(fontSize)
    doc.text(lineas, x + 6, yInicio, { align: 'left', lineHeightFactor: 1.15 })
  })

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// ── PP-FM-04 / PP-FM-07: Árbol del Problema / de Objetivos (diagrama de cajas) ──
const BOX_W_MAX = 40, BOX_H = 16, GAP_X = 2.5
const RATIO_LINEA = 2.5 / 6 // interlineado de las cajas a fontSize=6

// Ancho de caja que le tocaría a una fila con `n` cajas, para que quepan en
// el ancho útil de página (antes del ajuste, causas y efectos calculaban su
// ancho cada quien por su lado y quedaban de tamaños distintos entre sí).
// Sin piso mínimo: con muchos elementos (ej. 17 actividades en Alternativas)
// un mínimo fijo hacía que la fila completa se saliera del ancho de página —
// el ancho se deja encoger todo lo que haga falta para no desbordar.
function anchoCajaParaFila(n, W) {
  const usable = W - ML * 2
  return Math.min(BOX_W_MAX, (usable - GAP_X * (Math.max(n, 1) - 1)) / Math.max(n, 1))
}

function layoutRow(nodos, W, boxW, margen = ML) {
  const usable = W - margen * 2
  const n = Math.max(nodos.length, 1)
  const totalW = boxW * n + GAP_X * (n - 1)
  const startX = margen + Math.max(0, (usable - totalW) / 2)
  return nodos.map((nodo, i) => ({ nodo, x: startX + i * (boxW + GAP_X), w: boxW }))
}

// Alto reservado en la parte inferior de una caja para la etiqueta de área
// responsable (solo en el árbol de Objetivos/MIR, cuando el nodo trae un
// indicador vinculado con área) — se resta del alto disponible para el
// texto principal antes de calcular el ajuste de fuente.
const AREA_TAG_H = 3.4

function drawCaja(doc, x, y, w, h, texto, { destacado, fontSize, areaTag } = {}) {
  setDraw(doc, GUINDA); doc.setLineWidth(destacado ? 0.5 : 0.3)
  setFill(doc, destacado ? [230, 210, 200] : BLANCO)
  doc.roundedRect(x, y, w, h, 1.2, 1.2, 'FD')
  const areaH = areaTag ? AREA_TAG_H : 0
  const hTexto = h - areaH
  const fs = fontSize ?? (destacado ? 6.6 : 6)
  doc.setFontSize(fs)
  doc.setFont('helvetica', destacado ? 'bold' : 'normal'); setColor(doc, [25, 25, 25])
  const lineHeight = fs * RATIO_LINEA
  const maxLineas = Math.max(1, Math.floor((hTexto - 2) / lineHeight))
  const lines = doc.splitTextToSize(texto || '—', w - 3).slice(0, maxLineas)
  doc.text(lines, x + w / 2, y + hTexto / 2 - (lines.length - 1) * (lineHeight / 2) + fs / 6, { align: 'center' })

  if (areaTag) {
    setDraw(doc, DORADO); doc.setLineWidth(0.2)
    doc.line(x + 1, y + hTexto, x + w - 1, y + hTexto)
    doc.setFontSize(4); doc.setFont('helvetica', 'bold'); setColor(doc, [130, 100, 20])
    const lineaArea = doc.splitTextToSize(areaTag, w - 2).slice(0, 1)
    doc.text(lineaArea, x + w / 2, y + h - 1, { align: 'center' })
  }
}

// Fuente más grande posible (hasta fontMax) para que `texto` quepa en una
// caja de ancho `w` y alto `hMax` sin truncarse, encogiendo hasta fontMin si
// hace falta — usado en filas con muchos elementos (sub-causas/sub-medios,
// actividades) donde el ancho de columna puede quedar muy angosto y
// preferimos letra chica pero completa antes que truncar el texto.
function fontAjustadaCaja(doc, texto, w, hMax, { fontMax = 6, fontMin = 4.2, destacado } = {}) {
  let fontSize = fontMax
  doc.setFont('helvetica', destacado ? 'bold' : 'normal')
  while (fontSize > fontMin) {
    const maxLineas = Math.max(1, Math.floor((hMax - 2) / (fontSize * RATIO_LINEA)))
    doc.setFontSize(fontSize)
    const lineas = doc.splitTextToSize(texto || '—', w - 3)
    if (lineas.length <= maxLineas) return fontSize
    fontSize -= 0.3
  }
  return fontMin
}

function drawConector(doc, xDesde, yDesde, xHasta, yHasta) {
  setDraw(doc, GRIS); doc.setLineWidth(0.25)
  const yMedio = (yDesde + yHasta) / 2
  doc.line(xDesde, yDesde, xDesde, yMedio)
  doc.line(xDesde, yMedio, xHasta, yMedio)
  doc.line(xHasta, yMedio, xHasta, yHasta)
}

// Etiqueta de fila (EFECTOS/CAUSAS/FINES/MEDIOS/etc.) girada 90°, oscura y
// legible, centrada a mano sobre `yCentro` (el centro vertical de su fila de
// cajas) — ver nota en drawArbolDiagrama sobre por qué no se usa align:'center'.
// `alturaDisponible` (opcional) es el espacio vertical que le toca a esta fila
// frente a la fila vecina; si el texto rotado (cuyo "alto" en pantalla es el
// ancho de la cadena) no cabe ahí, se reduce la fuente hasta que quepa, para
// que las etiquetas de niveles distintos no se empalmen entre sí.
function etiquetaFilaVertical(doc, texto, x, yCentro, alturaDisponible) {
  let fontSize = 8.5
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(fontSize)
  let w = doc.getTextWidth(texto)
  const maxW = (alturaDisponible ?? Infinity) - 4
  while (w > maxW && fontSize > 5) {
    fontSize -= 0.5
    doc.setFontSize(fontSize)
    w = doc.getTextWidth(texto)
  }
  setColor(doc, [35, 35, 35])
  doc.text(texto, x, yCentro + w / 2, { angle: 90 })
}

// tipoConfig: { tipoRaiz, tipoSuperior, tipoPrimario, labelRaiz, labelSuperior, labelPrimario, labelSecundario }
export function drawArbolDiagrama(doc, datos, arbolTipo, tipoConfig, folio) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, tipoConfig.titulo, folio, subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const nodos = arbolTipo === 'PROBLEMA' ? (datos.arbolProblema || []) : (datos.arbolObjetivos || [])
  const raiz = nodos.find(n => n.tipo === tipoConfig.tipoRaiz && !n.padre_id)
  if (!raiz) {
    doc.setFontSize(8); setColor(doc, GRIS)
    doc.text('Sin árbol capturado todavía para este programa/año.', ML, y + 10)
    drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
    return
  }

  // fase_mml_11: nivel opcional "Fin general"/"Efecto general" — un solo
  // nodo hijo directo de la raíz, con los Efectos/Fines "directos" colgando
  // de él en vez de la raíz. 100% retrocompatible: si el programa no tiene
  // este nodo, `general` sale null y todo se calcula/dibuja exactamente
  // igual que antes de esta fase.
  const general = tipoConfig.tipoSuperiorGeneral
    ? nodos.find(n => n.tipo === tipoConfig.tipoSuperiorGeneral && n.padre_id === raiz.id)
    : null
  const superioresPadreId = general ? general.id : raiz.id
  const superiores = nodos.filter(n => n.tipo === tipoConfig.tipoSuperior && n.padre_id === superioresPadreId)
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
  const primarios = nodos.filter(n => n.tipo === tipoConfig.tipoPrimario && n.padre_id === raiz.id)
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
  const hijosDe = primario => nodos.filter(n => n.padre_id === primario.id).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))

  // Área responsable del indicador vinculado a un nodo — solo aplica al
  // árbol de Objetivos (de ahí se deriva la MIR); el árbol del Problema no
  // lleva indicadores vinculados.
  const mostrarArea = arbolTipo === 'OBJETIVOS'
  const areaTag = nodo => (mostrarArea && nodo.indicador?.areas?.nombre) || null

  // Margen propio de esta hoja, más angosto que el ML general del resto del
  // documento (a pedido de Hugo) — más ancho útil para que se aprecien mejor
  // todas las cajas del árbol. El encabezado y los datos del programa arriba
  // siguen usando el margen general (ML) para verse igual que las demás páginas.
  const MARGEN_ARBOL = 6
  const usableArbol = W - MARGEN_ARBOL * 2

  // Fila superior (Efectos/Fines): ancho uniforme entre sí, como antes. La
  // fuente se encoge de forma uniforme en toda la fila (mismo patrón que la
  // fila secundaria de sub-causas/sub-medios) para que un Efecto/Fin con
  // texto largo no se trunque — antes esta fila usaba siempre fontSize=6 fijo
  // y `drawCaja` recortaba las líneas que no cupieran en BOX_H sin avisar.
  const nSup = Math.max(superiores.length, 1)
  const boxWSuperior = Math.min(BOX_W_MAX, (usableArbol - GAP_X * (nSup - 1)) / nSup)
  const filaSup = layoutRow(superiores, W, boxWSuperior, MARGEN_ARBOL)
  // Con nodo general, todo el diagrama se recorre un nivel hacia abajo para
  // dejarle espacio arriba — sin él, ySup empieza donde siempre. Los gaps
  // entre filas se acortan un poco SOLO cuando hay general (5 filas en vez de
  // 4), para que la fila de Actividades/subcausas no choque con las firmas —
  // sin general, todo queda exactamente igual que antes (gaps de 14/14/12).
  const GAP_TIER = general ? 10 : 14
  const GAP_SEC = general ? 10 : 12
  const yGeneral = y + 4
  const ySup = general ? yGeneral + BOX_H + 8 : y + 6
  const fontSup = superiores.length ? Math.min(6, Math.max(4.2, Math.min(
    ...superiores.map(nodo => fontAjustadaCaja(doc, nodo.texto, boxWSuperior, BOX_H - (areaTag(nodo) ? AREA_TAG_H : 0)))
  ))) : 6
  filaSup.forEach(({ nodo, x, w }) => drawCaja(doc, x, ySup, w, BOX_H, nodo.texto, { fontSize: fontSup, areaTag: areaTag(nodo) }))

  // Caja "Fin general"/"Efecto general" — mismo patrón que la caja raíz (un
  // solo cuadro destacado que cubre el ancho total de la fila que conecta,
  // centrado), solo que aplicado un nivel más arriba y con las flechas
  // apuntando hacia arriba en vez de hacia abajo.
  const totalSuperior = boxWSuperior * nSup + GAP_X * (nSup - 1)
  if (general) {
    const generalX = (W - totalSuperior) / 2
    drawCaja(doc, generalX, yGeneral, totalSuperior, BOX_H, general.texto, { destacado: true })
    filaSup.forEach(({ x, w }) => drawConector(doc, x + w / 2, ySup, generalX + totalSuperior / 2, yGeneral + BOX_H))
  }

  // Fila primaria (Causas/Medios de primer nivel): el ancho de cada caja es
  // proporcional a cuántos hijos (sub-causas/sub-medios) tiene — antes todas
  // medían lo mismo y el grupo con más hijos quedaba con cajas diminutas
  // mientras el que tenía menos hijos desperdiciaba espacio de sobra.
  const pesos = primarios.map(p => Math.max(1, hijosDe(p).length))
  const pesoTotal = pesos.reduce((a, b) => a + b, 0) || 1
  const gapsPrim = GAP_X * (Math.max(primarios.length, 1) - 1)
  const anchoDisponiblePrim = usableArbol - gapsPrim
  const CAJA_PRIM_MAX = 70 // techo para que un solo grupo no acapare toda la fila
  const anchosPrim = pesos.map(p => Math.min(CAJA_PRIM_MAX, anchoDisponiblePrim * p / pesoTotal))
  const anchoTotalPrim = anchosPrim.reduce((a, b) => a + b, 0) + gapsPrim
  let cursorX = MARGEN_ARBOL + Math.max(0, (usableArbol - anchoTotalPrim) / 2)
  const filaPrim = primarios.map((nodo, i) => {
    const item = { nodo, x: cursorX, w: anchosPrim[i] }
    cursorX += anchosPrim[i] + GAP_X
    return item
  })
  // Misma razón que fontSup: un Causa/Medio con texto largo (ej. anomalías de
  // narrativa copiada de otro programa) no debe truncarse en silencio.
  const fontPrim = primarios.length ? Math.min(6, Math.max(4.2, Math.min(
    ...primarios.map((nodo, i) => fontAjustadaCaja(doc, nodo.texto, anchosPrim[i], BOX_H - (areaTag(nodo) ? AREA_TAG_H : 0)))
  ))) : 6

  // Nodo raíz (Problema central / Objetivo central) — no una caja del mismo
  // tamaño que las demás, sino una barra que cubre el ANCHO TOTAL que ocupan
  // las filas de Efectos/Causas (o Fines/Medios), la más ancha de las dos.
  // (totalSuperior ya se calculó arriba, junto con la caja "general".)
  const raizW = Math.max(totalSuperior, anchoTotalPrim)
  const raizX = (W - raizW) / 2, yRaiz = ySup + BOX_H + GAP_TIER
  drawCaja(doc, raizX, yRaiz, raizW, BOX_H, raiz.texto, { destacado: true, areaTag: areaTag(raiz) })
  filaSup.forEach(({ x, w }) => drawConector(doc, x + w / 2, ySup + BOX_H, raizX + raizW / 2, yRaiz))

  const yPrim = yRaiz + BOX_H + GAP_TIER
  filaPrim.forEach(({ nodo, x, w }) => {
    drawCaja(doc, x, yPrim, w, BOX_H, nodo.texto, { fontSize: fontPrim, areaTag: areaTag(nodo) })
    drawConector(doc, raizX + raizW / 2, yRaiz + BOX_H, x + w / 2, yPrim)
  })

  // Fila secundaria (sub-causas/sub-medios), agrupada bajo su padre primario.
  // Cada Causa/Medio tiene un "carril" exclusivo (su propio ancho, ya
  // proporcional a su número de hijos, + medio GAP_X a cada lado) para que
  // sus hijos NUNCA invadan el carril de al lado — y como el carril ahora es
  // más ancho para el grupo con más hijos, esas cajas también salen más
  // grandes en vez de todas iguales. La fuente se encoge de forma uniforme
  // en toda la fila (no caja por caja) hasta que el grupo más apretado deje
  // de truncarse, para que se vea consistente.
  const ySec = yPrim + BOX_H + GAP_SEC
  const gruposSecundarios = filaPrim.map(({ nodo: primario, x: xPrim, w: wPrim }) => {
    const hijos = hijosDe(primario)
    if (!hijos.length) return null
    const carrilW = wPrim + GAP_X
    const hijoW = Math.max(2, (carrilW - GAP_X * (hijos.length - 1)) / hijos.length)
    const anchoGrupo = hijoW * hijos.length + GAP_X * (hijos.length - 1)
    const inicioX = xPrim + wPrim / 2 - anchoGrupo / 2
    return {
      xPrim, wPrim,
      cajas: hijos.map((hijo, i) => ({ hijo, x: inicioX + i * (hijoW + GAP_X), w: hijoW })),
    }
  }).filter(Boolean)

  if (gruposSecundarios.length) {
    const fontSec = Math.min(6, Math.max(4.2, Math.min(
      ...gruposSecundarios.flatMap(g => g.cajas.map(({ hijo, w }) =>
        fontAjustadaCaja(doc, hijo.texto, w, BOX_H - (areaTag(hijo) ? AREA_TAG_H : 0))))
    )))
    gruposSecundarios.forEach(({ xPrim, wPrim, cajas }) => {
      cajas.forEach(({ hijo, x, w }) => {
        drawCaja(doc, x, ySec, w, BOX_H, hijo.texto, { fontSize: fontSec, areaTag: areaTag(hijo) })
        drawConector(doc, xPrim + wPrim / 2, yPrim + BOX_H, x + w / 2, ySec)
      })
    })
  }

  // Etiquetas de fila (Efectos/Problema/Causas o Fines/Objetivo/Medios), muy
  // cerca del borde de página dado el margen angosto de esta hoja — centradas
  // a mano sobre el nivel que les corresponde: no se usa el align:'center' de
  // jsPDF combinado con angle porque su interacción no es confiable; se
  // calcula el ancho real del texto y se desplaza el punto de anclaje esa
  // misma cantidad antes de rotar, así el centro del texto cae exactamente
  // sobre el centro vertical de su fila de cajas.
  const xEtiqueta = MARGEN_ARBOL / 2
  // A pedido de Hugo: sin sufijo "DIRECTOS" — la fila de Fines/Efectos
  // conserva siempre su etiqueta simple, exista o no el nivel "general".
  etiquetaFilaVertical(doc, tipoConfig.labelSuperior, xEtiqueta, ySup + BOX_H / 2)
  if (general) etiquetaFilaVertical(doc, tipoConfig.labelSuperiorGeneral, xEtiqueta, yGeneral + BOX_H / 2)
  etiquetaFilaVertical(doc, tipoConfig.labelRaiz, xEtiqueta, yRaiz + BOX_H / 2)
  etiquetaFilaVertical(doc, tipoConfig.labelPrimario, xEtiqueta, yPrim + BOX_H / 2)

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// Alto que necesita una caja de contenido variable (lista de actividades, o
// la alternativa combinada) para no truncar texto — replica la misma
// relación fuente/interlineado que usa drawCaja internamente, para que el
// número de líneas medido aquí coincida con el que drawCaja va a dibujar.
function alturaCajaDinamica(doc, texto, w, { destacado, fontSize } = {}) {
  const fs = fontSize ?? (destacado ? 6.6 : 6)
  doc.setFont('helvetica', destacado ? 'bold' : 'normal')
  doc.setFontSize(fs)
  const lineas = doc.splitTextToSize(texto || '—', w - 3)
  return Math.max(BOX_H, lineas.length * fs * RATIO_LINEA + 3)
}

// Numeración consecutiva de Medios (Componentes) y sus Actividades — 1, 2,
// 3... para los Medios de primer nivel; 1.1, 1.2... para las actividades que
// cuelgan del Medio 1, 2.1, 2.2... para las del Medio 2, etc. Compartido
// entre Acciones y Alternativas para que la numeración sea consistente.
export function numerarComponentesActividades(datos) {
  const medios = datos.medios || []
  return medios.map((medio, i) => {
    const numero = i + 1
    const actividades = (datos.arbolObjetivos || [])
      .filter(n => n.padre_id === medio.id)
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
      .map((actividad, j) => ({ actividad, numero: `${numero}.${j + 1}` }))
    return { medio, numero, actividades }
  })
}

// ── PP-FM-08: Acciones — árbol Objetivo → Medios/Componentes → Actividades ──
// Cada Medio de primer nivel del Árbol de Objetivos es un cuadro; debajo, un
// único cuadro agrupa TODAS las actividades que cuelgan de ese Medio (no un
// cuadro por actividad). Un Medio sin actividades capturadas igual dibuja su
// cuadro (vacío/placeholder) para que quede visible que falta capturarlas —
// todo Medio debe tener al menos una actividad según el lineamiento.
export function drawAcciones(doc, datos) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'ACCIONES', 'PP-FM-08-00', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const grupos = numerarComponentesActividades(datos)
  if (!grupos.length) {
    doc.setFontSize(8); setColor(doc, GRIS)
    doc.text('Sin Árbol de Objetivos capturado todavía para este programa/año.', ML, y + 10)
    drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
    return
  }
  const objetivo = (datos.arbolObjetivos || []).find(n => n.tipo === 'OBJETIVO' && !n.padre_id)

  const boxW = anchoCajaParaFila(grupos.length, W)
  const anchoTotal = n => n * boxW + GAP_X * (n - 1)
  const objW = anchoTotal(grupos.length)
  const filaMedios = layoutRow(grupos, W, boxW)
  const textosMedio = filaMedios.map(({ nodo: g }) => `${g.numero}. ${g.medio.texto}`)

  // Alto de cada nivel según su propio contenido (antes fijo a BOX_H) — así
  // el tamaño de cada cuadro es proporcional a lo que contiene, en vez de
  // cajas todas iguales con texto apretado o con hueco de sobra.
  const hObj = alturaCajaDinamica(doc, objetivo?.texto, objW, { destacado: true })
  const hMedios = Math.max(...filaMedios.map(({ w }, i) => alturaCajaDinamica(doc, textosMedio[i], w)))
  const cajasAct = filaMedios.map(({ nodo: g, x, w }) => {
    const texto = g.actividades.length
      ? g.actividades.map(a => `${a.numero} ${a.actividad.texto}`).join('\n')
      : '— sin actividades capturadas —'
    return { x, w, texto, h: alturaCajaDinamica(doc, texto, w) }
  })
  const hAct = Math.max(...cajasAct.map(c => c.h))

  // Reparto vertical proporcional del espacio disponible entre los datos del
  // programa y las firmas — antes los 3 niveles quedaban pegados arriba con
  // separación fija (14mm) sin importar cuánto espacio sobraba abajo, lo que
  // dejaba el diagrama descentrado y a veces las etiquetas rotadas de un
  // nivel se empalmaban con las del vecino.
  const yTopDiagrama = y + 4
  const yBottomLimite = H - FIRMAS_MARGEN_INF - 6
  const disponible = Math.max(0, yBottomLimite - yTopDiagrama)
  const GAP_BASE = 14
  const extra = Math.max(0, disponible - (hObj + hMedios + hAct) - GAP_BASE * 2)
  const topPad = extra * 0.3
  const gap = GAP_BASE + extra * 0.35

  const yObj = yTopDiagrama + topPad
  const yMedios = yObj + hObj + gap
  const yAct = yMedios + hMedios + gap

  const objX = (W - objW) / 2
  drawCaja(doc, objX, yObj, objW, hObj, objetivo?.texto, { destacado: true })

  filaMedios.forEach(({ x, w }, i) => {
    drawCaja(doc, x, yMedios, w, hMedios, textosMedio[i])
    drawConector(doc, objX + objW / 2, yObj + hObj, x + w / 2, yMedios)
  })

  cajasAct.forEach(({ x, w, texto }, i) => {
    drawCaja(doc, x, yAct, w, hAct, texto)
    drawConector(doc, filaMedios[i].x + filaMedios[i].w / 2, yMedios + hMedios, x + w / 2, yAct)
  })

  etiquetaFilaVertical(doc, 'OBJETIVO', 6, yObj + hObj / 2, hObj + gap)
  etiquetaFilaVertical(doc, 'MEDIOS / ENTREGABLES', 6, yMedios + hMedios / 2, hMedios + gap)
  etiquetaFilaVertical(doc, 'ACTIVIDADES', 6, yAct + hAct / 2, hAct + gap)

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// ── PP-FM-09: Alternativas — cada Actividad arriba, todas conectadas a un ──
// único cuadro abajo que las concatena separadas por "+ " (la alternativa
// combinada), igual patrón que Efectos/Fines → Problema/Objetivo central del
// Árbol, solo que aquí la agrupación queda abajo en vez de arriba.
export function drawAlternativas(doc, datos) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'ALTERNATIVAS', 'PP-FM-09-00', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const grupos = numerarComponentesActividades(datos)
  const actividades = grupos.flatMap(g => g.actividades) // [{ actividad, numero: "N.M" }]

  if (!actividades.length) {
    doc.setFontSize(8); setColor(doc, GRIS)
    doc.text('Sin actividades capturadas todavía en el Árbol de Objetivos.', ML, y + 10)
    drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
    return
  }

  // Con muchas actividades (hasta 18 reales) una sola fila deja cajas de
  // ~13mm de ancho — el texto entero SÍ cabe (auto-fit de fuente + alto
  // dinámico ya lo garantizan), pero queda ilegible: 10-12 renglones de 1-2
  // palabras que a simple vista se ven "cortadas". Repartir en 2 filas
  // cuando hay más de FILA_MAX_ACT actividades duplica el ancho de cada
  // caja sin perder ningún carácter.
  const FILA_MAX_ACT = 9
  const filas = actividades.length > FILA_MAX_ACT
    ? [actividades.slice(0, Math.ceil(actividades.length / 2)), actividades.slice(Math.ceil(actividades.length / 2))]
    : [actividades]
  const nMax = Math.max(...filas.map(f => f.length))
  const boxW = anchoCajaParaFila(nMax, W)
  const filasLayout = filas.map(f => layoutRow(f, W, boxW))
  const textosPorFila = filasLayout.map(fila => fila.map(({ nodo: a }) => `${a.numero} ${a.actividad.texto}`))
  // Con muchas actividades el ancho de columna puede quedar angosto — se
  // encoge la fuente de forma uniforme en TODAS las filas (hasta un tope
  // razonable de alto) en vez de dejar que las cajas crezcan sin límite o
  // que el texto se desborde del cuadro.
  const fontAct = Math.min(6, Math.max(4.2, Math.min(
    ...filasLayout.flatMap((fila, fi) => fila.map(({ w }, i) => fontAjustadaCaja(doc, textosPorFila[fi][i], w, 45)))
  )))
  const hAct = Math.max(
    ...filasLayout.flatMap((fila, fi) => fila.map(({ w }, i) => alturaCajaDinamica(doc, textosPorFila[fi][i], w, { fontSize: fontAct })))
  )
  const ROW_GAP_ACT = 5
  const hActTotal = filas.length * hAct + (filas.length - 1) * ROW_GAP_ACT

  const anchoTotal = n => n * boxW + GAP_X * (n - 1)
  const altW = anchoTotal(nMax)
  // Cada actividad en su propio renglón; entre una y la siguiente, un
  // renglón aparte solo con "+" (no pegado al texto de la actividad).
  const textoAlt = actividades.map(a => `${a.numero} ${a.actividad.texto}`).join('\n+\n')

  const yTopDiagrama = y + 4
  const yBottomLimite = H - FIRMAS_MARGEN_INF - 6
  const disponible = Math.max(0, yBottomLimite - yTopDiagrama)
  const GAP_BASE = 14

  // El cuadro combinado se ajusta al espacio que en verdad queda debajo de
  // la(s) fila(s) de actividades — antes se medía a fuente fija (6.6pt) sin
  // tope, así que con muchas actividades (hasta 18, cada una en su propio
  // renglón) el cuadro creía necesitar más alto del que quedaba disponible
  // y terminaba invadiendo el área de firmas. Se encoge la fuente hasta que
  // quepa en el espacio real; si ni así cabe todo, se limita estrictamente a
  // `maxAltH` (drawCaja trunca antes de desbordar, nunca choca con firmas).
  const maxAltH = Math.max(BOX_H, disponible - hActTotal - GAP_BASE)
  const fontAlt = fontAjustadaCaja(doc, textoAlt, altW, maxAltH, { fontMax: 6.6, fontMin: 4.2, destacado: true })
  const altH = Math.min(maxAltH, alturaCajaDinamica(doc, textoAlt, altW, { fontSize: fontAlt }))

  const extra = Math.max(0, disponible - (hActTotal + altH) - GAP_BASE)
  const topPad = extra * 0.3
  const gap = GAP_BASE + extra * 0.5

  const yActBase = yTopDiagrama + topPad
  const yActFila = i => yActBase + i * (hAct + ROW_GAP_ACT)
  const yAlt = yActBase + hActTotal + gap
  const altX = (W - altW) / 2

  // Orden de dibujo: conectores de las filas superiores primero (para que su
  // tramo final quede oculto detrás de las cajas de la fila siguiente, en
  // vez de cruzar por encima de su texto), luego todas las cajas por fila,
  // y al final el cuadro combinado con los conectores de la última fila.
  for (let fi = 0; fi < filasLayout.length - 1; fi++) {
    filasLayout[fi].forEach(({ x, w }) => drawConector(doc, x + w / 2, yActFila(fi) + hAct, altX + altW / 2, yAlt))
  }
  filasLayout.forEach((fila, fi) => {
    fila.forEach(({ x, w }, i) => drawCaja(doc, x, yActFila(fi), w, hAct, textosPorFila[fi][i], { fontSize: fontAct }))
  })
  drawCaja(doc, altX, yAlt, altW, altH, textoAlt, { destacado: true, fontSize: fontAlt })
  const ultimaFila = filasLayout[filasLayout.length - 1]
  ultimaFila.forEach(({ x, w }) => drawConector(doc, x + w / 2, yActFila(filasLayout.length - 1) + hAct, altX + altW / 2, yAlt))

  etiquetaFilaVertical(doc, 'ACTIVIDADES', 6, yActBase + hActTotal / 2, hActTotal + gap)
  etiquetaFilaVertical(doc, 'ALTERNATIVAS', 6, yAlt + altH / 2, altH + gap)

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}

// ── Texto de celda de MIR/POA ─────────────────────────────────────────────────
// Lo capturado llega con saltos de línea pegados de Word/Excel: renglones en
// blanco repetidos (una celda con ~60 hacía que una sola fila ocupara la hoja
// entera) y cortes a media oración ("no se ve\nafectada\npor factores...").
// Se quitan los renglones vacíos y se unen los cortes que no terminan en
// puntuación cuando el renglón siguiente sigue en minúscula; las listas
// (renglones que cierran con punto o empiezan en mayúscula/número) se respetan.
export function textoCelda(valor, vacio = '—') {
  if (valor == null) return vacio
  const lineas = String(valor).replace(/\r\n?/g, '\n').split('\n')
    .map(l => l.replace(/[ \t ]+/g, ' ').trim())
    .filter(Boolean)
  if (!lineas.length) return vacio
  return lineas.reduce((acc, l) => {
    const prev = acc[acc.length - 1]
    if (prev !== undefined && !/[.;:!?)]$/.test(prev) && /^[a-záéíóúñü(]/.test(l)) acc[acc.length - 1] = `${prev} ${l}`
    else acc.push(l)
    return acc
  }, []).join('\n')
}

// ── Tabla que desborda de hoja + firmas al pie de la última ──────────────────
// Antes se reservaba el hueco de las firmas (TABLA_MARGEN_INF) en TODAS las
// hojas de la tabla, aunque las firmas solo van en la última: cada hoja
// intermedia quedaba con ~4 cm en blanco abajo y la tabla se iba a una hoja
// más de la necesaria (a veces con solo 1-2 renglones). Ahora se ensaya la
// tabla en un documento de prueba con margen normal: si en la última hoja
// queda lugar para las firmas, se dibuja así; si no, se usa el margen
// reservado de siempre para que la última fila no se encime con las firmas.
const TABLA_MARGEN_INF_SIN_FIRMAS = 14
const TABLA_MARGEN_SUP_CONTINUACION = 14
function autoTablaConFirmas(doc, opciones) {
  const { width: W, height: H } = doc.internal.pageSize
  const orientation = W > H ? 'landscape' : 'portrait'
  const margenCorto = { ...opciones.margin, top: TABLA_MARGEN_SUP_CONTINUACION, bottom: TABLA_MARGEN_INF_SIN_FIRMAS }
  const prueba = new jsPDF({ orientation, unit: 'mm', format: [W, H] })
  autoTable(prueba, { ...opciones, margin: margenCorto })
  const cabenFirmas = prueba.lastAutoTable.finalY <= H - TABLA_MARGEN_INF
  autoTable(doc, {
    ...opciones,
    margin: cabenFirmas ? margenCorto : { ...margenCorto, bottom: TABLA_MARGEN_INF },
  })
}

// ── PP-FM-0E: Matriz de Riesgos y MIR ─────────────────────────────────────────
// `opts` (acuse por área): `folio` sustituye la clave del formato en el banner
// y `firmas(doc, y)` a las 4 firmas del programa.
export function drawMatrizMIR(doc, datos, opts = {}) {
  const H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'MATRIZ DE INDICADORES Y RIESGOS (MIR)', opts.folio || 'PP-FM-0E-01', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const niveles = datos.mirNiveles || []
  autoTablaConFirmas(doc, {
    startY: y, margin: { left: ML, right: ML },
    head: [['Nivel', 'Resumen narrativo (Objetivo)', 'Indicador', 'Tipo / Dim. / Sentido', 'Supuestos / Riesgo', 'Medios de verificación']],
    body: niveles.map(n => [
      etiquetaNivelMIR(n),
      textoCelda(n.resumen_narrativo),
      textoCelda(n.indicador?.nombre, '— sin vincular —'),
      [n.indicador?.tipo_indicador, n.indicador?.dimension, n.indicador?.sentido].filter(Boolean).join(' / ') || '—',
      textoCelda(n.supuestos),
      textoCelda(n.medios_verificacion),
    ]),
    theme: 'grid',
    // Un renglón no se parte entre hojas (antes podía quedar una sola palabra
    // del renglón en la hoja siguiente).
    rowPageBreak: 'avoid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: 7, halign: 'center', valign: 'middle' },
    styles: { fontSize: 6.5, cellPadding: 1.5 },
    // Anchos fijos: con anchos automáticos la columna con el texto más largo
    // (Supuestos) se comía el ancho y dejaba Indicador o Medios en ~15 mm,
    // con filas altísimas de 1-2 palabras por renglón. Medios toma el resto.
    columnStyles: {
      0: { cellWidth: 20, fontStyle: 'bold' },
      1: { cellWidth: 35 },
      2: { cellWidth: 33 },
      3: { cellWidth: 19, halign: 'center' },
      4: { cellWidth: 41 },
    },
  })

  ;(opts.firmas || ((d, yy) => drawFirmasMML(d, datos, yy)))(doc, H - FIRMAS_MARGEN_INF)
}

// ── PP-FM-0F: Cronograma de Metas (POA) ──────────────────────────────────────
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

export function drawCronogramaMetas(doc, datos, opts = {}) {
  const H = doc.internal.pageSize.height
  let y = drawEncabezado(doc, 'CRONOGRAMA DE METAS (POA)', opts.folio || 'PP-FM-0F-01', subtituloAnteproyecto(datos.anio))
  y = drawDatosPrograma(doc, datos, y)

  const niveles = (datos.mirNiveles || []).filter(n => n.indicador_id)
  autoTablaConFirmas(doc, {
    startY: y, margin: { left: ML, right: ML },
    head: [['Nivel', 'Meta (verbos en infinitivo)', 'Área responsable', ...MESES, 'Anual']],
    body: niveles.map(n => [
      etiquetaNivelMIR(n),
      textoCelda(n.indicador?.nombre),
      textoCelda(n.areaResponsableNombre),
      ...MESES.map((_, i) => n.metas?.[i + 1] ?? '0'),
      n.metas?.[0] ?? '0',
    ]),
    theme: 'grid',
    // Un renglón no se parte entre hojas (antes podía quedar una sola palabra
    // del renglón en la hoja siguiente).
    rowPageBreak: 'avoid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: 6.5, halign: 'center' },
    styles: { fontSize: 6, cellPadding: 1, halign: 'center' },
    columnStyles: { 0: { cellWidth: 16, halign: 'left' }, 1: { cellWidth: 34, halign: 'left' }, 2: { cellWidth: 24, halign: 'left' } },
  })

  ;(opts.firmas || ((d, yy) => drawFirmasMML(d, datos, yy)))(doc, H - FIRMAS_MARGEN_INF)
}

// ── Fichas de indicador (una por nivel MIR vinculado a un indicador) ─────────
// 4 apartados del formato oficial, con los mismos helpers de barra/casilla/
// tabla que la Ficha de Proyecto para que las dos se vean del mismo documento.
export function drawFichaIndicador(doc, datos, nivel, anio) {
  const W = doc.internal.pageSize.width, H = doc.internal.pageSize.height
  const usable = W - ML * 2
  let y = drawEncabezado(doc, 'FICHA DE INDICADOR DE RESULTADOS', null, subtituloAnteproyecto(anio))
  const f = resolverFichaIndicador(datos, nivel, anio)

  // 1. Tipo de Indicador ──────────────────────────────────────────────────
  y = drawApartadoFicha(doc, 1, 'Tipo de Indicador', y, W)
  y += drawCasillasFicha(doc, f.tiposIndicador, ML, y, usable)

  // 2. Datos de Identificación ────────────────────────────────────────────
  y = drawApartadoFicha(doc, 2, 'Datos de Identificación', y, W)
  y = tablaFicha(doc, y, f.identificacion.map(r => [r.label, r.valor]), { anchoLabel: 52 })

  // 3. Estructura del Indicador ───────────────────────────────────────────
  y = drawApartadoFicha(doc, 3, 'Estructura del Indicador', y, W)
  y = tablaFicha(doc, y, [
    ['Nombre', f.estructura.nombre],
    ['Fórmula de cálculo', f.estructura.formula],
  ], { anchoLabel: 52 })
  y = subApartadoCasillas(doc, 'Nivel de Indicador (MIR)', f.estructura.nivelesMIR, y, usable)
  y = subApartadoCasillas(doc, 'Sentido o Comportamiento del Indicador', f.estructura.sentidos, y, usable)

  // 4. Meta del Indicador ─────────────────────────────────────────────────
  y = drawApartadoFicha(doc, 4, 'Meta del Indicador', y, W)
  autoTable(doc, {
    startY: y, margin: { left: ML, right: ML, bottom: TABLA_MARGEN_INF },
    head: [['Variables', 'Unidad de Medida', 'Alcanzada', `Meta ${anio}`]],
    body: [
      ...(f.variables.length
        ? f.variables.map(v => [v.etiqueta, v.unidad, numeroTexto(v.alcanzada), numeroTexto(v.meta)])
        : [['— sin variables capturadas —', '—', '—', '—']]),
      // Resultado del Indicador: numerador ÷ denominador × 100, no la suma de
      // la columna (así lo definió Hugo).
      ['Resultado del Indicador', '',
        resultadoTexto(f.resultado.alcanzada, f.resultado.esPorcentaje),
        resultadoTexto(f.resultado.meta, f.resultado.esPorcentaje)],
    ],
    theme: 'grid',
    headStyles: { fillColor: GUINDA, textColor: BLANCO, fontSize: FICHA_FS, halign: 'center' },
    styles: { fontSize: FICHA_FS, cellPadding: 1.2, lineColor: [205, 205, 205], lineWidth: 0.15, textColor: [25, 25, 25] },
    columnStyles: {
      1: { cellWidth: 32, halign: 'center' },
      2: { cellWidth: 26, halign: 'right' },
      3: { cellWidth: 26, halign: 'right' },
    },
    didParseCell(d) {
      if (d.section === 'body' && d.row.index === Math.max(f.variables.length, 1)) {
        d.cell.styles.fontStyle = 'bold'; d.cell.styles.fillColor = DORADO
      }
    },
  })
  y = doc.lastAutoTable.finalY + 2

  y = tablaFicha(doc, y, [['Interpretación', f.interpretacion]], { anchoLabel: 52 })
  y = subApartadoCasillas(doc, 'Dimensión que atiende', f.dimensiones, y, usable)
  y = subApartadoCasillas(doc, 'Frecuencia de Medición', f.frecuencias, y, usable)
  tablaFicha(doc, y, [['Fuente de información', f.fuenteInformacion]], { anchoLabel: 52 })

  drawFirmasMML(doc, datos, H - FIRMAS_MARGEN_INF)
}
