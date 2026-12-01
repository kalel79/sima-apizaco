-- ============================================================
-- FASE INFORME 16 — Quinta Regidora: montos en blanco a cero
-- Las cuatro acciones que llegaron con el monto en blanco en el formato
-- (#325, #326, #330 y #331) quedan con monto 0 y dejan de estar marcadas
-- como «monto no capturado», por indicación del 1 de diciembre de 2026.
-- En la página se imprimen como «sin erogación».
-- Requiere fase_informe_15.
-- Solo actúa sobre las que siguen marcadas y sin monto.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones
SET monto = 0, monto_no_capturado = false
WHERE id IN (325, 326, 330, 331)
  AND btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
  AND monto_no_capturado = true
  AND COALESCE(monto, 0) = 0;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 9 acciones, ninguna con monto no capturado, $51,500 en total.
SELECT a.id, a.monto, a.monto_no_capturado AS sin_capturar, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
ORDER BY a.cabildo_columna, a.cabildo_orden;
