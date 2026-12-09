import { jsPDF } from 'jspdf'
import { PMD_EJE_MAP, ANEXO_PRESENTACION, RETOS_EJE, VARIANTES_NOMBRES, TEMAS_PORTADA, CABILDO_SIN_MONTO } from './informeGobiernoContenido.js'
import { prepararRecursos } from './informePDF/recursos.js'
import { satelitesEje, satelitesTemas } from './informePDF/pictogramasSvg.js'
import { pesos, accionConFormato, conPorcentajes, conMontos } from './informePDF/formato.js'
import { revisarContinuidad } from './informeContinuidad.js'
import { proyectarIndicador, resumenGrupo } from './informeProyeccion.js'
import { esCabildo, integrantesConFicha, fichaCabildo, faltantesCabildo, pendientesCabildo, integracionCabildo } from './informeCabildo.js'
import {
  portadaPrincipal, paginaLegal, indice, presentacion, ejeSinLogros, mensajePresidente, accionesCabildo, gabinete,
  presentacionAnexo, resumenEjecutivo, notaMetodologica, colofon, contraportada, portadaEje, resultadosEje, logrosEje, diezLogros, logrosDelAnio, MAX_LOGROS_INFORME, pies, datosEje,
  ingresosPropios, resumenInversion, opcionesInforme, pendientesCaptura, revisarMaquetacion, agendaTercerAnio, resolverReferencias, bloquesDe,
} from './informePDF/paginas.js'

// Colores de eje propios del Informe: el azul del Eje 5 y el naranja de
// Municipio Solidario se sustituyen solo en el PDF (en SIMA siguen los de `ejes`).
// El Eje transversal A deja el verde (casi igual al del Eje 2) por un oliva.
const COLOR_INFORME = { E5: '#00695C', MS: '#6D4C41', TA: '#6F7D1C' }
const conColor = filas => filas.map(e => COLOR_INFORME[e.codigo] ? { ...e, color_hex: COLOR_INFORME[e.codigo] } : e)

// Texto del corte de los indicadores: último día del mes de corte.
function textoCorte(corte) {
  const f = corte ? new Date(corte.anio, corte.mes, 0) : new Date()
  return { anio: f.getFullYear(), largo: f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) }
}

