-- ============================================================
-- FASE INFORME 41 — Cabildo: totales que no cuadraban por un peso
-- (revisión de cifras del 8 dic 2026). Regla del Informe: los montos se
-- publican en pesos cerrados y cada total es la suma exacta de los montos
-- que lo componen.
--
-- 1. Valentín Larios Báez (Guadalupe Texcalac): el rubro «Calles y
--    señalización» decía $1,154,706 (capturado con centavos, 1,154,706.44) y
--    sus acciones publicadas suman $1,096,941 + $57,766 = $1,154,707. El
--    total de la página y la banda pasan de $1,359,496 a $1,359,497
--    ($1,154,707 + $192,200 + $12,590).
-- 2. Leonel Sosa Concha (José María Morelos): la inversión del destacado
--    decía $1,173,057 y las dos etapas de la calle Ejido publicadas suman
--    $633,560 + $539,496 = $1,173,056.
-- 3. Rubros con centavos de Leonel Sosa: «Calles y caminos» 2,170,141.96 →
--    2,170,142 (ya es la suma de sus acciones publicadas; solo se cierra).
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Valentín Larios Báez
UPDATE public.informe_cabildo_fichas SET
  rubros = regexp_replace(rubros::text, '("monto":\s*)1154706(\.\d+)?', '\11154707', 'g')::jsonb,
  cifras = replace(cifras::text, '$1,359,496', '$1,359,497')::jsonb
WHERE nombre = 'Valentín Larios Báez'
  AND (rubros::text ~ '"monto":\s*1154706' OR cifras::text LIKE '%$1,359,496%');

-- 2. Leonel Sosa Concha: inversión del destacado
UPDATE public.informe_cabildo_fichas SET
  destacado_cifras = replace(destacado_cifras::text, '$1,173,057', '$1,173,056')::jsonb
WHERE nombre = 'Leonel Sosa Concha' AND destacado_cifras::text LIKE '%$1,173,057%';

-- 3. Leonel Sosa Concha: rubro sin centavos
UPDATE public.informe_cabildo_fichas SET
  rubros = regexp_replace(rubros::text, '("monto":\s*)2170141\.96', '\12170142', 'g')::jsonb
WHERE nombre = 'Leonel Sosa Concha' AND rubros::text ~ '"monto":\s*2170141\.96';

-- Comprobación (solo lectura): Valentín con $1,359,497 y el rubro en 1154707;
-- Leonel con $1,173,056 en el destacado y el rubro en 2170142.
SELECT nombre, cifras, destacado_cifras, rubros
FROM public.informe_cabildo_fichas
WHERE nombre IN ('Valentín Larios Báez', 'Leonel Sosa Concha');
