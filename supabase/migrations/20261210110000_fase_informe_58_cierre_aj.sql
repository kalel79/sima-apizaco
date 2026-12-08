-- Verificación final: línea hacia 2027 de Administración y Procuración de
-- Justicia, tomada de su MIR 2027 (aprobada el 8 dic). Sin BEGIN/COMMIT.

-- Antes
select e.codigo, t.cierre from ejes e left join informe_ejes_texto t on t.eje_id = e.id and t.informe_id = 1 where e.codigo = 'AJ';

insert into informe_ejes_texto (informe_id, eje_id, cierre)
select 1, e.id, 'Para 2027, la MIR programa la atención en tiempo y forma de los actos procesales, la disminución de los laudos laborales y cuatro revisiones de la cuenta pública municipal.'
  from ejes e where e.codigo = 'AJ'
on conflict (informe_id, eje_id) do update set cierre = excluded.cierre;

-- Después
select e.codigo, t.cierre from ejes e join informe_ejes_texto t on t.eje_id = e.id and t.informe_id = 1 where e.codigo = 'AJ';
