-- ============================================================
-- FASE INFORME 18 — Cierres de eje como meta programada (MIR 2027)
-- Redacciones aprobadas el 1 de diciembre de 2026: los cierres de eje dejan
-- la primera persona y el futuro («concluiremos», «seguiremos») por la meta
-- programada en la MIR 2027, sin promesa ni eslogan. Además: el logro #180
-- deja el calificativo «histórica» y la infografía del logro #35 acorta su
-- título para caber como las demás.
-- No cambia cifras, fechas ni fotografías.
-- No pisa ediciones: cada cambio solo actúa si el texto sigue como estaba.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Cierres de eje ----------
UPDATE public.informe_ejes_texto t
SET cierre = s.nuevo
FROM (VALUES
  ('E1', 'La seguridad se trabaja todos los días. En 2027 concluiremos la certificación de la policía municipal y fortaleceremos los comités vecinales en cada colonia.',
         'Para 2027, la MIR programa concluir la certificación de la policía municipal y mantener activos los comités vecinales de las colonias.'),
  ('E2', 'Nadie debe quedarse atrás. En 2027 seguiremos llevando despensas y apoyos funcionales a quienes más lo necesitan y rehabilitando espacios deportivos.',
         'Para 2027, la MIR programa la entrega de despensas y apoyos funcionales a población en situación de vulnerabilidad y la rehabilitación de espacios deportivos.'),
  ('E3', 'Los servicios básicos no se detienen. En 2027 seguiremos renovando luminarias, recuperando espacios públicos y rehabilitando calles.',
         'Para 2027, la MIR programa la renovación de luminarias, la recuperación de espacios públicos y la rehabilitación de calles.'),
  ('E4', 'La economía local crece con acompañamiento. En 2027 apoyaremos a las empresas de Apizaco en su capacitación y digitalización, y mantendremos viva la agenda cultural.',
         'Para 2027, la MIR programa la capacitación y digitalización de empresas locales y la continuidad de las actividades culturales.'),
  ('E5', 'Medir, ordenar y rendir cuentas es una forma de gobernar. En 2027 pondremos más trámites en línea y seguiremos entregando cuentas en tiempo y forma.',
         'Para 2027, la MIR programa la puesta en línea de trámites municipales y la entrega en tiempo de la Cuenta Pública.'),
  ('TA', 'Un municipio limpio y verde se construye con constancia. En 2027 cuidaremos los árboles plantados y llevaremos la educación ambiental a más escuelas.',
         'Para 2027, la MIR programa la conservación de los árboles de reforestación y programas de educación ambiental en escuelas del municipio.'),
  ('TB', 'La igualdad se construye desde adentro. En 2027 consolidaremos las unidades de género en las dependencias municipales, para que la perspectiva de igualdad esté en toda la gestión municipal.',
         'Para 2027, la MIR programa la operación de unidades de género en las dependencias municipales.'),
  ('MS', 'Un gobierno cercano se demuestra atendiendo. En 2027 Martes Ciudadano seguirá acercando el gobierno municipal a la gente, con respuestas oportunas.',
         'Para 2027, la MIR programa la atención ciudadana en las jornadas de Martes Ciudadano y la respuesta en plazo de trámites y servicios.')
) AS s(codigo, anterior, nuevo)
JOIN public.ejes e ON e.codigo = s.codigo
JOIN public.informe_gobierno g ON g.numero = 2
WHERE t.eje_id = e.id AND t.informe_id = g.id AND btrim(t.cierre) = s.anterior;

-- ---------- Logro #180: sin «histórica» ----------
UPDATE public.informe_acciones
SET accion = replace(accion, 'Recaudación histórica de', 'Recaudación de')
WHERE id = 180 AND accion LIKE 'Recaudación histórica de $79.76 millones en CAPAMA%';

UPDATE public.informe_acciones
SET cifra_etiqueta = 'recaudados en el periodo'
WHERE id = 180 AND btrim(cifra_etiqueta) = 'recaudados, cifra histórica';

-- ---------- Logro #35: título de la infografía ----------
UPDATE public.informe_acciones
SET diagrama = jsonb_set(diagrama, '{titulo}', '"Una plataforma para medir el desempeño"')
WHERE id = 35 AND diagrama->>'titulo' = 'Una sola plataforma para medir el desempeño';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 8 cierres que empiezan con «Para 2027, la MIR programa», y los
-- logros #180 y #35 con su texto nuevo.
SELECT e.codigo, t.cierre
FROM public.informe_ejes_texto t
JOIN public.ejes e ON e.id = t.eje_id
JOIN public.informe_gobierno g ON g.id = t.informe_id AND g.numero = 2
ORDER BY e.orden;

SELECT id, accion, cifra_etiqueta, diagrama->>'titulo' AS titulo_infografia
FROM public.informe_acciones WHERE id IN (180, 35) ORDER BY id;
