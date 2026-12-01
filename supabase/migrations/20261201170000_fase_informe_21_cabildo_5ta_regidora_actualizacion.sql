-- ============================================================
-- FASE INFORME 21 — Quinta Regidora: formato actualizado (1 dic 2026, 15:35)
-- El formato «05_5ta_Regidora.xlsx» llegó de nuevo con dos acciones más
-- (filas 8 y 9): el mural de Lengua de Señas Mexicana y Braille en la
-- Telesecundaria «Tierra y Libertad» y los dos postes de alumbrado de la
-- Privada Linda Vista. Se agregan a su página y se actualizan los rubros y
-- las cifras de la ficha.
-- El formato nuevo ya no trae cuatro acciones capturadas en la mañana (FIRST
-- LEGO #327, convocatoria #328, recepción de documentos #329 y salud renal
-- #330): NO se quitan aquí; se preguntó a Planeación.
-- Fechas, montos y beneficiarios son los del formato; la redacción se pasó a
-- tercera persona y a lenguaje de gestión, sin agregar datos. No se imprime
-- el nombre de particulares. El monto en blanco de los postes queda en 0
-- («sin erogación»), como se indicó para esta regiduría el 1 de diciembre.
-- No pisa nada: las acciones que ya existen se dejan como están y la ficha
-- solo cambia si sigue como se dejó en fase_informe_15.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, monto_no_capturado, beneficiarios,
   descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '5ta Regidora, Rocío Periañez Montiel', s.categoria,
       s.accion, s.fecha::date, s.lugar, s.monto, false, s.beneficiarios, s.descripcion, true,
       s.columna, s.orden, s.titulo, false
FROM (VALUES
  ('Gestión de un mural con Lengua de Señas Mexicana y sistema Braille en la Escuela Telesecundaria «Tierra y Libertad».',
   '2026-07-10', 'Santa María Texcalac', 4200, NULL::int, 'Otra',
   'Desde la Comisión de Educación Pública, y a solicitud de la dirección de la USAER No. 41, zona 08 de Educación Especial, se gestionó el apoyo económico para pintar un mural con la Lengua de Señas Mexicana y el sistema Braille en las instalaciones de la Escuela Telesecundaria «Tierra y Libertad», en la comunidad de Santa María Texcalac.',
   2, 4, 'Gestión de mural con Lengua de Señas y Braille en la Telesecundaria «Tierra y Libertad»'),
  ('Gestión de la colocación de dos postes con lámpara de alumbrado público en la Privada Linda Vista, San Luis Apizaquito.',
   '2026-07-20', 'San Luis Apizaquito', 0, 13, 'Gestión ciudadana',
   'Desde la Comisión del Territorio Municipal, y a solicitud de vecinos de la Privada Linda Vista, en la comunidad de San Luis Apizaquito, se gestionó la colocación de dos postes con lámpara de alumbrado público en esa privada, que carecía de iluminación y representaba un riesgo para transitar de noche.',
   3, 4, 'Gestión de dos postes de alumbrado público en la Privada Linda Vista')
) AS s(accion, fecha, lugar, monto, beneficiarios, categoria, descripcion, columna, orden, titulo)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
    AND a.accion = s.accion
);

-- ---------- Ficha ----------
UPDATE public.informe_cabildo_fichas
SET rubros = '[{"nombre":"Incentivos a alumnos destacados","monto":50000},{"nombre":"Mural de Lengua de Señas Mexicana y Braille","monto":4200},{"nombre":"Vestimenta para el evento regional FIRST LEGO","monto":1500}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND rubros = '[{"nombre":"Incentivos a alumnos destacados","monto":50000},{"nombre":"Vestimenta para el evento regional FIRST LEGO","monto":1500}]'::jsonb;

UPDATE public.informe_cabildo_fichas
SET cifras = '[{"valor":"11","etiqueta":"Acciones"},{"valor":"239","etiqueta":"Personas beneficiadas"}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND cifras = '[{"valor":"9","etiqueta":"Acciones"},{"valor":"226","etiqueta":"Personas beneficiadas"}]'::jsonb;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 11 acciones en columnas (3 · 4 · 4), 239 beneficiarios y $55,700.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.beneficiarios, a.monto,
       COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
ORDER BY a.cabildo_columna, a.cabildo_orden;

SELECT cifras, rubros FROM public.informe_cabildo_fichas
WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
