-- ============================================================
-- FASE INFORME 39 — Logro del SED con el nuevo método de agregación
-- (8 dic 2026). El anexo estadístico calcula ahora el avance promedio de
-- programas, ejes y del Informe como el promedio del avance de cada
-- indicador evaluable, con tope de 150 % por indicador (antes: suma de
-- resultados entre suma de metas, que mezclaba unidades).
--
-- Con los 127 indicadores evaluables del borrador 3, el cumplimiento global
-- pasa de 105.5 % a 99.8 %. El logro «Instauración del Sistema de
-- Evaluación del Desempeño (SED)…» cita esa cifra en su texto y en su
-- infografía; se actualiza para que coincida con el renglón «Total del
-- Informe» del resumen del anexo.
--
-- ¡OJO! Después de ejecutarlo, generar el borrador y comparar con la columna
-- «Avance» del renglón «Total del Informe». Si SIMA cambió alguna captura de
-- enero a agosto después del borrador 3, la cifra puede diferir unas
-- décimas: en ese caso, corregir aquí el 99.8 y volver a ejecutar.
--
-- Solo cambia lo que aún dice 105.5: se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completo en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones
SET descripcion = regexp_replace(descripcion, '105[.]5(\s| )?%', '99.8 %', 'g')
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%'
  AND descripcion ~ '105[.]5';

UPDATE public.informe_acciones
SET diagrama = regexp_replace(diagrama::text, '105[.]5', '99.8', 'g')::jsonb
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%'
  AND diagrama IS NOT NULL AND diagrama::text ~ '105[.]5';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: una fila con pendiente = false.
SELECT id, left(accion, 70) AS accion,
       (descripcion ~ '105[.][58]' OR diagrama::text ~ '105[.][58]') AS pendiente
FROM public.informe_acciones
WHERE accion LIKE 'Instauración del Sistema de Evaluación del Desempeño%';
