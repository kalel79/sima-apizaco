-- Fase 31 · Protección Civil: ambulancia del programa estatal «Peso a Peso» (3 dic 2026)
-- Fuente: publicación oficial del Ayuntamiento del 12 dic 2025 y fotos que el área envió por WhatsApp el 3 dic 2026.
-- Sin monto: la publicación no lo trae y el Excel de gastos del área no registra la compra.
-- Además, #358 recibe pie de foto (entrega de uniformes y equipo, fotos del 3 dic).
-- Idempotente. Sin BEGIN/COMMIT.

INSERT INTO public.informe_acciones
  (informe_id, area_id, justificacion, accion, descripcion, fecha, monto, beneficiarios,
   tiene_foto, tiene_video, revisada, incluir_en_informe, cifra_valor, cifra_etiqueta, lugar, pie_foto,
   bloque_id, orden_en_bloque, destacado_eje, destacado_informe)
SELECT 1, 3, 'Atención de emergencias',
  'Nueva ambulancia de cuidados básicos para Protección Civil.',
  'El 12 de diciembre de 2025 se entregó a la Coordinación de Protección Civil una nueva ambulancia de cuidados básicos, adquirida mediante el programa estatal «Peso a Peso». La unidad se suma al parque vehicular y fortalece la atención prehospitalaria y operativa que se brinda a la población de Apizaco.',
  DATE '2025-12-12', 0, NULL,
  true, false, false, true, '1', 'ambulancia de cuidados básicos incorporada al servicio',
  'Apizaco, Tlaxcala', 'Entrega de la nueva ambulancia de cuidados básicos a Protección Civil.',
  41, 8, false, false
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones WHERE area_id = 3 AND accion LIKE 'Nueva ambulancia de cuidados básicos%'
);

UPDATE public.informe_acciones SET
  tiene_foto = true,
  pie_foto = 'Entrega de uniformes y equipo al personal de Protección Civil.'
WHERE id = 358 AND pie_foto IS NULL;

SELECT id, accion, fecha, cifra_valor, pie_foto, bloque_id, orden_en_bloque
FROM public.informe_acciones WHERE area_id = 3 AND id >= 358 ORDER BY id;