// ══════════════════════════════════════════════════════════════════════════
// GENERAR INFORME DE GOBIERNO
// ══════════════════════════════════════════════════════════════════════════
// ejes, indicadoresPorEje: indicadores acumulados al corte del Informe
//                    (indicadoresAlCorte en informeIndicadores.js)
// pmdProgramas:      filas de v_comparativo_pmd, al mismo corte (programasAlCorte)
// corte:             { anio, mes } del acumulado de los indicadores
// versionFinal:      único parámetro de versión. Sin él (borrador), cada página
//                    lleva la marca de agua «Borrador», los marcadores entre
//                    corchetes van resaltados y el anexo incluye «Pendientes
//                    de captura». Con él no sale nada de eso, y el Informe no
//                    se genera mientras queden marcadores por capturar.
// borrador:          forma anterior del mismo parámetro (= !versionFinal)
// acciones:          filas de v_informe_acciones con incluir_en_informe
// catalogo:          filas de `ejes` (descripción de cada eje para su portada)
// fotosPorAccion:    Map accion_id → [{ orden, bmp }] (fase_informe_02)
// bloques:           filas de informe_bloques con eje_codigo (fase_informe_06)
// textosEje:         { código de eje: { entradilla, cierre } }
// progDe:            { indicador_id: programa_pmd_id }, para la portada del eje
// fichasCabildo:     filas de informe_cabildo_fichas (fase_informe_08)
export async function generarInformeGobierno({
  ejes: ejesBase, indicadoresPorEje, pmdProgramas, acciones: accionesBase = [], catalogo: catalogoBase = [], fotosPorAccion = new Map(), corte, versionFinal, borrador: borradorPedido = false, metasAgenda = {},
  bloques: bloquesBase = [], textosEje: textosBase = {}, progDe = {}, fichasCabildo: fichasBase = [], alAvance,
}) {
  // Avisa en qué parte va (`alAvance(texto)`) y cede el turno al navegador
  // para que la pantalla lo muestre: el armado del PDF tarda minutos.
  const paso = async texto => { alAvance?.(texto); await new Promise(r => setTimeout(r, 0)) }
  const borrador = versionFinal == null ? borradorPedido : !versionFinal
  // Mismo formato de porcentajes en todo lo capturado.
  const bloques = conPorcentajes(bloquesBase), textosEje = conPorcentajes(textosBase), fichasCabildo = conMontos(conPorcentajes(fichasBase))
  const ejes = conColor(ejesBase), catalogo = conColor(catalogoBase)
  // Montos con signo de peso y el mismo formato en todo el documento.
  // Las acciones de la Sindicatura, las regidurías y las presidencias de
  // comunidad no son logros de eje: van en «Acciones del H. Cabildo», una
  // página por integrante.
  const todas = accionesBase.map(accionConFormato)
  const acciones = todas.filter(a => !esCabildo(a))
  const delCabildo = integrantesConFicha(todas, fichasCabildo)
  // La versión final no se publica con logros fuera de un bloque narrativo: en
  // el borrador salen al final de su eje, bajo «Sin clasificar».
  const idsBloque = new Set(bloques.filter(b => b.activo !== false).map(b => b.id))
  const sinBloque = acciones.filter(a => !idsBloque.has(a.bloque_id))
  // Ninguna foto puede faltar en la versión final: si alguna no bajó (red),
  // se detiene en lugar de publicar páginas incompletas (decisión del 8 dic 2026).
  const fotosOmitidas = fotosPorAccion?.omitidas || []
  if (!borrador && fotosOmitidas.length) {
    const ids = [...new Set(fotosOmitidas.map(f => f.accion_id))]
    throw new Error(`No se pudieron descargar ${fotosOmitidas.length} fotografía(s) (acciones ${ids.slice(0, 10).map(i => `#${i}`).join(', ')}${ids.length > 10 ? '…' : ''}). Revisa la conexión y vuelve a generar la versión final.`)
  }
  if (!borrador && sinBloque.length) {
    throw new Error(`Hay ${sinBloque.length} logro(s) sin bloque narrativo (${sinBloque.slice(0, 8).map(a => `#${a.id}`).join(', ')}${sinBloque.length > 8 ? '…' : ''}). Asígnalos antes de generar la versión final.`)
  }
  // Las páginas del Cabildo tampoco se publican con textos entre corchetes o
  // montos sin capturar. Quien no tiene acciones aparece en la integración
  // sin página propia; en el borrador se anota en «Pendientes de captura».
  const faltanCabildo = delCabildo.length ? faltantesCabildo(delCabildo) : []
  if (!borrador && delCabildo.length) {
    const pend = pendientesCabildo(delCabildo)
    if (pend.length) throw new Error(`«Acciones del H. Cabildo» tiene ${pend.length} pendiente(s): ${pend.slice(0, 8).join('; ')}${pend.length > 8 ? '…' : ''}.`)
  }
  // Retos y pendientes: los textos aprobados citan los indicadores en riesgo o
  // crítico del anexo. Si ya no coinciden (evaluables o claves), el borrador lo
  // anota y la versión final se detiene hasta revisar el texto.
  const desfaseRetos = Object.entries(RETOS_EJE).flatMap(([cod, r]) => {
    const inds = indicadoresPorEje[cod] || []
    const ev = inds.filter(i => i.pct_cumplimiento != null).length
    const enRiesgo = inds.filter(i => /RIESGO|CR[IÍ]TICO/.test(i.semaforo || '')).map(i => i.clave).sort()
    const citadas = r.items.map(([c]) => c).sort()
    return ev !== r.evaluables || enRiesgo.join() !== citadas.join()
      ? [`${cod}: el anexo tiene ${ev} evaluables y ${enRiesgo.length} en riesgo o crítico (${enRiesgo.join(', ') || 'ninguno'}); el texto cita ${r.evaluables} y ${citadas.length}`] : []
  })
  if (!borrador && desfaseRetos.length) throw new Error(`«Retos y pendientes» ya no coincide con el anexo: ${desfaseRetos.join('; ')}.`)
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter', compress: true })
  const imgs = await prepararRecursos(doc)
  // ?debugLayout=1 dibuja el contorno de cada logro (rojo) y el espacio libre
  // al pie (azul). El registro de la maquetación se revisa siempre.
  const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debugLayout') === '1'
  // refs/logros/pagEje: referencias cruzadas entre ejes, que se completan con
  // su número de página cuando ya está todo maquetado.
  const ctx = { imgs, portadas: new Set(), lay: { rects: [], paginas: [] }, pendientes: [], refs: [], logros: [], pagEje: {}, pagAgenda: null }
  const corteTexto = textoCorte(corte)
  doc.setProperties({
    title: 'Segundo Informe de Gobierno · Apizaco', subject: `Logros del periodo e indicadores con corte al ${corteTexto.largo}`,
    author: 'H. Ayuntamiento de Apizaco, Tlaxcala', creator: 'SIMA · Sistema de Información Municipal de Avance',
    keywords: 'Informe de Gobierno, Apizaco, Tlaxcala, Ayuntamiento 2024-2027, rendición de cuentas, Plan Municipal de Desarrollo, indicadores de desempeño, MIR',
  })
  doc.setLanguage('es-MX')
  // El lector muestra el título del documento, no el nombre del archivo.
  doc.viewerPreferences?.({ DisplayDocTitle: true })

  await portadaPrincipal(doc, ctx)
  // Desde aquí ya se resaltan los marcadores del borrador.
  opcionesInforme({ borrador, debug })
  paginaLegal(doc, ctx, { corteLargo: corteTexto.largo, nLogros: accionesBase.filter(a => !esCabildo(a)).length })
  doc.addPage('letter', 'portrait') // el índice se escribe al final
  const pagIndice = doc.getNumberOfPages()

  // El Informe destaca logros: abre con los logros del año, cada eje cuenta
  // los suyos y el avance de los indicadores va completo al anexo estadístico.
  const datos = Object.fromEntries(ejes.map(e => [e.codigo, datosEje(e, catalogo.find(c => c.codigo === e.codigo))]))
  const ordenEje = Object.fromEntries(ejes.map((e, i) => [e.codigo, i]))
  // Solo se remite a ejes que tienen capítulo de logros.
  const conLogros = new Set(acciones.map(a => a.eje_codigo))
  opcionesInforme({ borrador, debug, refEjes: Object.fromEntries(ejes.filter(e => conLogros.has(e.codigo)).map(e => [e.codigo, datos[e.codigo].corto])) })

  const entradas = []
  await paso('Armando el PDF: páginas iniciales…')
  entradas.push({ label: 'Presentación', page: presentacion(doc, ctx, catalogo) })
  entradas.push({ label: 'Mensaje del Presidente Municipal', page: mensajePresidente(doc, ctx) })
  const logros = logrosDelAnio(acciones, ordenEje)
  // Los diez logros se eligen a mano: con más marcados se cortaría por orden de
  // eje, sin criterio; con menos, la página sale incompleta. Se avisa.
  const marcados = acciones.filter(a => a.destacado_informe).length
  desfaseRetos.forEach(t => ctx.pendientes.push({ pag: '—', eje: '', logro: 'Retos y pendientes', campo: 'Cotejo con el anexo', marca: t }))
  if (marcados !== MAX_LOGROS_INFORME) ctx.pendientes.push({ pag: '—', eje: '', logro: 'El segundo año en diez logros', campo: 'Logros marcados', marca: `Hay ${marcados} logros marcados para los diez logros; deben ser ${MAX_LOGROS_INFORME}.` })
  if (logros.length) {
    const pag = await diezLogros(doc, ctx, logros, datos)
    entradas.push({ label: ctx.tituloLogros, page: pag })
  }
  // Junto a los diez logros, la inversión del año por eje (lo mismo que suman
  // los pies de las portadas; el Cabildo va aparte).
  const filasInversion = ejes.map(e => {
    const accs = acciones.filter(a => a.eje_codigo === e.codigo)
    const con = accs.filter(a => Number(a.monto) > 0)
    return { d: datos[e.codigo], logros: accs.length, conInversion: con.length, monto: con.reduce((t, a) => t + Number(a.monto), 0) }
  }).filter(f => f.logros)
  entradas.push({ label: 'La inversión del año por eje', page: resumenInversion(doc, ctx, filasInversion) })
  // Fondo de financiamiento: opcional, pero el borrador lista quién no lo tiene.
  const sinFondo = acciones.filter(a => Number(a.monto) > 0 && !String(a.fuente_financiamiento || '').trim())
  if (sinFondo.length) ctx.pendientes.push({ pag: '—', eje: '', logro: 'Fondo de financiamiento', campo: 'Logros con inversión', marca: `${sinFondo.length} logros con inversión sin fondo de financiamiento: ${sinFondo.map(a => '#' + a.id).join(', ')}.` })
  // Catálogo de nombres (fase 3): el borrador lista los textos que usan una
  // variante de un área, programa o lugar, con la forma correcta.
  todas.forEach(x => {
    const tx = [x.accion, x.descripcion, x.lugar, x.pie_foto, x.cabildo_titulo, x.diagrama && JSON.stringify(x.diagrama)].filter(Boolean).join(' | ')
    VARIANTES_NOMBRES.forEach(([re, forma, quitar]) => {
      const m = (quitar ? tx.replace(quitar, '') : tx).match(re)
      if (m) ctx.pendientes.push({ pag: '—', eje: x.eje_codigo || '', logro: '#' + x.id + ' ' + String(x.accion || '').slice(0, 60), campo: 'Catálogo de nombres', marca: `«${m[0].trim()}» debe decir «${forma}».` })
    })
  })
  // Cabildo sin monto y sin motivo: sale «sin erogación»; el borrador lo lista.
  const sinMotivo = todas.filter(a => esCabildo(a) && a.cabildo_columna && !(Number(a.monto) > 0) && !a.monto_no_capturado && !a.sin_monto_motivo && !CABILDO_SIN_MONTO.includes(a.id))
  if (sinMotivo.length) ctx.pendientes.push({ pag: '—', eje: '', logro: 'Acciones del H. Cabildo', campo: 'Motivo sin monto', marca: `${sinMotivo.length} acciones sin monto ni motivo (sin costo, otra instancia, no reportado u otra área): ${sinMotivo.map(a => '#' + a.id).join(', ')}.` })
  // Hacienda municipal: ingresos propios. La página «Finanzas del periodo»
  // (haciendaFinanzas) se retiró del Informe por decisión del 8 dic 2026.
  entradas.push({ label: 'Hacienda municipal', page: ingresosPropios(doc, ctx) })
  entradas.push({ label: 'Gabinete Municipal', page: gabinete(doc, ctx) })
  // Después del Gabinete: portadilla y una página por integrante, en orden protocolario.
  // La Sindicatura es integrante del Cabildo y, a la vez, área del eje
  // Administración y Procuración de Justicia: sus acciones van en la página de
  // la Síndica y el capítulo de su eje remite a ella (sin repetirlas).
  const remisiones = {}, areasRemitidas = {}
  if (delCabildo.length) {
    const pagCabildo = await accionesCabildo(doc, ctx, delCabildo.map(p => fichaCabildo(p, fotosPorAccion)), { indice: integracionCabildo(delCabildo), faltantes: faltanCabildo })
    entradas.push({ label: 'Honorable Cabildo de Apizaco', page: pagCabildo })
    delCabildo.forEach((p, i) => {
      const deSindicatura = p.acciones.filter(a => a.area === 'Sindicatura' && a.eje_codigo)
      if (!deSindicatura.length) return
      // Cada integrante ocupa una página, en el mismo orden, tras la presentación.
      const pag = pagCabildo + 1 + i
      new Set(deSindicatura.map(a => a.eje_codigo)).forEach(cod => {
        ;(remisiones[cod] ||= []).push(`Las acciones de la Sindicatura se presentan en «Honorable Cabildo de Apizaco», p. ${pag}.`)
        ;(areasRemitidas[cod] ||= new Set()).add('Sindicatura')
      })
    })
  }

  const pmdPorEje = {}
  pmdProgramas.forEach(p => {
    const codigo = PMD_EJE_MAP[p.eje]
    if (!codigo) return
    ;(pmdPorEje[codigo] ||= []).push(p)
  })
  const indsDe = eje => [...(indicadoresPorEje[eje.codigo] || [])]
    .sort((a, b) => (a.clave || '').localeCompare(b.clave || '', 'es'))
  const accsDe = eje => acciones.filter(a => a.eje_codigo === eje.codigo)

  // Capítulos: portada del eje y sus logros. Un eje sin logros lleva su
  // portada y, en lugar del capítulo, una sección breve con sus indicadores. En la portada
  // solo aparecen los programas y las áreas que sí reportaron logros.
  for (const [k, eje] of ejes.entries()) {
    const d = datos[eje.codigo]
    await paso(`Armando el PDF: eje ${k + 1} de ${ejes.length} · ${d.nombre}…`)
    // Un eje sin logros capturados lleva una sección breve con sus indicadores.
    // Aun así abre con su portada, como todos los ejes: el Informe no puede
    // tener un capítulo sin portadilla (caso de Administración y Procuración
    // de Justicia). La órbita muestra las áreas que reportan indicadores.
    if (!accsDe(eje).length) {
      const inds = indsDe(eje)
      if (!inds.length) continue
      const areasInd = [...new Set([...inds.map(i => i.area), ...(areasRemitidas[eje.codigo] || [])].filter(Boolean))]
      const pPag = await portadaEje(doc, ctx, d, null, (TEMAS_PORTADA[eje.codigo] ? satelitesTemas(TEMAS_PORTADA[eje.codigo]) : satelitesEje(pmdPorEje[eje.codigo] || [], areasInd)), [
        [inds.length.toLocaleString('es-MX'), inds.length === 1 ? 'Indicador del periodo' : 'Indicadores del periodo'],
        [String(areasInd.length), areasInd.length === 1 ? 'Área participante' : 'Áreas participantes'],
      ])
      ejeSinLogros(doc, ctx, d, inds, metasAgenda, remisiones[eje.codigo] || [], RETOS_EJE[eje.codigo])
      entradas.push({ label: d.nombre, cod: d.cod, color: d.color, page: pPag })
      continue
    }
    const areasLogro = new Set(accsDe(eje).map(a => a.area))
    const indsLogro = indsDe(eje).filter(i => areasLogro.has(i.area))
    const progsLogro = new Set(indsLogro.map(i => progDe[i.indicador_id]).filter(Boolean))
    const pmdPortada = Object.keys(progDe).length ? (pmdPorEje[eje.codigo] || []).filter(p => progsLogro.has(p.programa_id)) : pmdPorEje[eje.codigo]
    const areas = [...new Set([...areasLogro, ...(areasRemitidas[eje.codigo] || [])])]
    // La portada del eje va sin foto de fondo: las imágenes de las acciones
    // son evidencias (tablas, organigramas, capturas) y no sirven de fondo.
    const accs = accsDe(eje)
    // Pie de la portada: logros del eje y su inversión (o las áreas que participan).
    const monto = accs.reduce((t, a) => t + (Number(a.monto) || 0), 0)
    const nAreas = new Set([...accs.map(a => a.area), ...(areasRemitidas[eje.codigo] || [])]).size
    const cifras = accs.length ? [
      [accs.length.toLocaleString('es-MX'), accs.length === 1 ? 'Logro del periodo' : 'Logros del periodo'],
      monto > 0
        ? [pesos(monto), 'Inversión reportada']
        : [String(nAreas), nAreas === 1 ? 'Área participante' : 'Áreas participantes'],
    ] : []
    const pPag = await portadaEje(doc, ctx, d, null, (TEMAS_PORTADA[eje.codigo] ? satelitesTemas(TEMAS_PORTADA[eje.codigo]) : satelitesEje(pmdPortada, areas)), cifras)
    await logrosEje(doc, ctx, d, accs, fotosPorAccion, {
      bloques: bloques.filter(b => b.eje_codigo === eje.codigo), textos: { ...(textosEje[eje.codigo] || {}), remisiones: remisiones[eje.codigo] || [], retos: RETOS_EJE[eje.codigo] },
    })
    entradas.push({ label: d.nombre, cod: d.cod, color: d.color, page: pPag })
  }

  // Lo que sigue: compromisos y metas del año siguiente, por eje.
  // Si la página no se puede armar (un texto no cabe, faltan metas en SIMA), el
  // borrador sale sin ella y lo anota en «Pendientes de captura»; la versión
  // final sí se detiene, para no publicarse incompleta.
  await paso('Armando el PDF: agenda del tercer año y anexo estadístico…')
  const pagsAntes = doc.getNumberOfPages()
  try {
    // Junto a cada meta, el resultado 2026 al corte del indicador con la misma clave.
    const ref2026 = Object.fromEntries(ejes.flatMap(e => indsDe(e)).filter(i => i.resultado != null).map(i => [i.clave, Number(i.resultado)]))
    ctx.pagAgenda = await agendaTercerAnio(doc, ctx, ejes.map(e => datos[e.codigo]), metasAgenda, ref2026)
    entradas.push({ label: 'La agenda del tercer año', page: ctx.pagAgenda, cierre: true })
  } catch (e) {
    if (!borrador) throw e
    ctx.pagAgenda = null
    while (doc.getNumberOfPages() > pagsAntes) doc.deletePage(doc.getNumberOfPages())
    console.warn('[Informe] Se omitió «La agenda del tercer año»:', e?.message || e)
    ctx.pendientes.push({ pag: '—', eje: '', logro: 'La agenda del tercer año', campo: 'Página omitida', marca: e?.message || String(e) })
  }

  // Anexo estadístico: resumen de los indicadores y el detalle de cada eje,
  // por programa del PMD, con la proyección al cierre (informeProyeccion.js).
  const mesCorte = corte?.mes || 8
  const proyEje = {}, todosInds = []
  for (const eje of ejes) {
    const inds = indsDe(eje)
    inds.forEach(i => { i.proy = proyectarIndicador(i, mesCorte) })
    proyEje[eje.codigo] = resumenGrupo(inds)
    todosInds.push(...inds)
  }
  // Para revisar el Informe desde la consola (retos por eje, agenda): los
  // indicadores del anexo con su proyección y las metas de la agenda.
  if (typeof window !== 'undefined') window.__informeIndicadores = { porEje: Object.fromEntries(ejes.map(e => [e.codigo, indsDe(e)])), metasAgenda }
  const progPorId = Object.fromEntries(pmdProgramas.map(p => [p.programa_id, p]))
  // Programas de un eje: los del Plan en ese eje y los de sus indicadores (si
  // SIMA asignó uno de otro eje), en el orden del Plan; al final, los
  // indicadores sin programa. Cada indicador aparece una sola vez.
  const programasDe = eje => {
    const inds = indsDe(eje), grupos = new Map()
    ;(pmdPorEje[eje.codigo] || []).forEach(p => grupos.set(p.programa_id, { numero: p.numero ?? 0, nombre: p.programa_nombre, inds: [] }))
    inds.forEach(i => {
      const id = progDe[i.indicador_id]
      const k = id != null && progPorId[id] ? id : 'sin'
      if (!grupos.has(k)) grupos.set(k, k === 'sin' ? { numero: null, nombre: 'Indicadores sin programa del Plan asignado', inds: [] } : { numero: progPorId[k].numero ?? 0, nombre: progPorId[k].programa_nombre, inds: [] })
      grupos.get(k).inds.push(i)
    })
    return [...grupos.values()].sort((a, b) => (a.numero == null) - (b.numero == null) || (a.numero ?? 0) - (b.numero ?? 0))
  }
  // Presentación del anexo: indicadores por nivel de la MIR y su vínculo con
  // el Plan. Todas las cifras salen de los mismos indicadores del anexo.
  const pmdConAvance = pmdProgramas.filter(p => (p.indicadores_con_avance || 0) > 0).length
  const porNivel = {}
  ANEXO_PRESENTACION.niveles.forEach(nv => {
    const inds = todosInds.filter(i => nv.re.test(String(i.nivel_mir || '').trim()))
    porNivel[nv.n] = inds.length
    porNivel[nv.ev] = inds.filter(i => i.pct_cumplimiento != null).length
  })
  entradas.push({
    label: 'Los indicadores y el Plan Municipal de Desarrollo', anexo: true,
    page: presentacionAnexo(doc, ctx, {
      ...porNivel,
      finProp: porNivel.fin + porNivel.prop, finPropEv: porNivel.finEv + porNivel.propEv,
      total: todosInds.length, anio: String(corteTexto.anio), corte: corteTexto.largo,
      ejes: ejes.filter(e => /^(E\d|T[AB])$/.test(e.codigo)).length, pmd: pmdProgramas.length, pmdAv: pmdConAvance,
      conPmd: todosInds.filter(i => progDe[i.indicador_id] != null).length,
    }),
  })
  entradas.push({
    label: 'Indicadores de desempeño por eje', anexo: true,
    page: resumenEjecutivo(doc, ctx, {
      ejes, catalogo, corteTexto, proyEje, total: resumenGrupo(todosInds),
      pmdTotal: pmdProgramas.length,
      pmdConAvance,
    }),
  })
  for (const eje of ejes) resultadosEje(doc, ctx, datos[eje.codigo], indsDe(eje), programasDe(eje), mesCorte, corteTexto.largo)
  entradas.push({ label: 'Nota metodológica y glosario', anexo: true, page: notaMetodologica(doc, ctx, corteTexto.largo) })
  // Solo en el borrador: lista de textos de plantilla que faltan por capturar.
  if (borrador) {
    // Con los avisos de continuidad: orden por bloques, tramos de cada área,
    // títulos, temas repetidos entre ejes y áreas sin logros.
    const continuidad = revisarContinuidad({ acciones, bloques, ejes, indicadoresPorEje, ordenar: bloquesDe })
    ctx.continuidad = continuidad
    const pPend = pendientesCaptura(doc, ctx, continuidad)
    if (pPend) entradas.push({ label: 'Pendientes de captura', anexo: true, page: pPend })
  }
  colofon(doc, ctx)
  const pagColofon = doc.getNumberOfPages()
  await contraportada(doc, ctx)

  resolverReferencias(doc, ctx)
  indice(doc, ctx, entradas, pagIndice)
  pies(doc, ctx, 'Segundo año de gobierno · septiembre de 2025 – agosto de 2026', borrador)
  // Marcadores del PDF: portada, página legal y contenido; las secciones; los
  // ejes agrupados; y el anexo con el detalle de cada eje.
  const marca = (padre, titulo, pageNumber) => doc.outline.add(padre, titulo, { pageNumber })
  marca(null, 'Portada', 1); marca(null, 'Página legal', 2); marca(null, 'Contenido', pagIndice)
  const deEjes = entradas.filter(e => e.cod), sueltas = entradas.filter(e => !e.cod && !e.anexo)
  const primerEje = deEjes[0]?.page ?? Infinity
  sueltas.filter(e => e.page < primerEje).forEach(e => marca(null, e.label, e.page))
  if (deEjes.length) {
    const nodo = marca(null, 'Ejes de gobierno', deEjes[0].page)
    deEjes.forEach(e => marca(nodo, `${datos[e.cod].kick} · ${e.label}`, e.page))
  }
  sueltas.filter(e => e.page >= primerEje).forEach(e => marca(null, e.label, e.page))
  const deAnexo = entradas.filter(e => e.anexo)
  if (deAnexo.length) {
    const nodo = marca(null, 'Anexo estadístico', deAnexo[0].page)
    deAnexo.forEach((e, i) => {
      marca(nodo, e.label, e.page)
      if (i === 0) ejes.forEach(x => { const p = ctx.pagAnexo?.[x.codigo]; if (p) marca(nodo, `Indicadores · ${datos[x.codigo].corto}`, p) })
    })
  }
  marca(null, 'Colofón', pagColofon)

  // La versión final no se publica con marcadores del contenido fijo sin capturar.
  const fijos = ctx.pendientes.filter(p => p.fijo)
  if (!borrador && fijos.length) {
    throw new Error(`Quedan ${fijos.length} marcador(es) por capturar: ${[...new Set(fijos.map(p => `${p.marca} (${p.logro}, p. ${p.pag})`))].slice(0, 6).join('; ')}.`)
  }

  const maquetacion = revisarMaquetacion(ctx)
  if (typeof window !== 'undefined') window.__informeLayout = { ...maquetacion, paginasTotal: doc.getNumberOfPages(), pendientes: ctx.pendientes, continuidad: ctx.continuidad || [] }

  const f = new Date()
  const fStr = `${f.getFullYear()}${String(f.getMonth() + 1).padStart(2, '0')}${String(f.getDate()).padStart(2, '0')}`
  await paso(`Guardando el PDF (${doc.getNumberOfPages()} páginas)…`)
  doc.save(`SIMA_SegundoInformeGobierno_${fStr}${borrador ? '_BORRADOR' : ''}.pdf`)
}
