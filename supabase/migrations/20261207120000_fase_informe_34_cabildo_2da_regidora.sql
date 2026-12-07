-- ============================================================
-- FASE INFORME 34 — Segunda Regidora en «Honorable Cabildo de Apizaco»
-- Captura el formato entregado el 3 de diciembre de 2026
-- (Cabildo\2da Regidora\INFORME 2DA REGIDURIA.xlsx): sus siete acciones,
-- todas «Sin gasto ($0)», y la ficha de su página.
-- Requiere fase_informe_08. Fechas, beneficiarios y montos son los del
-- formato; la redacción se pasó de mayúsculas a tercera persona y a lenguaje
-- de gestión (las regidurías no ejercen recursos), sin agregar datos.
-- No se imprimen nombres de particulares ni de servidores públicos.
-- Árboles: el título del formato dice 6,335 y la descripción y la lona del
-- evento, 6,333; se usa 6,333.
-- Beneficiarios: el formato anota 70,000 en el ordenamiento territorial y en
-- la jornada de reforestación (población del municipio); se capturan tal cual
-- pero la banda NO suma personas beneficiadas.
-- No pisa nada: si las acciones o la ficha ya existen, se dejan como están.
-- Se puede ejecutar más de una vez.
-- Las fotografías no se asignan aquí: se suben después de ejecutar.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Acciones ----------
-- La acción de los 6,333 árboles sustenta el destacado; al no llevar monto
-- no se repite en columna.
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, monto_no_capturado, beneficiarios,
   descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '2da Regidora, Leticia Atempa Díaz', s.categoria,
       s.accion, s.fecha::date, s.lugar, 0, false, s.beneficiarios, s.descripcion, true,
       s.columna, s.orden, s.titulo, s.destacado
FROM (VALUES
  ('Gestión del programa «Sembrando Resiliencia» con actividades lúdicas en escuelas primarias y secundarias del municipio.',
   '2026-04-20', 'Apizaco', 150, 'Trabajo en comisión',
   'Desde la Segunda Regiduría se gestionó el programa «Sembrando Resiliencia», con actividades lúdicas y educativas para alumnas y alumnos de escuelas primarias y secundarias, a fin de fomentar la conciencia ambiental, el cuidado de los recursos naturales y la participación de las nuevas generaciones en acciones de sustentabilidad.',
   1, 3, 'Gestión del programa «Sembrando Resiliencia» en escuelas', false),
  ('Gestión y enlace municipal del programa Vivienda para el Bienestar.',
   '2026-05-04', 'Apizaco', NULL::int, 'Trabajo en comisión',
   'Desde la Segunda Regiduría se gestionó la incorporación del municipio al programa Vivienda para el Bienestar, con la función de enlace para coordinar, recibir, integrar y dar seguimiento a la documentación requerida, así como para la vinculación con las instancias correspondientes, en beneficio de las familias de Apizaco.',
   2, 2, 'Gestión y enlace municipal del programa Vivienda para el Bienestar', false),
  ('Gestión de 6,333 árboles para reforestación ante la Secretaría de Medio Ambiente del Estado de Tlaxcala.',
   '2026-06-18', 'Apizaco', 6333, 'Gestión ciudadana',
   'Como parte de las acciones de protección, conservación y mejoramiento del medio ambiente, desde la Segunda Regiduría se gestionaron 6,333 árboles ante la Secretaría de Medio Ambiente del Estado de Tlaxcala para impulsar la reforestación y la recuperación de áreas verdes en Santa María Texcalac, Guadalupe Texcalac, Cerrito de Guadalupe, Santa Anita Huiloac y la cabecera municipal.',
   NULL, NULL, NULL, true),
  ('Gestión de la actualización del Plan de Ordenamiento Territorial del Municipio de Apizaco.',
   '2026-07-10', 'Apizaco', 70000, 'Trabajo en comisión',
   'En el marco de las atribuciones de la Comisión de Desarrollo Urbano, Obras Públicas y Medio Ambiente, desde la Segunda Regiduría se gestionó la actualización del Plan de Ordenamiento Territorial del Municipio de Apizaco, para promover una planeación urbana ordenada, un crecimiento territorial sustentable y un desarrollo que atienda las necesidades actuales y futuras de la población.',
   2, 1, 'Gestión de la actualización del Plan de Ordenamiento Territorial', false),
  ('Gestión de la donación de árboles a la ciudadanía apizaquense.',
   '2026-08-02', 'Apizaco', 1000, 'Gestión ciudadana',
   'Como parte de las acciones de protección y mejoramiento del medio ambiente, la Segunda Regiduría gestionó la donación de árboles a la ciudadanía apizaquense con la campaña «Por un Apizaco más verde y sustentable».',
   1, 1, 'Gestión de la donación de árboles a la ciudadanía', false),
  ('Participación en la Primera Jornada Nacional de Reforestación.',
   '2026-08-09', 'Apizaco', 70000, 'Trabajo en comisión',
   'Como parte de las acciones de protección y mejoramiento del medio ambiente, la Segunda Regiduría participó en la Primera Jornada Nacional de Reforestación, en coordinación con la Dirección de Ecología y Desarrollo Ambiental.',
   1, 2, 'Participación en la Primera Jornada Nacional de Reforestación', false),
  ('Gestión de despensas a bajo costo para habitantes del municipio.',
   '2026-08-14', 'Apizaco', 400, 'Gestión ciudadana',
   'Desde la Segunda Regiduría se gestionaron despensas a bajo costo para habitantes del municipio de Apizaco.',
   3, 1, 'Gestión de despensas a bajo costo', false)
) AS s(accion, fecha, lugar, beneficiarios, categoria, descripcion, columna, orden, titulo, destacado)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '2da Regidora, Leticia Atempa Díaz'
    AND a.accion = s.accion
);

