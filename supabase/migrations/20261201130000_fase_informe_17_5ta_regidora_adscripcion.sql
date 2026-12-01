-- ============================================================
-- FASE INFORME 17 — Quinta Regidora: adscripción
-- La adscripción de su ficha queda redactada como las demás regidurías
-- («Comisiones de A · B»), por indicación del 1 de diciembre de 2026. Las
-- comisiones son las que preside según el acuerdo 005.SOC/06/09/2024.
-- Solo actúa si el texto sigue como estaba.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_cabildo_fichas
SET adscripcion = 'Comisiones de Educación Pública · Territorio Municipal'
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND adscripcion = 'Comisión de Educación Pública y la Comisión del Territorio Municipal';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: «Comisiones de Educación Pública · Territorio Municipal».
SELECT clave, adscripcion FROM public.informe_cabildo_fichas
WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
