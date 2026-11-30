-- ============================================================
-- FASE INFORME 13 — Fichas del Cabildo: etiquetas sin lenguaje de captura
-- Reemplazos aprobados el 30 de noviembre de 2026 para las páginas de los
-- integrantes del Honorable Cabildo. Solo tocan tres fichas:
--   · Primer Regidor: antetítulo «Logro destacado · Comisión de Hacienda»
--     → «Acción principal · Comisión de Hacienda»;
--   · José María Morelos: cifra de la banda «Inversión reportada»
--     → «Inversión»;
--   · Quinta Regidora: se quita el marcador «[Comisión o comisiones que
--     preside]» de la adscripción (queda vacía hasta tener el dato).
-- No pisa ediciones: cada cambio solo actúa si el texto sigue como estaba.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_cabildo_fichas
SET destacado_antetitulo = regexp_replace(destacado_antetitulo, '^Logro destacado', 'Acción principal')
WHERE destacado_antetitulo LIKE 'Logro destacado%';

UPDATE public.informe_cabildo_fichas f
SET cifras = (
  SELECT jsonb_agg(CASE WHEN c ->> 'etiqueta' = 'Inversión reportada'
                        THEN jsonb_set(c, '{etiqueta}', '"Inversión"') ELSE c END ORDER BY n)
  FROM jsonb_array_elements(f.cifras) WITH ORDINALITY AS t(c, n))
WHERE f.cifras @> '[{"etiqueta":"Inversión reportada"}]';

UPDATE public.informe_cabildo_fichas
SET adscripcion = NULL
WHERE adscripcion = '[Comisión o comisiones que preside]';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 0 filas (ninguna ficha conserva esas etiquetas).
SELECT orden, nombre, adscripcion, destacado_antetitulo, cifras
FROM public.informe_cabildo_fichas
WHERE destacado_antetitulo ILIKE '%logro destacado%'
   OR cifras::text ILIKE '%reportad%'
   OR adscripcion LIKE '[%';
