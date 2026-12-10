// ── Acciones del H. Cabildo en el Informe ────────────────────────────────────
// La Sindicatura, las regidurías y las presidencias de comunidad no llevan
// capítulo de eje: cada integrante tiene una página propia. Sus acciones se
// capturan en las áreas «Sindicatura», «Regidurías» y «Presidencias de
// Comunidad», con el cargo y el nombre en `coordinacion` («Cargo, Nombre»).
// Las de Sindicatura que no lo traen son de la Síndica del directorio. La
// página se arma con la ficha editorial del integrante (fase_informe_08).
// Funciones puras.
import { CABILDO, COMISIONES_CABILDO, CABILDO_SIN_MONTO, CABILDO_SIN_LEYENDA, CABILDO_NOTA_ACCION, LEYENDA_SIN_MONTO } from './informeGobiernoContenido.js'

export const AREAS_CABILDO = ['Sindicatura', 'Regidurías', 'Presidencias de Comunidad']
const SINDICA = CABILDO.find(([cargo]) => /s[ií]ndic/i.test(cargo))
const CLAVE_SINDICA = SINDICA ? `${SINDICA[0]}, ${SINDICA[1]}` : ''
export const TEMA_RESUMEN_CABILDO = 'Resumen de Cabildo'
export const esCabildo = a => AREAS_CABILDO.includes(a.area)

const ORDINAL = t => { const m = String(t).match(/^(\d+)/); return m ? Number(m[1]) : 99 }

// acciones: filas incluidas de v_informe_acciones. Devuelve una entrada por
// integrante: { cargo, nombre, resumen, acciones, monto }, regidurías primero.
export function integrantesCabildo(acciones = []) {
  const m = new Map()
  acciones.filter(esCabildo).forEach(a => {
    const k = String(a.coordinacion || '').trim() || (a.area === 'Sindicatura' ? CLAVE_SINDICA : '')
    if (!k) return
    if (!m.has(k)) {
      const i = k.lastIndexOf(', ')
      m.set(k, { clave: k, area: a.area, area_id: a.area_id, cargo: i > 0 ? k.slice(0, i) : k, nombre: i > 0 ? k.slice(i + 2) : '', resumen: null, acciones: [] })
    }
    const p = m.get(k)
    if (a.tema === TEMA_RESUMEN_CABILDO && !p.resumen) p.resumen = a
    else p.acciones.push(a)
  })
  return [...m.values()].map(p => ({
    ...p,
    acciones: p.acciones.sort((x, y) => String(x.fecha || '').localeCompare(String(y.fecha || '')) || x.id - y.id),
    monto: p.acciones.reduce((t, a) => t + (Number(a.monto) || 0), 0),
  })).sort((x, y) =>
    AREAS_CABILDO.indexOf(x.area) - AREAS_CABILDO.indexOf(y.area) || ORDINAL(x.cargo) - ORDINAL(y.cargo) || x.cargo.localeCompare(y.cargo, 'es'))
}

