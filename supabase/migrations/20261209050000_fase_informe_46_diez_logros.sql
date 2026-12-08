-- Fase 46 · Los diez logros del Informe (encargo 3 de 4, decisión del 8 dic 2026)
--
-- Criterio aprobado: permanencia del beneficio, alcance, inversión, al menos
-- seis ejes y no más de tres logros por eje; sin logros con observaciones
-- abiertas. Quedan 10 marcados en 7 ejes (E1, E2, E3, E4, E5, TA, TB).
-- El alumbrado público (#183) es el logro estelar y el destacado del Eje 3.
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: 22 marcados en los diez logros; destacados de eje solo #24, #42 y #354.
SELECT id, eje_codigo, area, left(accion, 80) AS accion, destacado_informe, destacado_eje
FROM v_informe_acciones
WHERE informe_id = 1 AND (destacado_informe OR destacado_eje OR id IN (183, 226, 172, 224, 62, 126, 18, 90, 23, 25))
ORDER BY eje_codigo, id;

-- ── Cambio ─────────────────────────────────────────────────────────────────
-- 1. Se desmarcan los 22 actuales.
UPDATE informe_acciones
SET destacado_informe = false
WHERE informe_id = 1 AND destacado_informe;

-- 2. Se marcan los diez aprobados.
UPDATE informe_acciones
SET destacado_informe = true
WHERE informe_id = 1 AND id IN (
  183, -- E3 Alumbrado público: 3,562 luminarias (logro estelar)
  226, -- E1 Tres patrullas nuevas
  172, -- E2 Aparatos funcionales para 111 personas
  224, -- E3 Pavimentación de cinco calles (6,241 m²)
   62, -- E3 Nuevo edificio administrativo de CAPAMA
  126, -- E4 Programa de Fortalecimiento al Campo
   18, -- E5 Campaña de predial «Buen fin de año»
   90, -- TA Cuatro unidades recolectoras nuevas
   23, -- TA Modernización del rastro municipal
   25  -- TB Centro LIBRE para las Mujeres
);

-- 3. El alumbrado abre el Eje 3 y encabeza los diez logros (el estelar es el
--    marcado que además es destacado de su eje). El Eje 3 no tenía destacado.
UPDATE informe_acciones
SET destacado_eje = true
WHERE informe_id = 1 AND id = 183;

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: 10 filas, 7 ejes, y #183 con destacado_eje = true.
SELECT id, eje_codigo, area, left(accion, 80) AS accion, beneficiarios, monto, destacado_eje
FROM v_informe_acciones
WHERE informe_id = 1 AND destacado_informe
ORDER BY eje_codigo, id;

-- Esperado: marcados = 10, ejes = 7, destacados_eje = 4 (#24 TA, #42 E5, #183 E3, #354 AJ).
SELECT count(*) FILTER (WHERE destacado_informe) AS marcados,
       count(DISTINCT eje_codigo) FILTER (WHERE destacado_informe) AS ejes,
       count(*) FILTER (WHERE destacado_eje) AS destacados_eje
FROM v_informe_acciones
WHERE informe_id = 1;
