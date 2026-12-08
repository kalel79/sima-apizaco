-- Fase 47 · Logro destacado de cada eje (encargo 3 de 4, decisión del 8 dic 2026)
--
-- Cada eje abre con un logro marcado y, donde el eje tiene logro en los diez,
-- es ese mismo. Antes, cinco ejes tomaban el primer logro con foto.
--   E1 #226 Tres patrullas nuevas
--   E2 #172 Aparatos funcionales para 111 personas
--   E4 #126 Programa de Fortalecimiento al Campo
--   TB #25  Centro LIBRE para las Mujeres
--   MS #28  Martes Ciudadano (se conserva el que ya abría el eje)
-- Sin cambio: E3 #183, E5 #42, TA #24 y AJ #354.
-- El logro estelar de los diez se fija en el código (LOGRO_ESTELAR = 183):
-- con estos destacados, la regla anterior habría elegido las patrullas.
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: 4 destacados (#24, #42, #183, #354); los cinco ids nuevos en false.
SELECT id, eje_codigo, left(accion, 80) AS accion, destacado_eje, destacado_informe
FROM v_informe_acciones
WHERE informe_id = 1 AND (destacado_eje OR id IN (226, 172, 126, 25, 28))
ORDER BY eje_codigo;

-- ── Cambio ─────────────────────────────────────────────────────────────────
UPDATE informe_acciones
SET destacado_eje = true
WHERE informe_id = 1 AND id IN (226, 172, 126, 25, 28);

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: 9 filas, una por eje (AJ, E1, E2, E3, E4, E5, MS, TA, TB).
SELECT eje_codigo, id, left(accion, 80) AS accion, destacado_informe
FROM v_informe_acciones
WHERE informe_id = 1 AND destacado_eje
ORDER BY eje_codigo;

-- Esperado: destacados = 9 y ejes = 9 (ningún eje con dos).
SELECT count(*) AS destacados, count(DISTINCT eje_codigo) AS ejes
FROM v_informe_acciones
WHERE informe_id = 1 AND destacado_eje;
