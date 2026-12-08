-- ============================================================
-- FASE INFORME 45 — Santa Anita Huiloac: Prolongación Morelos sin monto
-- (revisión contra Obras Públicas del 8 dic 2026; decisión del usuario).
--
-- La pavimentación asfáltica de la Prolongación Morelos ($3,264,466.80,
-- FAISM) la ejecutó Obras Públicas y ya se publica en su logro #224 (cinco
-- calles). En la página de Luis Fernando Bonilla Nava salía con ese monto
-- junto a una inversión de $845,042 de ingresos propios. Como la planta de
-- José María Morelos (fase 44), se lista sin monto y con el área que la
-- ejecutó; la acción va en CABILDO_SIN_MONTO (informeGobiernoContenido.js).
-- Título de 88 caracteres (límite de informe_acciones_cabildo_chk: 90).
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

UPDATE public.informe_acciones
SET monto = 0,
    cabildo_titulo = 'Entrega de la pavimentación asfáltica de la Prolongación Morelos, obra de Obras Públicas'
WHERE id = 269
  AND (monto <> 0 OR cabildo_titulo IS DISTINCT FROM 'Entrega de la pavimentación asfáltica de la Prolongación Morelos, obra de Obras Públicas');

-- Comprobación
SELECT id, monto, monto_no_capturado, cabildo_titulo FROM public.informe_acciones WHERE id = 269;
