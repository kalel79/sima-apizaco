// ── Informe de Gobierno: acciones relevantes capturadas por las áreas ─────────
// fase_informe_01. Sustituye las plantillas Excel por área: el enlace captura
// directo y Planeación revisa. Eje, Nivel MIR y Programa PMD no se guardan, los
// deriva v_informe_acciones. La RLS limita al enlace a su área y a la captura
// abierta; el trigger valida fecha dentro del periodo e indicador del área.
import { supabase, paginarTodo } from './supabaseClient.js'
import { getIndicadoresAreaAnio } from './capturaValidacion.js'

export { faltantesLogro } from '../utils/informeRevision.js'

// Las plantillas del 2º informe se armaron con el MIR 2026 (170 indicadores):
// el periodo sep 2025 – ago 2026 cae casi completo en ese ejercicio.
export function anioMIRInforme(informe) {
  return informe ? Number(String(informe.periodo_fin).slice(0, 4)) : null
}

export async function getInformeActual() {
  const { data, error } = await supabase
    .from('informe_gobierno').select('*')
    .order('numero', { ascending: false }).limit(1).maybeSingle()
  if (error) throw error
  return data
}

export async function setCapturaAbierta(informeId, abierta) {
  const { error } = await supabase
    .from('informe_gobierno').update({ captura_abierta: abierta }).eq('id', informeId)
  if (error) throw error
}

export async function getAccionesInforme(informeId, { areaId, soloIncluidas } = {}) {
  let q = supabase.from('v_informe_acciones').select('*')
    .eq('informe_id', informeId)
    .order('eje_orden', { ascending: true })
    .order('area', { ascending: true })
    .order('fecha', { ascending: true })
  if (areaId) q = q.eq('area_id', areaId)
  if (soloIncluidas) q = q.eq('incluir_en_informe', true)
  const { data, error } = await q
  if (error) throw error
  return data || []
}

// Indicadores MIR del área en el ejercicio del informe, con lo que la
// plantilla mostraba en automático (nivel y programa PMD).
export async function getIndicadoresInforme(areaId, anio) {
  const inds = await getIndicadoresAreaAnio(areaId, anio,
    'id, clave, nombre, nivel_mir, programas_pmd(numero, nombre)')
  return inds.sort((a, b) => (a.clave || '').localeCompare(b.clave || '', 'es'))
}

// areas tiene dos FKs a ejes (areas_eje_id_fkey y fk_areas_eje, mismo
// eje_id): el embed tiene que nombrar una o PostgREST se niega a elegir.
export async function getAreasInforme() {
  const { data, error } = await supabase
    .from('areas').select('id, nombre, ejes!fk_areas_eje(codigo, orden)').eq('activo', true).order('nombre')
  if (error) throw error
  return data || []
}

// Datos de logro (fase_informe_05): cifra principal, lugar, pie de foto y
// tema. Los captura el enlace o Planeación; los destacados, solo Planeación
// (el trigger ignora los de otro rol).
export const CAMPOS_LOGRO = ['cifra_valor', 'cifra_etiqueta', 'lugar', 'pie_foto', 'tema']

function filaDesdeForm(f, { conLogro, conDestacados, conFuente }) {
  const vinculada = !!f.indicador_id
  const fila = {
    coordinacion:  f.coordinacion?.trim() || null,
    indicador_id:  vinculada ? Number(f.indicador_id) : null,
    justificacion: vinculada ? null : (f.justificacion?.trim() || null),
    accion:        f.accion.trim(),
    fecha:         f.fecha,
    monto:         f.monto === '' || f.monto == null ? null : Number(f.monto),
    beneficiarios: f.beneficiarios === '' || f.beneficiarios == null ? null : parseInt(f.beneficiarios, 10),
    descripcion:   f.descripcion.trim(),
    tiene_foto:    !!f.tiene_foto,
    tiene_video:   !!f.tiene_video,
  }
  if (conLogro) CAMPOS_LOGRO.forEach(k => { fila[k] = f[k]?.trim() || null })
  // Fondo de financiamiento (fase_informe_53): solo tiene sentido con inversión.
  if (conFuente) fila.fuente_financiamiento = (fila.monto > 0 && f.fuente_financiamiento?.trim()) || null
  if (conDestacados) {
    fila.destacado_eje = !!f.destacado_eje
    fila.destacado_informe = !!f.destacado_informe
  }
  return fila
}

