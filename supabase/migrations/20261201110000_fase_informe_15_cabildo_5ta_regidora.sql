-- ============================================================
-- FASE INFORME 15 — Quinta Regidora en «Honorable Cabildo de Apizaco»
-- Captura el formato actualizado el 1 de diciembre de 2026
-- (Cabildo\5ta Regidora\05_5ta_Regidora.xlsx): ocho acciones nuevas, que se
-- suman a la #246 (incentivos a alumnos destacados), y las columnas, los
-- rubros y las cifras de su página.
-- Requiere fase_informe_08. Se ejecuta después de fase_informe_14.
-- Fechas, beneficiarios y montos son los del formato; la redacción se pasó a
-- tercera persona y a lenguaje de gestión (las regidurías no ejercen
-- recursos), sin agregar datos. No se imprime el nombre de particulares.
-- Monto en blanco en el formato = monto no capturado (acciones 2, 3, 6 y 7).
-- Queda fuera la fila «Publicación de los resultados…», que no trae fecha.
-- No pisa nada: las acciones que ya existen se dejan como están y la ficha
-- solo se completa donde sigue vacía o como se sembró.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Acciones nuevas ----------
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, monto_no_capturado, beneficiarios,
   descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '5ta Regidora, Rocío Periañez Montiel', s.categoria,
       s.accion, s.fecha::date, s.lugar, s.monto, s.sin_capturar, s.beneficiarios, s.descripcion, true,
       s.columna, s.orden, s.titulo, false
FROM (VALUES
  ('Gestión de la jornada «Ver mejor para aprender mejor en este regreso a clases».',
   '2025-09-19', 'Apizaco', 0, false, NULL::int, 'Otra',
   'Desde la Comisión de Educación Pública, y en coordinación con la óptica OFTA-LENT de México, se gestionó la jornada «Ver mejor para aprender mejor en este regreso a clases» para la comunidad estudiantil de los distintos niveles educativos. Se visitaron instituciones educativas, donde se realizaron exámenes de la vista a los alumnos, con cupones de descuento para quienes requieren lentes.',
   3, 1, 'Gestión de la jornada «Ver mejor para aprender mejor»'),
  ('Gestión de la continuidad del convenio bipartita de la Escuela Primaria «Josefa Ortiz de Domínguez».',
   '2025-10-10', 'Guadalupe Texcalac', 0, true, 1, 'Otra',
   'Desde la Comisión de Educación Pública se gestionó el apoyo para dar continuidad al convenio bipartita del personal de intendencia de la Escuela Primaria «Josefa Ortiz de Domínguez» (clave 29EPR00780, zona escolar 21, sector 04), en la comunidad de Guadalupe Texcalac.',
   2, 1, 'Gestión del convenio bipartita de la Primaria «Josefa Ortiz de Domínguez»'),
  ('Gestión de un convenio bipartita para la Escuela Telesecundaria «Tierra y Libertad».',
   '2025-12-09', 'Santa María Texcalac', 0, true, 1, 'Otra',
   'Desde la Comisión de Educación Pública se gestionó un convenio bipartita para el pago del velador de la Escuela Telesecundaria «Tierra y Libertad» (clave 29ETV0048T, zona escolar 03, sector 01), en la comunidad de Santa María Texcalac.',
   2, 2, 'Gestión del convenio bipartita de la Telesecundaria «Tierra y Libertad»'),
  ('Gestión de apoyo para la vestimenta de alumnos de la Escuela Primaria «Xicohténcatl» en el evento regional FIRST LEGO.',
   '2026-02-12', 'Santa Anita Huiloac', 1500, false, 6, 'Otra',
   'Desde la Comisión de Educación Pública se gestionó el apoyo para que alumnos de la Escuela Primaria «Xicohténcatl» (clave 29DPR0296C, zona escolar 43, sector 04), de la comunidad de Santa Anita Huiloac, portaran una vestimenta propia en el evento regional del programa FIRST LEGO, celebrado el 28 de febrero en la Universidad Politécnica de Tlaxcala.',
   2, 3, 'Gestión de vestimenta para alumnos de la Primaria «Xicohténcatl» en FIRST LEGO'),
  ('Gestión de la publicación de la convocatoria «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026».',
   '2026-05-05', 'Apizaco', 0, false, NULL, 'Otra',
   'Como parte de las actividades de la Comisión de Educación Pública se publicó en los medios oficiales del Ayuntamiento la convocatoria «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada de la propuesta presentada y aprobada en la Cuadragésima Sesión Ordinaria de Cabildo, el 23 de abril de 2026.',
   1, 2, 'Gestión de la publicación de la convocatoria «Alumnos destacados»'),
  ('Recepción de documentos de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026».',
   '2026-05-06', 'Apizaco', 0, false, NULL, 'Otra',
   'En la oficina de la Quinta Regiduría inició la recepción de documentos de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada de la propuesta aprobada en la Cuadragésima Sesión Ordinaria de Cabildo, el 23 de abril de 2026.',
   1, 3, 'Recepción de documentos de los alumnos participantes'),
  ('Gestión de la campaña «Salud renal para todos» en la Escuela Telesecundaria «Tierra y Libertad».',
   '2026-03-12', 'Santa María Texcalac', 0, true, 188, 'Otra',
   'Desde la Comisión de Educación Pública se gestionó que la Coordinación Hospitalaria de Donación y Trasplantes del HGRESP llevara la campaña «Salud renal para todos» a la Escuela Telesecundaria «Tierra y Libertad», en Santa María Texcalac, para detectar a tiempo casos de enfermedad renal. También se gestionaron botellas de agua para los alumnos participantes.',
   3, 2, 'Gestión de la campaña «Salud renal para todos»'),
  ('Presentación en Cabildo del proyecto de actualización de las placas de nomenclatura del primer cuadro de la ciudad.',
   '2026-04-23', 'Apizaco', 0, true, NULL, 'Sesión de Cabildo',
   'En la Cuadragésima Sesión Ordinaria de Cabildo, el 23 de abril de 2026, se presentó para su análisis, discusión y, en su caso, aprobación el presupuesto del proyecto de actualización de las placas de nomenclatura del primer cuadro de la ciudad, de la avenida Sexta a la avenida Heroico Colegio Militar y del bulevar Emilio Sánchez Piedras al bulevar La Libertad. Lo presentó la Coordinación de Movilidad junto con la Presidencia de la Comisión del Territorio Municipal.',
   3, 3, 'Presentación en Cabildo del proyecto de placas de nomenclatura')
) AS s(accion, fecha, lugar, monto, sin_capturar, beneficiarios, categoria, descripcion, columna, orden, titulo)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
    AND a.accion = s.accion
);

