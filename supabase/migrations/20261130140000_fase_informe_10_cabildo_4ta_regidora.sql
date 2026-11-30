-- ============================================================
-- FASE INFORME 10 — Cuarta Regidora en «Acciones del H. Cabildo» (2.º Informe)
-- Captura el formato entregado el 30 de noviembre de 2026
-- (Cabildo\4ta Regidora\04_4ta_Regidora.xlsx): sus cinco acciones, todas
-- «Sin gasto ($0)», y la ficha de su página.
-- Requiere fase_informe_08. Fechas, beneficiarios y montos son los del
-- formato; la redacción se pasó a tercera persona y se corrigió la
-- ortografía, sin agregar datos.
-- No pisa nada: si las acciones o la ficha ya existen, se dejan como están.
-- Se puede ejecutar más de una vez.
-- Las fotografías no se asignan aquí: se suben después de ejecutar.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Acciones ----------
-- La persona va en `coordinacion` y la categoría del formato en
-- `justificacion`, como en las demás regidurías. La acción 4 sustenta el logro
-- destacado; al no llevar monto no se repite en columna.
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, fecha, lugar, monto, beneficiarios,
   descripcion, incluir_en_informe, cabildo_columna, cabildo_orden, cabildo_titulo, cabildo_destacado)
SELECT g.id, ar.id, '4ta Regidora, Adriana Eugenia Ramírez Franco', 'Otra',
       s.accion, s.fecha::date, s.lugar, 0, s.beneficiarios, s.descripcion, true,
       s.columna, s.orden, s.titulo, s.destacado
FROM (VALUES
  ('Caminata Rosa por el mes de la lucha contra el cáncer de mama.',
   '2025-10-23', 'Apizaco', 100,
   'En el marco del mes de la lucha contra el cáncer de mama se realizó la Caminata Rosa, una actividad física para crear conciencia sobre la prevención y acercar a la población en general servicios médicos gratuitos.',
   1, 1, 'Caminata Rosa', false),
  ('Plática «Cultura del buen trato» para mujeres de la comunidad de Cerrito de Guadalupe.',
   '2025-11-25', 'Cerrito de Guadalupe', 20,
   'En el Día Internacional de la Eliminación de la Violencia contra las Mujeres se llevó a la comunidad de Cerrito de Guadalupe la plática «Cultura del buen trato», dirigida a mujeres, para crear conciencia sobre la importancia del trato con respeto, cordialidad y empatía.',
   2, 1, 'Plática «Cultura del buen trato»', false),
  ('Pabellón Artesanal para impulsar el comercio local.',
   '2026-02-16', 'Apizaco', 100,
   'El Pabellón Artesanal impulsó un espacio que fortalece el comercio local y da visibilidad al talento de la ciudadanía del municipio.',
   3, 1, 'Pabellón Artesanal', false),
  ('Plática «Hablemos de salud sexual: construyendo relaciones saludables» para estudiantes de secundaria y bachillerato.',
   '2026-04-13', 'Apizaco', 200,
   'Se impartió a estudiantes de secundaria y bachillerato la plática «Hablemos de salud sexual: construyendo relaciones saludables», un espacio de diálogo y aprendizaje sobre el consentimiento y el respeto en las relaciones, la toma de decisiones informadas y el uso de métodos anticonceptivos.',
   NULL, NULL, NULL, true),
  ('Ponencia «Inclusión y aceptación» por el día de la concientización del autismo.',
   '2026-04-13', 'Apizaco', 50,
   'En el marco del día de la concientización del autismo se llevó a cabo la ponencia «Inclusión y aceptación», un espacio para reflexionar, aprender y construir una sociedad más empática y respetuosa.',
   2, 2, 'Ponencia «Inclusión y aceptación»', false)
) AS s(accion, fecha, lugar, beneficiarios, descripcion, columna, orden, titulo, destacado)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id
    AND btrim(a.coordinacion) = '4ta Regidora, Adriana Eugenia Ramírez Franco'
    AND a.accion = s.accion
);

-- ---------- Ficha ----------
-- Sin «En qué se invirtió»: ninguna acción llevó gasto.
INSERT INTO public.informe_cabildo_fichas
  (informe_id, area_id, clave, orden, rotulo, nombre, adscripcion, cifras,
   destacado_antetitulo, destacado_titulo, destacado_texto, destacado_cifras, destacado_pie, rubros, columnas)
SELECT g.id, ar.id, '4ta Regidora, Adriana Eugenia Ramírez Franco', 4,
       'Cuarta Regidora', 'Adriana Eugenia Ramírez Franco',
       'Comisiones de Turismo · Salud Pública y Desarrollo Social',
       '[{"valor":"5","etiqueta":"Acciones"},{"valor":"470","etiqueta":"Personas beneficiadas"},{"valor":"2","etiqueta":"Comisiones"}]'::jsonb,
       NULL,
       'Plática de salud sexual para 200 estudiantes de secundaria y bachillerato',
       'El 13 de abril de 2026 se impartió a estudiantes de secundaria y bachillerato la plática «Hablemos de salud sexual: construyendo relaciones saludables». Fue un espacio de diálogo y aprendizaje sobre el consentimiento y el respeto en las relaciones, la toma de decisiones informadas y el uso de métodos anticonceptivos. La actividad no implicó gasto.',
       '[{"valor":"200","etiqueta":"Estudiantes"},{"valor":"13 abr 2026","etiqueta":"Fecha"}]'::jsonb,
       'Plática «Hablemos de salud sexual» con estudiantes de secundaria y bachillerato.',
       '[]'::jsonb,
       '[{"titulo":"Salud","resumen":null},{"titulo":"Buen trato e inclusión","resumen":null},{"titulo":"Turismo y comercio local","resumen":null}]'::jsonb
FROM public.informe_gobierno g
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE g.numero = 2
ON CONFLICT (informe_id, clave) DO NOTHING;

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 5 acciones, 4 en columnas (1 · 2 · 1), 1 en el destacado,
-- 470 beneficiarios, monto 0 y una ficha con orden 4.
SELECT a.id, a.fecha, a.cabildo_columna AS columna, a.cabildo_orden AS orden, a.cabildo_destacado AS destacado,
       a.beneficiarios, a.monto, a.incluir_en_informe AS incluida, a.accion
FROM public.informe_acciones a
WHERE btrim(a.coordinacion) = '4ta Regidora, Adriana Eugenia Ramírez Franco'
ORDER BY a.fecha, a.id;

SELECT orden, rotulo, nombre, adscripcion FROM public.informe_cabildo_fichas
WHERE clave = '4ta Regidora, Adriana Eugenia Ramírez Franco';
