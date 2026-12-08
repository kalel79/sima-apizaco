// Prueba del método de proyección del anexo estadístico (npm test).
import test from 'node:test'
import assert from 'node:assert/strict'
import { proyectarIndicador, promedioAcotado, resumenGrupo, semaforoDeCumplimiento, t90 } from '../src/utils/informeProyeccion.js'

const cerca = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`)
const base = { nivel_mir: 'Actividad', pct_cumplimiento: 1, semaforo: 'ADECUADO' }

test('ritmo constante: el cierre proyectado es igual al avance y el rango es nulo', () => {
  const p = proyectarIndicador({ ...base, metasMes: Array(12).fill(10), resMes: [9, 9, 9, 9, 9, 9, 9, 9, null, null, null, null] }, 8)
  assert.equal(p.tipo, 'proyectable')
  cerca(p.R, 72); cerca(p.ritmo, 0.9); cerca(p.P, 72 + 0.9 * 40); cerca(p.cierre, 0.9)
  cerca(p.cierreBajo, p.cierreAlto)
  assert.equal(p.confianza, 'alta')
})

test('aceleración reciente: el cierre mejora respecto al avance al corte', () => {
  const p = proyectarIndicador({ ...base, metasMes: Array(12).fill(10), resMes: [5, 5, 5, 5, 5, 10, 12, 14, null, null, null, null] }, 8)
  cerca(p.ritmo, 36 / 30)
  cerca(p.P, 61 + 1.2 * 40)
  assert.ok(p.cierre > p.R / p.M)
  assert.ok(p.cierreBajo <= p.cierre && p.cierre <= p.cierreAlto)
  assert.ok(p.bajo >= p.R, 'el piso del rango es lo ya logrado')
})

test('meta concentrada en diciembre: la proyección respeta el calendario', () => {
  const metas = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 20]
  const p = proyectarIndicador({ ...base, metasMes: metas, resMes: [1, 1, 1, 1, 1, 1, 1, 1, null, null, null, null] }, 8)
  cerca(p.P, 8 + 1 * 20); cerca(p.cierre, 1)
})

test('sin meta en los tres meses recientes: usa todo el periodo y baja la confianza', () => {
  const p = proyectarIndicador({ ...base, metasMes: [5, 5, 5, 5, 5, 0, 0, 0, 5, 5, 5, 5], resMes: [5, 5, 5, 5, 5, 0, 0, 0, null, null, null, null] }, 8)
  assert.equal(p.respaldo, true); cerca(p.ritmo, 1)
  assert.notEqual(p.confianza, 'alta')
})

test('no se proyectan: sin dato, sin meta, Fin/Propósito y series cortas', () => {
  assert.equal(proyectarIndicador({ nivel_mir: 'Actividad', pct_cumplimiento: null, semaforo: null, resMes: [] }, 8).tipo, 'sin_dato')
  assert.equal(proyectarIndicador({ nivel_mir: 'Actividad', pct_cumplimiento: null, semaforo: 'SIN META', resMes: [0] }, 8).tipo, 'sin_meta')
  assert.equal(proyectarIndicador({ ...base, nivel_mir: 'Fin', metasMes: Array(12).fill(1), resMes: Array(8).fill(1) }, 8).tipo, 'anual')
  assert.equal(proyectarIndicador({ ...base, nivel_mir: 'Propósito', metasMes: Array(12).fill(1), resMes: Array(8).fill(1) }, 8).tipo, 'anual')
  const corta = proyectarIndicador({ ...base, metasMes: Array(12).fill(1), resMes: [null, null, null, null, null, null, 1, 1] }, 8)
  assert.equal(corta.tipo, 'serie_corta'); assert.equal(corta.meses, 2)
})

test('rango: t de Student al 80 % y desviación de las razones mensuales', () => {
  cerca(t90(7), 1.415)
  const p = proyectarIndicador({ ...base, metasMes: Array(12).fill(10), resMes: [8, 12, 8, 12, 8, 12, 8, 12, null, null, null, null] }, 8)
  const s = Math.sqrt(8 * 0.04 / 7)   // razones 0.8 / 1.2 alrededor de 1
  cerca(p.alto - p.P, 1.415 * s / Math.sqrt(3) * 40, 1e-9)
})

test('agregados: promedio con tope de 150 %', () => {
  cerca(promedioAcotado([1, 2.14, 0.8]), (1 + 1.5 + 0.8) / 3)
  assert.equal(promedioAcotado([null, undefined]), null)
  const g = resumenGrupo([
    { pct_cumplimiento: 1, proy: { tipo: 'proyectable', cierre: 1.2, cierreBajo: 1, cierreAlto: 1.4 } },
    { pct_cumplimiento: 0.5, proy: { tipo: 'proyectable', cierre: 0.6, cierreBajo: 0.5, cierreAlto: 0.7 } },
    { pct_cumplimiento: null, proy: { tipo: 'sin_meta' } },
  ])
  assert.equal(g.total, 3); assert.equal(g.evaluables, 2); assert.equal(g.proyectables, 2)
  cerca(g.avance, 0.75); cerca(g.cierre, 0.9); assert.equal(g.verdeCierre, 1)
})

test('semáforo con los umbrales del Informe', () => {
  assert.equal(semaforoDeCumplimiento(1.1), 'ÓPTIMO')
  assert.equal(semaforoDeCumplimiento(0.9), 'ADECUADO')
  assert.equal(semaforoDeCumplimiento(0.7), 'RIESGO')
  assert.equal(semaforoDeCumplimiento(0.69), 'CRÍTICO')
})
