-- Fase 49 · El 1.er lugar INAFED se publica sin monto (decisión del 8 dic 2026)
--
-- #42 llevaba $19,277.84 de inversión. Un reconocimiento no se presenta con
-- costo: la tarjeta de los diez logros y el destacado del Eje 5 salen sin la
-- línea «Inversión». El texto del logro no menciona el monto.
-- Efectos: la inversión de los diez logros baja a $42,804,932; la del Eje 5 y
-- el total reportado bajan $19,278. Logros con inversión: 88 → 87.
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: monto = 19277.84, monto_no_capturado = false.
SELECT id, left(accion, 80) AS accion, monto, monto_no_capturado
FROM informe_acciones
WHERE informe_id = 1 AND id = 42;

-- ── Cambio ─────────────────────────────────────────────────────────────────
UPDATE informe_acciones
SET monto = 0  -- la columna no admite NULL; con 0 el PDF no muestra «Inversión»
WHERE informe_id = 1 AND id = 42;

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: monto = 0, monto_no_capturado = false.
SELECT id, left(accion, 80) AS accion, monto, monto_no_capturado
FROM informe_acciones
WHERE informe_id = 1 AND id = 42;
