-- Sentido de los indicadores: «Regular» pasa a «Nominal» en el catálogo
-- (decisión del usuario, 8 dic). Se respaldan los id para poder revertir.
-- Sin BEGIN/COMMIT.

-- Antes
select sentido, count(*) from indicadores group by 1 order by 1;

create table if not exists respaldo_sentido_regular_20261208 as
  select id, sentido from indicadores where sentido = 'Regular';
alter table respaldo_sentido_regular_20261208 enable row level security;  -- sin políticas: no se expone por la API

update indicadores set sentido = 'Nominal' where sentido = 'Regular';

-- Después
select sentido, count(*) from indicadores group by 1 order by 1;

-- Para revertir:
-- update indicadores i set sentido = r.sentido from respaldo_sentido_regular_20261208 r where r.id = i.id;
