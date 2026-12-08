-- Fase 48 · El 1.er lugar INAFED entra a los diez logros (decisión del 8 dic 2026)
--
-- #42 (Guía Consultiva de Desempeño Municipal) sustituye a #18 (campaña de
-- predial «Buen fin de año»). El Eje 5 conserva un logro en los diez y
-- coincide con su destacado (#42). Siguen 10 marcados en 7 ejes.
-- Pendiente de redacción (T-04): fuente y fecha del reporte del INAFED y la
-- forma «1er lugar».
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: #18 en true y #42 en false.
SELECT id, eje_codigo, left(accion, 80) AS accion, destacado_informe, destacado_eje
FROM v_informe_acciones
WHERE informe_id = 1 AND id IN (18, 42);

-- ── Cambio ─────────────────────────────────────────────────────────────────
UPDATE informe_acciones SET destacado_informe = false WHERE informe_id = 1 AND id = 18;
UPDATE informe_acciones SET destacado_informe = true  WHERE informe_id = 1 AND id = 42;

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: #18 en false y #42 en true.
SELECT id, eje_codigo, left(accion, 80) AS accion, destacado_informe, destacado_eje
FROM v_informe_acciones
WHERE informe_id = 1 AND id IN (18, 42);

-- Esperado: marcados = 10, ejes = 7.
SELECT count(*) AS marcados, count(DISTINCT eje_codigo) AS ejes
FROM v_informe_acciones
WHERE informe_id = 1 AND destacado_informe;
