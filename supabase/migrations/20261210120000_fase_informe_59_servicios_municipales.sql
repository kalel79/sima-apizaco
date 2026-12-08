-- Respuesta de Servicios Municipales (8 dic): Excel de toneladas mensuales
-- (suma 26,980 t, sep 2025 – ago 2026) y Word con la operación de rutas.
-- Aprobado por el usuario el 8 dic. Sin BEGIN/COMMIT.

-- Antes
select id, descripcion, diagrama->>'valor' valor, diagrama->>'valor_etiqueta' etiqueta from informe_acciones where id in (24, 90) order by id;

update informe_acciones set descripcion = replace(descripcion,
  'Se recolectaron 26,980 toneladas de residuos sólidos, como resultado',
  'Se recolectaron 26,980 toneladas de residuos sólidos, un promedio de 2,248 toneladas al mes, como resultado')
 where id = 24 and descripcion like '%Se recolectaron 26,980 toneladas de residuos sólidos, como resultado%';

update informe_acciones set
  descripcion = replace(descripcion,
    'Se cubrieron 1,600 rutas de recolección de residuos sólidos, distribuidas en turnos matutino (7:00 a 13:30 horas) y vespertino (13:30 a 20:00 horas), con atención a',
    'El servicio de recolección opera 25 rutas semanales, con 7 rutas por turno: dos turnos de lunes a viernes, matutino (7:00 a 13:30 horas) y vespertino (13:30 a 20:00 horas), y un turno el sábado y el domingo, con atención a'),
  diagrama = jsonb_set(jsonb_set(diagrama, '{valor}', '"25"'), '{valor_etiqueta}', '"rutas de recolección semanales"')
 where id = 90 and descripcion like '%Se cubrieron 1,600 rutas%';

-- Después
select id, descripcion, diagrama->>'valor' valor, diagrama->>'valor_etiqueta' etiqueta from informe_acciones where id in (24, 90) order by id;