// Antes de aplicar fase_informe_05 las columnas de logro no existen: solo se
// envían si se capturó alguna o si la acción ya las trae de la vista, para que
// la captura de siempre siga funcionando.
export async function guardarAccion({ id, informeId, areaId, form, accion, esPlaneacion }) {
  const hayColumnas = !!accion && 'cifra_valor' in accion
  const conLogro = hayColumnas || CAMPOS_LOGRO.some(k => form[k]?.trim())
  const conDestacados = esPlaneacion && (hayColumnas || form.destacado_eje || form.destacado_informe)
  const conFuente = (!!accion && 'fuente_financiamiento' in accion) || !!form.fuente_financiamiento?.trim()
  const fila = filaDesdeForm(form, { conLogro, conDestacados, conFuente })
  const q = id
    ? supabase.from('informe_acciones').update(fila).eq('id', id)
    : supabase.from('informe_acciones').insert({ ...fila, informe_id: informeId, area_id: areaId })
  const { data, error } = await q.select('id')
  if (error) throw error
  // Con la captura cerrada la RLS no da error: simplemente no toca filas.
  if (!data?.length) throw new Error('No se guardó: la captura del informe está cerrada o la acción no es de tu área.')
}

export async function eliminarAccion(id) {
  // El ON DELETE CASCADE borra las filas de fotos, pero no los archivos del
  // bucket: se juntan antes y se quitan después.
  const fotos = await getFotosAcciones([id])
  const { data, error } = await supabase.from('informe_acciones').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('No se eliminó: la captura del informe está cerrada o la acción no es de tu área.')
  if (fotos.length) await supabase.storage.from(FOTOS_BUCKET).remove(fotos.map(f => f.storage_path))
}

// ── Fotografías de las acciones (fase_informe_02) ─────────────────────────────
// Hasta 3 por acción; el PDF del Informe las acomoda en la página de acciones
// relevantes del eje. Ruta en el bucket: {area_id}/{accion_id}/{archivo}.
export const FOTOS_BUCKET = 'informe-fotos'
// El PDF del Informe publica 2 fotos por acción (se ven grandes); la tabla
// admite 3 por las acciones capturadas antes, pero ya no se suben más de 2.
export const FOTOS_MAX = 2

// Antes de aplicar fase_informe_02 la tabla no existe: el PDF y la lista
// siguen funcionando, solo que sin fotos.
const sinTablaFotos = e => ['42P01', 'PGRST205'].includes(e?.code)

// Punto focal de una foto: hacia dónde se ancla su recorte en el PDF cuando el
// marco pide recortarla. Vacío = automático (fase_informe_26).
export const PUNTOS_FOCALES = [['', 'Automático'], ['arriba', 'Arriba'], ['centro', 'Centro'], ['abajo', 'Abajo']]
// Antes de aplicar fase_informe_26 la columna no existe: todo sigue en automático.
const sinPuntoFocal = e => ['42703', 'PGRST204'].includes(e?.code) || /punto_focal/.test(e?.message || '')

export async function getFotosAcciones(accionIds) {
  if (!accionIds.length) return []
  const pedir = campos => paginarTodo(() => supabase.from('informe_acciones_fotos')
    .select(campos).in('accion_id', accionIds).order('accion_id').order('orden'))
  const BASE = 'id, accion_id, storage_path, orden, ancho, alto, cabildo_zona'
  try {
    return await pedir(`${BASE}, punto_focal`)
  } catch (e) {
    if (sinTablaFotos(e)) return []
    if (sinPuntoFocal(e)) return pedir(BASE)
    throw e
  }
}

