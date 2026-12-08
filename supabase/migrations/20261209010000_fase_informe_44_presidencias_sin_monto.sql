-- ============================================================
-- FASE INFORME 44 — Presidencias de comunidad: acciones sin monto
-- (revisión de montos y totales del 8 dic 2026; decisiones del usuario).
--
-- 1. Cuatro obras salían «sin erogación» aunque el Excel de la presidencia
--    traía el monto vacío (no 0): Francisco Villa (#256) y Prolongación
--    Libertad (#250) de José María Morelos; Caobas (#287) y Pedro Zedillo
--    (#268) de Santa Anita Huiloac. Quedan como monto no capturado; la página
--    las publica sin monto ni leyenda y no detienen la versión final
--    (CABILDO_SIN_MONTO en informeGobiernoContenido.js).
-- 2. Planta de tratamiento de José María Morelos (#247): su Excel no traía
--    monto y la obra la gestionó CAPAMA con recursos de los tres órdenes de
--    gobierno. Se lista sin monto en la página de Leonel Sosa Concha, con el
--    título «…en coordinación con CAPAMA»; la inversión ($16,087,592) se
--    publica solo en CAPAMA (#134). Su inversión total no cambia ($2,263,076)
--    y desaparece el aviso de cuadre.
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Obras con monto vacío en el Excel de su presidencia
UPDATE public.informe_acciones SET monto_no_capturado = true
WHERE id IN (256, 250, 287, 268) AND monto = 0 AND NOT monto_no_capturado;

-- 2. Planta de tratamiento de José María Morelos
UPDATE public.informe_acciones
SET monto = 0,
    cabildo_titulo = 'Construcción de la planta tratadora de agua, en coordinación con CAPAMA'
WHERE id = 247
  AND (monto <> 0 OR cabildo_titulo IS DISTINCT FROM 'Construcción de la planta tratadora de agua, en coordinación con CAPAMA');

-- Comprobación
SELECT id, monto, monto_no_capturado, COALESCE(cabildo_titulo, accion) AS titulo
FROM public.informe_acciones WHERE id IN (247, 250, 256, 268, 287) ORDER BY id;
