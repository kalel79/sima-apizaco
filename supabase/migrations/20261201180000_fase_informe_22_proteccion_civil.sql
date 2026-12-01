-- ============================================================
-- FASE INFORME 22 — Protección Civil: seis acciones del formato del 1 dic 2026
-- «Proteccion Civil\16_Protección_Civil.xlsx». El área no tenía acciones en
-- el Informe. Se capturan las seis filas, cada una como acción propia, y se
-- crea su bloque narrativo en el Eje 1.
-- Las cifras son las del formato; solo se redactó en el estilo del Informe.
-- Lo que el formato no trae:
--   · fecha: ninguna fila la lleva. Son acumulados del periodo: se capturan
--     con el 31 de agosto de 2026, que el Informe publica como «Sep 2025 –
--     Ago 2026»;
--   · monto: en blanco en las seis; queda en 0 (el Informe no imprime
--     inversión).
-- Beneficiarios: el formato repite ahí el número de verificaciones,
-- notificaciones, dictámenes y servicios. Solo se capturan como personas las
-- 350 capacitadas y las 2,245 atendidas; los demás conteos van en la cifra.
-- Indicador MIR según la categoría del formato; las dos de atención de
-- emergencias no tienen indicador y llevan la categoría como justificación.
-- No pisa nada: si una acción ya existe con el mismo título, no se repite.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Bloque narrativo ----------
INSERT INTO public.informe_bloques (informe_id, eje_id, orden, titulo, activo)
SELECT g.id, ar.eje_id, 6, 'Protección civil y atención de emergencias', true
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Protección Civil'
WHERE g.numero = 2
  AND NOT EXISTS (
    SELECT 1 FROM public.informe_bloques b
    WHERE b.informe_id = g.id AND b.eje_id = ar.eje_id AND b.titulo = 'Protección civil y atención de emergencias'
  );

-- ---------- Acciones ----------
INSERT INTO public.informe_acciones
  (informe_id, area_id, indicador_id, justificacion, accion, fecha, lugar, monto, beneficiarios, descripcion,
   cifra_valor, cifra_etiqueta, pie_foto, incluir_en_informe, bloque_id, orden_en_bloque)
SELECT g.id, ar.id, i.id, CASE WHEN i.id IS NULL THEN s.categoria END, s.accion, '2026-08-31'::date, 'Municipio de Apizaco', 0,
       s.beneficiarios, s.descripcion, s.cifra_valor, s.cifra_etiqueta, s.pie_foto, true, b.id, s.n
FROM (VALUES
  (1, 'E1-PC-A5.1-01', 'Capacitación y simulacros',
   'Capacitación de 350 personas en prevención y atención de emergencias.', 350,
   'Para fomentar la cultura de la autoprotección y fortalecer la respuesta ciudadana ante situaciones de riesgo, se impartieron 21 capacitaciones teórico-prácticas a 350 niñas, niños, adolescentes, mujeres, hombres y personas adultas mayores. Los temas fueron primeros auxilios básicos, prevención y combate de incendios con uso de extintores, evacuación de inmuebles y protocolos de actuación ante sismos, incendios e inundaciones.',
   '350', 'personas capacitadas en 21 sesiones', 'Capacitación en prevención y atención de emergencias.'),
  (2, 'E1-PC-A5.3-01', 'Verificación preventiva en comunidades',
   'Realización de 2,808 verificaciones a establecimientos comerciales y obras.', NULL,
   'Para salvaguardar la integridad de la ciudadanía y prevenir emergencias, la Coordinación de Protección Civil realizó 2,808 verificaciones a establecimientos comerciales y obras. En ellas se comprobó que cumplan con las medidas necesarias para prevenir incendios, fugas, colapsos o accidentes por aglomeraciones.',
   '2,808', 'verificaciones a establecimientos y obras', 'Verificación de medidas de seguridad en establecimientos comerciales.'),
  (3, 'E1-PC-A5.4-01', 'Notificaciones preventivas',
   'Entrega de 2,012 notificaciones preventivas a establecimientos comerciales y de servicios.', NULL,
   'Para fortalecer la cultura de la prevención y el cumplimiento de la normatividad en materia de gestión integral de riesgos, se realizaron 2,012 diligencias de notificación a establecimientos comerciales y de servicios. Con ellas se exhortó a propietarios y representantes legales a actualizar sus programas internos de protección civil, mantener en condiciones sus equipos contra incendios, señalética y rutas de evacuación, y corregir posibles riesgos estructurales u operativos.',
   '2,012', 'notificaciones preventivas', 'Notificación a establecimientos comerciales.'),
  (4, 'E1-PC-A5.5-01', 'Dictámenes preventivos',
   'Emisión de 3,751 dictámenes de protección civil.', NULL,
   'Como resultado de la revisión documental y la inspección física, la Coordinación de Protección Civil valoró el nivel de riesgo de establecimientos comerciales, industriales y de servicios, y emitió 3,751 dictámenes, entre vistos buenos, factibilidades y resoluciones condicionadas. Con ellos se valida que los espacios de trabajo y convivencia cumplan con los estándares de prevención, mitigación y respuesta ante emergencias.',
   '3,751', 'dictámenes emitidos', 'Atención de trámites en la Coordinación de Protección Civil.'),
  (5, NULL, 'Atención de emergencias',
   'Atención prehospitalaria a 2,245 personas.', 2245,
   'Se brindaron 2,245 atenciones prehospitalarias con ambulancias de urgencias básicas. El personal paramédico atendió incidentes viales, urgencias traumáticas, emergencias gineco-obstétricas, descompensaciones metabólicas y crisis hipertensivas, convulsivas y de estrés agudo, entre otras. También realizó valoraciones médicas en sitio y traslados de urgencia y programados a unidades hospitalarias.',
   '2,245', 'atenciones prehospitalarias', 'Atención prehospitalaria de Protección Civil.'),
  (6, NULL, 'Atención de emergencias',
   'Atención de 1,123 servicios operativos y preventivos.', NULL,
   'Para mitigar riesgos y responder con oportunidad ante emergencias urbanas, se atendieron 1,123 servicios operativos y preventivos: incendios, entre ellos de pastizal; explosiones; fugas u olor a gas; inundaciones; caídas de árboles, ramas, cables o postes; afectaciones viales; captura de animales peligrosos y control de enjambres de abejas o avispas. También se realizaron operativos y recorridos preventivos por temporal e inundaciones y la cobertura de eventos masivos.',
   '1,123', 'servicios operativos y preventivos', 'Servicios operativos de Protección Civil.')
) AS s(n, clave, categoria, accion, beneficiarios, descripcion, cifra_valor, cifra_etiqueta, pie_foto)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Protección Civil'
LEFT JOIN public.indicadores i ON i.clave = s.clave AND i.area_id = ar.id
JOIN public.informe_bloques b ON b.informe_id = g.id AND b.eje_id = ar.eje_id AND b.titulo = 'Protección civil y atención de emergencias'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id AND a.accion = s.accion
);

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 6 acciones de Protección Civil en el bloque «Protección civil y
-- atención de emergencias» (orden 1 a 6); cuatro con indicador MIR.
SELECT a.id, a.fecha, i.clave AS indicador, a.justificacion, b.titulo AS bloque, a.orden_en_bloque AS orden,
       a.cifra_valor, a.cifra_etiqueta, a.beneficiarios, a.accion
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Protección Civil'
LEFT JOIN public.indicadores i ON i.id = a.indicador_id
LEFT JOIN public.informe_bloques b ON b.id = a.bloque_id
ORDER BY a.orden_en_bloque;
