-- ============================================================
-- FASE INFORME 11 — Plaza de Toros: se fusiona lo que entregó Imagen Urbana
-- con la acción #78 de Cultura y Turismo
-- El 30 de noviembre de 2026 Imagen Urbana entregó la ampliación de la Plaza
-- de Toros (en coordinación con Cultura y Turismo, inicio en abril de 2026,
-- enfermería, vestidores, baños y capilla, aproximadamente 15 mil
-- asistentes). Es la misma obra que la acción #78 ya reporta como «la
-- ampliación de los baños de la Plaza de Toros, en la zona de toriles»
-- (sus fotografías muestran el mismo sitio), así que no se captura otra
-- acción: se amplía el texto de la #78 y la ficha de su diagrama.
-- No cambia título, fecha, monto ($637,417.28) ni las demás obras.
-- No pisa ediciones: solo actúa si el texto sigue como estaba.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

UPDATE public.informe_acciones a
SET descripcion = replace(a.descripcion,
      'la ampliación de los baños de la Plaza de Toros, en la zona de toriles;',
      'la ampliación de la Plaza de Toros, iniciada en abril de 2026 en coordinación con la Dirección de Imagen Urbana, con la intervención de las áreas de enfermería, vestidores, baños y capilla, en la zona de toriles, en beneficio de aproximadamente 15 mil asistentes;'),
    diagrama = CASE
      WHEN a.diagrama #>> '{fichas,1,t}' = 'Ampliación de baños en la Plaza de Toros'
      THEN jsonb_set(a.diagrama, '{fichas,1,t}', '"Enfermería, vestidores, baños y capilla en la Plaza de Toros"')
      ELSE a.diagrama
    END
WHERE a.id = 78
  AND a.descripcion LIKE '%la ampliación de los baños de la Plaza de Toros, en la zona de toriles;%';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: la descripción menciona enfermería, vestidores, baños y capilla,
-- y la segunda ficha del diagrama dice «Enfermería, vestidores, baños y
-- capilla en la Plaza de Toros». Monto sin cambio: 637417.28.
SELECT a.id, a.monto, a.diagrama #>> '{fichas,1,t}' AS ficha_2, a.descripcion
FROM public.informe_acciones a WHERE a.id = 78;
