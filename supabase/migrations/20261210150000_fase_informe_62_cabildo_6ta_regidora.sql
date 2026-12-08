-- ============================================================
-- FASE INFORME 62 — Sexta Regidora en «Honorable Cabildo de Apizaco»
-- Captura el formato entregado el 7 de diciembre de 2026
-- (Cabildo\Informe Sexta Regidora\06_6ta_Regidora .xlsx): 12 filas que
-- quedan en 11 acciones, y la ficha de su página (orden 6).
-- Aprobado por el usuario el 8 dic 2026
-- (docs/informe-cabildo/6ta-regidora/propuesta_captura_2026-12-08.md).
-- Fechas, beneficiarios y montos son los del formato; la redacción pasa de
-- mayúsculas a tercera persona y a lenguaje de gestión, sin agregar datos.
--  · Filas 4 y 5 («Bazar en tu comunidad», mismo texto): una acción con dos
--    ediciones (15 nov y 7 dic 2025) y 100 beneficiarios (50 + 50).
--  · Fila 7: «CERESOM femenil de Apizaquito» → CERESO femenil de Apizaco.
--  · Fila 8: descripción incompleta («DORA»); título y público del Word de
--    fotos.
--  · Montos de Tesorería: $8,237 (fila 2), $10,000 (fila 3) y $8,000
--    (fila 7) = $26,237. Sin cifra: no_reportado (bazar, arte urbano,
--    toallas, Lactafest); sin gasto o sin origen: sin_costo.
-- No pisa nada: si las acciones o la ficha ya existen, se dejan como están.
-- Las fotografías se suben después de ejecutar.
-- Sin BEGIN/COMMIT.
-- ============================================================

-- Antes
SELECT count(*) AS acciones_6ta FROM public.informe_acciones
WHERE btrim(coordinacion) = '6ta Regidora, Limitzen Rubí Martínez Serrano';

-- ---------- Acciones ----------
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, monto_no_capturado, sin_monto_motivo,
   beneficiarios, descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '6ta Regidora, Limitzen Rubí Martínez Serrano', 'Iniciativa o propuesta',
       s.accion, s.fecha::date, s.lugar, s.monto, false, s.motivo, s.beneficiarios, s.descripcion, true,
       s.columna, s.orden, s.titulo, s.destacado
