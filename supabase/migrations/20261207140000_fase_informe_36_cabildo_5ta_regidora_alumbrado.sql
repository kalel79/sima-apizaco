-- ============================================================
-- FASE INFORME 36 — Quinta Regidora: alumbrado de la #344
-- El Excel actualizado de la regiduría (05_5ta_Regidora.xlsx, 7 dic 2026)
-- agrega a la acción 7 la petición de los vecinos de la calle Barberán y
-- Collar, colonia San Martín de Porres. Las otras siete filas ya estaban en
-- SIMA (#324, #325, #326, #246, #331, #343, #330); solo cambian los nombres de
-- fotos y la numeración.
-- El formato no dice cuántos postes van en Barberán y Collar: los «dos postes»
-- se quedan en la privada Linda Vista, como en su descripción.
-- No se imprime el nombre del vecino solicitante.
-- Solo cambia si la acción sigue con la redacción anterior. Se puede ejecutar
-- más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

UPDATE public.informe_acciones SET
  accion = 'Gestión de alumbrado público en la privada Linda Vista, San Luis Apizaquito, y en la calle Barberán y Collar, colonia San Martín de Porres.',
  cabildo_titulo = 'Gestión de alumbrado público en la privada Linda Vista y la calle Barberán y Collar',
  lugar = 'San Luis Apizaquito y colonia San Martín de Porres',
  descripcion = 'Desde la Comisión del Territorio Municipal, y a solicitud de vecinos de la privada Linda Vista, en la comunidad de San Luis Apizaquito, se gestionó la colocación de dos postes con lámpara de alumbrado público en esa privada, que carecía de iluminación y representaba un riesgo para transitar de noche. También se atendió la petición de alumbrado de los vecinos de la calle Barberán y Collar, en la colonia San Martín de Porres.'
WHERE id = 344
  AND cabildo_titulo = 'Gestión de dos postes de alumbrado público en la privada Linda Vista';

-- Comprobación
SELECT id, cabildo_titulo, lugar, beneficiarios, monto, descripcion
FROM public.informe_acciones WHERE id = 344;