-- ---------- Ficha ----------
-- Sin «Recursos gestionados»: ninguna acción lleva monto.
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, '2da Regidora, Leticia Atempa Díaz', 2,
       'Segunda Regidora', 'Leticia Atempa Díaz',
       'Comisiones de Desarrollo Urbano, Obras Públicas y Medio Ambiente · Transparencia y Acceso a la Información',
       '[{"valor":"7","etiqueta":"Acciones"},{"valor":"6,333","etiqueta":"Árboles gestionados"}]'::jsonb,
       NULL,
       'Gestión de 6,333 árboles para reforestar el municipio y sus comunidades',
       'El 18 de junio de 2026 la Segunda Regiduría gestionó 6,333 árboles ante la Secretaría de Medio Ambiente del Estado de Tlaxcala para la reforestación y la recuperación de áreas verdes en Santa María Texcalac, Guadalupe Texcalac, Cerrito de Guadalupe, Santa Anita Huiloac y la cabecera municipal. Parte de ellos se donó a la ciudadanía el 2 de agosto con la campaña «Por un Apizaco más verde y sustentable».',
       '[{"valor":"6,333","etiqueta":"Árboles"},{"valor":"18 jun 2026","etiqueta":"Gestión"}]'::jsonb,
       'Donación de árboles a la ciudadanía, campaña «Por un Apizaco más verde y sustentable».',
       '[]'::jsonb,
       '[{"titulo":"Reforestación y educación ambiental","resumen":null},{"titulo":"Desarrollo urbano y vivienda","resumen":null},{"titulo":"Apoyo a las familias","resumen":null}]'::jsonb
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE g.numero = 2
ON CONFLICT (informe_id, clave) DO NOTHING;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 7 acciones, 6 en columnas (3 · 2 · 1), 1 en el destacado,
-- monto 0 en todas y una ficha con orden 2.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado,
       a.beneficiarios, a.monto, COALESCE(a.cabildo_titulo, a.accion) AS titulo
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '2da Regidora, Leticia Atempa Díaz'
ORDER BY a.cabildo_columna NULLS FIRST, a.cabildo_orden;

SELECT orden, rotulo, nombre, adscripcion, cifras FROM public.informe_cabildo_fichas
WHERE clave = '2da Regidora, Leticia Atempa Díaz';