FROM (VALUES
  ('Gestión de asesoría jurídica integral para mujeres víctimas de violencia.',
   '2025-09-01', 'Apizaco', 0::numeric, 'sin_costo', 50,
   'Desde la Sexta Regiduría se impulsó la asesoría jurídica integral y especializada para mujeres que han sido víctimas de violencia, a fin de facilitar su acceso a la justicia; 50 mujeres del municipio recibieron este acompañamiento.',
   1, 2, 'Asesoría jurídica integral para mujeres víctimas de violencia', false),
  ('Taller de prevención del abuso sexual infantil en escuelas primarias del municipio.',
   '2025-09-17', 'Apizaco', 8237, NULL, 300,
   'La Sexta Regiduría impulsó el taller de prevención del abuso sexual infantil dirigido a niñas y niños de escuelas primarias públicas del municipio, en beneficio de 300 alumnas y alumnos.',
   1, 1, 'Taller de prevención del abuso sexual infantil en escuelas primarias', true),
  ('Plática «Únete para poner fin a la violencia digital», en los 16 días de activismo.',
   '2025-12-08', 'Apizaco', 0, 'sin_costo', NULL::int,
   'En el marco de los 16 días de activismo contra la violencia hacia las mujeres, la Sexta Regiduría promovió la plática «Únete para poner fin a la violencia digital», para concientizar a la ciudadanía sobre la prevención de la violencia de género y promover el respeto, la igualdad y la participación social en favor de los derechos de las mujeres.',
   1, 3, 'Plática «Únete para poner fin a la violencia digital»', false),
  ('Conferencia «Derechos, justicia y acción por y para todas las mujeres y niñas».',
   '2026-03-08', 'Apizaco', 0, 'sin_costo', NULL,
   'Con motivo del Día Internacional de la Mujer, la Sexta Regiduría promovió la conferencia «Derechos, justicia y acción por y para todas las mujeres y niñas», dirigida al personal femenino de las distintas áreas del H. Ayuntamiento de Apizaco.',
   1, 4, 'Conferencia «Derechos, justicia y acción por y para todas las mujeres y niñas»', false),
  ('Bazar en tu comunidad, en dos ediciones.',
   '2025-11-15', 'Apizaco', 0, 'no_reportado', 100,
   'La Sexta Regiduría organizó dos ediciones del «Bazar en tu comunidad», el 15 de noviembre y el 7 de diciembre de 2025, en las que vecinas de distintas comunidades ofrecieron artículos, ropa, accesorios y objetos en buen estado para su venta o donación, a fin de aprovechar los recursos, evitar el desperdicio y generar ingresos extra; participaron 50 personas en cada edición.',
   2, 1, 'Bazar en tu comunidad, en dos ediciones', false),
  ('Gestión de cinco máquinas de coser para el CERESO femenil de Apizaco, iniciativa «Tejiendo un mejor futuro».',
   '2026-01-20', 'CERESO femenil de Apizaco', 8000, NULL, 30,
   'Como parte de la iniciativa «Tejiendo un mejor futuro», la Sexta Regiduría gestionó la entrega de cinco máquinas de coser al CERESO femenil de Apizaco, para que las mujeres privadas de su libertad desarrollen habilidades de costura, aprendan un oficio y cuenten con oportunidades para su reinserción social y autonomía económica.',
   2, 2, 'Cinco máquinas de coser para el CERESO femenil de Apizaco', false),
  ('Taller de arte urbano para mujeres.',
   '2026-03-17', 'Apizaco', 0, 'no_reportado', 30,
   'La Sexta Regiduría promovió un taller de arte urbano dirigido a mujeres, como espacio de expresión artística y creatividad que fomenta su participación en actividades culturales y el desarrollo de habilidades a través del arte; participaron 30 mujeres.',
   2, 3, 'Taller de arte urbano para mujeres', false),
  ('Taller de elaboración de toallas sanitarias ecológicas en la Secundaria Ricardo Flores Magón.',
   '2026-06-09', 'Secundaria Ricardo Flores Magón', 0, 'no_reportado', 30,
   'La Sexta Regiduría impartió a 30 alumnas de la Secundaria Ricardo Flores Magón un taller de elaboración de toallas sanitarias ecológicas, alternativa sustentable para la higiene menstrual que favorece el cuidado del medio ambiente, la reducción de residuos y el consumo responsable.',
   2, 4, 'Taller de toallas sanitarias ecológicas en secundaria', false),
  ('«Lactafest», jornada de promoción de la lactancia materna.',
   '2026-08-08', 'Apizaco', 0, 'no_reportado', NULL,
   'La Sexta Regiduría llevó a cabo el «Lactafest», un espacio para promover la importancia de la lactancia materna, brindar información y orientación a las madres sobre sus beneficios y fomentar una cultura de apoyo, respeto y acompañamiento durante esta etapa.',
   2, 5, '«Lactafest», promoción de la lactancia materna', false),
  ('Capacitación a elementos de Seguridad Pública en actuación policial ante el suicidio.',
   '2025-09-18', 'Apizaco', 10000, NULL, 80,
   'A propuesta de la Sexta Regiduría, 80 elementos de Seguridad Pública recibieron la capacitación «Actuación policial ante el suicidio», para fortalecer su respuesta ante situaciones de riesgo.',
   3, 1, 'Capacitación «Actuación policial ante el suicidio»', false),
  ('Capacitación a elementos de Seguridad Pública en protección ante artefactos explosivos.',
   '2026-06-25', 'Apizaco', 0, 'sin_costo', NULL,
   'La Sexta Regiduría promovió una capacitación para elementos de Seguridad Pública sobre la identificación de riesgos relacionados con artefactos explosivos, con herramientas de prevención y protocolos de actuación para proteger su integridad y la de la ciudadanía.',
   3, 2, 'Capacitación en protección ante artefactos explosivos', false)
) AS s(accion, fecha, lugar, monto, motivo, beneficiarios, descripcion, columna, orden, titulo, destacado)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '6ta Regidora, Limitzen Rubí Martínez Serrano'
    AND a.accion = s.accion
);