// Guarda el punto focal de una foto ('' o null = automático).
export async function guardarPuntoFocal(fotoId, punto) {
  const { data, error } = await supabase.from('informe_acciones_fotos').update({ punto_focal: punto || null }).eq('id', fotoId).select('id')
  if (error) throw sinPuntoFocal(error) ? new Error('El punto focal aún no está disponible: falta aplicar la migración fase_informe_26.') : error
  if (!data?.length) throw new Error('No se guardó: la captura del informe está cerrada o la foto no es de tu área.')
}

// El celular entrega fotos de 4 a 8 MB; el PDF no necesita más de 1800 px por
// lado. Se reduce en el navegador y se sube como JPEG.
async function prepararFoto(file, maxLado = 1800) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('La foto debe ser JPG, PNG o WebP.')
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const s = Math.min(1, maxLado / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  c.getContext('2d').drawImage(bmp, 0, 0, w, h)
  bmp.close?.()
  const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85))
  if (!blob) throw new Error('No se pudo procesar la foto.')
  return { blob, w, h }
}

export async function subirFotoAccion(accion, file, fotosActuales) {
  const usados = new Set(fotosActuales.map(f => f.orden))
  const orden = [1, 2, 3].find(n => !usados.has(n))
  if (!orden || fotosActuales.length >= FOTOS_MAX) throw new Error(`Cada acción admite hasta ${FOTOS_MAX} fotografías.`)
  const { blob, w, h } = await prepararFoto(file)
  const path = `${accion.area_id}/${accion.id}/${Date.now()}_${orden}.jpg`
  const { error: eUp } = await supabase.storage.from(FOTOS_BUCKET).upload(path, blob, { contentType: 'image/jpeg' })
  if (eUp) throw eUp
  const { data, error } = await supabase.from('informe_acciones_fotos')
    .insert({ accion_id: accion.id, storage_path: path, orden, ancho: w, alto: h }).select().single()
  if (error) {
    await supabase.storage.from(FOTOS_BUCKET).remove([path])
    throw error
  }
  return data
}

export async function borrarFotoAccion(foto) {
  const { data, error } = await supabase.from('informe_acciones_fotos').delete().eq('id', foto.id).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('No se borró: la captura del informe está cerrada o la foto no es de tu área.')
  await supabase.storage.from(FOTOS_BUCKET).remove([foto.storage_path])
}

export async function urlsFotos(paths, segundos = 600) {
  if (!paths.length) return {}
  const { data, error } = await supabase.storage.from(FOTOS_BUCKET).createSignedUrls(paths, segundos)
  if (error) throw error
  return Object.fromEntries((data || []).filter(d => d.signedUrl).map(d => [d.path, d.signedUrl]))
}

// Huella del archivo de una foto, para avisar cuando la misma imagen se subió
// a varias acciones (revisión previa del Informe).
async function huellaDe(blob) {
  try {
    const h = await crypto.subtle.digest('SHA-1', await blob.arrayBuffer())
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('')
  } catch (_) { return null }
}

// Una foto lista para dibujarse en el PDF: un <img> sobre el archivo
// comprimido. Tiene width/height y sirve en drawImage igual que un
// ImageBitmap, pero el navegador solo la descomprime al dibujarla y puede
// soltar esa memoria después. Con ImageBitmap cada foto quedaba descomprimida
// (unos 5 MB) todo el tiempo: con más de 200 fotos pasaba de 1 GB y el iPhone
// cerraba o recargaba la página antes de mostrar la revisión previa.
function imagenDe(blob) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('foto ilegible')) }
    img.src = url
  })
}

