-- ============================================================
-- FASE INFORME 08 — Campos editoriales de «Acciones del H. Cabildo»
-- Cada regidor o presidente de comunidad lleva una página ejecutiva de cinco
-- zonas. Lo que capturó el integrante (acciones, fechas, montos) no cambia:
-- aquí solo se guarda cómo se cuenta en la página.
--   · informe_cabildo_fichas: una fila por integrante (banda, logro
--     destacado, rubros de «En qué se invirtió» y títulos de las columnas).
--   · informe_acciones: columna y orden de cada acción, título corto, si
--     forma parte del destacado y si el monto llegó sin capturar.
--   · informe_acciones_fotos: zona de la página que ocupa la fotografía.
-- Solo admin/planeación editan. 100 % aditiva: tabla nueva, columnas nuevas
-- con valor por omisión y la vista las expone al final. Se puede ejecutar
-- más de una vez sin duplicar nada.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Ficha editorial de cada integrante ----------
-- `clave` es el texto exacto de informe_acciones.coordinacion («Cargo,
-- Nombre»): une la ficha con las acciones del integrante sin tocarlas.
-- `nombre` es el que se imprime, tal como aparece en el directorio.
CREATE TABLE IF NOT EXISTS public.informe_cabildo_fichas (
  id                    serial PRIMARY KEY,
  informe_id            integer  NOT NULL REFERENCES public.informe_gobierno(id) ON DELETE CASCADE,
  area_id               integer  NOT NULL REFERENCES public.areas(id),
  clave                 text     NOT NULL,
  orden                 smallint NOT NULL,
  rotulo                text     NOT NULL,
  nombre                text     NOT NULL,
  adscripcion           text,
  cifras                jsonb    NOT NULL DEFAULT '[]'::jsonb,
  destacado_antetitulo  text,
  destacado_titulo      text,
  destacado_texto       text,
  destacado_cifras      jsonb    NOT NULL DEFAULT '[]'::jsonb,
  destacado_pie         text,
  rubros                jsonb    NOT NULL DEFAULT '[]'::jsonb,
  columnas              jsonb    NOT NULL DEFAULT '[]'::jsonb,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT informe_cabildo_fichas_uk UNIQUE (informe_id, clave),
  CONSTRAINT informe_cabildo_fichas_textos_chk CHECK (
    clave = btrim(clave) AND length(clave) > 0
    AND rotulo = btrim(rotulo) AND char_length(rotulo) BETWEEN 3 AND 60
    AND nombre = btrim(nombre) AND length(nombre) > 0
  ),
  CONSTRAINT informe_cabildo_fichas_listas_chk CHECK (
    jsonb_typeof(cifras) = 'array'           AND jsonb_array_length(cifras) <= 3
    AND jsonb_typeof(destacado_cifras) = 'array' AND jsonb_array_length(destacado_cifras) <= 2
    AND jsonb_typeof(rubros) = 'array'       AND jsonb_array_length(rubros) <= 4
    AND jsonb_typeof(columnas) = 'array'     AND jsonb_array_length(columnas) <= 3
  )
);

COMMENT ON TABLE  public.informe_cabildo_fichas                      IS 'Página ejecutiva de cada integrante del Cabildo en el Informe: textos editoriales, no datos capturados.';
COMMENT ON COLUMN public.informe_cabildo_fichas.clave                IS 'Texto exacto de informe_acciones.coordinacion del integrante («Cargo, Nombre»).';
COMMENT ON COLUMN public.informe_cabildo_fichas.orden                IS 'Orden protocolario dentro de la sección (el del directorio del Cabildo).';
COMMENT ON COLUMN public.informe_cabildo_fichas.rotulo               IS 'Cargo en versalitas sobre el nombre: «Primer Regidor», «Presidente de Comunidad»…';
COMMENT ON COLUMN public.informe_cabildo_fichas.nombre               IS 'Nombre que se imprime, como en el directorio del Informe.';
COMMENT ON COLUMN public.informe_cabildo_fichas.adscripcion          IS 'Comisiones que preside o comunidad. Admite corchetes mientras falte el dato.';
COMMENT ON COLUMN public.informe_cabildo_fichas.cifras               IS 'Cifras de la banda, hasta 3: [{"valor": "17", "etiqueta": "Acciones"}].';
COMMENT ON COLUMN public.informe_cabildo_fichas.destacado_antetitulo IS 'Versalitas sobre el título del destacado. Sin valor: «Logro destacado».';
COMMENT ON COLUMN public.informe_cabildo_fichas.destacado_cifras     IS 'Cifras bajo el texto del destacado, hasta 2: [{"valor": "$112,735", "etiqueta": "Inversión"}].';
COMMENT ON COLUMN public.informe_cabildo_fichas.destacado_pie        IS 'Pie de la fotografía 1.';
COMMENT ON COLUMN public.informe_cabildo_fichas.rubros               IS '«En qué se invirtió», hasta 4: [{"nombre": "Agua y drenaje", "monto": 174365.04}]. Vacío: la zona no se imprime.';
COMMENT ON COLUMN public.informe_cabildo_fichas.columnas             IS 'Columnas temáticas en orden, hasta 3: [{"titulo": "Agua y drenaje", "resumen": null}]. El resumen encabeza la lista compacta.';

