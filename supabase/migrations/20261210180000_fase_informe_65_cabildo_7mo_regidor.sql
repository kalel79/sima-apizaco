-- ============================================================
-- FASE INFORME 65 — Séptimo Regidor en «Honorable Cabildo de Apizaco»
-- Captura el formato entregado el 10 de diciembre de 2026
-- (Cabildo\7mo Regidor\07_7mo_Regidor.xlsx): 13 filas (dos numeradas 7),
-- 13 acciones, y la ficha de su página (orden 7).
-- Propuesta: docs/informe-cabildo/7mo-regidor/propuesta_captura_2026-12-10.md
-- Fechas del formato; el formato no trae montos ni beneficiarios.
--  · Acciones que ejecutó y paga un área (Juventud #197, #199, #200, #201,
--    #202; Deporte #212): sin monto y sin leyenda (otra_area); la cifra se
--    publica en el área.
--  · Las demás: monto no reportado (no_reportado), como la 6.ª Regidora.
-- Redacción en tercera persona y en lenguaje de gestión, sin agregar datos.
-- No pisa nada: si las acciones o la ficha ya existen, se dejan como están.
-- Las fotografías se suben después de ejecutar.
-- Sin BEGIN/COMMIT.
-- ============================================================

-- Antes
SELECT count(*) AS acciones_7mo FROM public.informe_acciones
WHERE btrim(coordinacion) = '7mo Regidor, Kevin Fernando Lozano Bocardo';

-- ---------- Acciones ----------
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, monto_no_capturado, sin_monto_motivo,
   beneficiarios, descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '7mo Regidor, Kevin Fernando Lozano Bocardo', 'Trabajo en comisión',
       s.accion, s.fecha::date, s.lugar, 0, false, s.motivo, NULL, s.descripcion, true,
       s.columna, s.orden, s.titulo, s.destacado
FROM (VALUES
  -- Columna 1 · Espacios deportivos
  ('Gestión del mural de la cancha «Lardizábal».',
   '2025-11-14', 'Cancha «Lardizábal»', 'no_reportado',
   'Como parte de la recuperación y dignificación de los espacios deportivos del municipio, la Séptima Regiduría impulsó la realización de un mural en la cancha «Lardizábal», para mejorar su imagen, fortalecer el sentido de pertenencia de la comunidad y promover espacios atractivos para el deporte y la convivencia.',
   1, 1, 'Mural de la cancha «Lardizábal»', false),
  ('Gestión de la rehabilitación de la cancha de San Diego CROM.',
   '2026-05-27', 'San Diego CROM', 'no_reportado',
   'La Séptima Regiduría gestionó la rehabilitación de la cancha de San Diego CROM, para mejorar las condiciones de este espacio público y fomentar la actividad física, la convivencia y la integración comunitaria.',
   1, 2, 'Gestión de la rehabilitación de la cancha de San Diego CROM', false),
  ('Gestión de la rehabilitación de la cancha de Santa Anita Huiloac.',
   '2026-05-29', 'Santa Anita Huiloac', 'no_reportado',
   'Con el fin de mejorar la infraestructura deportiva en las comunidades, la Séptima Regiduría gestionó trabajos de rehabilitación en la cancha de Santa Anita Huiloac, para ofrecer a la población un espacio digno para la actividad física, el deporte y la recreación.',
   1, 3, 'Gestión de la rehabilitación de la cancha de Santa Anita Huiloac', false),
  ('Tequio de rehabilitación de la cancha «El Cuernito», en San Isidro.',
   '2026-06-19', 'San Isidro', 'no_reportado',
   'La Séptima Regiduría participó en una jornada de tequio para rehabilitar la cancha «El Cuernito», en la comunidad de San Isidro; con trabajo colectivo se mejoró este espacio público y se promovió la corresponsabilidad social y la recuperación de espacios para el deporte y la convivencia.',
   1, 4, 'Tequio de rehabilitación de la cancha «El Cuernito», en San Isidro', false),
  ('Colaboración en las canchas de futbol 5 y futbol 7 del Parque Andén.',
   '2026-06-26', 'Parque Andén', 'otra_area',
   'La Séptima Regiduría colaboró en la realización de las canchas de futbol 5 y futbol 7 del Parque Andén, que amplían la infraestructura deportiva del municipio para niñas, niños, jóvenes y familias; la obra se informa en la Coordinación de Cultura Física y Deporte.',
   1, 5, 'Colaboración en las canchas de futbol 5 y 7 del Parque Andén', false),
  -- Columna 2 · Participación y reconocimiento juvenil
  ('Segundo Cabildo Juvenil «Regidor por un Día».',
   '2026-05-06', 'Apizaco', 'no_reportado',
   'Para fomentar la participación ciudadana, el liderazgo y la cultura democrática de las juventudes, la Séptima Regiduría llevó a cabo la segunda edición del Cabildo Juvenil «Regidor por un Día», en la que jóvenes apizaquenses conocieron el funcionamiento del Ayuntamiento, presentaron propuestas y plantearon soluciones a las necesidades del municipio.',
   2, 1, 'Segundo Cabildo Juvenil «Regidor por un Día»', true),
  ('Participación en el programa «JovenGo» de tarjetas de descuento para jóvenes.',
   '2026-05-07', 'Apizaco', 'otra_area',
   'La Séptima Regiduría participó en el diseño e implementación del programa «JovenGo», que entrega a las y los jóvenes tarjetas de beneficios con descuentos y promociones en establecimientos participantes, para vincular al sector empresarial con las juventudes e impulsar el comercio local; el programa se informa en la Coordinación de Juventud.',
   2, 2, 'Participación en el programa «JovenGo»', false),
  ('Participación en el Foro Juvenil «Salud Mental».',
   '2026-06-10', 'Apizaco', 'otra_area',
   'La Séptima Regiduría participó en el Foro Juvenil «Salud Mental», espacio de diálogo y sensibilización sobre el cuidado de la salud mental, la prevención, el autocuidado y la eliminación de estigmas sobre la atención psicológica; el foro se informa en la Coordinación de Juventud.',
   2, 3, 'Participación en el Foro Juvenil «Salud Mental»', false),
  ('Reconocimiento a deportistas apizaquenses de los Juegos Nacionales Populares.',
   '2025-10-29', 'Apizaco', 'no_reportado',
   'Desde la Comisión de Juventud y Deporte, la Séptima Regiduría reconoció a las y los deportistas apizaquenses que participaron en los Juegos Nacionales Populares, para distinguir su esfuerzo y disciplina al representar al municipio e incentivar el talento deportivo local.',
   2, 4, 'Reconocimiento a deportistas de los Juegos Nacionales Populares', false),
  ('Participación en el Premio Municipal de la Juventud 2026.',
   '2026-08-28', 'Apizaco', 'otra_area',
   'La Séptima Regiduría participó en la entrega del Premio Municipal de la Juventud 2026, que reconoce la trayectoria y las aportaciones de jóvenes apizaquenses en distintos ámbitos; el premio se informa en la Coordinación de Juventud.',
   2, 5, 'Participación en el Premio Municipal de la Juventud 2026', false),
  -- Columna 3 · Mes de la Juventud
  ('Participación en la reforestación «Por un Apizaco más verde», en el Mes de la Juventud.',
   '2026-08-12', 'Apizaco', 'otra_area',
   'La Séptima Regiduría participó en la jornada de reforestación «Por un Apizaco más verde», para recuperar áreas verdes del municipio, fomentar la cultura ambiental y promover la participación de las juventudes; las jornadas se informan en la Coordinación de Juventud.',
   3, 1, 'Participación en la reforestación «Por un Apizaco más verde»', false),
  ('Carrera Vaquera del Mes de la Juventud.',
   '2026-08-15', 'Apizaco', 'no_reportado',
   'En el Mes de la Juventud, la Séptima Regiduría llevó a cabo la Carrera Vaquera, para fomentar la activación física y los hábitos de vida saludables entre las juventudes, con participación de las familias.',
   3, 2, 'Carrera Vaquera del Mes de la Juventud', false),
  ('Concurso de Talentos del Mes de la Juventud.',
   '2026-08-21', 'Apizaco', 'no_reportado',
   'En el Mes de la Juventud, la Séptima Regiduría llevó a cabo el Concurso de Talentos, espacio de expresión artística y cultural en el que jóvenes apizaquenses mostraron sus habilidades y creatividad.',
   3, 3, 'Concurso de Talentos del Mes de la Juventud', false),
  ('Participación en el Juventud Fest del Mes de la Juventud.',
   '2026-08-22', 'Apizaco', 'otra_area',
   'La Séptima Regiduría participó en el «Juventud Fest», encuentro de expresión y entretenimiento para las juventudes apizaquenses que promueve la integración social y el acceso a actividades culturales y recreativas; el evento se informa en la Coordinación de Juventud.',
   3, 4, 'Participación en el Juventud Fest', false)
) AS s(accion, fecha, lugar, motivo, descripcion, columna, orden, titulo, destacado)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '7mo Regidor, Kevin Fernando Lozano Bocardo'
    AND a.accion = s.accion
);

