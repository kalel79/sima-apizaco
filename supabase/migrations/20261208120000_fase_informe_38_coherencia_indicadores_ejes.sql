-- ============================================================
-- FASE INFORME 38 — Coherencia de indicadores y de los ejes en dos logros
-- de Planeación (revisión del borrador 3, 8 dic 2026).
--
-- 1) «Instauración del Sistema de Evaluación del Desempeño (SED)…» (Eje 5):
--    sus cifras venían del tablero de SIMA, que califica como «óptimo» los
--    indicadores sin meta que reportan resultado (divide entre 1). El anexo
--    estadístico no los califica. Se alinean texto e infografía al anexo:
--      · 132 indicadores con avance  → 127 indicadores evaluables
--      · 22 en óptimo                → 17
--      · 115 en óptimo o adecuado    → 110
--      · cumplimiento global 105.8 % → 105.5 % (resultado acumulado entre
--        meta acumulada de los 127 evaluables, la metodología del anexo)
--    Los cinco que explican la diferencia (sin meta, con resultado):
--    E3-IU-A2.5-01, E3-OP-A1.1-01, E3-OP-A1.6-01, E3-OP-C1-01, E4-PAR-C8-01.
-- 2) «Puesta en operación del Sistema de Información Municipal de Avance
--    (SIMA)…» (Eje 5): decía «9 ejes rectores». Los Ejes Rectores son cinco;
--    los nueve son los ejes de gobierno (5 Rectores, 2 Transversales y 2
--    adicionales).
--
-- Solo cambia lo que aún tiene la cifra o la frase anterior: se puede
-- ejecutar más de una vez. Sin BEGIN/COMMIT: se ejecuta completo en el
-- editor SQL de Supabase. Revisar la comprobación al final.
-- ============================================================

-- ---------- 1) SED · texto ----------
UPDATE public.informe_acciones
SET descripcion = regexp_replace(regexp_replace(regexp_replace(descripcion,
      '132 indicadores contaban con avance registrado', '127 indicadores contaban con meta y resultado para su evaluación', 'g'),
      '105[.]8(\s| )?%', '105.5 %', 'g'),
      '115 indicadores en nivel óptimo o adecuado', '110 indicadores en nivel óptimo o adecuado', 'g')
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%'
  AND (descripcion LIKE '%132 indicadores%' OR descripcion ~ '105[.]8' OR descripcion LIKE '%115 indicadores%');

-- ---------- 1) SED · infografía ----------
-- Cifra protagonista, título de la distribución del semáforo y el tramo de
-- «Óptimo» (22 → 17). Los demás tramos (93, 8, 9) ya coinciden con el anexo.
UPDATE public.informe_acciones
SET diagrama = regexp_replace(regexp_replace(regexp_replace(diagrama::text,
      '105[.]8', '105.5', 'g'),
      '132 indicadores con avance', '127 indicadores evaluables', 'gi'),
      '("Óptimo",\s*)22([,\]])', '\117\2', 'g')::jsonb
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%'
  AND diagrama IS NOT NULL
  AND (diagrama::text ~ '105[.]8' OR diagrama::text ~* '132 indicadores' OR diagrama::text ~ '"Óptimo",\s*22[,\]]');

-- ---------- 2) SIMA · «9 ejes rectores» ----------
UPDATE public.informe_acciones
SET descripcion = replace(descripcion, 'los 9 ejes rectores', 'los 9 ejes de gobierno')
WHERE accion LIKE 'Puesta en operación del Sistema de Información Municipal de Avance%'
  AND descripcion LIKE '%los 9 ejes rectores%';

UPDATE public.informe_acciones
SET diagrama = regexp_replace(diagrama::text, 'ejes rectores', 'ejes de gobierno', 'gi')::jsonb
WHERE accion LIKE 'Puesta en operación del Sistema de Información Municipal de Avance%'
  AND diagrama IS NOT NULL AND diagrama::text ~* 'ejes rectores';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: ninguna fila con «132», «105.8», «115 indicadores», «22» en
-- Óptimo ni «ejes rectores». Si la infografía del SED usa otra estructura y
-- el 22 sigue ahí, corregirlo a mano en el editor de la acción.
SELECT id, left(accion, 70) AS accion,
       (descripcion ~ '132 indicadores|105[.]8|115 indicadores|ejes rectores') AS texto_pendiente,
       (diagrama::text ~* '132 indicadores|105[.]8|ejes rectores|"Óptimo",\s*22[,\]]') AS infografia_pendiente,
       diagrama
FROM public.informe_acciones
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%'
   OR accion LIKE 'Puesta en operación del Sistema de Información Municipal de Avance%';