// Campos editoriales (fase_informe_08). La ficha de informe_cabildo_fichas se
// une al integrante por `clave` = coordinacion.
export const MAX_LISTA = 5          // con más acciones la columna va en lista compacta
export const MAX_COMPACTA = 8       // renglones que caben en la lista compacta
export const ZONAS_FOTO = ['Logro destacado', 'Columna 1', 'Columna 2', 'Columna 3']
// Las regidurías no ejercen recursos públicos: los gestionan y los ejerce la
// administración municipal (art. 45, fr. XII, Ley Municipal del Estado de
// Tlaxcala). Sus páginas hablan de gestión, nunca de inversión ni de costo.
export const esRegiduria = p => p?.area === 'Regidurías'
// «Sin erogación» en toda la sección del Cabildo (no «sin costo»).
// Fase 3: la leyenda depende del motivo capturado (sin_monto_motivo): sin costo
// para el municipio, con recursos de otra instancia o monto no reportado; si el
// gasto se publica en un área del Ayuntamiento, sin leyenda. Sin motivo queda
// «sin erogación» y el borrador lo lista.
const sinGasto = (_reg, a) => a?.sin_monto_motivo in LEYENDA_SIN_MONTO ? LEYENDA_SIN_MONTO[a.sin_monto_motivo] : 'sin erogación'
const conMonto = (a, reg) => reg ? `gestión por ${pesos(a.monto)}` : pesos(a.monto)
// Lo que se imprime en lugar del monto cuando la acción no lo lleva.
export const notaMonto = (a, reg = false) => Number(a.monto) > 0 ? '' : a.monto_no_capturado ? '[monto no capturado]' : sinGasto(reg, a)
// Acciones que se publican a propósito sin monto ni leyenda y no detienen la
// versión final (CABILDO_SIN_MONTO, o todo un integrante: CABILDO_SIN_LEYENDA).
const sinMontoAprobado = a => CABILDO_SIN_MONTO.includes(a.id) || CABILDO_SIN_LEYENDA.includes(String(a.coordinacion || '').trim())
// En la página, el monto sin capturar no se imprime: el renglón va sin monto.
const notaPagina = (a, reg) => Number(a.monto) > 0 || a.monto_no_capturado || sinMontoAprobado(a) ? '' : sinGasto(reg, a)
const sinPunto = t => String(t || '').replace(/\.\s*$/, '')
const enOrden = (x, y) => (x.cabildo_orden ?? 999) - (y.cabildo_orden ?? 999) || String(x.fecha || '').localeCompare(String(y.fecha || '')) || x.id - y.id
// Acciones de una columna (1–3), en su orden editorial.
export const accionesDeColumna = (acciones, n) => acciones.filter(a => a.cabildo_columna === n).sort(enOrden)

// Directorio del Cabildo: quién lleva página y en qué orden. La Presidencia
// Municipal no lleva; la Síndica va primero (orden 0) y siguen regidurías y
// presidencias de comunidad. Los nombres se comparan sin acentos.
const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
export const llevaPagina = cargo => /s[ií]ndic|regidor|presidencia de comunidad/i.test(cargo)
// Orden protocolario: Síndica, regidurías de la primera a la séptima (como
// vienen en el directorio) y presidencias de comunidad por orden alfabético
// de la comunidad.
const COMUNIDAD = /^presidencia de comunidad\s+(?:de\s+)?/i
const comunidadDe = cargo => COMUNIDAD.test(cargo) ? cargo.replace(COMUNIDAD, '').trim() : ''
const CON_PAGINA = [
  ...CABILDO.filter(([cargo]) => llevaPagina(cargo) && !comunidadDe(cargo)),
  ...CABILDO.filter(([cargo]) => comunidadDe(cargo)).sort((x, y) => comunidadDe(x[0]).localeCompare(comunidadDe(y[0]), 'es')),
]
// El directorio nombra la presidencia, no a la persona: quién es presidenta.
const PRESIDENTAS = ['Estefany Alejandra Pérez Meza'].map(n => llano(n))
// Cargo de la persona, sin la localidad.
const cargoPersona = (cargo, nombre) => comunidadDe(cargo) ? (PRESIDENTAS.includes(llano(nombre)) ? 'Presidenta de Comunidad' : 'Presidente de Comunidad') : cargo
// Orden protocolario de un integrante (999 si no está en el directorio).
export function ordenProtocolo(p) {
  const i = CON_PAGINA.findIndex(([, nombre]) => [p.ficha?.nombre, p.nombre].some(n => n && llano(n) === llano(nombre)))
  return i < 0 ? 999 : i
}

// Integrantes en orden protocolario, cada uno con su ficha (o null). El
// `orden` de la ficha solo decide entre quienes no están en el directorio.
export function integrantesConFicha(acciones = [], fichas = []) {
  const de = new Map(fichas.map(f => [f.clave, f]))
  return integrantesCabildo(acciones)
    .map((p, i) => ({ ...p, ficha: de.get(p.clave) || null, _i: i }))
    .map(p => ({ ...p, _o: ordenProtocolo(p) }))
    .sort((x, y) => x._o - y._o || (x.ficha?.orden ?? 999) - (y.ficha?.orden ?? 999) || x._i - y._i)
}

