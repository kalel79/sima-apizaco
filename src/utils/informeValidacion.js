// ── Validador de consistencia de cifras del Informe de Gobierno ──────────────
// Revisa, antes de generar el PDF, que ninguna cifra del Informe contradiga a
// otra del mismo Informe. No corrige nada: detecta y propone. Cada hallazgo
// lleva una clave estable (regla + registros) para que Planeación pueda
// justificarlo con una nota (informeValidacionNotas.js).
//
// Prioridad A: contradicción visible para cualquier lector o cifra de los diez
// logros. B: imprecisión que conviene corregir. En la versión final, los A sin
// nota impiden generar el PDF; en el borrador solo se reportan.
//
// Funciones puras: reciben las filas de v_informe_acciones (sin formato), las
// fichas del Cabildo y los indicadores al corte (indicadoresAlCorte).
import { TEMA_RESUMEN_CABILDO } from './informeCabildo.js'

export const POBLACION_MUNICIPAL = 80725
export const PERIODO = { inicio: '2025-09-01', fin: '2026-08-31' }

export const REGLAS = {
  SUMA: 'Sumas',
  INDICADOR: 'Logro contra indicador',
  OBRA: 'Misma obra, distinta cifra',
  REPETIDO: 'Montos y cifras repetidos',
  FECHA: 'Fechas',
  TITULO: 'Título contra cuerpo',
  RAZON: 'Razones',
  BENEFICIARIOS: 'Beneficiarios',
  REFERENCIA: 'Referencias cruzadas',
}

// ── Utilidades de texto y números ────────────────────────────────────────────
const sinAcentos = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const pesosTxt = v => `$${Math.round(Number(v) || 0).toLocaleString('es-MX')}`
const numTxt = v => Number(v).toLocaleString('es-MX', { maximumFractionDigits: 2 })
const redondo = v => Math.round(Number(v) || 0)
const corto = (t, n = 90) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s }

// Primer número de un texto («1,600», «$79,757,545.13», «Más de 2,200 m²»).
// Los años sueltos (2024–2027) no cuentan como cifra.
export function primerNumero(t, { conAnios = false, sinPct = false } = {}) {
  for (const m of String(t || '').matchAll(/(?<![\p{L}\d.,])\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\p{L}\d])(\s*%)?/gu)) {
    const n = Number((m[1] + (m[2] || '')).replace(/,/g, ''))
    if (!conAnios && /^20(2[4-7])$/.test(m[1]) && !m[2]) continue
    if (sinPct && m[3]) continue
    return n
  }
  return null
}
const numerosEn = t => [...String(t || '').matchAll(/(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/g)].map(m => Number((m[1] + (m[2] || '')).replace(/,/g, '')))

const VACIAS = new Set(('porcentaje de del la las los el en y a al con para por que se su sus un una o e mas sobre respecto total ' +
  'realizados realizadas ejecutados ejecutadas programados programadas atendidos atendidas municipal municipales').split(' '))
const raices = t => new Set(sinAcentos(t).replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !VACIAS.has(w)).map(w => w.slice(0, 6)))
const comparten = (a, b) => { const x = raices(a), y = raices(b); return [...x].filter(w => y.has(w)).length }

// ── Meses mencionados en un texto ────────────────────────────────────────────
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MES = '(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|sept|oct|nov|dic)\\.?'
const mesNum = s => MESES.indexOf(sinAcentos(s).slice(0, 3).replace('set', 'sep')) + 1
const ym = (y, m) => Number(y) * 12 + (m - 1)
const textoYm = v => `${MESES[v % 12]} ${Math.floor(v / 12)}`

// Periodos que nombra el texto: «entre marzo y agosto de 2026», «abril – agosto
// 2026», «nov–dic 2025», «julio de 2026», «Oct 2025 – Jul 2026».
export function periodosEnTexto(texto) {
  const t = sinAcentos(texto)
  const out = []
  const reRango = new RegExp(`${MES}(?:\\s+(?:de\\s+)?(20\\d\\d))?\\s*(?:–|-|—|\\ba\\b|\\by\\b|al)\\s*${MES}\\s+(?:de\\s+|del\\s+)?(20\\d\\d)`, 'g')
  let usados = []
  for (const m of t.matchAll(reRango)) {
    const [, m1, y1, m2, y2] = m
    // «nov – feb 2026» sin año inicial: el primer mes es del año anterior.
    const y0 = y1 ? Number(y1) : mesNum(m1) > mesNum(m2) ? Number(y2) - 1 : Number(y2)
    out.push({ desde: ym(y0, mesNum(m1)), hasta: ym(y2, mesNum(m2)), rango: true, txt: m[0] })
    usados.push([m.index, m.index + m[0].length])
  }
  const reMes = new RegExp(`\\b${MES}\\s+(?:de\\s+|del\\s+)?(20\\d\\d)`, 'g')
  for (const m of t.matchAll(reMes)) {
    if (usados.some(([i, j]) => m.index >= i && m.index < j)) continue
    const v = ym(m[2], mesNum(m[1]))
    out.push({ desde: v, hasta: v, rango: false, txt: m[0] })
  }
  return out
}
// Eventos nombrados con su año («feria Apizaco 2026», «Copa Pana 2025»).
const reEventoAnio = /\b(feria|torneo|festival|edicion|campana|carrera|concurso|desfile|temporada|copa|serial)\b[^.;]{0,40}?\b(202[4-7])\b/g

