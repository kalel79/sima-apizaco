import { useState, useEffect, useMemo, useCallback } from 'react'
import { ArrowLeft, ArrowUp, ArrowDown, Save, RotateCcw } from 'lucide-react'
import { C, FS } from '../../theme.js'
import { Spinner, ErrMsg, Button, Input } from '../ui.jsx'
import { getFichasCabildo, getFotosAcciones, urlsFotos, guardarCabildo, mensajeErrorCabildo, PUNTOS_FOCALES } from '../../lib/informe.js'
import { integrantesConFicha, ordenProtocolo, accionesDeColumna, notaMonto, esRegiduria, MAX_LISTA, MAX_COMPACTA, ZONAS_FOTO } from '../../utils/informeCabildo.js'

// Editor de «Acciones del H. Cabildo» (admin/planeación). Por integrante: la
// banda, el logro destacado, los rubros de «En qué se invirtió» («Recursos gestionados» en las regidurías), las columnas
// temáticas con sus acciones en orden y la zona de cada fotografía. Aquí no se
// cambian la acción, la fecha ni el monto capturados. Nada se guarda hasta
// «Guardar».

const MAX_ROTULO = 60, MAX_TITULO = 90, MAX_PIE = 85
const CORCHETE = /\[[^\]]{1,60}\]/
const porFecha = (x, y) => (x.fecha || '').localeCompare(y.fecha || '') || x.id - y.id
const rellenar = (l, n, vacio) => [...(l || []), ...Array.from({ length: n }, () => ({ ...vacio }))].slice(0, n)
const pesos = v => `$${Number(v || 0).toLocaleString('es-MX', { maximumFractionDigits: 2 })}`
const fecha = f => f ? new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : ''

function modelo(p, fotosBD, ordenNuevo) {
  const f = p.ficha
  const ids = new Set([p.resumen, ...p.acciones].filter(Boolean).map(a => a.id))
  const fila = col => a => ({ a, col, tit: a.cabildo_titulo || '', dest: !!a.cabildo_destacado, nocap: !!a.monto_no_capturado })
  return {
    orden: String(f?.orden ?? ordenNuevo), rotulo: f?.rotulo ?? p.cargo, nombre: f?.nombre ?? (p.nombre || p.cargo), adscripcion: f?.adscripcion || '',
    cifras: rellenar(f?.cifras, 3, { valor: '', etiqueta: '' }),
    antetitulo: f?.destacado_antetitulo || '', titulo: f?.destacado_titulo || '', texto: f?.destacado_texto || '',
    dcifras: rellenar(f?.destacado_cifras, 2, { valor: '', etiqueta: '' }), pie: f?.destacado_pie || '',
    rubros: rellenar((f?.rubros || []).map(r => ({ nombre: r.nombre || '', monto: String(r.monto ?? '') })), 4, { nombre: '', monto: '' }),
    columnas: rellenar((f?.columnas || []).map(c => ({ titulo: c.titulo || '', resumen: c.resumen || '' })), 3, { titulo: '', resumen: '' }),
    acc: [
      ...[1, 2, 3].flatMap(n => accionesDeColumna(p.acciones, n).map(fila(n))),
      ...p.acciones.filter(a => !a.cabildo_columna).sort(porFecha).map(fila(0)),
    ],
    fotos: fotosBD.filter(x => ids.has(x.accion_id)).map(x => ({ ...x, zona: x.cabildo_zona || 0, foco: x.punto_focal || '' })),
  }
}

// Fila de informe_cabildo_fichas tal como se guarda.
function filaFicha(m) {
  const pares = l => l.map(c => ({ valor: c.valor.trim(), etiqueta: c.etiqueta.trim() })).filter(c => c.valor)
  const columnas = m.columnas.map(c => ({ titulo: c.titulo.trim(), resumen: c.resumen.trim() || null }))
  while (columnas.length && !columnas[columnas.length - 1].titulo) columnas.pop()
  return {
    orden: Number(m.orden) || 0, rotulo: m.rotulo.trim(), nombre: m.nombre.trim(), adscripcion: m.adscripcion.trim() || null,
    cifras: pares(m.cifras), destacado_antetitulo: m.antetitulo.trim() || null, destacado_titulo: m.titulo.trim() || null,
    destacado_texto: m.texto.trim() || null, destacado_cifras: pares(m.dcifras), destacado_pie: m.pie.trim() || null,
    rubros: m.rubros.filter(r => r.nombre.trim()).map(r => ({ nombre: r.nombre.trim(), monto: Number(r.monto) || 0 })),
    columnas,
  }
}

