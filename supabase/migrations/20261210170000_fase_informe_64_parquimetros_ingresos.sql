-- ============================================================
-- FASE INFORME 64 — Parquímetros: ingresos y gasto de operación
-- Fuentes: «INGRESOS SEGUNDO INFORME.pdf» (Coordinación de Parquímetros,
-- sep 2025 – ago 2026) y oficio T.M.63/11/2026 de Tesorería (18 nov 2026,
-- gastos 27 oct 2025 – 25 ago 2026, gran total $581,472.08).
--  · #223 pasa de solo multas ($2,639,700.00) a la recaudación completa:
--    estacionamiento $12,747,735.00 + multas $2,662,105.00 = $15,409,840.00.
--  · #91 suma los pagos por la aplicación: $305,336.00 (junio sin registro
--    en el reporte del área).
--  · #16 conserva su monto ($581,472.08, ya coincide con Tesorería) y dice
--    qué cubrió ese gasto.
-- Cada UPDATE se guarda con el texto anterior: si ya se aplicó, no hace nada.
-- Sin BEGIN/COMMIT.
-- ============================================================

-- Antes
SELECT id, accion, monto, cifra_valor, cifra_etiqueta, left(descripcion, 80) AS inicio
FROM public.informe_acciones WHERE id IN (16, 91, 223) ORDER BY id;

-- #223
UPDATE public.informe_acciones
SET accion = 'Recaudación por el estacionamiento regulado y por multas de parquímetros.',
    descripcion = 'De septiembre de 2025 a agosto de 2026, el estacionamiento regulado generó ingresos por $15,409,840.00 para el municipio: $12,747,735.00 por el pago del servicio de parquímetros y $2,662,105.00 por multas a infracciones dentro del polígono. La vigilancia del polígono favorece la rotación de vehículos y el uso ordenado de la vía pública en la zona comercial de la ciudad.',
    cifra_valor = '$15,409,840.00',
    cifra_etiqueta = 'recaudados por estacionamiento regulado y multas'
WHERE id = 223 AND cifra_valor = '$2,639,700.00';

-- #91
UPDATE public.informe_acciones
SET descripcion = descripcion || ' De septiembre de 2025 a agosto de 2026, los pagos realizados por la aplicación sumaron $305,336.00.'
WHERE id = 91 AND descripcion NOT LIKE '%$305,336.00%';

-- #16
UPDATE public.informe_acciones
SET descripcion = replace(descripcion,
      ' Cada intervención consta en las órdenes de servicio.',
      ' La inversión cubrió baterías y pilas de litio para los equipos, papel térmico para los comprobantes, impresión de boletas de infracción, material de limpieza y uniformes del personal.')
WHERE id = 16 AND descripcion LIKE '%Cada intervención consta en las órdenes de servicio.';

-- Después
SELECT id, accion, monto, cifra_valor, cifra_etiqueta, descripcion
FROM public.informe_acciones WHERE id IN (16, 91, 223) ORDER BY id;
