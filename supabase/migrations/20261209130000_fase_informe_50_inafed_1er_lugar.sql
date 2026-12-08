-- Fase 50 · «1er lugar» en lugar de «1.er lugar» (decisión del 8 dic 2026, T-04)
--
-- Las dos apariciones están en #42 (Guía Consultiva de Desempeño Municipal):
-- la etiqueta de la cifra (tarjeta de los diez logros y destacado del Eje 5)
-- y la infografía (campo «pct»). La entradilla del Eje 5 dice «El primer
-- lugar estatal», con letra, y no se toca.
-- Sigue pendiente de T-04: fuente y fecha del reporte del INAFED y entre
-- cuántos municipios de Tlaxcala.
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: cifra_etiqueta y pct con «1.er lugar».
SELECT id, cifra_etiqueta, diagrama->>'pct' AS pct
FROM informe_acciones
WHERE informe_id = 1 AND id = 42;

-- ── Cambio ─────────────────────────────────────────────────────────────────
UPDATE informe_acciones
SET cifra_etiqueta = replace(cifra_etiqueta, '1.er lugar', '1er lugar'),
    diagrama       = replace(diagrama::text, '1.er lugar', '1er lugar')::jsonb
WHERE informe_id = 1 AND id = 42;

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: cifra_etiqueta y pct con «1er lugar».
SELECT id, cifra_etiqueta, diagrama->>'pct' AS pct
FROM informe_acciones
WHERE informe_id = 1 AND id = 42;

-- Esperado: 0 filas con «1.er lugar» en todo el Informe.
SELECT id
FROM informe_acciones
WHERE informe_id = 1
  AND (coalesce(accion, '') || coalesce(descripcion, '') || coalesce(cifra_etiqueta, '') || coalesce(diagrama::text, '')) LIKE '%1.er lugar%';
