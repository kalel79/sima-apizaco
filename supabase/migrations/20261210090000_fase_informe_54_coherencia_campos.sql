-- Fase 3 (coherencia editorial), parte 1: campos nuevos.
--  · eje_publicacion_id: reubica un logro en otro eje sin cambiar su área.
--  · en_breve: el logro va en renglón compacto aunque tenga foto o infografía.
--  · sin_monto_motivo: qué se imprime en el Cabildo cuando la acción no lleva
--    monto (sin costo / otra instancia / no reportado / el gasto va en otra área).
-- Sin BEGIN/COMMIT. SELECT antes y después.

-- Antes
select count(*) filter (where monto = 0) sin_monto, count(*) total from informe_acciones;

alter table informe_acciones
  add column if not exists eje_publicacion_id integer references ejes(id),
  add column if not exists en_breve boolean not null default false,
  add column if not exists sin_monto_motivo text;

alter table informe_acciones drop constraint if exists informe_acciones_sin_monto_motivo_chk;
alter table informe_acciones add constraint informe_acciones_sin_monto_motivo_chk
  check (sin_monto_motivo is null or sin_monto_motivo in ('sin_costo', 'otra_instancia', 'no_reportado', 'otra_area'));

-- La vista toma el eje de publicación cuando existe; si no, el del área.
create or replace view v_informe_acciones with (security_invoker = true) as
 SELECT a.id, a.informe_id, a.area_id, ar.nombre AS area,
    e.codigo AS eje_codigo, e.nombre AS eje, e.orden AS eje_orden,
    a.coordinacion, a.indicador_id, i.clave AS indicador_clave, i.nombre AS indicador, i.nivel_mir,
    i.programa_pmd_id, p.numero AS programa_pmd_numero, p.nombre AS programa_pmd,
    a.justificacion, a.accion, a.fecha, a.monto, a.beneficiarios, a.descripcion,
    a.tiene_foto, a.tiene_video, a.revisada, a.incluir_en_informe, a.created_at, a.updated_at,
    a.diagrama, a.cifra_valor, a.cifra_etiqueta, a.lugar, a.pie_foto, a.tema,
    a.destacado_eje, a.destacado_informe, a.bloque_id, b.orden AS bloque_orden, b.titulo AS bloque,
    a.orden_en_bloque, a.eje_referencia_id, er.codigo AS eje_referencia_codigo,
    a.cabildo_columna, a.cabildo_orden, a.cabildo_titulo, a.cabildo_destacado,
    a.monto_no_capturado, a.fuente_financiamiento,
    a.eje_publicacion_id, a.en_breve, a.sin_monto_motivo
   FROM informe_acciones a
     JOIN areas ar ON ar.id = a.area_id
     LEFT JOIN ejes e ON e.id = coalesce(a.eje_publicacion_id, ar.eje_id)
     LEFT JOIN indicadores i ON i.id = a.indicador_id
     LEFT JOIN programas_pmd p ON p.id = i.programa_pmd_id
     LEFT JOIN informe_bloques b ON b.id = a.bloque_id
     LEFT JOIN ejes er ON er.id = a.eje_referencia_id;

-- El trigger de validación acepta el eje de publicación, y solo Planeación
-- puede fijar los tres campos nuevos.
CREATE OR REPLACE FUNCTION public.fn_informe_acciones_validar()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_ini date;
  v_fin date;
  v_eje integer;
  v_es_planeacion boolean := public.get_my_rol() = ANY (ARRAY['admin','planeacion']);
