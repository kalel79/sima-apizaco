-- ============================================================
-- FASE INFORME 24 — Santa Anita Huiloac: montos sin capturar a cero
-- Las dos acciones del Presidente de Comunidad de Santa Anita Huiloac que
-- seguían marcadas como «monto no capturado» (#266 y #268) quedan con monto 0
-- y sin la marca, por indicación del 1 de diciembre de 2026. En su página se
-- imprimen como «sin erogación».
-- Solo actúa sobre las que siguen marcadas y sin monto.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones
SET monto = 0, monto_no_capturado = false
WHERE id IN (266, 268)
  AND btrim(coordinacion) = 'Presidencia de Comunidad de Santa Anita Huiloac, Luis Fernando Bonilla Nava'
  AND monto_no_capturado = true
  AND COALESCE(monto, 0) = 0;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: ninguna acción de Santa Anita Huiloac con monto no capturado.
SELECT a.id, a.monto, a.monto_no_capturado AS sin_capturar, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = 'Presidencia de Comunidad de Santa Anita Huiloac, Luis Fernando Bonilla Nava'
ORDER BY a.cabildo_columna NULLS LAST, a.cabildo_orden;
