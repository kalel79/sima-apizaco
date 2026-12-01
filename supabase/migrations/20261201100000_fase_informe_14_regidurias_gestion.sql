-- ============================================================
-- FASE INFORME 14 — Regidurías: de «inversión» a «gestión»
-- Las regidurías no ejercen recursos públicos: los gestionan, y los ejerce la
-- administración municipal (Ley Municipal del Estado de Tlaxcala, art. 45,
-- fr. XII, y art. 41, fr. VI). Redacciones aprobadas el 1 de diciembre de
-- 2026 para los títulos que atribuían al regidor un acto ejecutivo.
-- No cambia cifras, fechas, montos ni fotografías. Solo regidurías.
-- No pisa ediciones: cada cambio solo actúa si el texto sigue como estaba.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

-- ---------- Títulos de las acciones ----------
UPDATE public.informe_acciones a
SET accion = s.nuevo
FROM (VALUES
  (283, 'Entrega del programa Fortalecimiento del Campo.',
        'Gestión de la entrega del programa Fortalecimiento del Campo.'),
  (274, 'Entrega de herramientas al ejido de Santa María Texcalac.',
        'Gestión de la entrega de herramientas al ejido de Santa María Texcalac.'),
  (267, 'Inauguración del Serial Novilleril «Copa Pana» 2026.',
        'Participación en la inauguración del Serial Novilleril «Copa Pana» 2026.'),
  (285, 'Presentación de los carteles del Serial Novilleril «Copa Pana» 2026.',
        'Participación en la presentación de los carteles del Serial Novilleril «Copa Pana» 2026.'),
  (284, 'Publicación de la convocatoria del Serial Novilleril «Copa Pana» 2026.',
        'Gestión de la publicación de la convocatoria del Serial Novilleril «Copa Pana» 2026.'),
  (278, 'Firma del convenio del proyecto «Joven Go Apizaco».',
        'Participación en la firma del convenio del proyecto «Joven Go Apizaco».'),
  (286, 'Aprobación en comisión de la actualización del Presupuesto de Egresos 2026.',
        'Dictamen en comisión de la actualización del Presupuesto de Egresos 2026, aprobada por el Cabildo.'),
  (246, 'Entrega de incentivos económicos y reconocimientos a alumnos destacados de primaria, secundaria y bachillerato.',
        'Gestión de la entrega de incentivos económicos y reconocimientos a alumnos destacados de primaria, secundaria y bachillerato.')
) AS s(id, anterior, nuevo)
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE a.id = s.id AND a.area_id = ar.id AND a.accion = s.anterior;

-- Títulos cortos que se imprimen en la página.
UPDATE public.informe_acciones a
SET cabildo_titulo = s.nuevo
FROM (VALUES
  (285, 'Presentación de los carteles de la edición 2026',
        'Participación en la presentación de los carteles de la edición 2026'),
  (284, 'Publicación de la convocatoria de la edición 2026',
        'Gestión de la publicación de la convocatoria de la edición 2026')
) AS s(id, anterior, nuevo)
JOIN public.areas ar ON ar.nombre = 'Regidurías'
WHERE a.id = s.id AND a.area_id = ar.id AND a.cabildo_titulo = s.anterior;

-- ---------- Fichas ----------
-- Primer Regidor: el Presupuesto de Egresos lo dictamina la comisión y lo
-- aprueba el Cabildo.
UPDATE public.informe_cabildo_fichas
SET destacado_titulo = 'Actualización del Presupuesto de Egresos 2026, dictaminada en comisión y aprobada por el Cabildo'
WHERE clave = '1er Regidor, David Morales Hernández'
  AND destacado_titulo = 'Actualización del Presupuesto de Egresos 2026, aprobada en comisión';

-- Cuarta Regidora: «no implicó gasto» → «no implicó erogación».
UPDATE public.informe_cabildo_fichas
SET destacado_texto = replace(destacado_texto, 'La actividad no implicó gasto.', 'La actividad no implicó erogación.')
WHERE clave = '4ta Regidora, Adriana Eugenia Ramírez Franco'
  AND destacado_texto LIKE '%La actividad no implicó gasto.%';

-- ---------- Comentarios de columna ----------
COMMENT ON COLUMN public.informe_cabildo_fichas.rubros IS 'Montos por rubro, hasta 4: [{"nombre": "Agua y drenaje", "monto": 174365.04}]. Se imprime como «En qué se invirtió»; en las regidurías, como «Recursos gestionados» (no ejercen recursos). Vacío: la zona no se imprime.';
COMMENT ON COLUMN public.informe_acciones.monto_no_capturado IS 'El monto llegó vacío (no es «sin costo»; en regidurías, «sin erogación»). Se apaga sola al capturar un monto. Solo admin/planeación.';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 0 filas (ninguna acción ni ficha de regiduría conserva los
-- términos de inversión o los títulos anteriores).
SELECT 'accion' AS origen, a.id::text AS referencia, COALESCE(a.cabildo_titulo, a.accion) AS texto
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Regidurías'
WHERE a.coordinacion IS NOT NULL
  AND (a.accion ~* '^(entrega|inauguraci[oó]n|firma|publicaci[oó]n|aprobaci[oó]n) '
    OR a.cabildo_titulo ~* '^(entrega|inauguraci[oó]n|firma|publicaci[oó]n|aprobaci[oó]n) '
    OR (a.id = 285 AND a.accion LIKE 'Presentación de los carteles%'))
UNION ALL
SELECT 'ficha', f.nombre, f.destacado_titulo
FROM public.informe_cabildo_fichas f
JOIN public.areas ar ON ar.id = f.area_id AND ar.nombre = 'Regidurías'
WHERE (f.destacado_titulo || ' ' || COALESCE(f.destacado_texto, '') || ' ' || f.cifras::text || ' ' || f.destacado_cifras::text || ' ' || f.rubros::text)
      ~* 'invirti|inversi[oó]n|invertid|ejerci[oó]|erog[oó]|gast[oó]|no implicó gasto|destin[oó]|aport[oó]|entreg[oó]|sin costo|aprobada en comisión';