// Integrantes del directorio que llevan página y no tienen acciones incluidas.
export function faltantesCabildo(integrantes = []) {
  const presentes = new Set(integrantes.flatMap(p => [llano(p.ficha?.nombre), llano(p.nombre)]).filter(Boolean))
  return CON_PAGINA.filter(([, nombre]) => !presentes.has(llano(nombre)))
}

// Textos entre corchetes y montos sin capturar de las páginas del Cabildo: lo
// que impide publicar la versión final. Devuelve frases «Nombre: qué falta».
const CORCHETE = /\[[^\]\n]{1,120}\]/
export function pendientesCabildo(integrantes = []) {
  const out = []
  integrantes.forEach(p => {
    const f = p.ficha, quien = f?.nombre || p.nombre || p.cargo
    if (!f) { out.push(`${quien}: sin ficha editorial`); return }
    const textos = [['adscripción', f.adscripcion], ['título del destacado', f.destacado_titulo], ['texto del destacado', f.destacado_texto], ['pie de foto', f.destacado_pie],
      ...(f.cifras || []).map(c => ['cifra de la banda', `${c.valor} ${c.etiqueta}`]), ...(f.destacado_cifras || []).map(c => ['cifra del destacado', `${c.valor} ${c.etiqueta}`]),
      ...(f.rubros || []).map(r => ['rubro', r.nombre]), ...(f.columnas || []).map(c => ['columna', `${c.titulo} ${c.resumen || ''}`])]
    textos.filter(([, t]) => CORCHETE.test(t || '')).forEach(([campo]) => out.push(`${quien}: ${campo} entre corchetes`))
    const enPagina = p.acciones.filter(a => a.cabildo_columna)
    const sinMonto = enPagina.filter(a => a.monto_no_capturado && !sinMontoAprobado(a)).length
    if (sinMonto) out.push(`${quien}: ${sinMonto} acción(es) con monto no capturado`)
    enPagina.filter(a => CORCHETE.test(a.cabildo_titulo || a.accion || '')).forEach(a => out.push(`${quien}: título de la acción #${a.id} entre corchetes`))
  })
  return out
}

// Integración del Cabildo para la página de presentación: todo el directorio
// que lleva página, en orden protocolario, con [cargo, nombre, comisión o
// comunidad, posición entre las páginas de integrante (−1 si no tiene)]. Un
// dato que falta o que sigue entre corchetes deja la celda vacía.
// Comisiones que preside una regiduría según el acta de integración; es lo
// que se imprime mientras su ficha no traiga adscripción.
const COMISIONES = new Map(Object.entries(COMISIONES_CABILDO).map(([n, c]) => [llano(n), c]))
export function comisionesDe(nombre) {
  const c = COMISIONES.get(llano(nombre)) || []
  return c.length ? `${c.length > 1 ? 'Comisiones' : 'Comisión'} de ${c.join(' · ')}` : ''
}

export function integracionCabildo(integrantes = []) {
  const limpio = t => CORCHETE.test(t || '') ? '' : String(t || '').trim()
  const usados = new Set()
  const filas = CON_PAGINA.map(([cargo, nombre]) => {
    const i = integrantes.findIndex(p => [p.ficha?.nombre, p.nombre].some(n => n && llano(n) === llano(nombre)))
    const p = i < 0 ? null : integrantes[i]
    if (p) usados.add(i)
    const comunidad = comunidadDe(cargo)
    return [limpio(p?.ficha?.rotulo) || cargoPersona(cargo, nombre), p?.ficha?.nombre || nombre,
      limpio(p?.ficha?.adscripcion) || comisionesDe(nombre) || (comunidad ? `Comunidad de ${comunidad}` : ''), i]
  })
  integrantes.forEach((p, i) => { if (!usados.has(i)) filas.push([limpio(p.ficha?.rotulo) || p.cargo, p.ficha?.nombre || p.nombre || p.cargo, limpio(p.ficha?.adscripcion), i]) })
  return filas
}