// Lugar de cada acción tal como se guarda: el orden sale de su posición.
function filasAcciones(m) {
  const n = { 1: 0, 2: 0, 3: 0 }
  return m.acc.map(x => ({
    id: x.a.id, cabildo_columna: x.col || null, cabildo_orden: x.col ? ++n[x.col] : null,
    cabildo_titulo: x.tit.trim() || null, cabildo_destacado: x.dest, monto_no_capturado: x.nocap && !(Number(x.a.monto) > 0),
  }))
}

function Flecha({ icon: Icon, title, onClick, disabled }) {
  return (
    <button title={title} aria-label={title} onClick={onClick} disabled={disabled}
      style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: 5, padding: '2px 4px', lineHeight: 0,
        cursor: disabled ? 'default' : 'pointer', color: disabled ? C.border : C.txtSub }}>
      <Icon size={13} />
    </button>
  )
}

export default function EditorCabildo({ informe, acciones, onCerrar, onCambio }) {
  const [fichas, setFichas] = useState([])
  const [fotosBD, setFotosBD] = useState([])
  const [claveSel, setClaveSel] = useState(null)
  const [m, setM] = useState(null)
  const [sucio, setSucio] = useState(false)
  const [loading, setLoading] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null)

  // Solo las acciones incluidas en el Informe forman la página.
  const incluidas = useMemo(() => acciones.filter(a => a.incluir_en_informe), [acciones])
  const integrantes = useMemo(() => integrantesConFicha(incluidas, fichas), [incluidas, fichas])
  const idsCabildo = useMemo(() => integrantes.flatMap(p => [p.resumen, ...p.acciones].filter(Boolean).map(a => a.id)), [integrantes])

  const cargar = useCallback(async () => {
    setError(null)
    try { setFichas(await getFichasCabildo(informe.id)) } catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [informe.id])
  useEffect(() => { cargar() }, [cargar])

  const cargarFotos = useCallback(async () => {
    try {
      const fs = await getFotosAcciones(idsCabildo)
      const urls = await urlsFotos(fs.map(f => f.storage_path))
      setFotosBD(fs.map(f => ({ ...f, url: urls[f.storage_path] || null })))
    } catch (e) { setError(e.message) }
  }, [idsCabildo.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { cargarFotos() }, [cargarFotos])

  const p = integrantes.find(x => x.clave === claveSel) || integrantes[0] || null
  // Sin ficha, el orden sale del directorio del Cabildo (la Síndica es 0).
  const enDirectorio = p ? ordenProtocolo(p) : 999
  const ordenNuevo = enDirectorio < 999 ? enDirectorio : Math.max(0, ...fichas.map(f => f.orden)) + 1
  useEffect(() => {
    if (!p) { setM(null); return }
    setM(modelo(p, fotosBD, ordenNuevo)); setSucio(false)
  }, [p?.clave, fichas, fotosBD, acciones]) // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = fn => { setM(prev => fn(prev)); setSucio(true); setAviso(null) }
  const campo = k => e => cambiar(x => ({ ...x, [k]: e.target.value }))
  const enLista = (k, i, sub) => e => cambiar(x => ({ ...x, [k]: x[k].map((c, j) => j === i ? { ...c, [sub]: e.target.value } : c) }))
  const enAccion = (id, cambios) => cambiar(x => ({ ...x, acc: x.acc.map(y => y.a.id === id ? { ...y, ...cambios } : y) }))

  const errores = useMemo(() => {
    if (!m) return []
    const out = []
    const r = m.rotulo.trim()
    if (r.length < 3 || r.length > MAX_ROTULO) out.push(`El rótulo debe tener entre 3 y ${MAX_ROTULO} caracteres.`)
    if (!m.nombre.trim()) out.push('Falta el nombre.')
    if (m.orden === '' || !(Number(m.orden) >= 0)) out.push('Falta el orden en la sección (0 para la Síndica, 1 para el Primer Regidor…).')
    m.columnas.forEach((c, i) => {
      if (!c.titulo.trim() && m.columnas.slice(i + 1).some(d => d.titulo.trim())) out.push(`La columna ${i + 1} no tiene título y la siguiente sí.`)
      if (!c.titulo.trim() && m.acc.some(x => x.col === i + 1)) out.push(`La columna ${i + 1} tiene acciones y no tiene título.`)
    })
    m.acc.forEach(x => {
      const t = x.tit.trim()
      if (t && (t.length < 3 || t.length > MAX_TITULO || /\.$/.test(t))) out.push(`#${x.a.id}: el título corto va de 3 a ${MAX_TITULO} caracteres y sin punto final.`)
    })
    m.rubros.forEach((x, i) => {
      if (x.nombre.trim() && !(Number(x.monto) > 0)) out.push(`El rubro ${i + 1} no tiene monto.`)
      if (!x.nombre.trim() && x.monto.trim()) out.push(`El rubro ${i + 1} tiene monto y no tiene nombre.`)
    })
    return out
  }, [m])

  const avisos = useMemo(() => {
    if (!m) return []
    const out = []
    const textos = [m.adscripcion, m.titulo, m.texto, m.pie, ...m.cifras.map(c => c.valor), ...m.dcifras.map(c => c.valor)]
    if (textos.some(t => CORCHETE.test(t))) out.push('Hay textos entre corchetes: en el borrador se imprimen y pasan a «Pendientes de captura».')
    if (!m.titulo.trim()) out.push('Sin título del logro destacado: la zona no se imprime.')
    if (m.pie.trim().length > MAX_PIE) out.push(`El pie de la fotografía 1 tiene ${m.pie.trim().length} caracteres: va en un solo renglón y se corta después de unos ${MAX_PIE}.`)
    const zonas = new Set(m.fotos.map(f => f.zona).filter(Boolean))
    if (m.titulo.trim() && !zonas.has(1)) out.push('Falta la fotografía 1 (logro destacado).')
    m.columnas.forEach((c, i) => {
      const n = m.acc.filter(x => x.col === i + 1).length
      if (c.titulo.trim() && !n) out.push(`«${c.titulo.trim()}» no tiene acciones: la columna no se imprime.`)
      if (n && !zonas.has(i + 2)) out.push(`Falta la fotografía ${i + 2} (columna ${i + 1}).`)
      if (n > MAX_COMPACTA) out.push(`La columna ${i + 1} tiene ${n} acciones: la lista compacta imprime solo ${MAX_COMPACTA}.`)
    })
    const sueltas = m.acc.filter(x => !x.col && !x.dest)
    if (sueltas.length) out.push(`${sueltas.length} acción(es) incluidas no aparecen en la página (${sueltas.map(x => `#${x.a.id}`).join(', ')}).`)
    const sinMonto = m.acc.filter(x => x.nocap).length
    if (sinMonto) out.push(`${sinMonto} acción(es) con monto no capturado.`)
    return out
  }, [m])

  if (error) return <ErrMsg msg={error} onRetry={() => { setLoading(true); cargar() }} />
  if (loading || (p && !m)) return <Spinner />
  if (!p) return <ErrMsg msg="Todavía no hay acciones de la Sindicatura, las regidurías o las presidencias de comunidad incluidas en el Informe." />

  const totalRubros = m.rubros.reduce((t, r) => t + (r.nombre.trim() ? Number(r.monto) || 0 : 0), 0)
  const totalAcciones = m.acc.reduce((t, x) => t + (Number(x.a.monto) || 0), 0)
  const rubrosLlenos = m.rubros.filter(r => r.nombre.trim() && Number(r.monto) > 0)
  const formaRubros = !rubrosLlenos.length ? 'La zona no se imprime.'
    : rubrosLlenos.every(r => Number(r.monto) >= totalRubros * 0.1) ? 'Se imprime como barra proporcional.' : 'Se imprime en recuadros (un rubro pesa menos del 10 %).'

  // Sube o baja una acción entre las de su misma columna.
  function moverAccion(id, d) {
    cambiar(x => {
      const i = x.acc.findIndex(y => y.a.id === id)
      const mismas = x.acc.map((y, k) => y.col === x.acc[i].col ? k : -1).filter(k => k >= 0)
      const j = mismas[mismas.indexOf(i) + d]
      if (j == null) return x
      const acc = [...x.acc]; [acc[i], acc[j]] = [acc[j], acc[i]]
      return { ...x, acc }
    })
  }
  // Al cambiar de columna la acción va al final de la nueva.
  function cambiarColumna(id, col) {
    cambiar(x => { const y = x.acc.find(z => z.a.id === id); return { ...x, acc: [...x.acc.filter(z => z !== y), { ...y, col }] } })
  }
  // Una zona solo puede tener una fotografía por integrante.
  function ponerFoco(id, foco) {
    setM(prev => ({ ...prev, fotos: prev.fotos.map(f => f.id === id ? { ...f, foco } : f) })); setSucio(true)
  }
  function ponerZona(id, zona) {
    cambiar(x => ({ ...x, fotos: x.fotos.map(f => f.id === id ? { ...f, zona } : zona && f.zona === zona ? { ...f, zona: 0 } : f) }))
  }

  async function guardar() {
    setGuardando(true); setAviso(null)
    try {
      const base = modelo(p, fotosBD, ordenNuevo)
      const nueva = filaFicha(m)
      const cambioFicha = !p.ficha || JSON.stringify(nueva) !== JSON.stringify(filaFicha(base))
      const antes = Object.fromEntries(filasAcciones(base).map(f => [f.id, JSON.stringify(f)]))
      // La posición guardada puede no coincidir con la mostrada si faltaba el orden.
      const real = Object.fromEntries(p.acciones.map(a => [a.id, a]))
      const accs = filasAcciones(m).filter(f => JSON.stringify(f) !== antes[f.id] || (real[f.id].cabildo_orden ?? null) !== f.cabildo_orden)
      const fotos = m.fotos.map(f => ({ id: f.id,
        ...((f.zona || null) !== (f.cabildo_zona || null) ? { cabildo_zona: f.zona || null } : {}),
        ...('punto_focal' in f && (f.foco || null) !== (f.punto_focal || null) ? { punto_focal: f.foco || null } : {}),
      })).filter(f => Object.keys(f).length > 1)
      await guardarCabildo({
        ficha: cambioFicha ? { ...nueva, id: p.ficha?.id || null, informe_id: informe.id, area_id: p.area_id, clave: p.clave } : null,
        acciones: accs, fotos,
      })
      await Promise.all([cargar(), cargarFotos(), onCambio?.()])
      setAviso('Cambios guardados.')
    } catch (e) {
      setAviso(mensajeErrorCabildo(e)); await cargar().catch(() => {}); await cargarFotos(); await onCambio?.()
    } finally { setGuardando(false) }
  }

  const caja = { background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 10, padding: '0.9rem', marginBottom: '0.8rem' }
  const sel = { background: C.bgPanel, color: C.txt, border: `1px solid ${C.border}`, borderRadius: 6, padding: '3px 6px', fontSize: FS.xs, fontFamily: 'inherit' }
  const titulo = { fontSize: FS.xxs, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 700, color: C.doradoLight, marginBottom: 8 }
  const rejilla = cols => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${cols}px, 1fr))`, gap: 8 })
  const nota = { fontSize: FS.xs, color: C.txtMuted, marginTop: 6 }
  const marca = { display: 'flex', alignItems: 'center', gap: 4, fontSize: FS.xs, color: C.txtSub, whiteSpace: 'nowrap' }

  const filaAccion = (x, k, total) => {
    const sinMonto = !(Number(x.a.monto) > 0)
    return (
      <div key={x.a.id} style={{ borderTop: `1px solid ${C.border}`, padding: '6px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {x.col > 0 && <Flecha icon={ArrowUp} title="Subir acción" disabled={k === 0} onClick={() => moverAccion(x.a.id, -1)} />}
          {x.col > 0 && <Flecha icon={ArrowDown} title="Bajar acción" disabled={k === total - 1} onClick={() => moverAccion(x.a.id, 1)} />}
          <span style={{ fontSize: FS.xxs, color: C.txtMuted, minWidth: 30 }}>#{x.a.id}</span>
          <span style={{ flex: 1, minWidth: 180, fontSize: FS.sm, color: C.txt }}>{x.a.accion}</span>
          <span style={{ fontSize: FS.xs, color: sinMonto ? C.riesgoB : C.txtSub, whiteSpace: 'nowrap' }}>
            {fecha(x.a.fecha)} · {sinMonto ? notaMonto({ monto: 0, monto_no_capturado: x.nocap }, esRegiduria(p)) : pesos(x.a.monto)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 4, marginLeft: x.col > 0 ? 56 : 0 }}>
          <input value={x.tit} maxLength={MAX_TITULO + 10} placeholder="Título corto para la página (opcional)" aria-label={`Título corto de la acción ${x.a.id}`}
            onChange={e => enAccion(x.a.id, { tit: e.target.value })}
            style={{ ...sel, flex: 1, minWidth: 200, padding: '5px 8px', fontSize: FS.sm }} />
          <select style={sel} value={x.col} aria-label="Columna de la acción" onChange={e => cambiarColumna(x.a.id, Number(e.target.value))}>
            <option value={0}>— Sin columna —</option>
            {m.columnas.map((c, i) => <option key={i} value={i + 1}>{i + 1}. {c.titulo || '(sin título)'}</option>)}
          </select>
          <label style={marca}><input type="checkbox" checked={x.dest} onChange={e => enAccion(x.a.id, { dest: e.target.checked })} /> Sustenta el destacado</label>
          <label style={{ ...marca, opacity: sinMonto ? 1 : 0.4 }} title={sinMonto ? 'El integrante dejó el monto vacío' : 'Solo aplica a acciones con monto 0'}>
            <input type="checkbox" checked={x.nocap && sinMonto} disabled={!sinMonto} onChange={e => enAccion(x.a.id, { nocap: e.target.checked })} /> Monto no capturado
          </label>
        </div>
      </div>
    )
  }

  const sueltas = m.acc.filter(x => !x.col)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: '0.8rem' }}>
        <Button variant="azul" size="sm" icon={ArrowLeft} disabled={guardando} onClick={onCerrar}>Áreas</Button>
        <div>
          <div style={{ fontSize: FS.xxs, letterSpacing: 2, color: C.dorado, textTransform: 'uppercase' }}>{informe.numero}º Informe de Gobierno</div>
          <div style={{ fontSize: FS.xl, fontWeight: 800, color: C.txt }}>Acciones del H. Cabildo</div>
        </div>
      </div>
      <div style={{ fontSize: FS.sm, color: C.txtSub, marginBottom: '0.8rem' }}>
        Una página por integrante. Aquí se decide cómo se cuenta lo que informó: no se cambian sus acciones, fechas ni montos.
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '0.8rem' }}>
        {integrantes.map(x => {
          const activo = x.clave === p.clave, bloqueado = sucio && !activo
          return (
            <button key={x.clave} disabled={bloqueado} onClick={() => setClaveSel(x.clave)}
              title={bloqueado ? 'Guarda o descarta los cambios antes de cambiar de integrante' : x.cargo}
              style={{ background: activo ? C.guinda : C.bgPanel, color: activo ? C.txt : C.txtSub, border: `1px solid ${x.ficha ? C.border : C.riesgoB}`,
                borderRadius: 8, padding: '6px 10px', fontSize: FS.sm, fontWeight: 700, fontFamily: 'inherit', textAlign: 'left',
                cursor: bloqueado ? 'not-allowed' : 'pointer', opacity: bloqueado ? 0.45 : 1 }}>
              {x.ficha?.nombre || x.nombre || x.cargo}
              <span style={{ fontWeight: 400, color: activo ? C.doradoLight : C.txtMuted }}> · {x.acciones.length}{x.ficha ? '' : ' · sin ficha'}</span>
            </button>
          )
        })}
      </div>

      <div style={{ fontSize: FS.sm, color: C.txtMuted, marginBottom: '0.6rem' }}>Capturado como: {p.clave}</div>
      {!p.ficha && (
        <div style={{ ...caja, borderColor: C.riesgoB, fontSize: FS.sm, color: C.txtSub }}>
          Este integrante todavía no tiene ficha: el Informe imprime una página provisional. Al guardar se crea la ficha.
        </div>
      )}

      <div style={caja}>
        <div style={titulo}>Banda</div>
        <div style={rejilla(220)}>
          <Input label={`Rótulo · ${m.rotulo.trim().length}/${MAX_ROTULO}`} value={m.rotulo} maxLength={MAX_ROTULO + 10} onChange={campo('rotulo')} />
          <Input label="Nombre que se imprime" value={m.nombre} onChange={campo('nombre')} />
          <Input label="Orden en la sección" type="number" min={0} value={m.orden} onChange={campo('orden')} />
        </div>
        <div style={{ height: 8 }} />
        <Input label="Adscripción (comisiones que preside o comunidad)" value={m.adscripcion} onChange={campo('adscripcion')} />
        <div style={{ height: 8 }} />
        <div style={rejilla(260)}>
          {m.cifras.map((c, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 6 }}>
              <Input label={`Cifra ${i + 1}`} value={c.valor} onChange={enLista('cifras', i, 'valor')} />
              <Input label="Etiqueta" value={c.etiqueta} onChange={enLista('cifras', i, 'etiqueta')} />
            </div>
          ))}
        </div>
      </div>

      <div style={caja}>
        <div style={titulo}>Logro destacado</div>
        <div style={rejilla(260)}>
          <Input label="Antetítulo (vacío: «Acción principal»)" value={m.antetitulo} onChange={campo('antetitulo')} />
          <Input label="Título (hasta dos renglones)" value={m.titulo} onChange={campo('titulo')} />
        </div>
        <div style={{ height: 8 }} />
        <Input textarea rows={4} label="Texto" value={m.texto} onChange={campo('texto')} />
        <div style={{ height: 8 }} />
        <div style={rejilla(260)}>
          {m.dcifras.map((c, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 6 }}>
              <Input label={`Cifra ${i + 1}`} value={c.valor} onChange={enLista('dcifras', i, 'valor')} />
              <Input label="Etiqueta" value={c.etiqueta} onChange={enLista('dcifras', i, 'etiqueta')} />
            </div>
          ))}
        </div>
        <div style={{ height: 8 }} />
        <Input label={`Pie de la fotografía 1 (un renglón) · ${m.pie.trim().length}/${MAX_PIE}`} value={m.pie} onChange={campo('pie')} />
      </div>

      <div style={caja}>
        <div style={titulo}>{esRegiduria(p) ? 'Recursos gestionados' : 'En qué se invirtió'}</div>
        <div style={rejilla(300)}>
          {m.rubros.map((r, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 6 }}>
              <Input label={`Rubro ${i + 1}`} value={r.nombre} onChange={enLista('rubros', i, 'nombre')} />
              <Input label="Monto" type="number" min={0} step="0.01" value={r.monto} onChange={enLista('rubros', i, 'monto')} />
            </div>
          ))}
        </div>
        <div style={nota}>
          Total de los rubros: {pesos(totalRubros)} · Suma de los montos de sus acciones: {pesos(totalAcciones)}. {formaRubros}
        </div>
      </div>

      {m.columnas.map((c, i) => {
        const filas = m.acc.filter(x => x.col === i + 1)
        return (
          <div key={i} style={caja}>
            <div style={titulo}>Columna {i + 1} · {filas.length} {filas.length === 1 ? 'acción' : 'acciones'}{filas.length > MAX_LISTA ? ' · lista compacta' : ''}</div>
            <div style={rejilla(260)}>
              <Input label="Título de la columna" value={c.titulo} onChange={enLista('columnas', i, 'titulo')} />
              <Input label="Frase de resumen (solo en lista compacta)" value={c.resumen} onChange={enLista('columnas', i, 'resumen')} />
            </div>
            <div style={{ marginTop: 8 }}>
              {filas.length === 0 && <div style={{ fontSize: FS.sm, color: C.txtMuted }}>Sin acciones.</div>}
              {filas.map((x, k) => filaAccion(x, k, filas.length))}
            </div>
            {filas.length > MAX_LISTA && <div style={nota}>La lista compacta imprime el título corto y el monto en un renglón, sin fecha.</div>}
          </div>
        )
      })}

      {sueltas.length > 0 && (
        <div style={caja}>
          <div style={titulo}>Sin columna · {sueltas.length}</div>
          <div style={{ fontSize: FS.sm, color: C.txtSub, marginBottom: 4 }}>Solo aparecen en la página si sustentan el logro destacado.</div>
          {sueltas.map((x, k) => filaAccion(x, k, sueltas.length))}
        </div>
      )}

      <div style={caja}>
        <div style={titulo}>Fotografías · {m.fotos.length}</div>
        {m.fotos.length === 0 && <div style={{ fontSize: FS.sm, color: C.txtMuted }}>Este integrante no tiene fotografías cargadas.</div>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {m.fotos.map(f => (
            <div key={f.id} style={{ width: 150 }}>
              <div style={{ width: 150, height: 100, borderRadius: 6, overflow: 'hidden', background: C.bgPanel, border: `1px solid ${f.zona ? C.dorado : C.border}` }}>
                {f.url && <img src={f.url} alt={`Fotografía de la acción ${f.accion_id}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
              </div>
              <div style={{ fontSize: FS.xxs, color: C.txtMuted, margin: '3px 0' }}>Acción #{f.accion_id}{f.ancho && f.alto && f.alto > f.ancho ? ' · vertical' : ''}</div>
              <select style={{ ...sel, width: '100%' }} value={f.zona} aria-label="Zona de la fotografía" onChange={e => ponerZona(f.id, Number(e.target.value))}>
                <option value={0}>— No se usa —</option>
                {ZONAS_FOTO.map((z, i) => <option key={z} value={i + 1}>{i + 1}. {z}</option>)}
              </select>
              {'punto_focal' in f && (
                <select style={{ ...sel, width: '100%', marginTop: 3 }} value={f.foco} aria-label="Punto focal de la fotografía" title="Hacia dónde se ancla el recorte, si el marco pide recortar la foto"
                  onChange={e => ponerFoco(f.id, e.target.value)}>
                  {PUNTOS_FOCALES.map(([v, t]) => <option key={v} value={v}>Punto focal: {t.toLowerCase()}</option>)}
                </select>
              )}
            </div>
          ))}
        </div>
        <div style={nota}>
          Las fotografías se suben en cada acción, dentro de Sindicatura, Regidurías o Presidencias de Comunidad. La página usa cuatro: una por zona.
          Ninguna se deforma: si el marco pediría recortar más de 12 %, la foto va completa sobre un fondo neutro (las verticales, siempre).
        </div>
      </div>

      {(errores.length > 0 || avisos.length > 0) && (
        <div style={{ ...caja, borderColor: errores.length ? C.criticoB : C.riesgoB }}>
          <div style={{ ...titulo, color: errores.length ? C.criticoB : C.riesgoB, marginBottom: 4 }}>Revisión de la página</div>
          {errores.map(t => <div key={t} style={{ fontSize: FS.sm, color: C.criticoB }}>· {t}</div>)}
          {avisos.map(t => <div key={t} style={{ fontSize: FS.sm, color: C.txtSub }}>· {t}</div>)}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', position: 'sticky', bottom: 0, background: C.bg, padding: '0.6rem 0', borderTop: `1px solid ${C.border}` }}>
        <Button variant="verde" size="sm" icon={Save} loading={guardando} loadingLabel="Guardando…" disabled={(!sucio && !!p.ficha) || errores.length > 0} onClick={guardar}>
          {p.ficha ? 'Guardar cambios' : 'Crear ficha'}
        </Button>
        <Button variant="ghost" size="sm" icon={RotateCcw} disabled={!sucio || guardando}
          onClick={() => { setM(modelo(p, fotosBD, ordenNuevo)); setSucio(false); setAviso(null) }}>Descartar</Button>
        {sucio && !aviso && <span style={{ fontSize: FS.sm, color: C.riesgoB }}>{errores.length ? 'Corrige lo marcado en rojo para poder guardar.' : 'Hay cambios sin guardar.'}</span>}
        {aviso && <span style={{ fontSize: FS.sm, color: aviso === 'Cambios guardados.' ? C.adecuadoB : C.criticoB }}>{aviso}</span>}
      </div>
    </div>
  )
}