-- ---------- Ficha ----------
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, '7mo Regidor, Kevin Fernando Lozano Bocardo', 7,
       'Séptimo Regidor', 'Kevin Fernando Lozano Bocardo',
       'Comisiones de Protección y Control del Patrimonio Municipal · Juventud y Deporte',
       '[{"valor":"13","etiqueta":"Acciones"},{"valor":"5","etiqueta":"Espacios deportivos atendidos"}]'::jsonb,
       NULL,
       'Segundo Cabildo Juvenil «Regidor por un Día»',
       'El 6 de mayo de 2026 la Séptima Regiduría llevó a cabo la segunda edición del Cabildo Juvenil «Regidor por un Día», en la que jóvenes apizaquenses conocieron el funcionamiento del Ayuntamiento, presentaron propuestas y plantearon soluciones a las necesidades del municipio.',
       '[{"valor":"2.ª","etiqueta":"Edición"},{"valor":"6 may 2026","etiqueta":"Sesión"}]'::jsonb,
       'Sesión del Cabildo Juvenil «Regidor por un Día».',
       '[]'::jsonb,
       '[{"titulo":"Espacios deportivos","resumen":null},{"titulo":"Participación y reconocimiento juvenil","resumen":null},{"titulo":"Mes de la Juventud","resumen":null}]'::jsonb
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE g.numero = 2
ON CONFLICT (informe_id, clave) DO NOTHING;