// ── Unidades de las razones ──────────────────────────────────────────────────
function medidas(a) {
  const t = `${a.cifra_valor || ''} ${a.cifra_etiqueta || ''} ${a.descripcion || ''}`
  const s = sinAcentos(t)
  const de = re => { const m = s.match(re); return m ? Number(m[1].replace(/,/g, '')) : null }
  return {
    m2: de(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?)\s*(?:metros cuadrados|m2|m²)/),
    ml: de(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?)\s*(?:metros lineales|ml\b)/),
  }
}
const mediana = xs => { const v = [...xs].sort((a, b) => a - b); const n = v.length; return n ? (n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : null }

// Calles y obras nombradas en un texto, para emparejar Cabildo con los ejes.
const NOMBRE_VIA = /\b(calle|avenida|av\.|prolongacion|privada|camino|bulevar|blvd\.)\s+((?:[a-z0-9ñ]+\s?){1,4}?)(?=[,.;:]|\s(?:entre|en|con|de la comunidad|del|primera|segunda|tercera)\b|$)/g
export function viasEn(texto) {
  const out = new Set()
  for (const m of sinAcentos(texto).matchAll(NOMBRE_VIA)) {
    const via = `${m[1].replace('av.', 'avenida').replace('blvd.', 'bulevar')} ${m[2].trim()}`
    if (m[2].trim().length >= 3) out.add(via)
  }
  return out
}

// ══════════════════════════════════════════════════════════════════════════
export function validarInforme({ acciones = [], fichasCabildo = [], indicadoresPorEje = {}, periodo = PERIODO, poblacion = POBLACION_MUNICIPAL } = {}) {
  const hallazgos = []
  const add = (regla, prioridad, registros, texto, extra = {}) => {
    const ids = [...new Set(registros.map(a => a.id))].sort((x, y) => x - y)
    const base = registros[0] || {}
    hallazgos.push({
      clave: `${regla}:${extra.sufijo || ids.map(i => '#' + i).join('+')}`, regla, prioridad, ids,
      area: extra.area ?? base.area ?? '', eje: extra.eje ?? base.eje_codigo ?? '', titulo: extra.titulo ?? corto(base.accion, 80),
      texto, cabildo: !!extra.cabildo, ficha: extra.ficha ?? null,
    })
  }
  const inds = Object.values(indicadoresPorEje).flat()
  const indPorId = new Map(inds.map(i => [i.indicador_id, i]))
  const esResumen = a => a.tema === TEMA_RESUMEN_CABILDO
  const delCabildo = a => /Regidur|Presidencias de Comunidad|Sindicatura/i.test(a.area || '') && !!a.coordinacion
  const logros = acciones.filter(a => !delCabildo(a))
  const cabildo = acciones.filter(delCabildo)
  const monto = a => redondo(a.monto)
  const enDiez = a => !!a.destacado_informe

  // 1 · Sumas ─────────────────────────────────────────────────────────────
  // 1a. Fichas del Cabildo: la «Inversión» de la banda, los rubros y las
  // acciones con monto (sin el registro de resumen) deben cuadrar.
  for (const f of fichasCabildo) {
    const accs = cabildo.filter(a => a.coordinacion === f.clave)
    if (!accs.length) continue
    const conMonto = accs.filter(a => !esResumen(a) && monto(a) > 0)
    const suma = conMonto.reduce((t, a) => t + monto(a), 0)
    const banda = (f.cifras || []).find(c => /inversi|ingreso|recurso|gesti/i.test(c.etiqueta || '') && /\$/.test(c.valor || ''))
    const rubros = (f.rubros || []).reduce((t, r) => t + redondo(r.monto), 0)
    const ctxF = { area: f.rotulo, eje: 'Cabildo', titulo: f.nombre, cabildo: true, ficha: f.id }
    if (banda) {
      const v = primerNumero(banda.valor)
      // «Inversión en obra» excluye a propósito lo que no es obra: se avisa como B.
      const parcial = /en obra/i.test(banda.etiqueta || '')
      if (v != null && redondo(v) !== suma) {
        const dif = suma - redondo(v)
        const fuera = conMonto.filter(a => Math.abs(monto(a) - dif) <= 1)
        add('SUMA', parcial ? 'B' : 'A', fuera.length ? fuera : conMonto, `La banda dice «${banda.valor} · ${banda.etiqueta}», pero las ${conMonto.length} acciones con monto de la ficha suman ${pesosTxt(suma)} (diferencia ${pesosTxt(dif)}).` +
          (fuera.length ? ` Queda fuera del total: ${fuera.map(a => `#${a.id} «${corto(a.accion, 60)}» (${pesosTxt(a.monto)})`).join('; ')}.` : ''), { ...ctxF, sufijo: `ficha${f.id}-banda` })
      }
      if (rubros > 0 && v != null && rubros !== redondo(v)) {
        add('SUMA', parcial ? 'B' : 'A', [], `La banda dice ${banda.valor} y los rubros de la ficha suman ${pesosTxt(rubros)}.`, { ...ctxF, sufijo: `ficha${f.id}-rubros` })
      }
    } else if (conMonto.length && rubros > 0 && rubros !== suma) {
      add('SUMA', 'B', conMonto, `Los rubros suman ${pesosTxt(rubros)} y las acciones con monto ${pesosTxt(suma)}.`, { ...ctxF, sufijo: `ficha${f.id}-rubros` })
    }
    // Un monto de la cifra destacada que no corresponde a ninguna acción.
    for (const c of f.destacado_cifras || []) {
      if (!/\$/.test(c.valor || '')) continue
      const v = redondo(primerNumero(c.valor))
      const sumaVarias = conMonto.filter(a => (a.cabildo_titulo || a.accion || '').length).reduce((t, a) => t + monto(a), 0)
      if (!conMonto.some(a => Math.abs(monto(a) - v) <= 1) && Math.abs(sumaVarias - v) > 1 && !accs.some(a => esResumen(a) && Math.abs(monto(a) - v) <= 1)) {
        // Puede ser la suma de dos etapas: se acepta si dos acciones la suman.
        const dos = conMonto.some((a, i) => conMonto.slice(i + 1).some(b => Math.abs(monto(a) + monto(b) - v) <= 1))
        if (!dos) add('SUMA', 'B', [], `La cifra destacada «${c.valor} · ${c.etiqueta}» no coincide con el monto de ninguna acción de la ficha.`, { ...ctxF, sufijo: `ficha${f.id}-destacado` })
      }
    }
  }

  // 1b. Infografías: la serie mensual, el desglose y la composición suman la
  // cifra que publican.
  for (const a of acciones) {
    const d = a.diagrama
    if (!d || typeof d !== 'object') continue
    const prio = enDiez(a) ? 'A' : 'B'
    if (d.tipo === 'serie_mensual' && Array.isArray(d.serie) && d.total) {
      const s = d.serie.reduce((t, x) => t + (Number(x[2]) || 0), 0)
      const tot = primerNumero(d.total)
      const sr = d.serie.reduce((t, x) => t + redondo(x[2]), 0)
      if (tot != null && (Math.abs(s - tot) >= 0.5 || sr !== redondo(tot))) {
        add('SUMA', prio, [a], `La gráfica mensual suma ${pesosTxt(s)} con centavos y ${pesosTxt(sr)} en pesos cerrados (lo que se lee en las barras); el total impreso es ${pesosTxt(tot)}.`)
      }
    }
    const partes = d.tipo === 'composicion' ? d.partes : d.tipo === 'barras' ? d.desglose : null
    const cifra = primerNumero(d.cifra)
    // Solo si la cifra y las partes están en la misma unidad (pesos o no).
    const partesEnPesos = Array.isArray(partes) && partes.some(x => /\$/.test(String(x[2] || '')))
    if (Array.isArray(partes) && partes.length > 1 && cifra != null && partesEnPesos === /\$/.test(d.cifra)) {
      const s = partes.reduce((t, x) => t + (Number(x[1]) || 0), 0)
      const esDinero = /\$/.test(d.cifra)
      if (Math.abs(s - cifra) > (esDinero ? 1 : 0.01)) {
        add('SUMA', prio, [a], `La infografía «${d.titulo || a.accion}» publica ${d.cifra}, pero sus partes suman ${esDinero ? pesosTxt(s) : numTxt(s)}.`)
      }
    }
    if (d.tipo === 'proporcion' && Number(d.parte) > Number(d.total)) {
      add('SUMA', prio, [a], `La proporción publica ${d.parte} de ${d.total}: la parte es mayor que el total.`)
    }
  }

  // 1c. Un logro cuyo monto es la suma de otros logros de la misma área: la
  // inversión del eje lo cuenta dos veces.
  const porArea = new Map()
  logros.forEach(a => { if (monto(a) > 0) (porArea.get(a.area) || porArea.set(a.area, []).get(a.area)).push(a) })
  for (const [area, xs] of porArea) {
    if (xs.length < 3) continue
    const total = xs.reduce((t, a) => t + monto(a), 0)
    for (const a of xs) {
      const resto = total - monto(a)
      if (resto > 0 && Math.abs(resto - monto(a)) / monto(a) <= 0.05 && /recurso|destinad|informe|total|suma/i.test(`${a.accion} ${a.cifra_etiqueta || ''}`)) {
        add('SUMA', 'A', [a, ...xs.filter(x => x !== a)], `«${corto(a.accion, 70)}» (${pesosTxt(a.monto)}) equivale a la suma de los demás logros de ${area} (${pesosTxt(resto)}). Si es el mismo recurso, la inversión del eje lo cuenta dos veces.`, { sufijo: `#${a.id}-dobleconteo`, area })
      }
    }
  }
  // 1d. Dinero en la cifra o el título que no entra en la inversión (monto 0).
  for (const a of logros) {
    if (monto(a) > 0) continue
    const v = primerNumero(a.cifra_valor)
    if (/\$/.test(a.cifra_valor || '') && v >= 1000 && /invers|gestion|obra|destinad|aplicad/i.test(sinAcentos(`${a.cifra_etiqueta} ${a.accion}`))) {
      add('SUMA', enDiez(a) ? 'A' : 'B', [a], `La cifra «${a.cifra_valor} ${a.cifra_etiqueta}» es dinero de obra o gestión, pero el monto capturado es 0: no entra en la inversión del eje ni de los diez logros. Definir si es inversión municipal.`)
    }
  }

  // 2 · Logro contra indicador ────────────────────────────────────────────
  for (const a of logros) {
    const c = primerNumero(a.cifra_valor)
    if (c == null || /%/.test(a.cifra_valor || '') && c <= 100 && !a.indicador_id) continue
    const i = indPorId.get(a.indicador_id)
    const acumulado = String(a.fecha || '').slice(0, 10) === periodo.fin
    const r8 = i?.resultado, ma = i?.meta_anual, m8 = i?.meta_evaluable
    if (i) {
      const ref = `${i.clave} «${corto(i.indicador, 70)}»: meta anual ${ma != null ? numTxt(ma) : '—'}, meta ene–ago ${m8 != null ? numTxt(m8) : '—'}, resultado ene–ago ${r8 != null ? numTxt(r8) : '—'}`
      if (ma != null && c === ma && c !== r8) {
        add('INDICADOR', 'A', [a], `La cifra ${a.cifra_valor} es la meta anual de su indicador, no el resultado. ${ref}.`)
        continue
      }
      if (m8 != null && c === m8 && r8 != null && c !== r8) {
        add('INDICADOR', 'A', [a], `La cifra ${a.cifra_valor} es la meta programada de enero a agosto, no el resultado. ${ref}.`)
        continue
      }
      if (r8 != null && c === r8) {
        if (acumulado) add('INDICADOR', 'A', [a], `La cifra ${a.cifra_valor} es el acumulado de enero a agosto de 2026 de su indicador, pero el logro se rotula «sep 2025 – ago 2026». O la cifra cubre ocho meses (corregir el rótulo o anotar el periodo) o faltan cuatro meses. ${ref}.`)
        continue
      }
      // Misma materia y cifra distinta: el logro y el anexo dicen cosas distintas.
      if (r8 != null && !/\$/.test(a.cifra_valor || '') && comparten(a.cifra_etiqueta || a.accion, i.indicador) >= 2) {
        const razon = r8 > 0 ? c / r8 : Infinity
        add('INDICADOR', razon >= 2 || razon <= 0.5 ? 'A' : 'B', [a], `El logro publica ${a.cifra_valor} ${a.cifra_etiqueta || ''} y su indicador en el anexo ${numTxt(r8)}${ma != null ? ` (meta anual ${numTxt(ma)})` : ''}, sin nota que explique la diferencia. ${ref}.`)
        continue
      }
    }
    // La cifra coincide con la meta anual de otro indicador de la misma área.
    if (c >= 10) {
      const otro = inds.find(x => x.area === a.area && x.indicador_id !== a.indicador_id && x.meta_anual === c && x.resultado !== c)
      if (otro) add('INDICADOR', 'A', [a], `La cifra ${a.cifra_valor} es la meta anual de ${otro.clave} «${corto(otro.indicador, 70)}» (resultado ene–ago ${otro.resultado != null ? numTxt(otro.resultado) : '—'}). El logro está ligado a ${i ? i.clave : 'ningún indicador'}.`)
    }
  }
  // El mismo indicador (mismo nombre) en más de un eje o área.
  const porNombre = new Map()
  inds.forEach(i => { const k = sinAcentos(i.indicador).replace(/[^a-z ]/g, '').trim(); (porNombre.get(k) || porNombre.set(k, []).get(k)).push(i) })
  for (const xs of porNombre.values()) {
    if (xs.length < 2) continue
    const pcts = xs.map(i => i.pct_cumplimiento == null ? 'sin medición' : `${numTxt(i.pct_cumplimiento * 100)} %`)
    const medidos = xs.filter(i => i.pct_cumplimiento != null).map(i => Math.round(i.pct_cumplimiento * 1000))
    add('INDICADOR', new Set(medidos).size > 1 ? 'A' : 'B', [], `El indicador «${corto(xs[0].indicador, 80)}» está ${xs.length} veces en el catálogo: ${xs.map((i, k) => `${i.clave} (${i.area}, ${pcts[k]})`).join('; ')}.`, { sufijo: `ind-${xs.map(i => i.indicador_id).join('+')}`, area: xs.map(i => i.area).join(' / '), eje: 'Anexo', titulo: corto(xs[0].indicador, 80) })
  }

  // 3 · Misma obra, distinta cifra ─────────────────────────────────────────
  const viasLogro = logros.map(a => [a, viasEn(`${a.accion}. ${a.descripcion}`)])
  for (const c of cabildo.filter(x => !esResumen(x))) {
    const vc = viasEn(`${c.cabildo_titulo || ''}. ${c.accion}. ${c.descripcion}`)
    if (!vc.size) continue
    for (const [a, va] of viasLogro) {
      const comun = [...vc].filter(v => va.has(v))
      if (!comun.length) continue
      const mc = medidas(c), ml = medidas(a)
      const difs = []
      if (monto(c) > 0 && monto(a) > 0 && monto(c) !== monto(a)) difs.push(`monto ${pesosTxt(c.monto)} en Cabildo y ${pesosTxt(a.monto)} en el eje`)
      if (mc.m2 && ml.m2 && mc.m2 !== ml.m2) difs.push(`${numTxt(mc.m2)} m² en Cabildo y ${numTxt(ml.m2)} m² en el eje`)
      if (!difs.length) continue
      const parecidos = monto(c) > 0 && monto(a) > 0 && Math.abs(monto(c) - monto(a)) / Math.max(monto(c), monto(a)) <= 0.1
      add('OBRA', parecidos ? 'A' : 'B', [c, a], `La obra en ${comun.join(', ')} aparece dos veces con cifras distintas: ${difs.join('; ')}.${parecidos ? ' Por la cercanía de las cifras, parece la misma obra.' : ' Confirmar si es la misma obra o una etapa distinta.'}`, { titulo: comun.join(', ') })
    }
  }
  // La misma obra con dos montos dentro de los ejes o del Cabildo, citada en el
  // texto de otro registro (p. ej. la planta de tratamiento).
  for (const a of acciones) {
    for (const m of String(a.descripcion || '').matchAll(/planta de tratamiento[^.]*?\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d+)?)/gi)) {
      const v = redondo(m[1].replace(/,/g, ''))
      const otras = acciones.filter(b => b !== a && /planta (de tratamiento|tratadora)/i.test(b.accion) && monto(b) > 0 && monto(b) !== v)
      otras.forEach(b => add('OBRA', 'A', [a, b], `La planta de tratamiento aparece con ${pesosTxt(v)} en el texto de #${a.id} (${a.area}) y con ${pesosTxt(b.monto)} en #${b.id} (${b.area}).`, { titulo: 'Planta de tratamiento' }))
    }
  }

  // 4 · Montos y cifras repetidos ─────────────────────────────────────────
  const porMonto = new Map()
  acciones.filter(a => !esResumen(a)).forEach(a => { const m = monto(a); if (m >= 1000) (porMonto.get(m) || porMonto.set(m, []).get(m)).push(a) })
  for (const [m, xs] of porMonto) {
    if (xs.length < 2) continue
    add('REPETIDO', 'B', xs, `El monto ${pesosTxt(m)} se repite en ${xs.length} registros distintos: ${xs.map(a => `#${a.id} ${a.area} «${corto(a.cabildo_titulo || a.accion, 55)}»`).join('; ')}. Confirmar que no es arrastre de captura.`, { titulo: `Monto ${pesosTxt(m)}`, sufijo: `monto${m}` })
  }
  // Rubros de las fichas iguales entre sí.
  const rubrosIguales = new Map()
  fichasCabildo.forEach(f => (f.rubros || []).forEach(r => { const m = redondo(r.monto); if (m >= 1000) (rubrosIguales.get(m) || rubrosIguales.set(m, []).get(m)).push(`${f.nombre} · ${r.nombre}`) }))
  for (const [m, xs] of rubrosIguales) if (xs.length > 1) add('REPETIDO', 'B', [], `El rubro de ${pesosTxt(m)} se repite en dos fichas del Cabildo: ${xs.join('; ')}.`, { sufijo: `rubro${m}`, area: 'Cabildo', eje: 'Cabildo', titulo: `Rubro ${pesosTxt(m)}`, cabildo: true })
  // Beneficiarios iguales en logros de la misma área (sin la población
  // municipal ni cifras redondas, que suelen ser estimaciones de aforo).
  const porBenef = new Map()
  logros.forEach(a => {
    const b = Number(a.beneficiarios) || 0
    if (b >= 250 && b !== poblacion && b % 500 !== 0) { const k = `${a.area}|${b}`; (porBenef.get(k) || porBenef.set(k, []).get(k)).push(a) }
  })
  for (const [k, xs] of porBenef) {
    if (xs.length < 2 || xs.length > 4) continue
    const b = Number(k.split('|')[1])
    add('REPETIDO', 'B', xs, `${xs.length} registros de ${xs[0].area} declaran exactamente ${numTxt(b)} beneficiarios: ${xs.map(a => `#${a.id} «${corto(a.accion, 60)}»`).join('; ')}.`, { titulo: `${numTxt(b)} beneficiarios`, sufijo: `benef${b}-${xs.map(a => a.id).join('+')}` })
  }

  // 5 · Fechas ──────────────────────────────────────────────────────────
  const ini = ym(...periodo.inicio.split('-').slice(0, 2).map(Number)), fin = ym(...periodo.fin.split('-').slice(0, 2).map(Number))
  for (const a of acciones) {
    const f = String(a.fecha || '').slice(0, 10)
    if (!f) continue
    const [fy, fm] = f.split('-').map(Number), fv = ym(fy, fm)
    const acumulado = f === periodo.fin
    if (fv < ini || fv > fin) { add('FECHA', 'A', [a], `La fecha ${f} está fuera del periodo del Informe.`); continue }
    // Las menciones del corte («Corte al 31 ago 2026») no son el periodo del logro.
    const texto = `${a.accion}. ${a.descripcion}. ${a.cifra_etiqueta || ''}. ${a.diagrama?.pie_der || ''}. ${a.diagrama?.pie || ''}`
      .replace(/(corte|cierre)\s+(al|de)\s+(\d{1,2}\s+(de\s+)?)?[a-záéíóú]+\.?\s+(de\s+)?20\d\d/gi, '')
    const pers = periodosEnTexto(texto)
    if (!acumulado && pers.length) {
      const desde = Math.min(...pers.map(p => p.desde)), hasta = Math.max(...pers.map(p => p.hasta))
      if (fv < desde - 0 || fv > hasta) {
        const lejos = Math.min(Math.abs(fv - desde), Math.abs(fv - hasta))
        add('FECHA', lejos >= 2 || enDiez(a) ? 'A' : 'B', [a], `La fecha del encabezado (${f}) queda fuera de lo que dice el texto: ${[...new Set(pers.map(p => `«${p.txt}»`))].join(', ')} (${textoYm(desde)} a ${textoYm(hasta)}).`)
        continue
      }
      if (pers.some(p => p.rango && p.hasta > p.desde)) {
        add('FECHA', 'B', [a], `El encabezado lleva un solo día (${f}) y el texto describe un periodo: ${pers.filter(p => p.rango).map(p => `«${p.txt}»`).join(', ')}.`)
        continue
      }
    }
    const anios = new Set([...sinAcentos(texto).matchAll(reEventoAnio)].map(m => Number(m[2])))
    if (anios.size && !anios.has(fy)) {
      add('FECHA', 'A', [a], `El texto nombra el evento con el año ${[...anios].join(' y ')} y la fecha del encabezado es ${f}.`)
    }
  }

  // 6 · Título contra cuerpo ──────────────────────────────────────────────
  for (const a of logros) {
    const n = primerNumero(a.accion, { sinPct: true })
    if (n == null || n < 2) continue
    const cuerpo = numerosEn(a.descripcion)
    const c = primerNumero(a.cifra_valor)
    const prio = enDiez(a) ? 'A' : 'B'
    // Unidad: la palabra que sigue al número del título y la primera de la
    // etiqueta de la cifra («2,245 personas» y «atenciones prehospitalarias»).
    const nTxt = n.toLocaleString('en-US', { maximumFractionDigits: 2 })
    const uTit = sinAcentos(a.accion).match(new RegExp(`${nTxt.replace(/[.]/g, '\\.')}\\s+(?:de\\s+|mas\\s+)?([a-zñ]+)`))?.[1]
    const uCif = sinAcentos(a.cifra_etiqueta).match(/^(?:de\s+)?([a-zñ]+)/)?.[1]
    const mismaUnidad = uTit && uCif && uTit.slice(0, 5) === uCif.slice(0, 5)
    if (c != null && !/%/.test(a.cifra_valor || '') && c !== n && mismaUnidad && !numerosEn(a.accion).includes(c)) {
      add('TITULO', prio, [a], `El título dice ${numTxt(n)} ${uTit} y la cifra destacada ${a.cifra_valor} ${a.cifra_etiqueta || ''}.`)
    } else if (!cuerpo.includes(n)) {
      add('TITULO', 'B', [a], `El número del título (${numTxt(n)}) no aparece en el texto del logro.`)
    }
    if (c === n && uTit && uCif && uTit.slice(0, 5) !== uCif.slice(0, 5) && !['de', 'mas', 'en', 'para', 'por', 'a', 'al', 'y'].includes(uTit)) {
      add('TITULO', 'B', [a], `La misma cifra con distinta unidad: el título dice «${numTxt(n)} ${uTit}» y la cifra destacada «${a.cifra_valor} ${a.cifra_etiqueta}».`, { sufijo: `#${a.id}-unidad` })
    }
    const b = Number(a.beneficiarios) || 0
    if (b > 0 && n !== b && c === n && /persona|mujer|hombre|habitante|alumn|estudiant|nin|joven|beneficiad|participant/i.test(a.cifra_etiqueta || '') && Math.abs(b - n) / Math.max(b, n) > 0.2) {
      add('TITULO', 'B', [a], `El título y la cifra dicen ${numTxt(n)} y el campo de beneficiarios ${numTxt(b)}.`, { sufijo: `#${a.id}-benef` })
    }
  }

  // 7 · Razones ───────────────────────────────────────────────────────────
  const conM2 = acciones.filter(a => !esResumen(a) && monto(a) > 0).map(a => ({ a, ...medidas(a) }))
  for (const [k, nom] of [['m2', 'metro cuadrado'], ['ml', 'metro lineal']]) {
    const xs = conM2.filter(x => x[k] > 0).map(x => ({ ...x, r: monto(x.a) / x[k] }))
    if (xs.length < 4) continue
    const med = mediana(xs.map(x => x.r))
    xs.filter(x => x.r > 2 * med || x.r < med / 2).forEach(x => add('RAZON', enDiez(x.a) ? 'A' : 'B', [x.a],
      `${pesosTxt(x.a.monto)} para ${numTxt(x[k])} ${k === 'm2' ? 'm²' : 'm'}: ${pesosTxt(x.r)} por ${nom}, contra una mediana de ${pesosTxt(med)} en las ${xs.length} obras con esa medida. Confirmar la superficie o el monto.`, { sufijo: `#${x.a.id}-${k}` }))
  }
  // Costo por beneficiario dentro de la misma área (al menos 4 registros).
  const porAreaB = new Map()
  logros.filter(a => monto(a) > 0 && Number(a.beneficiarios) > 0).forEach(a => (porAreaB.get(a.area) || porAreaB.set(a.area, []).get(a.area)).push(a))
  for (const [area, xs] of porAreaB) {
    if (xs.length < 4) continue
    const med = mediana(xs.map(a => monto(a) / a.beneficiarios))
    xs.filter(a => { const r = monto(a) / a.beneficiarios; return r > 4 * med || r < med / 4 }).forEach(a => add('RAZON', 'B', [a],
      `${pesosTxt(a.monto)} para ${numTxt(a.beneficiarios)} beneficiarios: ${pesosTxt(monto(a) / a.beneficiarios)} por persona, contra una mediana de ${pesosTxt(med)} en ${area}.`, { sufijo: `#${a.id}-benef` }))
  }

  // 8 · Beneficiarios ─────────────────────────────────────────────────────
  for (const a of acciones) {
    const b = Number(a.beneficiarios) || 0
    if (b > poblacion) add('BENEFICIARIOS', 'A', [a], `Declara ${numTxt(b)} beneficiarios, más que la población del municipio (${numTxt(poblacion)}).`)
    // Universo que el propio texto declara («para 43 personas», «de las 180»).
    const u = sinAcentos(a.descripcion).match(/\bde (?:las|los) (\d{1,3}(?:,\d{3})*|\d+) (?:personas|alumn|estudiant|docentes|mujeres|habitantes)/)
    if (u && b > Number(u[1].replace(/,/g, ''))) add('BENEFICIARIOS', 'B', [a], `Declara ${numTxt(b)} beneficiarios y el texto habla de un universo de ${u[1]}.`, { sufijo: `#${a.id}-universo` })
  }

  const orden = { A: 0, B: 1 }
  hallazgos.sort((x, y) => orden[x.prioridad] - orden[y.prioridad] || x.eje.localeCompare(y.eje) || x.area.localeCompare(y.area, 'es'))
  return hallazgos
}

// 9 · Referencias cruzadas (después de maquetar). refs: las de ctx con su
// resolución (resolverReferencias): «Véase también» que no llegó a un logro
// que remita de vuelta y cayó en la primera página del eje.
export function validarReferencias(refs = [], logros = []) {
  return refs.filter(r => r.tipo === 'eje' && r.resuelta === 'eje').map(r => ({
    clave: `REFERENCIA:p${r.pag}-${r.de}-${r.a}`, regla: 'REFERENCIA', prioridad: 'B', ids: r.id ? [r.id] : [], area: '', eje: r.de,
    titulo: `«Véase también» en la p. ${r.pag}`, pag: r.pag,
    texto: `La remisión de la p. ${r.pag} lleva a la p. ${r.destino}, donde empiezan los logros del eje ${r.a}, porque ningún logro de ese eje remite de vuelta. Marcar en el eje ${r.a} el logro correspondiente (eje de referencia ${r.de}) o quitar la remisión.`,
  }))
}

// Página de cada hallazgo, cuando ya se maquetó: la del primer registro.
export function conPaginas(hallazgos, paginaDe = () => null) {
  return hallazgos.map(h => ({ ...h, pag: h.pag ?? h.ids.map(paginaDe).find(p => p != null) ?? null }))
}

// Hallazgos A sin nota que los justifique: impiden la versión final.
export function bloqueantes(hallazgos, notas = {}) {
  return hallazgos.filter(h => h.prioridad === 'A' && !notas[h.clave])
}

// ── Reporte validacion_informe.md ───────────────────────────────────────────
export function reporteValidacion(hallazgos, { notas = {}, fecha = new Date(), version = 'borrador' } = {}) {
  const n = p => hallazgos.filter(h => h.prioridad === p).length
  const abiertos = bloqueantes(hallazgos, notas).length
  const lin = []
  lin.push('# Validación de cifras del Segundo Informe de Gobierno', '')
  lin.push(`Generado el ${fecha.toLocaleString('es-MX')} · versión ${version}.`, '')
  lin.push(`**${hallazgos.length} hallazgos**: ${n('A')} de prioridad A y ${n('B')} de prioridad B. ${abiertos ? `**${abiertos} A sin nota impiden la versión final.**` : 'Ningún hallazgo A abierto.'}`, '')
  lin.push('Prioridad A: contradicción visible para el lector o cifra de los diez logros. B: imprecisión que conviene corregir. ' +
    'Para justificar un hallazgo sin cambiar la cifra, agrega su clave con una nota en `src/utils/informeValidacionNotas.js`.', '')
  lin.push('## Resumen por regla', '', '| Regla | A | B |', '|---|---|---|')
  for (const [k, nom] of Object.entries(REGLAS)) {
    const xs = hallazgos.filter(h => h.regla === k)
    if (xs.length) lin.push(`| ${nom} | ${xs.filter(h => h.prioridad === 'A').length} | ${xs.filter(h => h.prioridad === 'B').length} |`)
  }
  lin.push('')
  // Por página y, dentro de ella, por área.
  const pags = [...new Set(hallazgos.map(h => h.pag ?? null))].sort((a, b) => (a ?? 1e9) - (b ?? 1e9))
  lin.push('## Hallazgos por página y área', '')
  for (const p of pags) {
    lin.push(`### ${p != null ? `Página ${p}` : 'Sin página (catálogo, datos o registros fuera del PDF)'}`, '')
    const xs = hallazgos.filter(h => (h.pag ?? null) === p).sort((a, b) => a.area.localeCompare(b.area, 'es') || a.prioridad.localeCompare(b.prioridad))
    for (const h of xs) {
      const nota = notas[h.clave]
      lin.push(`- **${h.prioridad} · ${REGLAS[h.regla]}** · ${h.area || '—'}${h.eje ? ` (${h.eje})` : ''} · ${h.ids.length ? h.ids.map(i => '#' + i).join(', ') : h.titulo}`)
      lin.push(`  ${h.texto}`)
      lin.push(`  Clave: \`${h.clave}\`${nota ? ` · **Nota:** ${nota}` : ''}`)
    }
    lin.push('')
  }
  return lin.join('\n')
}
