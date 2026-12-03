-- Fase 32 · Pendientes de la revisión ortográfica (3 dic 2026)
--   #336: nombre oficial de la ley («Ley Municipal del Estado de Tlaxcala»).
--   Entradilla del eje 8: unidad del alcance en Facebook («cuentas», según #130).
--   #164: el segundo periodo decía «septiembre a diciembre de 2026» (fuera del Informe);
--         20 + 20 = 40 mediaciones y 100 + 200 = 300 personas, como dice el título, por lo
--         que se lee como septiembre-diciembre de 2025. Se quita la frase repetida.
-- Idempotente. Sin BEGIN/COMMIT.

UPDATE public.informe_acciones
SET descripcion = replace(descripcion, 'Ley Municipal del Estado de Tlaxcala y sus Municipios', 'Ley Municipal del Estado de Tlaxcala')
WHERE id = 336 AND descripcion LIKE '%Ley Municipal del Estado de Tlaxcala y sus Municipios%';

UPDATE public.informe_ejes_texto
SET entradilla = replace(entradilla, 'alcance acumulado de 2 millones en Facebook', 'alcance acumulado de 2 millones de cuentas en Facebook')
WHERE id = 8 AND entradilla LIKE '%alcance acumulado de 2 millones en Facebook%';

UPDATE public.informe_acciones SET descripcion =
  'Entre septiembre y diciembre de 2025, con el apoyo del Sistema Municipal DIF, se realizaron las 20 mediaciones escolares programadas en escuelas, colonias y comunidades del municipio, con la participación de 200 niñas, niños, adolescentes, madres y padres de familia; entre enero y agosto de 2026 se realizaron 20 de las 25 programadas, con la participación de 100 personas más. El SIPINNA brindó acompañamiento y orientación para generar acuerdos que favorecen la convivencia escolar, la comunicación y la resolución pacífica de conflictos, con prioridad en el interés superior de la niñez y la adolescencia.'
WHERE id = 164 AND descripcion LIKE '%diciembre de 2026%';

SELECT id, left(descripcion, 140) FROM public.informe_acciones WHERE id IN (164, 336)
UNION ALL SELECT id, right(entradilla, 90) FROM public.informe_ejes_texto WHERE id = 8;

-- Decisiones del usuario (3 dic): Eje 2 «Bienestar para Todas y Todos» y el apellido
-- «Periáñez» en lo que se imprime. Las claves internas (coordinacion / clave) no cambian.
UPDATE public.ejes SET nombre = 'Bienestar para Todas y Todos' WHERE id = 2 AND nombre = 'Bienestar Para Todas y Todos';
UPDATE public.informe_cabildo_fichas SET nombre = 'Rocío Periáñez Montiel' WHERE id = 6 AND nombre = 'Rocío Periañez Montiel';
