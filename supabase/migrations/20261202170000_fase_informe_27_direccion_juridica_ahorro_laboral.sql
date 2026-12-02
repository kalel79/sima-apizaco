-- ============================================================
-- FASE INFORME 27 — Dirección Jurídica: ahorro en pagos laborales 2026
-- Hoja «Tabla ahorro en pagos laborales 2026» de la Dirección Jurídica
-- (fotografía del 2 dic 2026). El eje Administración y Procuración de
-- Justicia no tenía logros en el Informe: se crea su bloque narrativo y se
-- captura un logro con infografía (barra de composición del ahorro).
--
-- Cifras de la hoja (ahorro por concepto, como la tabla de totales):
--   · juicios laborales ............................ $27,847,535.80
--   · pagos por convenio fuera de juicio ............ $2,206,488.27
--   · estrategias jurídicas implementadas ........... $6,278,340.68
--   · TOTAL ........................................ $36,332,364.75
-- El Informe publica pesos cerrados ($36,332,365).
--
-- ¡OJO! Antes de la versión final, confirmar con la Dirección Jurídica:
--   · dentro de juicio: $38,335,010.15 − $10,437,474.35 = $27,897,535.80,
--     no $27,847,535.80 como dice la hoja (diferencia de $50,000);
--   · fuera de juicio: $4,490,700.85 − $2,668,504.42 = $1,822,196.43, no
--     $2,206,488.27 (diferencia de $384,291.84);
--   · el periodo: la hoja dice «2026»; aquí se captura como acumulado del
--     periodo del Informe (31 ago 2026 → «Sep 2025 – Ago 2026»).
-- Por eso el texto publica solo el ahorro por concepto, no la condena ni lo
-- pagado. Si cambian las cifras, se corrige con un UPDATE de esta acción.
--
-- Sin indicador MIR: lleva la justificación. Monto 0 (un ahorro no es
-- inversión). Sin fotografía: el Informe la compone con la infografía.
-- No pisa nada: si el bloque o la acción ya existen, no se repiten.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Bloque narrativo ----------
INSERT INTO public.informe_bloques (informe_id, eje_id, orden, titulo, texto_puente, activo)
SELECT g.id, ar.eje_id, 1, 'Defensa jurídica del patrimonio municipal',
       'Cuidar el patrimonio del municipio también es defenderlo en tribunales y negociar con responsabilidad.', true
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Dirección Jurídica'
WHERE g.numero = 2
  AND NOT EXISTS (
    SELECT 1 FROM public.informe_bloques b
    WHERE b.informe_id = g.id AND b.eje_id = ar.eje_id AND b.titulo = 'Defensa jurídica del patrimonio municipal'
  );

-- ---------- Acción ----------
INSERT INTO public.informe_acciones
  (informe_id, area_id, indicador_id, justificacion, accion, fecha, lugar, monto, beneficiarios, descripcion,
   cifra_valor, cifra_etiqueta, pie_foto, diagrama, destacado_eje, incluir_en_informe, bloque_id, orden_en_bloque)
SELECT g.id, ar.id, NULL, 'Defensa jurídica del Ayuntamiento en materia laboral',
       'Ahorro de $36,332,365 en pagos laborales mediante convenios y estrategia jurídica',
       '2026-08-31'::date, 'Municipio de Apizaco', 0, NULL,
       'La Dirección Jurídica atendió los juicios laborales en contra del Ayuntamiento y las prestaciones que por ley correspondía pagar fuera de juicio. Mediante convenios de pago y estrategias jurídicas, el municipio cubrió sus obligaciones con un ahorro de $36,332,365 para el erario: $27,847,536 en los juicios laborales, $2,206,488 en los pagos por convenio fuera de juicio y $6,278,341 por las estrategias jurídicas implementadas.',
       '$36,332,365', 'de ahorro en pagos laborales',
       'Ahorro en pagos laborales por concepto.',
       jsonb_build_object(
         'tipo', 'composicion',
         'cifra', '$36,332,365',
         'cifra_etiqueta', 'de ahorro en pagos laborales',
         'sub', 'Dirección Jurídica · por concepto',
         'partes', jsonb_build_array(
           jsonb_build_array('Juicios laborales', 27847535.80, '$27,847,536'),
           jsonb_build_array('Estrategias jurídicas implementadas', 6278340.68, '$6,278,341'),
           jsonb_build_array('Convenios fuera de juicio', 2206488.27, '$2,206,488')
         )
       ),
       true, true, b.id, 1
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Dirección Jurídica'
JOIN public.informe_bloques b ON b.informe_id = g.id AND b.eje_id = ar.eje_id AND b.titulo = 'Defensa jurídica del patrimonio municipal'
WHERE g.numero = 2
  AND NOT EXISTS (
    SELECT 1 FROM public.informe_acciones a
    WHERE a.informe_id = g.id AND a.area_id = ar.id AND a.accion = 'Ahorro de $36,332,365 en pagos laborales mediante convenios y estrategia jurídica'
  );

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: un bloque «Defensa jurídica del patrimonio municipal» en el eje de
-- la Dirección Jurídica y una acción con cifra $36,332,365, destacada del eje
-- y con infografía de tipo composicion. Si la consulta sale vacía, revisar el
-- nombre exacto del área en public.areas.
SELECT a.id, a.fecha, a.cifra_valor, a.destacado_eje, a.diagrama->>'tipo' AS infografia,
       b.titulo AS bloque, ar.nombre AS area, a.accion
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Dirección Jurídica'
LEFT JOIN public.informe_bloques b ON b.id = a.bloque_id;
