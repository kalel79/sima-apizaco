import { useState, useEffect } from 'react'
import {
  Lock, Clock, AlertTriangle, CheckCircle2, XCircle, Table2, Landmark,
  TreePine, Presentation, Search, FileText, FileSpreadsheet, FileBarChart2,
} from 'lucide-react'
import { generarPDF, generarExcel, generarExcelEjecutivo, generarPDFPiloto, generarExcelPiloto, generarExcelMetas } from '../../utils/reportes'
import { getInformeActual, getAccionesInforme, getEjesCatalogo, descargarFotosAcciones, liberarFotosAcciones, getProgramaPorIndicador, getMetasAgenda, getBloquesInforme, getTextosEjeInforme, getFichasCabildo } from '../../lib/informe.js'
import { esErrorDeChunk } from '../../lib/recargaVersion.js'
import { indicadoresAlCorte, programasAlCorte, corteInforme } from '../../utils/informeIndicadores.js'
import { revisarInforme } from '../../utils/informeRevision.js'
import { validarInforme } from '../../utils/informeValidacion.js'
import { NOTAS_VALIDACION } from '../../utils/informeValidacionNotas.js'
import { AGENDA_ANIO, AGENDA_CLAVES, agendaPendientes } from '../../utils/informeGobiernoContenido.js'
import RevisionInforme from './RevisionInforme.jsx'
import { generarArbolProblemaObjetivosMIR } from '../../utils/reporteArbolMIR'
import { generarMatrizPMDAreas } from '../../utils/reporteMatrizPMD'
import {
  getMetasResultados, getAvancesMensualesPDF, getComparativoPMD, getClavesIndicadores,
  getCierresMensuales, getCierreMensual, getIndicadoresPorEjeCatalogo, getCorreccionesExtemporaneas,
  getPeriodosConDatos, getResumenPeriodo,
} from '../../lib/supabase'
import { formatPeriodoLabel } from '../../utils/periodo'
import { getSemaforo } from '../../utils/semaforo.js'
import { C } from '../../theme.js'
import { inp } from './estilos.js'
import { Button } from '../ui.jsx'