// Para el PDF: baja las fotos de las acciones, agrupadas por acción y en su
// orden, de a pocas a la vez. Una foto que no baja se omite, no tumba el Informe.
const DESCARGAS_A_LA_VEZ = 6
// Una foto que no termina de bajar en este tiempo se omite: antes, una
// conexión colgada dejaba el botón en «Generando…» para siempre.
const LIMITE_FOTO_MS = 30000
const INTENTOS_FOTO = 3
// `alAvance(n, total)`: avisa cuántas fotos van (bajadas u omitidas).
export async function descargarFotosAcciones(accionIds, { alAvance } = {}) {
  const fotos = await getFotosAcciones(accionIds)
  if (!fotos.length) return new Map()
  const urls = await urlsFotos(fotos.map(f => f.storage_path))
  const porAccion = new Map()
  let siguiente = 0, listas = 0
  alAvance?.(0, fotos.length)
  // Una foto que falla se reintenta (hasta INTENTOS_FOTO veces) antes de
  // omitirse; las omitidas quedan en `porAccion.omitidas` y la versión final
  // no se genera con ellas (decisión del 8 dic 2026).
  const omitidas = []
  async function bajar(f) {
    for (let intento = 1; intento <= INTENTOS_FOTO; intento++) {
      const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), LIMITE_FOTO_MS)
      try {
        if (!urls[f.storage_path]) return false
        const resp = await fetch(urls[f.storage_path], { signal: corte.signal })
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        const blob = await resp.blob()
        const bmp = await imagenDe(blob)
        // El PDF ancla el recorte de la foto según su punto focal.
        bmp.foco = f.punto_focal || null
        if (!porAccion.has(f.accion_id)) porAccion.set(f.accion_id, [])
        porAccion.get(f.accion_id).push({ orden: f.orden, zona: f.cabildo_zona || null, bmp, huella: await huellaDe(blob) })
        return true
      } catch (_) {
        if (intento < INTENTOS_FOTO) await new Promise(r => setTimeout(r, 800 * intento))
      } finally {
        clearTimeout(reloj)
      }
    }
    return false
  }
  async function trabajador() {
    while (siguiente < fotos.length) {
      const f = fotos[siguiente++]
      if (!(await bajar(f))) omitidas.push({ accion_id: f.accion_id, orden: f.orden, storage_path: f.storage_path })
      alAvance?.(++listas, fotos.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(DESCARGAS_A_LA_VEZ, fotos.length) }, trabajador))
  porAccion.forEach(l => l.sort((a, b) => a.orden - b.orden))
  porAccion.omitidas = omitidas
  return porAccion
}

// Suelta los archivos de las fotos cuando ya no se va a generar el PDF.
export function liberarFotosAcciones(porAccion) {
  porAccion?.forEach(l => l.forEach(f => { if (f.bmp?.src?.startsWith('blob:')) URL.revokeObjectURL(f.bmp.src) }))
}

// Descripción de cada eje (v_resumen_ejes no la trae) para las portadas.
export async function getEjesCatalogo() {
  const { data, error } = await supabase.from('ejes').select('codigo, nombre, descripcion, color_hex, orden').order('orden')
  if (error) throw error
  return data || []
}

// Bloques narrativos del Informe (fase_informe_06), con el código de su eje.
export async function getBloquesInforme(informeId) {
  const { data, error } = await supabase
    .from('informe_bloques').select('id, eje_id, orden, titulo, texto_puente, activo, ejes(codigo)')
    .eq('informe_id', informeId).order('eje_id').order('orden')
  if (error) throw error
  return (data || []).map(({ ejes, ...b }) => ({ ...b, eje_codigo: ejes?.codigo }))
}

// Textos de apertura y cierre de cada eje: { código: { entradilla, cierre } }.
export async function getTextosEjeInforme(informeId) {
  const { data, error } = await supabase
    .from('informe_ejes_texto').select('entradilla, cierre, ejes(codigo)').eq('informe_id', informeId)
  if (error) throw error
  return Object.fromEntries((data || []).filter(t => t.ejes?.codigo).map(t => [t.ejes.codigo, { entradilla: t.entradilla || '', cierre: t.cierre || '' }]))
}

// Ejes con su id, para el editor de la hilación.
export async function getEjesInforme() {
  const { data, error } = await supabase.from('ejes').select('id, codigo, nombre, orden').order('orden')
  if (error) throw error
  return data || []
}

