// Pruebas del validador de cifras del Informe (node --test).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validarInforme, bloqueantes, periodosEnTexto, primerNumero, reporteValidacion } from '../src/utils/informeValidacion.js'

const base = { informe_id: 1, eje_codigo: 'E1', area: 'Área', fecha: '2026-05-10', monto: 0, descripcion: 'Texto.', accion: 'Acción.' }
const A = (id, x) => ({ ...base, id, ...x })
const ind = (id, x) => ({ indicador_id: id, indicador: 'Indicador', area: 'Área', clave: `C-${id}`, ...x })
const de = (hs, regla, id) => hs.filter(h => h.regla === regla && (id == null || h.ids.includes(id)))

test('números y periodos en texto', () => {
  assert.equal(primerNumero('Más de 2,200 m²'), 2200)
  assert.equal(primerNumero('enlazada con C2 y C4, 146 cámaras'), 146)
  assert.equal(primerNumero('Feria 2026: 40 puestos'), 40)
  const p = periodosEnTexto('entre marzo y agosto de 2026; campaña de nov–dic 2025')
  assert.deepEqual(p.map(x => [x.desde % 12 + 1, Math.floor(x.desde / 12), x.hasta % 12 + 1]), [[3, 2026, 8], [11, 2025, 12]])
})

test('banda del Cabildo que deja fuera una acción con monto', () => {
  const clave = 'Presidencia de Comunidad de X, Nombre'
  const acciones = [
    A(1, { area: 'Presidencias de Comunidad', coordinacion: clave, monto: 4600000, accion: 'Planta tratadora.' }),
    A(2, { area: 'Presidencias de Comunidad', coordinacion: clave, monto: 2265841.96, accion: 'Calles.' }),
    A(3, { area: 'Presidencias de Comunidad', coordinacion: clave, monto: 2265841.96, accion: 'Resumen.', tema: 'Resumen de Cabildo' }),
  ]
  const fichas = [{ id: 9, clave, rotulo: 'Presidente de Comunidad', nombre: 'Nombre', cifras: [{ valor: '$2,265,842', etiqueta: 'Inversión' }], rubros: [] }]
  const h = de(validarInforme({ acciones, fichasCabildo: fichas }), 'SUMA')
  assert.equal(h.length, 1)
  assert.equal(h[0].prioridad, 'A')
  assert.deepEqual(h[0].ids, [1])
})

test('logro que publica la meta anual o el acumulado ene–ago', () => {
  const acciones = [
    A(10, { area: 'DIF', cifra_valor: '804', cifra_etiqueta: 'personas atendidas', indicador_id: 1 }),
    A(11, { cifra_valor: '70', cifra_etiqueta: 'áreas verdes', indicador_id: 2, fecha: '2026-08-31' }),
    A(12, { cifra_valor: '3', cifra_etiqueta: 'revisiones', indicador_id: 3 }),
  ]
  const indicadoresPorEje = { E1: [
    ind(1, { area: 'DIF', meta_anual: 120, resultado: 75, meta_evaluable: 60 }),
    ind(4, { area: 'DIF', meta_anual: 804, resultado: 536, meta_evaluable: 536 }),
    ind(2, { meta_anual: 100, resultado: 70, meta_evaluable: 70 }),
    ind(3, { meta_anual: 3, resultado: 2, meta_evaluable: 2 }),
  ] }
  const h = validarInforme({ acciones, indicadoresPorEje })
  assert.match(de(h, 'INDICADOR', 10)[0].texto, /meta anual de C-4/)
  assert.match(de(h, 'INDICADOR', 11)[0].texto, /acumulado de enero a agosto/)
  assert.match(de(h, 'INDICADOR', 12)[0].texto, /meta anual de su indicador/)
})

test('fechas fuera de lo que dice el texto', () => {
  const acciones = [
    A(20, { fecha: '2025-11-30', descripcion: 'Se instalaron entre marzo y agosto de 2026.' }),
    A(21, { fecha: '2025-10-01', descripcion: 'Se organizó el torneo charro de feria Apizaco 2026.' }),
  ]
  const h = validarInforme({ acciones })
  assert.equal(de(h, 'FECHA', 20)[0].prioridad, 'A')
  assert.equal(de(h, 'FECHA', 21)[0].prioridad, 'A')
})

test('costo por metro cuadrado, gráfica mensual y misma obra', () => {
  const calles = [1000, 1100, 900, 1200].map((r, i) => A(30 + i, { monto: r * 500, descripcion: 'Superficie de 500 metros cuadrados.' }))
  const cara = A(40, { monto: 7929787.71, descripcion: 'Cinco calles con 2,355 metros cuadrados.', destacado_informe: true })
  const serie = A(41, { diagrama: { tipo: 'serie_mensual', total: '$100.00', serie: [['Ene', '2026', 50.4], ['Feb', '2026', 49.4]] } })
  const cab = A(42, { area: 'Presidencias de Comunidad', coordinacion: 'X', monto: 633560.31, accion: 'Rehabilitación de la calle Ejido, primera etapa.', descripcion: 'Superficie de 694.10 metros cuadrados.' })
  const eje = A(43, { area: 'Obras Públicas', monto: 630793.62, accion: 'Rehabilitación de la calle Ejido, entre Libertad y 22 de Julio.', descripcion: 'Superficie de 697.20 metros cuadrados.' })
  const h = validarInforme({ acciones: [...calles, cara, serie, cab, eje] })
  assert.equal(de(h, 'RAZON', 40)[0].prioridad, 'A')
  assert.equal(de(h, 'SUMA', 41).length, 1)
  assert.equal(de(h, 'OBRA', 42)[0].prioridad, 'A')
})

test('una nota justifica un hallazgo A y el reporte la imprime', () => {
  const acciones = [A(50, { fecha: '2025-11-30', descripcion: 'Entre marzo y agosto de 2026.' })]
  const h = validarInforme({ acciones })
  const notas = { [h[0].clave]: 'Confirmado por el área: la fecha es la del convenio.' }
  assert.equal(bloqueantes(h, {}).length, 1)
  assert.equal(bloqueantes(h, notas).length, 0)
  assert.match(reporteValidacion(h, { notas }), /Confirmado por el área/)
})
