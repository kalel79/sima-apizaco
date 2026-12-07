-- ============================================================
-- FASE INFORME 37 — Quinta Regidora: ajustes que pidió la regiduría (7 dic 2026)
-- 1. Solo van las 8 actividades de su Excel actualizado (05_5ta_Regidora.xlsx):
--    #246, #324, #325, #326, #330, #331, #343, #344. Salen del Informe
--    #327 (vestimenta FIRST LEGO, $1,500), #328 (publicación de la convocatoria)
--    y #329 (recepción de documentos). No se borran: quedan en SIMA con
--    incluir_en_informe = false y fuera de las columnas.
-- 2. Sin acento en el apellido: «Periañez».
-- 3. Recursos gestionados sin la vestimenta FIRST LEGO: $50,000 + $4,200.
-- 4. Banda: 8 acciones y 233 personas beneficiadas (las 239 anteriores menos
--    los 6 alumnos de FIRST LEGO; coincide con el total del Excel).
-- 5. Tercera columna dedicada a la campaña «Salud renal para todos»:
--    título «Salud renal y atención a la comunidad», la #330 en primer lugar,
--    luego placas (#331) y alumbrado (#344). «Ver mejor para aprender mejor»
--    (#324), que es con escuelas, pasa a «Apoyo a escuelas».
-- 6. Foto de la tercera columna (zona 4): la 8_2 de salud renal (foto 664, #330)
--    sustituye a la de los cupones de «Ver mejor» (foto 614, #324). La 8_1 no
--    se usa: su mitad derecha muestra de frente a una alumna en su prueba de
--    orina (opción A, aprobada por el usuario).
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

-- 1. Fuera del Informe
UPDATE public.informe_acciones
SET incluir_en_informe = false, cabildo_columna = NULL, cabildo_orden = NULL
WHERE id IN (327, 328, 329);

-- 5. Columnas
UPDATE public.informe_acciones a SET cabildo_columna = s.col, cabildo_orden = s.ord
FROM (VALUES (325, 2, 1), (326, 2, 2), (343, 2, 3), (324, 2, 4),
             (330, 3, 1), (331, 3, 2), (344, 3, 3)) AS s(id, col, ord)
WHERE a.id = s.id;

-- 2, 3, 4 y 5. Ficha
UPDATE public.informe_cabildo_fichas SET
  nombre = 'Rocío Periañez Montiel',
  cifras = '[{"valor":"8","etiqueta":"Acciones"},{"valor":"233","etiqueta":"Personas beneficiadas"}]'::jsonb,
  rubros = '[{"monto":50000,"nombre":"Incentivos a alumnos destacados"},{"monto":4200,"nombre":"Mural de Lengua de Señas Mexicana y Braille"}]'::jsonb,
  columnas = '[{"titulo":"Alumnos destacados","resumen":null},{"titulo":"Apoyo a escuelas","resumen":null},{"titulo":"Salud renal y atención a la comunidad","resumen":null}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel';

-- 6. Foto de la zona 4
UPDATE public.informe_acciones_fotos SET cabildo_zona = NULL WHERE id = 614;
UPDATE public.informe_acciones_fotos SET cabildo_zona = 4 WHERE id = 664;

-- Comprobación: 8 acciones incluidas, 233 beneficiarios, $54,200.
SELECT id, incluir_en_informe AS inc, cabildo_columna AS col, cabildo_orden AS ord, cabildo_destacado AS dest,
       beneficiarios, monto, COALESCE(cabildo_titulo, accion) AS titulo
FROM public.informe_acciones
WHERE btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
ORDER BY incluir_en_informe DESC, cabildo_columna NULLS FIRST, cabildo_orden;

SELECT nombre, cifras, rubros, columnas FROM public.informe_cabildo_fichas
WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