// Sección de descarga de reportes del panel Admin. Recibe los datos del
// reporte desde el padre (instancia única de useDatosReporte).
export default function ReportesAdmin({ global, ejes, indicadoresPorEje, rLoading, rError, cargar, mesActual, anioActual, periodoLabel }) {
  const [genStatus, setGenStatus] = useState(null)
  const [avance, setAvance] = useState('') // en qué paso va el Informe de Gobierno
  const [revInforme, setRevInforme] = useState(null) // { datos, rev } tras la revisión previa
  const [anioArbol, setAnioArbol] = useState(2026)
  const [cierres, setCierres] = useState([])
  const [periodosConDatos, setPeriodosConDatos] = useState([])
  const [periodoSelKey, setPeriodoSelKey] = useState('actual') // 'actual' | `${anio}-${mes}`

  useEffect(() => {
    getCierresMensuales().then(setCierres).catch(() => {})
    getPeriodosConDatos().then(setPeriodosConDatos).catch(() => {})
  }, [])

  const cierresMap = Object.fromEntries(cierres.map(c => [`${c.anio}-${c.mes}`, c]))
  // Meses anteriores al periodo activo (el activo se reporta "en vivo" como siempre).
  const periodosAnteriores = periodosConDatos.filter(p =>
    p.anio < anioActual || (p.anio === anioActual && p.mes < mesActual)
  )

  const periodoSel = periodoSelKey === 'actual'
    ? null
    : periodosAnteriores.find(p => `${p.anio}-${p.mes}` === periodoSelKey) || null
  const cierreSel = periodoSel ? cierresMap[`${periodoSel.anio}-${periodoSel.mes}`] || null : null

  // Arma los datos que consumen generarPDF/generarExcel: del periodo activo
  // en vivo (comportamiento de siempre), de un mes ya cerrado (cifras de
  // resumen congeladas en cierres_mensuales), o de un mes pasado que nunca
  // se cerró (recalculado en vivo con la misma fórmula vía RPC
  // resumen_*_periodo) — en los tres casos, el catálogo de indicadores se
  // re-acumula desde avances, que ya es independiente del periodo activo.
  async function resolverDatosReporte() {
    if (!periodoSel) {
      const avancesMensuales = await getAvancesMensualesPDF(anioActual)
      return { global, ejes, indicadoresPorEje, avancesMensuales, mesActual, anioActual, periodoLabel, correccionesExtemporaneas: [] }
    }

    // cierreSel viene de getCierresMensuales(), que no trae las columnas de
    // resumen — para un mes cerrado hay que leer el registro completo.
    const [resumen, catalogoPorEje, avancesMensuales, correcciones] = await Promise.all([
      cierreSel ? getCierreMensual(periodoSel.anio, periodoSel.mes) : getResumenPeriodo(periodoSel.anio, periodoSel.mes),
      getIndicadoresPorEjeCatalogo(periodoSel.anio),
      getAvancesMensualesPDF(periodoSel.anio),
      getCorreccionesExtemporaneas(periodoSel.anio, periodoSel.mes),
    ])

    const indicadoresPorEjeCerrado = {}
    Object.entries(catalogoPorEje).forEach(([codigo, inds]) => {
      indicadoresPorEjeCerrado[codigo] = inds.map(ind => {
        const porMes = avancesMensuales[ind.id] || {}
        let metaAcum = 0, resAcum = 0
        for (let m = 1; m <= periodoSel.mes; m++) {
          metaAcum += porMes[m]?.meta || 0
          resAcum  += porMes[m]?.res  || 0
        }
        const pct = metaAcum > 0 ? resAcum / metaAcum : (resAcum > 0 ? resAcum : null)
        return { ...ind, meta_evaluable: metaAcum, resultado: resAcum, pct_cumplimiento: pct, semaforo: pct == null ? null : getSemaforo(pct) }
      })
    })

    return {
      global: resumen.resumen_global,
      ejes: resumen.resumen_ejes,
      indicadoresPorEje: indicadoresPorEjeCerrado,
      avancesMensuales,
      mesActual: periodoSel.mes,
      anioActual: periodoSel.anio,
      periodoLabel: `${formatPeriodoLabel(periodoSel.mes, periodoSel.anio)} ${cierreSel ? '(cerrado)' : '(recalculado)'}`,
      correccionesExtemporaneas: correcciones,
    }
  }

  async function handleGenerarPDF() {
    setGenStatus('cargando')
    try {
      if (!global && !periodoSel) await cargar()
      generarPDF(await resolverDatosReporte())
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handleGenerarExcel() {
    setGenStatus('cargando')
    try {
      if (!global && !periodoSel) await cargar()
      await generarExcel(await resolverDatosReporte())
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handleGenerarExcelEjecutivo() {
    setGenStatus('cargando')
    try {
      if (!global && !periodoSel) await cargar()
      await generarExcelEjecutivo(await resolverDatosReporte())
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handlePilotoPDF() {
    setGenStatus('cargando')
    try {
      if (!global && !periodoSel) await cargar()
      generarPDFPiloto(await resolverDatosReporte())
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  // Una consulta a SIMA que no responde en 90 s se corta con un error claro,
  // en lugar de dejar el botón en «Generando…» sin fin.
  const conLimite = (promesa, que, ms = 90000) => Promise.race([
    promesa,
    new Promise((_, rej) => setTimeout(() => rej(new Error(`SIMA no respondió a tiempo en ${que}. Revisa la conexión a internet e inténtalo de nuevo.`)), ms)),
  ])

  const errorInforme = e => 'error:' + (esErrorDeChunk(e)
    ? 'Hay una versión nueva de SIMA. Cierra y vuelve a abrir la app (o recarga la página) e inténtalo de nuevo.'
    : e.message)

  // Al cerrar la revisión se sueltan las fotos descargadas para ese Informe.
  function cerrarRevision() {
    setRevInforme(prev => { liberarFotosAcciones(prev?.datos?.fotosPorAccion); return null })
  }

  // Paso 1: reúne los datos del Informe y muestra la revisión previa.
  async function handleInformeGobierno() {
    setGenStatus('cargando'); cerrarRevision()
    setAvance('Consultando los datos del Informe en SIMA…')
    try {
      const [pmdVivo, claves, informe, catalogo, progDe, metasAgenda] = await conLimite(Promise.all([
        getComparativoPMD(),
        getClavesIndicadores(),
        getInformeActual(),
        getEjesCatalogo(),
        getProgramaPorIndicador(),
        getMetasAgenda(AGENDA_ANIO, AGENDA_CLAVES),
      ]), 'la consulta de los datos del Informe')
      // Los indicadores del anexo se acumulan al cierre del periodo del Informe
      // (no al mes activo de SIMA) y desde el catálogo completo del ejercicio,
      // para que también aparezcan los que no tienen captura.
      const corte = corteInforme(informe, anioActual, mesActual)
      const { ejes: ejesCorte, indicadoresPorEje: indsCorte } =
        indicadoresAlCorte(await conLimite(getMetasResultados(corte.anio), 'la consulta de los indicadores'), catalogo, claves, corte.mes)
      const pmdProgramas = programasAlCorte(pmdVivo, indsCorte, progDe)
      const acciones = informe ? await conLimite(getAccionesInforme(informe.id, { soloIncluidas: true }), 'la consulta de los logros') : []
      setAvance('Preparando la descarga de las fotografías…')
      const fotosPorAccion = await descargarFotosAcciones(acciones.map(a => a.id), {
        alAvance: (n, total) => setAvance(`Descargando fotografías: ${n.toLocaleString('es-MX')} de ${total.toLocaleString('es-MX')}`),
      })
      setAvance('Revisando los datos…')
      const [bloques, textosEje, fichasCabildo] = informe ? await conLimite(Promise.all([getBloquesInforme(informe.id), getTextosEjeInforme(informe.id), getFichasCabildo(informe.id)]), 'la consulta de los bloques y fichas') : [[], {}, []]
      const datos = { ejes: ejesCorte, indicadoresPorEje: indsCorte, pmdProgramas, acciones, catalogo, fotosPorAccion, corte, metasAgenda, bloques, textosEje, progDe, fichasCabildo }
      const validacion = validarInforme({ acciones, fichasCabildo, indicadoresPorEje: indsCorte })
      setRevInforme({ datos, rev: revisarInforme({ acciones, fotosPorAccion, ejes: ejesCorte, indicadoresPorEje: indsCorte, agenda: agendaPendientes(), validacion, notas: NOTAS_VALIDACION }) })
      setGenStatus(null)
    } catch (e) {
      setGenStatus(errorInforme(e))
    } finally {
      setAvance('')
    }
  }

  // Paso 2: genera el PDF con los datos ya revisados.
  async function descargarInforme(borrador) {
    if (!revInforme || (!borrador && revInforme.rev.bloqueos > 0)) return
    setGenStatus('cargando')
    try {
      const mod = await import('../../utils/informeGobierno')
      // Sin módulo = chunk de un deploy anterior; recargaVersion ya está recargando.
      if (!mod) { setGenStatus('error:SIMA se actualizó. Recargando… vuelve a tocar el botón.'); return }
      setAvance('Armando el PDF…')
      await mod.generarInformeGobierno({ ...revInforme.datos, versionFinal: !borrador, alAvance: setAvance })
      setGenStatus('ok')
    } catch (e) {
      setGenStatus(errorInforme(e))
    } finally {
      setAvance('')
    }
  }

  async function handleArbolMIR() {
    setGenStatus('cargando')
    try {
      await generarArbolProblemaObjetivosMIR(anioArbol)
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handleMatrizPMD() {
    setGenStatus('cargando')
    try {
      await generarMatrizPMDAreas()
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handleExcelMetas() {
    setGenStatus('cargando')
    try {
      const indicadores = await getMetasResultados(anioActual)
      await generarExcelMetas({ indicadores, periodoLabel })
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  async function handlePilotoExcel() {
    setGenStatus('cargando')
    try {
      if (!global && !periodoSel) await cargar()
      await generarExcelPiloto(await resolverDatosReporte())
      setGenStatus('ok')
    } catch (e) {
      setGenStatus('error:' + e.message)
    }
  }

  return (
    <div style={{ marginTop: '2rem', background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: '1.5rem' }}>
      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: C.doradoLight, marginBottom: '0.3rem', letterSpacing: 1 }}>
        Reportes
      </div>
      <div style={{ fontSize: '0.65rem', color: C.txtMuted, marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: 5 }}>
        {periodoSel ? (
          <>Periodo: {formatPeriodoLabel(periodoSel.mes, periodoSel.anio)} {cierreSel ? <><Lock size={11}/> cerrado</> : <><Clock size={11}/> recalculado</>}</>
        ) : `Periodo: ${periodoLabel}`} · {rLoading ? 'Cargando datos…' : `${ejes.length} ejes`}
      </div>

      <div style={{ marginBottom: '1.2rem' }}>
        <label style={{ fontSize: '0.62rem', color: C.txtSub, textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 5 }}>
          Periodo a reportar (aplica a PDF Ejecutivo y Excel de Detalle)
        </label>
        <select value={periodoSelKey} onChange={e => setPeriodoSelKey(e.target.value)} style={inp}>
          <option value="actual">Actual (en vivo) · {periodoLabel}</option>
          {periodosAnteriores.map(p => {
            const key = `${p.anio}-${p.mes}`
            const c = cierresMap[key]
            return (
              <option key={key} value={key}>
                {formatPeriodoLabel(p.mes, p.anio)} · {c ? `cerrado ${new Date(c.cerrado_at).toLocaleDateString('es-MX')}` : 'recalculado'}
              </option>
            )
          })}
        </select>
      </div>

      {rError && (
        <div style={{ background: `${C.criticoB}22`, border: `1px solid ${C.criticoB}`, borderRadius: 8, padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#ff6b6b', display: 'flex', alignItems: 'center', gap: 6 }}>
          <AlertTriangle size={14}/> Error al cargar datos: {rError}
        </div>
      )}

      {genStatus === 'ok' && (
        <div style={{ background: `${C.optimoB}20`, border: `1px solid ${C.optimoB}`, borderRadius: 8, padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: '0.78rem', color: C.optimoB, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle2 size={14}/> Archivo generado y descargado correctamente.
        </div>
      )}
      {genStatus?.startsWith('error') && (
        <div style={{ background: `${C.criticoB}22`, border: `1px solid ${C.criticoB}`, borderRadius: 8, padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#ff6b6b', display: 'flex', alignItems: 'center', gap: 6 }}>
          <XCircle size={14}/> {genStatus.replace('error:', '')}
        </div>
      )}

      {/* Tabla metas vs resultados */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.62rem', color: C.txtMuted, marginBottom: '0.5rem', letterSpacing: 1 }}>
          TABLA COMPLETA — 170 indicadores, metas mes a mes + resultados:
        </div>
        <Button variant="azul" icon={Table2} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleExcelMetas}>
          Descargar Tabla Metas y Resultados
        </Button>
      </div>

      {/* Informe de Gobierno */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.62rem', color: C.txtMuted, marginBottom: '0.5rem', letterSpacing: 1 }}>
          SEGUNDO INFORME DE GOBIERNO — Sep 2025 – Ago 2026: logros por eje y anexo de indicadores. Antes de descargar se muestra una revisión previa:
        </div>
        <Button variant="doradoOsc" icon={Landmark} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleInformeGobierno}>
          Descargar Informe de Gobierno
        </Button>
        {avance && genStatus === 'cargando' && (
          <div style={{ fontSize: '0.72rem', color: C.doradoLight, marginTop: '0.45rem' }}>{avance}</div>
        )}
        {revInforme && (
          <RevisionInforme rev={revInforme.rev} ocupado={genStatus === 'cargando'}
            onBorrador={() => descargarInforme(true)} onFinal={() => descargarInforme(false)}
            onCerrar={cerrarRevision} />
        )}
      </div>

      {/* Árbol Problema-Objetivos MIR (9 programas) */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.62rem', color: C.txtMuted, marginBottom: '0.5rem', letterSpacing: 1 }}>
          ÁRBOL PROBLEMA-OBJETIVOS (MIR) — los 9 programas presupuestales, con área responsable por nivel:
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={anioArbol} onChange={e => setAnioArbol(+e.target.value)} style={inp}>
            <option value={2026}>2026</option>
            <option value={2027}>2027</option>
          </select>
          <Button variant="verdeAzulado" icon={TreePine} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleArbolMIR}>
            Árbol Problema-Objetivos MIR (9 programas)
          </Button>
        </div>
      </div>

      {/* Matriz de Programas PMD × Áreas × Indicadores */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.62rem', color: C.txtMuted, marginBottom: '0.5rem', letterSpacing: 1 }}>
          MATRIZ DE PROGRAMAS PMD — áreas responsables e indicadores por programa, formato presentación:
        </div>
        <Button variant="morado" icon={Presentation} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleMatrizPMD}>
          Matriz de Programas PMD (PDF tipo presentación)
        </Button>
      </div>

      {/* Botones piloto (validación antes del reporte completo) */}
      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ fontSize: '0.62rem', color: C.txtMuted, marginBottom: '0.5rem', letterSpacing: 1 }}>
          VALIDACIÓN — portada + resumen + 1 eje:
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'PDF Piloto', fn: handlePilotoPDF },
            { label: 'Excel Piloto', fn: handlePilotoExcel },
          ].map(btn => (
            <Button key={btn.label} variant="ghost" size="sm" icon={Search} disabled={rLoading || genStatus === 'cargando'} onClick={btn.fn}>
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Button variant="guinda" icon={FileText} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleGenerarPDF} style={{ flex: 1, minWidth: 180 }}>
          Descargar PDF Ejecutivo
        </Button>

        <Button variant="verde" icon={FileSpreadsheet} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleGenerarExcel} style={{ flex: 1, minWidth: 180 }}>
          Descargar Excel de Detalle
        </Button>

        <Button variant="ambar" icon={FileBarChart2} loading={genStatus === 'cargando'} disabled={rLoading} onClick={handleGenerarExcelEjecutivo} style={{ flex: 1, minWidth: 180 }}>
          Descargar Excel Ejecutivo
        </Button>
      </div>
    </div>
  )
}
