-- ============================================================
-- FASE INFORME 43 — Visitantes, no beneficiarios: TICS #94 (portal web
-- institucional) y Cultura del Agua #67, 8 dic 2026
-- El área capturó 214,071 como beneficiarios; son visitantes del portal
-- (indicación del usuario). Se vacía el campo de beneficiarios y la cifra
-- pasa al texto del logro como visitantes.
-- Se puede ejecutar más de una vez. Sin BEGIN/COMMIT.
-- ============================================================

UPDATE public.informe_acciones
SET beneficiarios = NULL,
    descripcion = replace(descripcion,
      'garantizan su disponibilidad y su seguridad informática.',
      'garantizan su disponibilidad y su seguridad informática; el portal registró 214,071 visitantes.')
WHERE id = 94
  AND (beneficiarios IS NOT NULL OR descripcion NOT LIKE '%214,071 visitantes%');

-- Cultura del Agua #67: los 56,700 son visitantes anuales y ya se publican
-- así en la cifra principal y en la infografía; se vacía el campo de
-- beneficiarios.
UPDATE public.informe_acciones SET beneficiarios = NULL
WHERE id = 67 AND beneficiarios IS NOT NULL;

-- Comprobación
SELECT id, beneficiarios, cifra_valor, cifra_etiqueta, left(descripcion, 300) AS descripcion
FROM public.informe_acciones WHERE id IN (67, 94) ORDER BY id;