-- ---------- Acción #246 ----------
-- Era el resumen de la página; ahora es una acción más: sustenta el destacado
-- y, por llevar monto, se repite en la columna 1.
UPDATE public.informe_acciones
SET tema = NULL, cabildo_columna = 1, cabildo_orden = 1,
    cabildo_titulo = 'Gestión de la entrega de incentivos y reconocimientos a alumnos destacados'
WHERE id = 246
  AND btrim(coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
  AND tema = 'Resumen de Cabildo' AND cabildo_columna IS NULL;

-- ---------- Ficha ----------
-- La banda lleva dos cifras: con tres, la primera invade el renglón de la
-- adscripción.
UPDATE public.informe_cabildo_fichas
SET columnas = '[{"titulo":"Alumnos destacados","resumen":null},{"titulo":"Apoyo a escuelas","resumen":null},{"titulo":"Salud y territorio municipal","resumen":null}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel' AND columnas = '[]'::jsonb;

UPDATE public.informe_cabildo_fichas
SET rubros = '[{"nombre":"Incentivos a alumnos destacados","monto":50000},{"nombre":"Vestimenta para el evento regional FIRST LEGO","monto":1500}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel' AND rubros = '[]'::jsonb;

UPDATE public.informe_cabildo_fichas
SET cifras = '[{"valor":"9","etiqueta":"Acciones"},{"valor":"226","etiqueta":"Personas beneficiadas"}]'::jsonb
WHERE clave = '5ta Regidora, Rocío Periañez Montiel'
  AND cifras = '[{"valor":"$50,000","etiqueta":"Incentivos económicos"},{"valor":"30","etiqueta":"Alumnos reconocidos"}]'::jsonb;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 9 acciones en columnas (3 · 3 · 3), la #246 con destacado,
-- 226 beneficiarios, $51,500 en total y 4 con monto no capturado.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado,
       a.beneficiarios, a.monto, a.monto_no_capturado AS sin_capturar, a.tema, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '5ta Regidora, Rocío Periañez Montiel'
ORDER BY a.cabildo_columna, a.cabildo_orden;

SELECT nombre, adscripcion, cifras, rubros, columnas FROM public.informe_cabildo_fichas
WHERE clave = '5ta Regidora, Rocío Periañez Montiel';
