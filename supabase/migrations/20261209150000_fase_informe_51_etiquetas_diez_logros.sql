-- Fase 51 · Etiquetas con objeto en tres tarjetas de los diez logros
-- (decisión del 8 dic 2026; hallazgo 1.2 del encargo 3 de 4)
--
-- La etiqueta de la cifra se lee en la tarjeta de los diez logros, en la
-- columna «Resultados del eje» y en la ficha del logro.
--   #172 «111 personas beneficiadas» → «111 personas que recibieron un aparato funcional»
--        (el logro incluye personas con discapacidad y en situación de
--        vulnerabilidad: «personas con discapacidad» dejaría fuera a las segundas)
--   #23  «30,000 habitantes» → «30,000 habitantes con servicio de rastro»
--   #90  sin cifra (salía «80,725 personas beneficiadas») → «4 unidades recolectoras nuevas»
--        (la misma cifra de su infografía; los beneficiarios no cambian)
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
-- Esperado: 172 = 111 / personas beneficiadas; 23 = 30,000 / habitantes; 90 = NULL / NULL.
SELECT id, cifra_valor, cifra_etiqueta, beneficiarios
FROM informe_acciones
WHERE informe_id = 1 AND id IN (172, 23, 90)
ORDER BY id;

-- ── Cambio ─────────────────────────────────────────────────────────────────
UPDATE informe_acciones SET cifra_etiqueta = 'personas que recibieron un aparato funcional'
WHERE informe_id = 1 AND id = 172;

UPDATE informe_acciones SET cifra_etiqueta = 'habitantes con servicio de rastro'
WHERE informe_id = 1 AND id = 23;

UPDATE informe_acciones SET cifra_valor = '4', cifra_etiqueta = 'unidades recolectoras nuevas'
WHERE informe_id = 1 AND id = 90;

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: las tres etiquetas nuevas; beneficiarios sin cambio (111, 30000, 80725).
SELECT id, cifra_valor, cifra_etiqueta, beneficiarios
FROM informe_acciones
WHERE informe_id = 1 AND id IN (172, 23, 90)
ORDER BY id;
