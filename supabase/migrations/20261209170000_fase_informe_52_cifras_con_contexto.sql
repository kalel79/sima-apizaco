-- Fase 52 · Cifras con contexto (decisión del 8 dic 2026; hallazgo 1.2 del encargo 3 de 4)
--
-- Etiquetas que no decían de qué es la cifra. Se leen en «Resultados del eje»,
-- en la ficha del logro y en las páginas del Cabildo. Los beneficiarios no
-- cambian. #148 y #10: redacción fiel a la captura; confirmar con DIF y con
-- Agropecuario quiénes son las personas.
--
-- Sin BEGIN/COMMIT: se ejecuta por bloques en el editor SQL de Supabase.

-- ── Antes ──────────────────────────────────────────────────────────────────
SELECT id, cifra_valor, cifra_etiqueta, beneficiarios
FROM informe_acciones
WHERE informe_id = 1 AND id IN (175, 170, 148, 198, 204, 215, 237, 111, 10, 132, 28, 217, 155)
ORDER BY id;

SELECT id, rotulo, nombre, cifras
FROM informe_cabildo_fichas
WHERE informe_id = 1 AND id IN (8, 6);

-- ── Cambio: logros de las áreas ────────────────────────────────────────────
UPDATE informe_acciones SET cifra_etiqueta = 'personas en situación de vulnerabilidad con despensa' WHERE informe_id = 1 AND id = 175;
UPDATE informe_acciones SET cifra_etiqueta = 'personas adultas mayores, con discapacidad o en situación de vulnerabilidad atendidas' WHERE informe_id = 1 AND id = 170;
UPDATE informe_acciones SET cifra_etiqueta = 'personas beneficiadas en el sorteo «Todo es mejor en Familia»' WHERE informe_id = 1 AND id = 148;
UPDATE informe_acciones SET cifra_valor = '6', cifra_etiqueta = 'canchas rehabilitadas' WHERE informe_id = 1 AND id = 198;
UPDATE informe_acciones SET cifra_etiqueta = 'personas damnificadas de Álamo Temapache, Veracruz, con víveres y artículos de primera necesidad' WHERE informe_id = 1 AND id = 204;
UPDATE informe_acciones SET cifra_etiqueta = 'asistentes a las transmisiones de la Copa Mundial' WHERE informe_id = 1 AND id = 215;
UPDATE informe_acciones SET cifra_etiqueta = 'participantes en el curso de natación' WHERE informe_id = 1 AND id = 237;
UPDATE informe_acciones SET cifra_valor = '11', cifra_etiqueta = 'reuniones con la Jurisdicción Sanitaria No. III' WHERE informe_id = 1 AND id = 111;
UPDATE informe_acciones SET cifra_etiqueta = 'personas beneficiadas por los Mercados Alternativos' WHERE informe_id = 1 AND id = 10;
UPDATE informe_acciones SET cifra_etiqueta = 'asistentes al Concurso de Caballos Bailadores' WHERE informe_id = 1 AND id = 132;
UPDATE informe_acciones SET cifra_valor = '4,300', cifra_etiqueta = 'personas atendidas en Martes Ciudadano' WHERE informe_id = 1 AND id = 28;
UPDATE informe_acciones SET cifra_valor = '2', cifra_etiqueta = 'unidades incorporadas al servicio de limpieza' WHERE informe_id = 1 AND id = 217;
UPDATE informe_acciones SET cifra_etiqueta = 'participantes en la Carrera de la Mujer 8M y el cine-debate' WHERE informe_id = 1 AND id = 155;

-- ── Cambio: fichas del Cabildo (4.ª y 5.ª Regidora) ────────────────────────
UPDATE informe_cabildo_fichas
SET cifras = replace(cifras::text, '"Personas beneficiadas"', '"Personas beneficiadas con sus gestiones"')::jsonb
WHERE informe_id = 1 AND id IN (8, 6);

-- ── Después ────────────────────────────────────────────────────────────────
-- Esperado: las 13 etiquetas nuevas; beneficiarios sin cambio.
SELECT id, cifra_valor, cifra_etiqueta, beneficiarios
FROM informe_acciones
WHERE informe_id = 1 AND id IN (175, 170, 148, 198, 204, 215, 237, 111, 10, 132, 28, 217, 155)
ORDER BY id;

-- Esperado: «Personas beneficiadas con sus gestiones» en las dos fichas.
SELECT id, rotulo, nombre, cifras
FROM informe_cabildo_fichas
WHERE informe_id = 1 AND id IN (8, 6);