-- ---------- Ficha ----------
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, '6ta Regidora, Limitzen Rubí Martínez Serrano', 6,
       'Sexta Regidora', 'Limitzen Rubí Martínez Serrano',
       'Comisión de Derechos Humanos e Igualdad de Género',
       '[{"valor":"11","etiqueta":"Acciones"},{"valor":"620","etiqueta":"Personas beneficiadas con sus gestiones"}]'::jsonb,
       NULL,
       'Prevención del abuso sexual infantil en escuelas primarias',
       'El 17 de septiembre de 2025 la Sexta Regiduría impulsó el taller de prevención del abuso sexual infantil para niñas y niños de escuelas primarias públicas del municipio, en beneficio de 300 alumnas y alumnos.',
       '[{"valor":"300","etiqueta":"Niñas y niños"},{"valor":"17 sep 2025","etiqueta":"Taller"}]'::jsonb,
       'Taller de prevención del abuso sexual infantil en escuela primaria.',
       '[{"nombre":"Taller de prevención del abuso sexual infantil","monto":8237},{"nombre":"Capacitación «Actuación policial ante el suicidio»","monto":10000},{"nombre":"Máquinas de coser para el CERESO femenil","monto":8000}]'::jsonb,
       '[{"titulo":"Acceso a la justicia y prevención de la violencia","resumen":null},{"titulo":"Autonomía económica y bienestar de las mujeres","resumen":null},{"titulo":"Capacitación a Seguridad Pública","resumen":null}]'::jsonb
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE g.numero = 2
ON CONFLICT (informe_id, clave) DO NOTHING;

-- ---------- Comprobación ----------
-- El destacado también va en la columna 1 (como la #246 de la 5.ª Regidora):
-- así el cuadre de rubros contra acciones listadas da $26,237.
-- Esperado: 11 acciones (4 · 5 · 2, la #368 con destacado), 620 beneficiarios,
-- $26,237 y una ficha con orden 6.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado,
       a.beneficiarios, a.monto, a.sin_monto_motivo, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '6ta Regidora, Limitzen Rubí Martínez Serrano'
ORDER BY a.cabildo_columna NULLS FIRST, a.cabildo_orden;

SELECT count(*) AS acciones, sum(beneficiarios) AS beneficiarios, sum(monto) AS monto
FROM public.informe_acciones WHERE btrim(coordinacion) = '6ta Regidora, Limitzen Rubí Martínez Serrano';

SELECT orden, rotulo, nombre, adscripcion, cifras, rubros FROM public.informe_cabildo_fichas
WHERE clave = '6ta Regidora, Limitzen Rubí Martínez Serrano';

-- ---------- Fotos de la página (ejecutado después de subirlas) ----------
-- Se subieron desde SIMA el 8 dic (máximo 2 por acción): fotos 665–683.
-- Zona 1: 2-3 del taller (#368, de espaldas); zona 2: 8-1 conferencia del
-- 8 de marzo (#370); zona 3: 12-2 Lactafest (#375); zona 4: 3-2 capacitación
-- ante el suicidio (#376). No se subieron 2-1 y 2-2 (menores de perfil) ni
-- 7-2 (personas privadas de la libertad identificables).
UPDATE public.informe_acciones_fotos f SET cabildo_zona = z.zona
FROM (VALUES (368, 1, 1), (370, 1, 2), (375, 2, 3), (376, 2, 4)) AS z(accion_id, orden, zona)
WHERE f.accion_id = z.accion_id AND f.orden = z.orden AND f.cabildo_zona IS NULL;