-- ---------- Comprobación ----------
-- Esperado: 13 acciones (5 · 5 · 4; destacado en columna 2, orden 1),
-- monto 0, 6 con otra_area y 7 con no_reportado, y una ficha con orden 7.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado,
       a.sin_monto_motivo, length(a.cabildo_titulo) AS largo, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '7mo Regidor, Kevin Fernando Lozano Bocardo'
ORDER BY a.cabildo_columna, a.cabildo_orden;

SELECT count(*) AS acciones, sum(monto) AS monto,
       count(*) FILTER (WHERE sin_monto_motivo = 'otra_area') AS otra_area,
       count(*) FILTER (WHERE sin_monto_motivo = 'no_reportado') AS no_reportado
FROM public.informe_acciones WHERE btrim(coordinacion) = '7mo Regidor, Kevin Fernando Lozano Bocardo';

SELECT orden, rotulo, nombre, adscripcion, cifras, columnas FROM public.informe_cabildo_fichas
WHERE clave = '7mo Regidor, Kevin Fernando Lozano Bocardo';

-- ---------- Fotos de la página (ejecutado después de subirlas) ----------
-- Se subieron desde SIMA el 10 dic (máximo 2 por acción): fotos 689–702.
-- #383 Cabildo Juvenil (689, 690), #378 mural (691, 692), #384 JovenGo
-- (693, 694), #389 Carrera Vaquera (695, 696), #381 tequio (697, 698),
-- #388 reforestación (699, 700), #390 Concurso de Talentos (701, 702).
-- Zona 1: sesión del Cabildo Juvenil; zona 2: mural Lardizábal; zona 3:
-- firma de JovenGo; zona 4: Carrera Vaquera (la 2.ª foto, 4:3; la 1.ª es
-- demasiado apaisada). No se subió la de dos niños de frente en la cancha.
UPDATE public.informe_acciones_fotos f SET cabildo_zona = z.zona
FROM (VALUES (383, 1, 1), (378, 1, 2), (384, 1, 3), (389, 2, 4)) AS z(accion_id, orden, zona)
WHERE f.accion_id = z.accion_id AND f.orden = z.orden AND f.cabildo_zona IS NULL;
