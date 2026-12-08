-- Fase 53 del Informe (encargo 3 de 4, fase 1): fondo de financiamiento por
-- obra o adquisición. Campo opcional; el PDF lo publica junto a la inversión y
-- el borrador lista los logros con inversión que no lo tienen.
-- Se llena de inicio solo donde la descripción ya nombra el fondo.

-- Antes
select id, monto, descripcion from informe_acciones
where id in (224, 243, 333, 335, 322, 323, 321, 229, 332, 242, 319, 320, 334, 131, 67) order by id;

alter table informe_acciones add column if not exists fuente_financiamiento text
  check (fuente_financiamiento is null or char_length(trim(fuente_financiamiento)) between 3 and 120);
comment on column informe_acciones.fuente_financiamiento is 'Fondo o fuente de financiamiento de la inversión (FAISM, ingresos propios, convenio…). Opcional.';

create or replace view v_informe_acciones with (security_invoker = true) as
 SELECT a.id, a.informe_id, a.area_id, ar.nombre AS area, e.codigo AS eje_codigo, e.nombre AS eje, e.orden AS eje_orden,
    a.coordinacion, a.indicador_id, i.clave AS indicador_clave, i.nombre AS indicador, i.nivel_mir, i.programa_pmd_id,
    p.numero AS programa_pmd_numero, p.nombre AS programa_pmd, a.justificacion, a.accion, a.fecha, a.monto, a.beneficiarios,
    a.descripcion, a.tiene_foto, a.tiene_video, a.revisada, a.incluir_en_informe, a.created_at, a.updated_at, a.diagrama,
    a.cifra_valor, a.cifra_etiqueta, a.lugar, a.pie_foto, a.tema, a.destacado_eje, a.destacado_informe, a.bloque_id,
    b.orden AS bloque_orden, b.titulo AS bloque, a.orden_en_bloque, a.eje_referencia_id, er.codigo AS eje_referencia_codigo,
    a.cabildo_columna, a.cabildo_orden, a.cabildo_titulo, a.cabildo_destacado, a.monto_no_capturado,
    a.fuente_financiamiento
   FROM informe_acciones a
     JOIN areas ar ON ar.id = a.area_id
     LEFT JOIN ejes e ON e.id = ar.eje_id
     LEFT JOIN indicadores i ON i.id = a.indicador_id
     LEFT JOIN programas_pmd p ON p.id = i.programa_pmd_id
     LEFT JOIN informe_bloques b ON b.id = a.bloque_id
     LEFT JOIN ejes er ON er.id = a.eje_referencia_id;

update informe_acciones set fuente_financiamiento = 'FAISM' where id in (243, 333, 335, 322, 323, 321, 229, 332, 242);
update informe_acciones set fuente_financiamiento = 'FAISM e ingresos propios' where id = 224;
update informe_acciones set fuente_financiamiento = 'Ingresos propios' where id in (319, 320, 334);
update informe_acciones set fuente_financiamiento = 'Recursos propios' where id = 131;
update informe_acciones set fuente_financiamiento = 'Convenio de Fortalecimiento del Espacio de Cultura del Agua' where id = 67;

-- Después
select id, round(monto) monto, fuente_financiamiento from v_informe_acciones
where fuente_financiamiento is not null order by id;
