-- ============================================================
-- FASE INFORME 09 — Semilla de «Acciones del H. Cabildo» (2.º Informe)
-- Carga la propuesta validada el 30 de noviembre de 2026
-- (OFICIOS\cabildo_textos.md) para los siete integrantes que entregaron su
-- formato: la ficha de cada uno y el lugar de sus acciones en la página.
-- Requiere fase_informe_08. No cambia ningún dato capturado por los
-- integrantes (acción, fecha, monto, descripción).
-- No pisa ediciones: las fichas que ya existen se dejan como están y solo se
-- acomodan las acciones que nadie ha acomodado todavía. Se puede ejecutar
-- más de una vez.
-- Las fotografías no se asignan aquí: faltan por subir (ver el documento).
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Fichas ----------
-- `clave` es el texto de informe_acciones.coordinacion. El nombre de
-- Guadalupe Texcalac se imprime con acentos, como en el directorio; la clave
-- conserva el texto capturado.
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, s.clave, s.orden, s.rotulo, s.nombre, s.adscripcion, s.cifras::jsonb,
       s.antetitulo, s.titulo, s.texto, s.dcifras::jsonb, s.pie, s.rubros::jsonb, s.columnas::jsonb
FROM (VALUES
  -- 1 · Primer Regidor
  ('Regidurías', '1er Regidor, David Morales Hernández', 1,
   'Primer Regidor', 'David Morales Hernández',
   'Comisiones de Hacienda · Desarrollo Agropecuario y Fomento Económico',
   '[{"valor":"17","etiqueta":"Acciones"},{"valor":"2","etiqueta":"Comisiones"}]',
   'Logro destacado · Comisión de Hacienda',
   'Actualización del Presupuesto de Egresos 2026, aprobada en comisión',
   'Desde la Comisión de Hacienda se dio seguimiento a las finanzas municipales. En la Primera Sesión Ordinaria, el 25 de marzo de 2026, se presentó el estado de la Hacienda Pública Municipal de enero y febrero. En la Tercera Sesión Ordinaria, el 24 de agosto, se aprobó por unanimidad la actualización del Presupuesto de Egresos del ejercicio fiscal 2026.',
   '[{"valor":"25 mar 2026","etiqueta":"Primera Sesión Ordinaria"},{"valor":"24 ago 2026","etiqueta":"Tercera Sesión Ordinaria"}]',
   'Sesión de la Comisión de Hacienda, 24 de agosto de 2026.',
   '[{"nombre":"Herramientas al ejido de Santa María Texcalac","monto":11136.00},{"nombre":"Serial Novilleril «Copa Pana» 2025 y 2026","monto":465000.00},{"nombre":"Colaboraciones","monto":26000.01}]',
   '[{"titulo":"Campo y fomento económico","resumen":null},{"titulo":"Serial Novilleril «Copa Pana»","resumen":null},{"titulo":"Colaboraciones","resumen":null}]'),

  -- 5 · Quinta Regidora (una sola acción: solo banda y destacado)
  ('Regidurías', '5ta Regidora, Rocío Periañez Montiel', 5,
   'Quinta Regidora', 'Rocío Periañez Montiel',
   '[Comisión o comisiones que preside]',
   '[{"valor":"$50,000","etiqueta":"Incentivos económicos"},{"valor":"30","etiqueta":"Alumnos reconocidos"}]',
   NULL,
   'Incentivos y reconocimientos a alumnos destacados',
   'En la Cuadragésima Sesión Ordinaria de Cabildo, celebrada el 23 de abril de 2026, se aprobó la entrega de incentivos económicos y reconocimientos a los mejores alumnos de primaria, secundaria y bachillerato. En cumplimiento, se realizó el evento «Alumnos destacados: reconociendo tu esfuerzo, ciclo escolar 2025-2026», impulsado desde la Comisión de Educación Pública.',
   '[{"valor":"23 abr 2026","etiqueta":"Aprobación en Cabildo"},{"valor":"20 may 2026","etiqueta":"Entrega"}]',
   'Entrega de reconocimientos del evento «Alumnos destacados», ciclo escolar 2025-2026.',
   '[]',
   '[]'),

  -- 8 · Guadalupe Texcalac
  ('Presidencias de Comunidad', 'Presidencia de Comunidad de Guadalupe Texcalac, Valentin Larios Baez', 8,
   'Presidente de Comunidad', 'Valentín Larios Báez',
   'Comunidad de Guadalupe Texcalac',
   '[{"valor":"5","etiqueta":"Obras"},{"valor":"$1,359,496","etiqueta":"Inversión"}]',
   NULL,
   'Avenida Juárez rehabilitada con adoquín, guarniciones y banquetas',
   'En octubre de 2025 se rehabilitó la avenida Juárez con 1,174 metros cuadrados de adoquín, incluidas banquetas y guarniciones, en beneficio de 300 habitantes de la comunidad.',
   '[{"valor":"1,174 m²","etiqueta":"De adoquín"},{"valor":"$1,096,941","etiqueta":"Inversión"}]',
   'Entrega de la rehabilitación de la avenida Juárez, Guadalupe Texcalac.',
   '[{"nombre":"Calles y señalización","monto":1154706.44},{"nombre":"Espacios públicos","monto":192200.00},{"nombre":"Agua potable","monto":12590.00}]',
   '[{"titulo":"Calles y señalización","resumen":null},{"titulo":"Espacios públicos","resumen":null},{"titulo":"Agua potable","resumen":null}]'),

  -- 9 · José María Morelos
  ('Presidencias de Comunidad', 'Presidencia de Comunidad de José María Morelos, Leonel Sosa Concha', 9,
   'Presidente de Comunidad', 'Leonel Sosa Concha',
   'Comunidad de José María Morelos',
   '[{"valor":"5","etiqueta":"Calles rehabilitadas"},{"valor":"$2,265,842","etiqueta":"Inversión reportada"},{"valor":"10","etiqueta":"Acciones"}]',
   NULL,
   'Calle Ejido rehabilitada con adocreto en dos etapas',
   'En agosto de 2026 se rehabilitó con adocreto la calle Ejido en dos etapas: la primera, de 694.10 metros cuadrados, y la segunda, de 552.17. En conjunto suman 1,246.27 metros cuadrados de calle renovada en la comunidad.',
   '[{"valor":"1,246.27 m²","etiqueta":"De adocreto"},{"valor":"$1,173,057","etiqueta":"Inversión"}]',
   'Entrega de la rehabilitación de la calle Ejido, José María Morelos.',
   '[{"nombre":"Calles y caminos","monto":2170141.96},{"nombre":"Imagen de la comunidad","monto":95700.00}]',
   '[{"titulo":"Calles y caminos","resumen":"Cinco calles rehabilitadas y caminos de terracería"},{"titulo":"Agua y saneamiento","resumen":null},{"titulo":"Imagen de la comunidad","resumen":null}]'),

  -- 12 · San Isidro
  ('Presidencias de Comunidad', 'Presidencia de Comunidad de San Isidro, Marco Antonio Águila Piedras', 12,
   'Presidente de Comunidad', 'Marco Antonio Águila Piedras',
   'Comunidad de San Isidro',
   '[{"valor":"5","etiqueta":"Obras"},{"valor":"$157,300","etiqueta":"Inversión"}]',
   NULL,
   'Prolongación 16 de Septiembre, rehabilitada con adoquín',
   'Un costado de la prolongación 16 de Septiembre se encontraba en mal estado: era difícil transitar u orillarse y, en época de lluvias, las viviendas de la calle se inundaban. En enero de 2026 se colocó adoquín en ese tramo, en beneficio de 300 habitantes.',
   '[{"valor":"$25,000","etiqueta":"Inversión"},{"valor":"300","etiqueta":"Habitantes beneficiados"}]',
   'Colocación de adoquín en la prolongación 16 de Septiembre, San Isidro.',
   '[{"nombre":"Panteón de la comunidad","monto":49000.00},{"nombre":"Espacios comunitarios","monto":83300.00},{"nombre":"Calles","monto":25000.00}]',
   '[{"titulo":"Panteón de la comunidad","resumen":null},{"titulo":"Espacios comunitarios","resumen":null},{"titulo":"Calles","resumen":null}]'),

  -- 13 · Santa Anita Huiloac (sin rubros: Prolongación Morelos ya está en Obras Públicas, #224)
  ('Presidencias de Comunidad', 'Presidencia de Comunidad de Santa Anita Huiloac, Luis Fernando Bonilla Nava', 13,
   'Presidente de Comunidad', 'Luis Fernando Bonilla Nava',
   'Comunidad de Santa Anita Huiloac',
   '[{"valor":"3","etiqueta":"Calles pavimentadas"},{"valor":"$845,042","etiqueta":"Ingresos propios"},{"valor":"6","etiqueta":"Acciones"}]',
   NULL,
   'Primera etapa de pavimentación de la calle 27 de Septiembre',
   'En diciembre de 2025 se realizó la primera etapa de pavimentación de la calle 27 de Septiembre, con más de 2,200 metros cuadrados de carpeta asfáltica. La obra se cubrió con $845,042.15 de ingresos propios y beneficia a 1,256 habitantes de la comunidad.',
   '[{"valor":"Más de 2,200 m²","etiqueta":"De carpeta asfáltica"},{"valor":"$845,042","etiqueta":"Ingresos propios"}]',
   'Inicio de la obra de pavimentación de la calle 27 de Septiembre, Santa Anita Huiloac.',
   '[]',
   '[{"titulo":"Pavimentación de calles","resumen":null},{"titulo":"Apoyo social","resumen":null},{"titulo":"Medio ambiente","resumen":null}]'),

  -- 14 · Santa María Texcalac
  ('Presidencias de Comunidad', 'Presidencia de Comunidad de Santa María Texcalac, Abel Hernández Carrasco', 14,
   'Presidente de Comunidad', 'Abel Hernández Carrasco',
   'Comunidad de Santa María Texcalac',
   '[{"valor":"10","etiqueta":"Obras y servicios"},{"valor":"$339,365","etiqueta":"Inversión en obra"},{"valor":"8","etiqueta":"Festividades"}]',
   NULL,
   'Servicio de agua normalizado con el mantenimiento del pozo Tetenco 2',
   'El servicio de agua del pozo Tetenco 2 no se prestaba con normalidad. En abril de 2026 se rehabilitó su tablero de control, que había sufrido una quemadura, y en mayo se dio mantenimiento preventivo al motor y a la bomba sumergible. Las dos intervenciones benefician a 2,000 habitantes de la comunidad.',
   '[{"valor":"$112,735","etiqueta":"Inversión"},{"valor":"Abr – may 2026","etiqueta":"Periodo"}]',
   'Rehabilitación del tablero del pozo Tetenco 2, abril de 2026.',
   '[{"nombre":"Agua y drenaje","monto":174365.04},{"nombre":"Caminos y calles","monto":165000.00},{"nombre":"Festividades comunitarias","monto":465000.00}]',
   '[{"titulo":"Agua y drenaje","resumen":null},{"titulo":"Caminos y calles","resumen":null},{"titulo":"Vida comunitaria","resumen":"Ocho festividades organizadas en el periodo"}]')
) AS s(area, clave, orden, rotulo, nombre, adscripcion, cifras, antetitulo, titulo, texto, dcifras, pie, rubros, columnas)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = s.area
ON CONFLICT (informe_id, clave) DO NOTHING;

-- ---------- Lugar de cada acción ----------
-- (id, columna, orden, título corto, destacado, monto no capturado)
-- Solo se acomodan las acciones que siguen sin acomodar; el id debe seguir
-- siendo de Regidurías o Presidencias de Comunidad.
UPDATE public.informe_acciones a
SET cabildo_columna    = s.columna,
    cabildo_orden      = s.orden,
    cabildo_titulo     = s.titulo,
    cabildo_destacado  = s.destacado,
    monto_no_capturado = s.no_capturado AND a.monto = 0
FROM (VALUES
  -- Primer Regidor · 1 Campo y fomento económico
  (283, 1, 1, NULL, false, false),
  (274, 1, 2, NULL, false, false),
  (273, 1, 3, NULL, false, false),
  (271, 1, 4, 'Presentación en comisión de las propuestas de los ejidos', false, false),
  (272, 1, 5, NULL, false, false),
  -- Primer Regidor · 2 Serial Novilleril «Copa Pana»
  (267, 2, 1, NULL, false, false),
  (276, 2, 2, NULL, false, false),
  (285, 2, 3, 'Presentación de los carteles de la edición 2026', false, false),
  (280, 2, 4, NULL, false, false),
  (284, 2, 5, 'Publicación de la convocatoria de la edición 2026', false, false),
  -- Primer Regidor · 3 Colaboraciones
  (288, 3, 1, NULL, false, false),
  (277, 3, 2, NULL, false, false),
  (265, 3, 3, NULL, false, false),
  (278, 3, 4, NULL, false, false),
  (279, 3, 5, NULL, false, false),
  -- Primer Regidor · solo en el destacado
  (282, NULL, NULL, NULL, true, false),
  (286, NULL, NULL, NULL, true, false),

  -- Quinta Regidora · solo en el destacado
  (246, NULL, NULL, NULL, true, false),

  -- Guadalupe Texcalac
  (263, 1, 1, NULL, true,  false),
  (252, 1, 2, NULL, false, false),
  (255, 2, 1, NULL, false, false),
  (258, 2, 2, NULL, false, false),
  (257, 3, 1, NULL, false, false),

  -- José María Morelos · 1 Calles y caminos (lista compacta)
  (245, 1, 1, 'Calle Ejido, primera etapa', true,  false),
  (264, 1, 2, 'Calle Ejido, segunda etapa', true,  false),
  (249, 1, 3, 'Calle Emiliano Zapata', false, false),
  (254, 1, 4, 'Calle Niños Héroes', false, false),
  (256, 1, 5, 'Calle Francisco Villa', false, true),
  (250, 1, 6, 'Prolongación de la calle Libertad', false, true),
  (248, 1, 7, 'Caminos de terracería', false, false),
  -- José María Morelos · 2 Agua y saneamiento, 3 Imagen de la comunidad
  (247, 2, 1, NULL, false, true),
  (259, 3, 1, NULL, false, false),
  (251, 3, 2, NULL, false, false),

  -- San Isidro
  (260, 1, 1, NULL, false, false),
  (261, 1, 2, NULL, false, false),
  (253, 2, 1, NULL, false, false),
  (262, 2, 2, NULL, false, false),
  (244, 3, 1, NULL, true,  false),

  -- Santa Anita Huiloac (las despensas llegaron con $0 «Conciliado con
  -- Tesorería»: quedan como monto no capturado hasta confirmar)
  (289, 1, 1, NULL, true,  false),
  (287, 1, 2, NULL, false, false),
  (269, 1, 3, 'Entrega de la pavimentación con carpeta asfáltica de la calle Prolongación Morelos', false, false),
  (268, 1, 4, NULL, false, true),
  (266, 2, 1, NULL, false, true),
  (270, 3, 1, NULL, false, false),

  -- Santa María Texcalac · 1 Agua y drenaje
  (305, 1, 1, NULL, true,  false),
  (299, 1, 2, NULL, false, false),
  (292, 1, 3, NULL, false, false),
  (302, 1, 4, NULL, true,  false),
  (306, 1, 5, NULL, false, false),
  -- Santa María Texcalac · 2 Caminos y calles
  (307, 2, 1, NULL, false, false),
  (301, 2, 2, NULL, false, false),
  (300, 2, 3, NULL, false, false),
  (296, 2, 4, NULL, false, false),
  (297, 2, 5, NULL, false, false),
  -- Santa María Texcalac · 3 Vida comunitaria (lista compacta)
  (291, 3, 1, 'Feria de la Virgen de la Natividad', false, false),
  (295, 3, 2, 'Encendido del árbol de Navidad', false, false),
  (294, 3, 3, 'Feria de la Purísima Concepción', false, false),
  (304, 3, 4, 'Día de las Madres', false, false),
  (290, 3, 5, 'Fiestas patrias', false, false),
  (293, 3, 6, 'Día de Muertos', false, false),
  (303, 3, 7, 'Día del Niño', false, false),
  (298, 3, 8, 'Día de Reyes', false, false)
) AS s(id, columna, orden, titulo, destacado, no_capturado)
WHERE a.id = s.id
  AND a.area_id IN (SELECT id FROM public.areas WHERE nombre IN ('Regidurías', 'Presidencias de Comunidad'))
  AND a.cabildo_columna IS NULL AND a.cabildo_orden IS NULL AND a.cabildo_titulo IS NULL
  AND NOT a.cabildo_destacado AND NOT a.monto_no_capturado;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado, por integrante (acciones incluidas sin contar la fila «Resumen
-- de Cabildo», salvo la Quinta Regidora, cuya única acción es su resumen):
--   1er Regidor 17 acciones · 15 en columnas · 2 destacado · 0 sin monto
--   5ta Regidora 1 · 0 · 1 · 0
--   Guadalupe Texcalac 5 · 5 · 1 · 0
--   José María Morelos 10 · 10 · 2 · 3
--   San Isidro 5 · 5 · 1 · 0
--   Santa Anita Huiloac 6 · 6 · 1 · 2
--   Santa María Texcalac 18 · 18 · 2 · 0
SELECT f.orden, f.rotulo, f.nombre,
       count(a.id) FILTER (WHERE a.cabildo_columna IS NOT NULL OR a.cabildo_destacado)  AS acciones,
       count(a.id) FILTER (WHERE a.cabildo_columna IS NOT NULL)                         AS en_columnas,
       count(a.id) FILTER (WHERE a.cabildo_destacado)                                   AS en_destacado,
       count(a.id) FILTER (WHERE a.monto_no_capturado)                                  AS sin_monto,
       count(a.id) FILTER (WHERE a.incluir_en_informe AND a.cabildo_columna IS NULL
                             AND NOT a.cabildo_destacado
                             AND a.tema IS DISTINCT FROM 'Resumen de Cabildo')          AS incluidas_sin_acomodar
FROM public.informe_cabildo_fichas f
LEFT JOIN public.informe_acciones a
       ON a.informe_id = f.informe_id AND a.area_id = f.area_id AND btrim(a.coordinacion) = f.clave
GROUP BY f.orden, f.rotulo, f.nombre
ORDER BY f.orden;
