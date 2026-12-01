-- ============================================================
-- FASE INFORME 25 — José María Morelos: montos sin capturar a cero
-- Las dos acciones del Presidente de Comunidad de José María Morelos que
-- seguían marcadas como «monto no capturado» (#250 y #256) quedan con monto 0
-- y sin la marca, por indicación del 1 de diciembre de 2026. Eran las últimas
-- del Informe. En su página se imprimen como «sin erogación».
-- Solo actúa sobre las que siguen marcadas y sin monto.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones
SET monto = 0, monto_no_capturado = false
WHERE id IN (250, 256)
  AND btrim(coordinacion) = 'Presidencia de Comunidad de José María Morelos, Leonel Sosa Concha'
  AND monto_no_capturado = true
  AND COALESCE(monto, 0) = 0;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 0 filas (ninguna acción del Informe con monto no capturado).
SELECT a.id, btrim(a.coordinacion) AS integrante, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE a.monto_no_capturado;
