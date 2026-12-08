// ── Formato uniforme de cifras del Informe ───────────────────────────────────
// Todo monto se publica igual: signo de peso, separador de miles y pesos cerrados
// ($24,660,599). Las áreas capturan montos de muchas formas ("150800",
// "24,660,598.91", "$500,000"): aquí se normalizan al generar el PDF, sin
// tocar lo capturado en SIMA.

export const pesos = v => `$${Number(v || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 })}`

// Rótulos de cifra que indican dinero aunque el valor venga sin "$".
const ES_DINERO = /inversi|monto|recurso|derrama|pesos|presupuest|costo|gasto|ingreso|recaud/i
// Número suelto, con o sin "$", comas de miles y decimales.
const NUMERO = /^\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?$/

// Cifra principal del logro: montos en pesos y cantidades con separador de
// miles. Textos como "1er lugar", "100%" o "[número]" quedan como están.
export function formatoCifra(valor, etiqueta, monto) {
  const s = String(valor ?? '').trim()
  const m = s.match(NUMERO)
  if (!m) return s
  const n = Number((m[1] + (m[2] || '')).replace(/,/g, ''))
  const mt = Number(monto) || 0
  // Si la cifra es el monto capturado (aun redondeado), se usa el monto exacto.
  const esMonto = mt > 0 && Math.abs(n - mt) < 1
  if (s.startsWith('$') || ES_DINERO.test(etiqueta || '') || esMonto) return pesos(esMonto ? mt : n)
  return n.toLocaleString('es-MX', { maximumFractionDigits: 2 })
}

// Montos dentro de un texto ("$150,800", "$4,480.", "$ 21610.8").
export const montosEnTexto = t => t == null ? t : String(t)
  // «$79.76 millones» no es un monto en pesos cerrados: se deja como está.
  .replace(/\$\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?!\d)(?!\s*(?:mil\b|millones|millón|M\b|mdp))/gi, (_, e, d) => pesos((e + (d || '')).replace(/,/g, '')))

// Porcentajes: siempre con espacio fijo entre la cifra y el signo («82.57 %»),
// como pide la ortografía; el espacio no se parte al final del renglón.
export const PCT = '\u00A0%'
export const porcentajes = t => typeof t === 'string' ? t.replace(/(\d)[ \u00A0]*%/g, '$1' + PCT) : t
// Aplica el formato de porcentajes a todos los textos de un dato capturado
// (acciones con su infografía, fichas, bloques), sin tocar lo guardado en SIMA.
export function conPorcentajes(v) {
  if (typeof v === 'string') return porcentajes(v)
  if (Array.isArray(v)) return v.map(conPorcentajes)
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, conPorcentajes(x)]))
  return v
}

// Aplica `fn` a todos los textos de un dato capturado.
function enTextos(v, fn) {
  if (typeof v === 'string') return fn(v)
  if (Array.isArray(v)) return v.map(x => enTextos(x, fn))
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enTextos(x, fn)]))
  return v
}

// Textos de una ficha (Cabildo) con los montos en pesos cerrados.
export const conMontos = v => enTextos(v, montosEnTexto)

// Monto en pesos cerrados. Se redondea una sola vez, al cargar la acción: así
// cada total del Informe (portadas, aperturas, diez logros, Cabildo) es la
// suma exacta de los montos que se publican y nunca difiere en un peso.
const pesoCerrado = v => v == null || v === '' ? v : Math.round(Number(v) || 0)

// Acción lista para el PDF: textos y cifra con el formato uniforme.
export const accionConFormato = a0 => { const a = conPorcentajes(a0); return ({
  ...a,
  monto: pesoCerrado(a.monto),
  accion: montosEnTexto(a.accion),
  descripcion: montosEnTexto(a.descripcion),
  pie_foto: montosEnTexto(a.pie_foto),
  cifra_valor: a.cifra_valor ? formatoCifra(a.cifra_valor, a.cifra_etiqueta, a.monto) : a.cifra_valor,
  // Los montos de la infografía, a pesos cerrados como el resto del documento.
  diagrama: a.diagrama ? enTextos(a.diagrama, montosEnTexto) : a.diagrama,
}) }
