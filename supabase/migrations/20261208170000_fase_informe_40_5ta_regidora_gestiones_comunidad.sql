-- ============================================================
-- FASE INFORME 40 — Quinta Regidora: ajustes del 8 dic 2026
-- 1. Tercera columna: «Salud renal y atención a la comunidad» →
--    «Gestiones y atención a la comunidad».
-- 2. Acción #330: título «Gestión de pruebas de detección de enfermedad
--    renal» (decidido el 8 dic; el título propuesto antes medía 92
--    caracteres y lo rechazaba informe_acciones_cabildo_chk, máx. 90).
--    Misma actividad: siguen las 8 acciones del Excel de la regiduría y de
--    la banda.
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Título de la tercera columna
UPDATE public.informe_cabildo_fichas
SET columnas = replace(columnas::text, '"Salud renal y atención a la comunidad"', '"Gestiones y atención a la comunidad"')::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND columnas::text LIKE '%Salud renal y atención a la comunidad%';

-- 2. Título de la acción #330
UPDATE public.informe_acciones
SET cabildo_titulo = 'Gestión de pruebas de detección de enfermedad renal'
WHERE id = 330
  AND btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
  AND cabildo_titulo IS DISTINCT FROM 'Gestión de pruebas de detección de enfermedad renal';

-- Comprobación: la columna 3 se llama «Gestiones y atención a la comunidad» y
-- la #330 va primero en ella con el título nuevo; siguen 8 acciones incluidas.
SELECT columnas FROM public.informe_cabildo_fichas WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
SELECT id, cabildo_columna AS col, cabildo_orden AS ord, COALESCE(cabildo_titulo, accion) AS titulo
FROM public.informe_acciones
WHERE btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel' AND incluir_en_informe
ORDER BY cabildo_columna NULLS FIRST, cabildo_orden;
