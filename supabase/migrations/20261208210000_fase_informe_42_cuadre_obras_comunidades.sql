-- ============================================================
-- FASE INFORME 42 — Misma obra, misma cifra en todas las páginas
-- (revisión de montos coincidentes entre Obras, CAPAMA y presidencias de
-- comunidad, 8 dic 2026; decisiones del usuario).
--
-- 1. Calle Ejido, primera etapa (José María Morelos): Obras Públicas (#321,
--    Excel de Obras, fila 10, dato de Tesorería) y la presidencia (#245)
--    publicaban la misma obra con 697.20 m² / $630,793.62 y 694.10 m² /
--    $633,560.31. Se toma la cifra de Obras en la #245 y en la página de
--    Leonel Sosa Concha:
--      · destacado: 1,246.27 → 1,249.37 m² (697.20 + 552.17) y
--        $1,173,056 → $1,170,290 ($630,794 + $539,496)
--      · rubro «Calles y caminos»: 2,170,142 → 2,167,376
--        ($630,794 + $45,000 + $476,043 + $476,043 + $539,496)
--      · inversión de la banda: $2,265,842 → $2,263,076 (+ $95,700)
--      · resumen #309: monto y superficie de la calle Ejido
-- 2. Planta de tratamiento de José María Morelos: la presidencia (#247)
--    decía $4,600,000 y CAPAMA (#134) $16,087,592. Se iguala a CAPAMA. La
--    planta no está en los rubros de la página: la banda no cambia.
-- 3. Logro #224 de Obras (cinco calles): SIMA decía $7,929,787.71 y
--    2,355 m². El Excel de Obras da para sus cinco calles (De la Cruz,
--    Tepapatla, Claveles fila 4, Revolución y Prolongación Morelos)
--    $7,909,558.36 y 6,241.05 m². Prolongación Morelos ($3,264,466.80) es la
--    misma cifra que publica Santa Anita Huiloac (#269).
--
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Calle Ejido, primera etapa
UPDATE public.informe_acciones
SET monto = 630793.62,
    descripcion = replace(descripcion, '694.10 metros cuadrados', '697.20 metros cuadrados')
WHERE id = 245 AND (monto <> 630793.62 OR descripcion LIKE '%694.10%');

UPDATE public.informe_acciones
SET monto = 2263075.27,
    descripcion = replace(descripcion, '1,246.27 metros cuadrados', '1,249.37 metros cuadrados')
WHERE id = 309 AND (monto <> 2263075.27 OR descripcion LIKE '%1,246.27%');

UPDATE public.informe_cabildo_fichas SET
  destacado_texto  = replace(replace(destacado_texto, '694.10', '697.20'), '1,246.27', '1,249.37'),
  destacado_cifras = replace(replace(destacado_cifras::text, '1,246.27 m²', '1,249.37 m²'), '$1,173,056', '$1,170,290')::jsonb,
  rubros           = regexp_replace(rubros::text, '("monto":\s*)2170142(\.\d+)?', '\12167376', 'g')::jsonb,
  cifras           = replace(cifras::text, '$2,265,842', '$2,263,076')::jsonb
WHERE id = 4 AND nombre = 'Leonel Sosa Concha';

-- 2. Planta de tratamiento de José María Morelos
UPDATE public.informe_acciones SET monto = 16087592
WHERE id = 247 AND monto <> 16087592;

-- 3. Logro #224 de Obras
UPDATE public.informe_acciones
SET monto = 7909558.36,
    descripcion = replace(descripcion, 'superficie de 2,355 metros cuadrados', 'superficie de 6,241 metros cuadrados'),
    cifra_valor = CASE WHEN cifra_valor = '2,355' THEN '6,241' ELSE cifra_valor END
WHERE id = 224;

-- Comprobación (solo lectura)
SELECT id, monto, cifra_valor, left(descripcion, 120) AS descripcion
FROM public.informe_acciones WHERE id IN (224, 245, 247, 309) ORDER BY id;
SELECT cifras, destacado_cifras, rubros, destacado_texto
FROM public.informe_cabildo_fichas WHERE id = 4;