// Guarda la hilación de un eje (solo admin/planeación; lo exige la RLS):
//   bloques:  [{ id | null, clave, orden, titulo, texto_puente }] en su orden
//   borrados: ids de bloques que se eliminan (ya sin logros)
//   logros:   [{ id, clave | null, orden | null }] solo los que cambiaron
//   textos:   { entradilla, cierre } o null si no cambiaron
// Los bloques nuevos se insertan primero para conocer su id.
export async function guardarHilacionEje(informeId, ejeId, { bloques = [], borrados = [], logros = [], textos = null }) {
  const idDe = {}
  for (const b of bloques) {
    const fila = { orden: b.orden, titulo: b.titulo.trim(), texto_puente: b.texto_puente?.trim() || null }
    if (b.id) {
      idDe[b.clave] = b.id
      if (!b.cambio) continue
      const { error } = await supabase.from('informe_bloques').update(fila).eq('id', b.id)
      if (error) throw error
    } else {
      const { data, error } = await supabase.from('informe_bloques')
        .insert({ ...fila, informe_id: informeId, eje_id: ejeId }).select('id').single()
      if (error) throw error
      idDe[b.clave] = data.id
    }
  }
  for (const l of logros) {
    const { error } = await supabase.from('informe_acciones')
      .update({ bloque_id: l.clave ? idDe[l.clave] ?? null : null, orden_en_bloque: l.clave ? l.orden : null }).eq('id', l.id)
    if (error) throw error
  }
  if (borrados.length) {
    const { error } = await supabase.from('informe_bloques').delete().in('id', borrados)
    if (error) throw error
  }
  if (textos) {
    const { error } = await supabase.from('informe_ejes_texto').upsert({
      informe_id: informeId, eje_id: ejeId, entradilla: textos.entradilla?.trim() || null, cierre: textos.cierre?.trim() || null,
    }, { onConflict: 'informe_id,eje_id' })
    if (error) throw error
  }
}

// Mensaje legible de los errores de la hilación.
export function mensajeErrorHilacion(e) {
  const m = e?.message || String(e)
  if (m.includes('informe_bloques_titulo_uk')) return 'Ya hay un bloque con ese título en el eje.'
  if (m.includes('informe_bloques_titulo_chk')) return 'El título del bloque debe tener entre 3 y 60 caracteres y no terminar en punto.'
  if (m.includes('no pertenece al eje')) return 'Un logro solo puede ir en un bloque de su propio eje.'
  return m
}

// ── Acciones del H. Cabildo (fase_informe_08) ─────────────────────────────────
// Ficha editorial de cada integrante. Sin la tabla (migración sin aplicar) el
// Informe sale con la página provisional.
export async function getFichasCabildo(informeId) {
  const { data, error } = await supabase.from('informe_cabildo_fichas').select('*').eq('informe_id', informeId).order('orden')
  if (error) { if (sinTablaFotos(error)) return []; throw error }
  return data || []
}

// Guarda la página de un integrante (solo admin/planeación; lo exige la RLS):
//   ficha:    fila completa de informe_cabildo_fichas (con id si ya existe) o null
//   acciones: [{ id, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado, monto_no_capturado }]
//   fotos:    [{ id, cabildo_zona?, punto_focal? }]
// Solo se envía lo que cambió.
export async function guardarCabildo({ ficha = null, acciones = [], fotos = [] }) {
  if (ficha) {
    const { id, ...fila } = ficha
    const q = id
      ? supabase.from('informe_cabildo_fichas').update(fila).eq('id', id)
      : supabase.from('informe_cabildo_fichas').insert(fila)
    const { data, error } = await q.select('id')
    if (error) throw error
    if (!data?.length) throw new Error('No se guardó la ficha: tu usuario no tiene permiso para editarla.')
  }
  // Primero se quitan las zonas que se liberan, para no repetir una por error.
  for (const { id, ...cambios } of [...fotos].sort((x, y) => (x.cabildo_zona ? 1 : 0) - (y.cabildo_zona ? 1 : 0))) {
    const { error } = await supabase.from('informe_acciones_fotos').update(cambios).eq('id', id)
    if (error) throw error
  }
  for (const { id, ...cambios } of acciones) {
    const { error } = await supabase.from('informe_acciones').update(cambios).eq('id', id)
    if (error) throw error
  }
}