CREATE INDEX IF NOT EXISTS idx_informe_cabildo_fichas_orden ON public.informe_cabildo_fichas (informe_id, orden);

DROP TRIGGER IF EXISTS trg_informe_cabildo_fichas_updated_at ON public.informe_cabildo_fichas;
CREATE TRIGGER trg_informe_cabildo_fichas_updated_at
  BEFORE UPDATE ON public.informe_cabildo_fichas
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_informe_cabildo_fichas_audit ON public.informe_cabildo_fichas;
CREATE TRIGGER trg_informe_cabildo_fichas_audit
  AFTER INSERT OR UPDATE OR DELETE ON public.informe_cabildo_fichas
  FOR EACH ROW EXECUTE FUNCTION public.fn_audit_row();

-- ---------- Lugar de cada acción en la página ----------
-- cabildo_columna:    columna temática (1–3) según el orden de ficha.columnas.
--                     Sin valor: la acción no va en columnas.
-- cabildo_orden:      orden dentro de la columna; sin valor, decide la fecha.
-- cabildo_titulo:     título corto para la página; sin valor, se usa `accion`.
-- cabildo_destacado:  la acción sustenta el logro destacado del integrante.
-- monto_no_capturado: el integrante entregó el monto vacío. Con monto 0 y esta
--                     marca se imprime «[monto no capturado]»; con monto 0 y
--                     sin ella, «sin costo».
ALTER TABLE public.informe_acciones
  ADD COLUMN IF NOT EXISTS cabildo_columna    smallint,
  ADD COLUMN IF NOT EXISTS cabildo_orden      smallint,
  ADD COLUMN IF NOT EXISTS cabildo_titulo     text,
  ADD COLUMN IF NOT EXISTS cabildo_destacado  boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS monto_no_capturado boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.informe_acciones.cabildo_columna    IS 'Columna temática (1–3) de la página del Cabildo. Solo admin/planeación.';
COMMENT ON COLUMN public.informe_acciones.cabildo_orden      IS 'Orden dentro de la columna del Cabildo; si falta, se ordena por fecha. Solo admin/planeación.';
COMMENT ON COLUMN public.informe_acciones.cabildo_titulo     IS 'Título corto para la página del Cabildo; si falta, se imprime `accion`. Solo admin/planeación.';
COMMENT ON COLUMN public.informe_acciones.cabildo_destacado  IS 'La acción forma parte del logro destacado de su integrante. Solo admin/planeación.';
COMMENT ON COLUMN public.informe_acciones.monto_no_capturado IS 'El monto llegó vacío (no es «sin costo»). Se apaga sola al capturar un monto. Solo admin/planeación.';

ALTER TABLE public.informe_acciones DROP CONSTRAINT IF EXISTS informe_acciones_cabildo_chk;
ALTER TABLE public.informe_acciones ADD CONSTRAINT informe_acciones_cabildo_chk CHECK (
  (cabildo_columna IS NULL OR cabildo_columna BETWEEN 1 AND 3)
  AND (cabildo_orden IS NULL OR cabildo_orden >= 1)
  AND (cabildo_titulo IS NULL OR (
    cabildo_titulo = btrim(cabildo_titulo) AND char_length(cabildo_titulo) BETWEEN 3 AND 90 AND cabildo_titulo !~ '\.$'))
  AND (NOT monto_no_capturado OR monto = 0)
);

-- ---------- Zona de cada fotografía ----------
-- 1 = logro destacado; 2, 3 y 4 = columnas 1, 2 y 3. Sin valor: la foto no se
-- usa en la página del Cabildo. Que no se repita una zona por integrante lo
-- cuida la pantalla de edición (el integrante está en la acción, no aquí).
ALTER TABLE public.informe_acciones_fotos
  ADD COLUMN IF NOT EXISTS cabildo_zona smallint;

COMMENT ON COLUMN public.informe_acciones_fotos.cabildo_zona IS 'Zona de la página del Cabildo: 1 destacado, 2–4 columnas 1–3. Solo admin/planeación.';

ALTER TABLE public.informe_acciones_fotos DROP CONSTRAINT IF EXISTS informe_acciones_fotos_zona_chk;
ALTER TABLE public.informe_acciones_fotos ADD CONSTRAINT informe_acciones_fotos_zona_chk
  CHECK (cabildo_zona IS NULL OR cabildo_zona BETWEEN 1 AND 4);

-- Las fotos no tenían política de UPDATE (solo se suben y se borran). La zona
-- la asigna Planeación, así que solo admin/planeación pueden actualizar.
DROP POLICY IF EXISTS informe_fotos_update ON public.informe_acciones_fotos;
CREATE POLICY informe_fotos_update ON public.informe_acciones_fotos
  FOR UPDATE TO authenticated
  USING (public.get_my_rol() = ANY (ARRAY['admin','planeacion']))
  WITH CHECK (public.get_my_rol() = ANY (ARRAY['admin','planeacion']));

GRANT UPDATE ON public.informe_acciones_fotos TO authenticated;