BEGIN
  SELECT periodo_inicio, periodo_fin INTO v_ini, v_fin
  FROM public.informe_gobierno WHERE id = NEW.informe_id;

  IF NEW.fecha < v_ini OR NEW.fecha > v_fin THEN
    RAISE EXCEPTION 'La fecha % está fuera del periodo del informe (% a %)', NEW.fecha, v_ini, v_fin
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.indicador_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.indicadores i WHERE i.id = NEW.indicador_id AND i.area_id = NEW.area_id
  ) THEN
    RAISE EXCEPTION 'El indicador % no pertenece al área %', NEW.indicador_id, NEW.area_id
      USING ERRCODE = 'check_violation';
  END IF;

  IF TG_OP = 'INSERT' THEN
    SELECT u.id INTO NEW.created_by FROM public.usuarios u WHERE u.auth_uid = auth.uid();
    IF NOT v_es_planeacion THEN
      NEW.revisada := false;
      NEW.incluir_en_informe := true;
      NEW.destacado_eje := false;
      NEW.destacado_informe := false;
      NEW.bloque_id := NULL;
      NEW.orden_en_bloque := NULL;
      NEW.eje_referencia_id := NULL;
      NEW.cabildo_columna := NULL;
      NEW.cabildo_orden := NULL;
      NEW.cabildo_titulo := NULL;
      NEW.cabildo_destacado := false;
      NEW.monto_no_capturado := false;
      NEW.eje_publicacion_id := NULL;
      NEW.en_breve := false;
      NEW.sin_monto_motivo := NULL;
    END IF;
  ELSE
    NEW.created_by := OLD.created_by;
    IF NOT v_es_planeacion THEN
      NEW.incluir_en_informe := OLD.incluir_en_informe;
      NEW.revisada := false;
      NEW.destacado_eje := OLD.destacado_eje;
      NEW.destacado_informe := OLD.destacado_informe;
      NEW.bloque_id := OLD.bloque_id;
      NEW.orden_en_bloque := OLD.orden_en_bloque;
      NEW.eje_referencia_id := OLD.eje_referencia_id;
      NEW.cabildo_columna := OLD.cabildo_columna;
      NEW.cabildo_orden := OLD.cabildo_orden;
      NEW.cabildo_titulo := OLD.cabildo_titulo;
      NEW.cabildo_destacado := OLD.cabildo_destacado;
      NEW.monto_no_capturado := OLD.monto_no_capturado;
      NEW.eje_publicacion_id := OLD.eje_publicacion_id;
      NEW.en_breve := OLD.en_breve;
      NEW.sin_monto_motivo := OLD.sin_monto_motivo;
    END IF;
  END IF;

  -- Con un monto capturado ya no hay nada pendiente.
  IF NEW.monto > 0 THEN
    NEW.monto_no_capturado := false;
  END IF;

  IF NEW.bloque_id IS NOT NULL OR NEW.eje_referencia_id IS NOT NULL THEN
    SELECT coalesce(NEW.eje_publicacion_id, ar.eje_id) INTO v_eje FROM public.areas ar WHERE ar.id = NEW.area_id;

    IF NEW.bloque_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.informe_bloques b
      WHERE b.id = NEW.bloque_id AND b.informe_id = NEW.informe_id AND b.eje_id = v_eje
    ) THEN
      RAISE EXCEPTION 'El bloque % no pertenece al eje del logro % en este informe', NEW.bloque_id, NEW.id
        USING ERRCODE = 'check_violation';
    END IF;

    IF NEW.eje_referencia_id IS NOT NULL AND NEW.eje_referencia_id = v_eje THEN
      RAISE EXCEPTION 'La referencia cruzada debe apuntar a un eje distinto al del logro'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- Clasificación de las acciones del Cabildo sin monto (aprobada el 8 dic).
update informe_acciones set sin_monto_motivo = 'sin_costo'
 where id in (271, 272, 273, 278, 279, 280, 282, 284, 286, 313, 331, 363, 365, 315, 317, 318) and monto = 0;
update informe_acciones set sin_monto_motivo = 'otra_instancia'
 where id in (361, 362, 324, 330, 360, 364, 366) and monto = 0;
update informe_acciones set sin_monto_motivo = 'no_reportado'
 where id in (251, 314, 316, 325, 326, 344, 270) and monto = 0;
update informe_acciones set sin_monto_motivo = 'otra_area'
 where id in (266, 283) and monto = 0;

-- Después
select sin_monto_motivo, count(*), string_agg(id::text, ', ' order by id)
  from informe_acciones where sin_monto_motivo is not null group by 1 order by 1;
select count(*) vista from v_informe_acciones;
