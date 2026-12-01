-- ============================================================
-- FASE INFORME 26 — Punto focal de las fotografías
-- Campo opcional por fotografía: hacia dónde se ancla su recorte en el PDF
-- del Informe cuando el marco pide recortarla (12 % o menos del lado
-- afectado). Vacío = automático: arriba en una foto horizontal que pierde
-- alto, al centro en el resto.
-- No cambia ninguna fotografía ni su orden: solo agrega la columna.
-- El PDF y SIMA funcionan igual sin ella (todo en automático).
-- Se puede ejecutar más de una vez.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

ALTER TABLE public.informe_acciones_fotos
  ADD COLUMN IF NOT EXISTS punto_focal text;

ALTER TABLE public.informe_acciones_fotos
  DROP CONSTRAINT IF EXISTS informe_acciones_fotos_punto_focal_chk;
ALTER TABLE public.informe_acciones_fotos
  ADD CONSTRAINT informe_acciones_fotos_punto_focal_chk
  CHECK (punto_focal IS NULL OR punto_focal IN ('arriba', 'centro', 'abajo'));

COMMENT ON COLUMN public.informe_acciones_fotos.punto_focal IS
  'Ancla del recorte de la foto en el PDF del Informe: arriba, centro o abajo. NULL = automático.';

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: la columna punto_focal (text, admite nulos) y todas las fotos en NULL.
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'informe_acciones_fotos' AND column_name = 'punto_focal';

SELECT punto_focal, count(*) AS fotos FROM public.informe_acciones_fotos GROUP BY punto_focal;