// Página de un integrante a partir de su ficha editorial. Sin ficha, la
// provisional. fotosPorAccion: Map accion_id → [{ bmp, zona }].
export function fichaCabildo(p, fotosPorAccion = new Map()) {
  const f = p.ficha
  if (!f) return fichaBasica(p, fotosPorAccion)
  const reg = esRegiduria(p)
  const zonas = {}
  ;[p.resumen, ...p.acciones].filter(Boolean).forEach(a => (fotosPorAccion.get(a.id) || []).forEach(x => { if (x.zona && !zonas[x.zona]) zonas[x.zona] = x.bmp }))
  const par = c => [String(c.valor ?? ''), String(c.etiqueta ?? '')]
  const rubros = (f.rubros || []).map(r => ({ nombre: r.nombre, monto: Number(r.monto) || 0 })).filter(r => r.nombre && r.monto > 0)
  const columnas = (f.columnas || []).map((c, i) => {
    const accs = accionesDeColumna(p.acciones, i + 1)
    return {
      titulo: c.titulo, resumen: c.resumen || '', compacta: accs.length > MAX_LISTA, foto: zonas[i + 2] || null,
      etiquetaFoto: `Fotografía ${i + 2} · ${String(c.titulo || '').toLowerCase()}`,
      acciones: accs.map(a => ({
        titulo: a.cabildo_titulo || sinPunto(a.accion), monto: Number(a.monto) || 0, nota: notaPagina(a, reg), sinMonto: !(Number(a.monto) > 0) && !!a.monto_no_capturado && !sinMontoAprobado(a),
        detalle: [[fechaCorta(a.fecha), Number(a.monto) > 0 ? conMonto(a, reg) : notaPagina(a, reg)].filter(Boolean).join(' · '), CABILDO_NOTA_ACCION[a.id]].filter(Boolean).join('. '),
      })),
    }
  })
  return {
    rotulo: f.rotulo, nombre: f.nombre, adscripcion: f.adscripcion || '', regiduria: reg,
    cifras: (f.cifras || []).filter(c => c.valor).map(par),
    destacado: f.destacado_titulo ? {
      antetitulo: f.destacado_antetitulo || '', titulo: f.destacado_titulo, texto: f.destacado_texto || '',
      cifras: (f.destacado_cifras || []).filter(c => c.valor).map(par), foto: zonas[1] || null, pie: f.destacado_pie || '',
    } : null,
    montos: rubros.length ? { total: rubros.reduce((t, r) => t + r.monto, 0), rubros } : null,
    columnas,
  }
}

// Ficha provisional de la página a partir de lo capturado, cuando el
// integrante no tiene ficha editorial: el resumen hace de logro destacado y
// las acciones se reparten por fecha en columnas sin tema.
const fechaCorta = f => f ? new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : ''
const pesos = v => `$${Number(v || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 })}`
export function fichaBasica(p, fotosPorAccion = new Map()) {
  const fotos = [], reg = esRegiduria(p)
  ;[p.resumen, ...p.acciones].filter(Boolean).forEach(a => (fotosPorAccion.get(a.id) || []).forEach(f => fotos.push(f.bmp)))
  const accion = a => ({ titulo: a.accion, monto: Number(a.monto) || 0, detalle: [fechaCorta(a.fecha), Number(a.monto) > 0 ? conMonto(a, reg) : ''].filter(Boolean).join(' · ') })
  const n = Math.min(3, Math.ceil(p.acciones.length / 5)) || 0
  const columnas = Array.from({ length: n }, (_, i) => ({
    titulo: 'Acciones', foto: fotos[i + 1] || null, acciones: p.acciones.slice(i * 5, i * 5 + 5).map(accion),
  }))
  return {
    rotulo: p.cargo, nombre: p.nombre || p.cargo, adscripcion: '', regiduria: reg,
    cifras: [p.acciones.length ? [String(p.acciones.length), 'Acciones'] : null, p.monto > 0 ? [pesos(p.monto), reg ? 'Recurso gestionado' : 'Inversión'] : null].filter(Boolean),
    destacado: p.resumen ? { titulo: String(p.resumen.accion || '').replace(/\.$/, ''), texto: p.resumen.descripcion, cifras: [], foto: fotos[0] || null, pie: '' } : null,
    montos: null, columnas,
  }
}