export function mensajeErrorCabildo(e) {
  const m = e?.message || String(e)
  if (m.includes('informe_cabildo_fichas_uk')) return 'Ese integrante ya tiene ficha.'
  if (m.includes('informe_cabildo_fichas_textos_chk')) return 'El rótulo debe tener entre 3 y 60 caracteres y el nombre no puede quedar vacío.'
  if (m.includes('informe_cabildo_fichas_listas_chk')) return 'La página admite hasta 3 cifras en la banda, 2 en el destacado, 4 rubros y 3 columnas.'
  if (m.includes('informe_acciones_cabildo_chk')) return 'Un título corto debe tener entre 3 y 90 caracteres y no terminar en punto; «monto no capturado» solo aplica a acciones con monto 0.'
  return m
}

export async function setRevisionAccion(id, { revisada, incluir_en_informe }) {
  const cambios = {}
  if (revisada !== undefined) cambios.revisada = revisada
  if (incluir_en_informe !== undefined) cambios.incluir_en_informe = incluir_en_informe
  const { error } = await supabase.from('informe_acciones').update(cambios).eq('id', id)
  if (error) throw error
}

// Mensajes del trigger/CHECK en lenguaje de pantalla.
export function mensajeErrorAccion(e) {
  const m = e?.message || String(e)
  if (['PGRST204', '42703'].includes(e?.code)) return 'Los datos para el Informe aún no se pueden guardar: falta aplicar la migración fase_informe_05 en la base de datos.'
  if (m.includes('fuera del periodo')) return 'La fecha debe estar dentro del periodo del informe.'
  if (m.includes('no pertenece al área')) return 'El indicador elegido no es de esta área.'
  if (m.includes('informe_acciones_vinculo_chk')) return 'Si la acción no está vinculada a un indicador MIR, escribe la justificación.'
  if (m.includes('"monto"') || m.includes('informe_acciones_monto_chk')) return 'Captura el monto ejercido conciliado con Tesorería (0 si la acción no implicó gasto).'
  return m
}

// { indicador_id: programa_pmd_id } para acumular los programas del PMD al
// mismo corte que los indicadores del anexo.
export async function getProgramaPorIndicador() {
  const data = await paginarTodo(() => supabase.from('indicadores').select('id, programa_pmd_id').order('id'))
  return Object.fromEntries((data || []).filter(i => i.programa_pmd_id).map(i => [i.id, i.programa_pmd_id]))
}

// { indicador_id: { unidad_medida, sentido } } para las columnas del anexo.
export async function getAtributosIndicador() {
  const data = await paginarTodo(() => supabase.from('indicadores').select('id, unidad_medida, sentido').order('id'))
  return Object.fromEntries((data || []).map(i => [i.id, { unidad_medida: i.unidad_medida, sentido: i.sentido }]))
}

// { clave: meta anual } de los indicadores de «La agenda del tercer año». La
// meta anual es la fila `mes = 0` de `metas`. Si algo falla, la página sale sin
// metas en lugar de tumbar el Informe.
export async function getMetasAgenda(anio, claves) {
  if (!claves?.length) return {}
  try {
    const { data: inds, error } = await supabase.from('indicadores').select('id, clave').in('clave', claves)
    if (error) throw error
    const { data: metas, error: e2 } = await supabase.from('metas').select('indicador_id, valor')
      .eq('anio', anio).eq('mes', 0).in('indicador_id', (inds || []).map(i => i.id))
    if (e2) throw e2
    const claveDe = Object.fromEntries((inds || []).map(i => [i.id, i.clave]))
    return Object.fromEntries((metas || []).filter(m => Number(m.valor) > 0).map(m => [claveDe[m.indicador_id], Number(m.valor)]))
  } catch (e) {
    console.warn('[Informe] No se pudieron leer las metas de la agenda:', e?.message || e)
    return {}
  }
}
