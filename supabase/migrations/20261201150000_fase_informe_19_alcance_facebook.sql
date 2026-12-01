-- ============================================================
-- FASE INFORME 19 — Alcance en Facebook (logro #130 y entradilla de
-- Municipio Solidario)
-- Redacción aprobada el 1 de diciembre de 2026: los 2,000,000 son el alcance
-- acumulado que reporta la plataforma (cuentas que vieron alguna publicación),
-- no personas distintas. La cifra no cambia; cambia su rótulo.
-- No pisa ediciones: cada cambio solo actúa si el texto sigue como estaba.
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones
SET cifra_etiqueta = 'alcance acumulado en Facebook'
WHERE id = 130 AND btrim(cifra_etiqueta) = 'personas alcanzadas en Facebook';

UPDATE public.informe_acciones
SET descripcion = replace(descripcion,
  'Las publicaciones registraron 33,600,000 visualizaciones y alcanzaron a 2,000,000 de personas, según las estadísticas de la cuenta oficial.',
  'Las publicaciones registraron 33,600,000 visualizaciones y un alcance acumulado de 2,000,000 de cuentas, según las estadísticas de la página oficial entre septiembre de 2025 y agosto de 2026. El alcance cuenta las cuentas que vieron alguna publicación; no equivale a personas distintas.')
WHERE id = 130 AND descripcion LIKE '%alcanzaron a 2,000,000 de personas, según las estadísticas de la cuenta oficial.%';

UPDATE public.informe_acciones
SET pie_foto = 'Estadísticas de la página oficial de Facebook, septiembre de 2025 a agosto de 2026.'
WHERE id = 130 AND btrim(pie_foto) = 'Total de visualizaciones y personas alcanzadas desde septiembre 2025 hasta agosto 2026';

UPDATE public.informe_ejes_texto t
SET entradilla = replace(t.entradilla,
  ', y llevamos la información del municipio a 2 millones de personas.',
  '; la información del municipio registró un alcance acumulado de 2 millones en Facebook.')
FROM public.ejes e, public.informe_gobierno g
WHERE t.eje_id = e.id AND e.codigo = 'MS' AND t.informe_id = g.id AND g.numero = 2
  AND t.entradilla LIKE '%, y llevamos la información del municipio a 2 millones de personas.';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: rótulo «alcance acumulado en Facebook» y ningún «personas» en
-- el pie ni en la entradilla.
SELECT 'logro 130' AS que, cifra_valor || ' · ' || cifra_etiqueta || ' | ' || pie_foto || ' | ' || right(descripcion, 200) AS texto
FROM public.informe_acciones WHERE id = 130
UNION ALL
SELECT 'entradilla MS', t.entradilla
FROM public.informe_ejes_texto t
JOIN public.ejes e ON e.id = t.eje_id AND e.codigo = 'MS'
JOIN public.informe_gobierno g ON g.id = t.informe_id AND g.numero = 2;