-- ---------- RLS de las fichas ----------
-- Igual que informe_bloques: todos los roles con acceso leen; solo
-- admin/planeación editan.
ALTER TABLE public.informe_cabildo_fichas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS informe_cabildo_fichas_select ON public.informe_cabildo_fichas;
CREATE POLICY informe_cabildo_fichas_select ON public.informe_cabildo_fichas
  FOR SELECT TO authenticated
  USING (public.get_my_rol() = ANY (ARRAY['admin','planeacion','directivo','enlace']));

DROP POLICY IF EXISTS informe_cabildo_fichas_write ON public.informe_cabildo_fichas;
CREATE POLICY informe_cabildo_fichas_write ON public.informe_cabildo_fichas
  FOR ALL TO authenticated
  USING (public.get_my_rol() = ANY (ARRAY['admin','planeacion']))
  WITH CHECK (public.get_my_rol() = ANY (ARRAY['admin','planeacion']));

REVOKE ALL ON public.informe_cabildo_fichas FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.informe_cabildo_fichas TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.informe_cabildo_fichas_id_seq TO authenticated;

-- ---------- Validación ----------
-- Misma función de fase_informe_06, más los campos del Cabildo: el enlace no
-- puede moverlos, y la marca de monto no capturado se apaga al capturar uno.
CREATE OR REPLACE FUNCTION public.fn_informe_acciones_validar()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
    END IF;
  END IF;

  -- Con un monto capturado ya no hay nada pendiente.
  IF NEW.monto > 0 THEN
    NEW.monto_no_capturado := false;
  END IF;

  IF NEW.bloque_id IS NOT NULL OR NEW.eje_referencia_id IS NOT NULL THEN
    SELECT ar.eje_id INTO v_eje FROM public.areas ar WHERE ar.id = NEW.area_id;

    IF NEW.bloque_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.informe_bloques b
      WHERE b.id = NEW.bloque_id AND b.informe_id = NEW.informe_id AND b.eje_id = v_eje
    ) THEN
      RAISE EXCEPTION 'El bloque % no pertenece al eje del área % en este informe', NEW.bloque_id, NEW.area_id
        USING ERRCODE = 'check_violation';
    END IF;

    IF NEW.eje_referencia_id IS NOT NULL AND NEW.eje_referencia_id = v_eje THEN
      RAISE EXCEPTION 'La referencia cruzada debe apuntar a un eje distinto al del logro'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_informe_acciones_validar() FROM anon;

-- ---------- Vista ----------
-- Mismas columnas de fase_informe_06, en el mismo orden, y al final las
-- nuevas (CREATE OR REPLACE VIEW solo admite agregar al final).
CREATE OR REPLACE VIEW public.v_informe_acciones WITH (security_invoker = true) AS
 SELECT a.id,
    a.informe_id,
    a.area_id,
    ar.nombre AS area,
    e.codigo AS eje_codigo,
    e.nombre AS eje,
    e.orden AS eje_orden,
    a.coordinacion,
    a.indicador_id,
    i.clave AS indicador_clave,
    i.nombre AS indicador,
    i.nivel_mir,
    i.programa_pmd_id,
    p.numero AS programa_pmd_numero,
    p.nombre AS programa_pmd,
    a.justificacion,
    a.accion,
    a.fecha,
    a.monto,
    a.beneficiarios,
    a.descripcion,
    a.tiene_foto,
    a.tiene_video,
    a.revisada,
    a.incluir_en_informe,
    a.created_at,
    a.updated_at,
    a.diagrama,
    a.cifra_valor,
    a.cifra_etiqueta,
    a.lugar,
    a.pie_foto,
    a.tema,
    a.destacado_eje,
    a.destacado_informe,
    a.bloque_id,
    b.orden AS bloque_orden,
    b.titulo AS bloque,
    a.orden_en_bloque,
    a.eje_referencia_id,
    er.codigo AS eje_referencia_codigo,
    a.cabildo_columna,
    a.cabildo_orden,
    a.cabildo_titulo,
    a.cabildo_destacado,
    a.monto_no_capturado
   FROM informe_acciones a
     JOIN areas ar ON ar.id = a.area_id
     LEFT JOIN ejes e ON e.id = ar.eje_id
     LEFT JOIN indicadores i ON i.id = a.indicador_id
     LEFT JOIN programas_pmd p ON p.id = i.programa_pmd_id
     LEFT JOIN informe_bloques b ON b.id = a.bloque_id
     LEFT JOIN ejes er ON er.id = a.eje_referencia_id;

-- ---------- Comprobación (solo lectura) ----------
-- Debe devolver 5 columnas nuevas en informe_acciones, 1 en las fotos y la
-- tabla de fichas vacía.
SELECT
  (SELECT count(*) FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'informe_acciones'
      AND column_name IN ('cabildo_columna','cabildo_orden','cabildo_titulo','cabildo_destacado','monto_no_capturado')) AS columnas_acciones,
  (SELECT count(*) FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'informe_acciones_fotos' AND column_name = 'cabildo_zona') AS columna_fotos,
  (SELECT count(*) FROM public.informe_cabildo_fichas) AS fichas;
