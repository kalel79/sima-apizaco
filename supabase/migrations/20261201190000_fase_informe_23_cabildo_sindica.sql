-- ============================================================
-- FASE INFORME 23 — Síndica Municipal: ficha de su página en el Cabildo
-- La Sindicatura capturó en SIMA cuatro acciones (#336, #342, #351 y #353).
-- Aquí se arma su página: ficha editorial, columnas, títulos de impresión y
-- zona de las fotografías. No se toca lo que capturó el área (título,
-- descripción, fecha, monto): los títulos de impresión van en
-- `cabildo_titulo`.
-- Todo sale de lo capturado; no se agregan datos. Quedan vacíos, por no
-- constar: la adscripción y los rubros de «En qué se invirtió».
-- No pisa nada: la ficha solo se crea si no existe, y cada acción o foto
-- solo cambia si aún no tiene columna o zona.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Ficha ----------
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, 'Síndica Municipal, María de la Paz Flores Hernández', 0, 'Síndica Municipal', 'María de la Paz Flores Hernández', NULL,
  '[{"valor":"4","etiqueta":"Acciones"},{"valor":"414","etiqueta":"Bienes desincorporados"}]'::jsonb,
  NULL,
  'Revisión y validación de la cuenta pública de los tres primeros trimestres',
  'La Sindicatura analizó, revisó y validó la cuenta pública de los tres primeros trimestres, que firmó y selló bajo salvedad.',
  '[{"valor":"3","etiqueta":"Trimestres revisados"},{"valor":"30 ago 2026","etiqueta":"Fecha"}]'::jsonb,
  'Revisión de la cuenta pública en la Sindicatura.',
  '[]'::jsonb,
  '[{"titulo":"Patrimonio municipal","resumen":null},{"titulo":"Cuenta pública y parque vehicular","resumen":null}]'::jsonb
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Sindicatura'
WHERE g.numero = 2
  AND NOT EXISTS (SELECT 1 FROM public.informe_cabildo_fichas f WHERE f.clave = 'Síndica Municipal, María de la Paz Flores Hernández');

-- ---------- Acciones: columna, orden y título de impresión ----------
UPDATE public.informe_acciones a
SET cabildo_columna = s.columna, cabildo_orden = s.orden, cabildo_titulo = s.titulo, cabildo_destacado = s.destacado
FROM (VALUES
  (336, 1, 1, 'Levantamiento y actualización del inventario de bienes muebles e inmuebles', false),
  (351, 1, 2, 'Desincorporación de 414 bienes muebles en estado obsoleto', false),
  (353, 2, 1, 'Revisión y validación de la cuenta pública de los tres primeros trimestres', true),
  (342, 2, 2, 'Trámite de placas de circulación de 18 vehículos nuevos del Ayuntamiento', false)
) AS s(id, columna, orden, titulo, destacado)
JOIN public.areas ar ON ar.nombre = 'Sindicatura'
WHERE a.id = s.id AND a.area_id = ar.id AND a.cabildo_columna IS NULL;

-- ---------- Fotografías: zona de la página ----------
-- 1 = logro destacado, 2 = columna 1, 3 = columna 2.
UPDATE public.informe_acciones_fotos f
SET cabildo_zona = s.zona
FROM (VALUES (636, 353, 1), (611, 336, 2), (613, 342, 3)) AS s(id, accion_id, zona)
WHERE f.id = s.id AND f.accion_id = s.accion_id AND f.cabildo_zona IS NULL;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: la ficha de la Síndica, cuatro acciones en dos columnas (2 · 2),
-- la #353 como destacado y tres fotos con zona.
SELECT a.id, a.fecha, a.monto, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado, a.cabildo_titulo,
       (SELECT string_agg(f.id || ':z' || COALESCE(f.cabildo_zona::text, '-'), ' ') FROM public.informe_acciones_fotos f WHERE f.accion_id = a.id) AS fotos
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Sindicatura'
ORDER BY a.cabildo_columna, a.cabildo_orden;

SELECT rotulo, nombre, cifras, destacado_titulo, columnas FROM public.informe_cabildo_fichas
WHERE clave = 'Síndica Municipal, María de la Paz Flores Hernández';
