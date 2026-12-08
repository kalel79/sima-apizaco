// ── Proyección al cierre del ejercicio de los indicadores del Informe ────────
// Funciones puras (sin PDF ni base de datos), con su prueba en
// scripts/test-proyeccion.mjs. Método (aprobado el 8 dic 2026):
//
//   · Avance al corte: resultado acumulado / meta acumulada (cifra oficial).
//   · Proyección central: lo ya logrado más el ritmo de los tres meses
//     recientes (resultado / meta programada) aplicado a las metas que faltan:
//         P = R + ρrec × (meta de los meses posteriores al corte)
//         cumplimiento proyectado = P / meta anual
//     Si esos tres meses no tienen meta, se usa el ritmo de todo el periodo y
//     la confianza baja un nivel.
//   · Rango probable de 80 %: ρrec ± t(0.90, n−1) × s / √3, con s la
//     desviación estándar de las razones mensuales resultado/meta; el piso es
//     lo ya logrado (un acumulado no baja).
//   · Confianza: alta (6 meses o más con captura y CV ≤ 0.15), media (3 o más
//     y CV ≤ 0.35), baja en lo demás.
//   · No se proyecta: sin dato, sin meta, Fin y Propósito (se miden al cierre)
//     y series con menos de tres meses de captura.
//   · Agregados (programa, eje, Informe): promedio del cumplimiento de los
//     indicadores con tope de 150 %, para que uno sobrecumplido no compense a
//     otro rezagado ni pesen más los que cuentan miles de unidades.

export const TOPE = 1.5
export const MIN_MESES = 3
// t de Student de dos colas al 80 % (cuantil 0.90) por grados de libertad.
const T90 = [Infinity, 3.078, 1.886, 1.638, 1.533, 1.476, 1.440, 1.415, 1.397, 1.383, 1.372, 1.363]
export const t90 = gl => T90[Math.max(1, Math.min(gl, T90.length - 1))]

// Por qué un indicador no se proyecta (para el renglón del anexo).
export const MOTIVO = {
  sin_dato: 'Sin dato: el área no ha reportado',
  sin_meta: 'Sin meta al corte: no se califica ni se proyecta',
  anual: 'Se mide al cierre del ejercicio',
  serie_corta: 'Sin proyección: menos de tres meses con captura',
  sin_meta_anual: 'Sin meta anual programada',
}

const suma = (a, b = 0, c = a.length) => a.slice(b, c).reduce((t, v) => t + (Number(v) || 0), 0)
const esAnual = nivel => /^(fin|prop)/i.test(String(nivel || '').trim())

// ind: { metasMes: [12 números], resMes: [12, null = sin captura],
//        nivel_mir, pct_cumplimiento, semaforo }; mes: mes de corte (1–12).
export function proyectarIndicador(ind, mes) {
  if (ind.semaforo == null && ind.pct_cumplimiento == null && !(ind.resMes || []).some(v => v != null)) return { tipo: 'sin_dato' }
  if (ind.pct_cumplimiento == null) return { tipo: 'sin_meta' }
  if (esAnual(ind.nivel_mir)) return { tipo: 'anual' }
  const m = Array.from({ length: 12 }, (_, i) => Number(ind.metasMes?.[i]) || 0)
  const r = Array.from({ length: 12 }, (_, i) => ind.resMes?.[i] == null ? null : Number(ind.resMes[i]) || 0)
  const meses = r.slice(0, mes).filter(v => v != null).length
  if (meses < MIN_MESES) return { tipo: 'serie_corta', meses }
  const anual = suma(m)
  if (!(anual > 0)) return { tipo: 'sin_meta_anual' }
  const R = suma(r, 0, mes), M = suma(m, 0, mes), resto = suma(m, mes)
  // Ritmo reciente: los tres meses hasta el corte (sin captura cuenta como 0,
  // igual que en el acumulado oficial).
  const desde = Math.max(0, mes - 3)
  const mRec = suma(m, desde, mes)
  const respaldo = !(mRec > 0)
  const ritmo = respaldo ? (M > 0 ? R / M : 0) : suma(r, desde, mes) / mRec
  // Razones mensuales resultado/meta de los meses con meta.
  const razones = []
  for (let i = 0; i < mes; i++) if (m[i] > 0) razones.push((r[i] ?? 0) / m[i])
  const n = razones.length
  const media = n ? razones.reduce((t, v) => t + v, 0) / n : 0
  const s = n > 1 ? Math.sqrt(razones.reduce((t, v) => t + (v - media) ** 2, 0) / (n - 1)) : 0
  const d = n > 1 ? t90(n - 1) * s / Math.sqrt(Math.min(3, n)) : 0
  const P = R + ritmo * resto
  const bajo = R + Math.max(0, ritmo - d) * resto, alto = R + (ritmo + d) * resto
  const cv = media > 0 ? s / media : Infinity
  let nivel = meses >= 6 && cv <= 0.15 ? 2 : meses >= MIN_MESES && cv <= 0.35 ? 1 : 0
  if (respaldo) nivel = Math.max(0, nivel - 1)
  return {
    tipo: 'proyectable', meses, anual, R, M, resto, ritmo, respaldo, P, bajo, alto,
    cierre: P / anual, cierreBajo: bajo / anual, cierreAlto: alto / anual,
    confianza: ['baja', 'media', 'alta'][nivel], acM: acumula(m), acR: acumula(r.slice(0, mes)),
  }
}
const acumula = a => a.reduce((o, v) => (o.push((o.length ? o[o.length - 1] : 0) + (Number(v) || 0)), o), [])

// Promedio de cumplimientos con tope (null si no hay ninguno).
export function promedioAcotado(valores) {
  const v = valores.filter(x => x != null && Number.isFinite(x))
  return v.length ? v.reduce((t, x) => t + Math.min(x, TOPE), 0) / v.length : null
}

// Resumen de un grupo de indicadores ya proyectados ({ pct_cumplimiento, proy }).
export function resumenGrupo(inds) {
  const ev = inds.filter(i => i.pct_cumplimiento != null)
  const pr = inds.filter(i => i.proy?.tipo === 'proyectable')
  return {
    total: inds.length, evaluables: ev.length, proyectables: pr.length,
    avance: promedioAcotado(ev.map(i => i.pct_cumplimiento)),
    cierre: promedioAcotado(pr.map(i => i.proy.cierre)),
    cierreBajo: promedioAcotado(pr.map(i => i.proy.cierreBajo)),
    cierreAlto: promedioAcotado(pr.map(i => i.proy.cierreAlto)),
    verdeCierre: pr.filter(i => i.proy.cierre >= 0.9).length,
  }
}

// Semáforo con los umbrales del Informe (cumplimiento como fracción).
export const semaforoDeCumplimiento = p => p == null ? null : p >= 1.10 ? 'ÓPTIMO' : p >= 0.90 ? 'ADECUADO' : p >= 0.70 ? 'RIESGO' : 'CRÍTICO'
