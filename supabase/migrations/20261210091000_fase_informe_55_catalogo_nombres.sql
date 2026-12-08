-- Fase 3 (coherencia editorial), parte 2: una sola forma para áreas, programas
-- y lugares en los textos del Informe (catálogo aprobado el 8 dic).
-- Sin BEGIN/COMMIT. SELECT antes y después.

create or replace function pg_temp.norm_informe(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(t,
    'de la Dirección de la Mujer', 'del Instituto Municipal de la Mujer'),
    'la Dirección de la Mujer', 'el Instituto Municipal de la Mujer'),
    'Dirección de Seguridad Pública, Vialidad y Transporte', 'Dirección de Seguridad Pública'),
    'en Seguridad Pública, Vialidad y Transporte', 'en la Dirección de Seguridad Pública'),
    'Dirección de Seguridad Pública Municipal', 'Dirección de Seguridad Pública'),
    '"Seguridad Pública Municipal"', '"Seguridad Pública"'),
    'Dirección de Parquímetros', 'Coordinación de Parquímetros'),
    'DIF Municipal', 'Sistema Municipal DIF'),
    'colonia José María Morelos', 'comunidad de José María Morelos'),
    'Col. José María Morelos', 'José María Morelos'),
    'Paraatletismo', 'Paratletismo'),
    'Joven Go Apizaco', 'JovenGo'),
    'TICS · ', 'Tecnologías de la Información · '),
    'Seguridad Pública Municipal', 'Seguridad Pública')
$$;

-- Antes
select id, left(accion, 60) accion from informe_acciones
 where incluir_en_informe and id in (25, 26, 43, 63, 77, 95, 101, 114, 122, 123, 129, 131, 145, 167, 177, 183, 188, 207, 227, 266, 278, 357)
 order by id;

update informe_acciones set
  accion = pg_temp.norm_informe(accion),
  descripcion = pg_temp.norm_informe(descripcion),
  lugar = pg_temp.norm_informe(lugar),
  pie_foto = pg_temp.norm_informe(pie_foto),
  cabildo_titulo = pg_temp.norm_informe(cabildo_titulo),
  diagrama = pg_temp.norm_informe(diagrama::text)::jsonb
 where id in (25, 26, 43, 63, 77, 95, 101, 114, 122, 123, 129, 145, 167, 177, 183, 188, 207, 227, 266, 278);

-- San Luis Apizaquito (#131) y río Atenco–Atoyac (#357), como en #178.
update informe_acciones set
  accion = regexp_replace(accion, '(?<!San Luis )Apizaquito', 'San Luis Apizaquito', 'g'),
  descripcion = regexp_replace(descripcion, '(?<!San Luis )Apizaquito', 'San Luis Apizaquito', 'g'),
  lugar = regexp_replace(lugar, '(?<!San Luis )Apizaquito', 'San Luis Apizaquito', 'g'),
  pie_foto = regexp_replace(pie_foto, '(?<!San Luis )Apizaquito', 'San Luis Apizaquito', 'g')
 where id = 131;
update informe_acciones set
  accion = regexp_replace(accion, 'Atenco(?![–-]Atoyac)', 'Atenco–Atoyac', 'g'),
  descripcion = regexp_replace(descripcion, 'Atenco(?![–-]Atoyac)', 'Atenco–Atoyac', 'g'),
  lugar = regexp_replace(lugar, 'Atenco(?![–-]Atoyac)', 'Atenco–Atoyac', 'g'),
  pie_foto = regexp_replace(pie_foto, 'Atenco(?![–-]Atoyac)', 'Atenco–Atoyac', 'g'),
  cabildo_titulo = regexp_replace(cabildo_titulo, 'Atenco(?![–-]Atoyac)', 'Atenco–Atoyac', 'g')
 where id = 357;

update informe_acciones set lugar = 'Instituto Municipal de la Mujer, Apizaco'
 where id = 122 and lugar = 'Dirección de la Mujer del Municipio de Apizaco';

-- Después: ninguna variante debe quedar en los logros incluidos.
with t as (select id, concat_ws(' | ', accion, descripcion, lugar, pie_foto, cabildo_titulo, diagrama::text) tx
             from informe_acciones where incluir_en_informe)
select id, (regexp_match(tx, '(Dirección de la Mujer|Vialidad y Transporte|Seguridad Pública Municipal|Dirección de Parquímetros|DIF Municipal|colonia José María Morelos|Paraatletismo|Joven Go|TICS · |(?<!San Luis )Apizaquito|Atenco(?![–-]Atoyac))'))[1] variante
  from t where tx ~ '(Dirección de la Mujer|Vialidad y Transporte|Seguridad Pública Municipal|Dirección de Parquímetros|DIF Municipal|colonia José María Morelos|Paraatletismo|Joven Go|TICS · |Atenco(?![–-]Atoyac))'
     or (id <> 46 and tx ~ '(?<!San Luis )Apizaquito');
