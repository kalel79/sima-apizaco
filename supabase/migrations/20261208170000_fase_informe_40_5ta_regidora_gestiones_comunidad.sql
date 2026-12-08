-- ============================================================
-- FASE INFORME 40 — Quinta Regidora: ajustes del 8 dic 2026
-- 1. Tercera columna: «Salud renal y atención a la comunidad» →
--    «Gestiones y atención a la comunidad».
-- 2. Acción #330: el título agrega las pruebas de detección:
--    «Gestión de la campaña «Salud renal para todos» y de pruebas de
--    detección de enfermedad renal». Se agrega en la misma actividad (no en
--    una nueva) para conservar las 8 acciones del Excel de la regiduría y de
--    la banda; el título cabe en dos renglones de la columna.
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Título de la tercera columna
UPDATE public.informe_cabildo_fichas
SET columnas = replace(columnas::text, '"Salud renal y atención a la comunidad"', '"Gestiones y atención a la comunidad"')::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND columnas::text LIKE '%Salud renal y atención a la comunidad%';

-- 2. Título de la acción #330
UPDATE public.informe_acciones
SET cabildo_titulo = 'Gestión de la campaña «Salud renal para todos» y de pruebas de detección de enfermedad renal'
WHERE id = 330
  AND btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
  AND COALESCE(cabildo_titulo, accion) NOT LIKE '%pruebas de detección%';

-- Comprobación: la columna 3 se llama «Gestiones y atención a la comunidad» y
-- la #330 va primero en ella con el título nuevo; siguen 8 acciones incluidas.
SELECT columnas FROM public.informe_cabildo_fichas WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
SELECT id, cabildo_columna AS col, cabildo_orden AS ord, COALESCE(cabildo_titulo, accion) AS titulo
FROM public.informe_acciones
WHERE btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel' AND incluir_en_informe
ORDER BY cabildo_columna NULLS FIRST, cabildo_orden;
