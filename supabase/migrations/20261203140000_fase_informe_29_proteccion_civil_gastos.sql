-- Fase 29 · Protección Civil: montos del Excel «GASTOS PROTECCIÓN CIVIL» (3 dic 2026)
-- Periodo del Informe (1 sep 2025 – 31 ago 2026): $951,775.23 en 52 compras.
-- Se excluye la del 23 oct 2026 ($22,620.00, sellos de suspensión), fuera de periodo.
-- Reparto aprobado por el usuario:
--   #349 atención prehospitalaria  $220,377.24  (medicamentos, curación, oxígeno, insumos, formatos de ambulancia)
--   #348 dictámenes                 $83,288.00  (formatos de dictamen y sellos de suspensión)
--   nueva: unidades y equipo       $540,725.88  (mantenimiento y llantas $382,625.19 + equipo operativo $158,100.69)
--   administrativo (papelería, impresoras, archiveros, limpieza, viáticos) $107,384.11: no se publica.
-- Idempotente. Sin BEGIN/COMMIT.

UPDATE public.informe_acciones SET
  monto = 220377.24,
  descripcion = 'Se brindaron 2,245 atenciones prehospitalarias con ambulancias de urgencias básicas. El personal paramédico atendió incidentes viales, urgencias traumáticas, emergencias gineco-obstétricas, descompensaciones metabólicas y crisis hipertensivas, convulsivas y de estrés agudo, entre otras. También realizó valoraciones médicas en sitio y traslados de urgencia y programados a unidades hospitalarias. Para esta atención se destinaron $220,377.24 en medicamentos, material de curación, equipos de oxígeno e insumos para las ambulancias.'
WHERE id = 349 AND monto = 0;

UPDATE public.informe_acciones SET
  monto = 83288.00,
  descripcion = 'Como resultado de la revisión documental y la inspección física, la Coordinación de Protección Civil valoró el nivel de riesgo de establecimientos comerciales, industriales y de servicios, y emitió 3,751 dictámenes, entre vistos buenos, factibilidades y resoluciones condicionadas. Con ellos se valida que los espacios de trabajo y convivencia cumplan con los estándares de prevención, mitigación y respuesta ante emergencias. Para este trámite se destinaron $83,288.00 en formatos oficiales de dictamen y sellos de suspensión de actividades.'
WHERE id = 348 AND monto = 0;

INSERT INTO public.informe_acciones
  (informe_id, area_id, justificacion, accion, descripcion, fecha, monto, beneficiarios,
   tiene_foto, tiene_video, revisada, incluir_en_informe, cifra_valor, cifra_etiqueta, lugar,
   bloque_id, orden_en_bloque, destacado_eje, destacado_informe)
SELECT 1, 3, 'Atención de emergencias',
  'Mantenimiento de las unidades y equipamiento del personal de Protección Civil.',
  'Para conservar la capacidad de respuesta ante emergencias, se invirtieron $540,725.88 en el mantenimiento de las ambulancias y unidades operativas de Protección Civil —servicios mecánicos, frenos y llantas— y en equipo para el personal: uniformes para el combate de incendios, una motobomba con sus accesorios de conexión, botas, megáfonos y material operativo.',
  DATE '2026-08-31', 540725.88, NULL,
  false, false, false, true, '$540,725.88', 'invertidos en unidades y equipo de emergencia',
  'Municipio de Apizaco', 41, 7, false, false
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones WHERE area_id = 3 AND accion LIKE 'Mantenimiento de las unidades y equipamiento%'
);

-- Comprobación
SELECT id, accion, monto, cifra_valor, bloque_id, orden_en_bloque
FROM public.informe_acciones WHERE area_id = 3 AND id >= 345 ORDER BY orden_en_bloque;
