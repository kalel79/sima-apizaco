-- ============================================================
-- FASE INFORME 63 — Solventación de Ecología y criterios del DIF
-- Fuentes: «SOLVENTACIÓN DE OBSERVACIONES — DIRECCIÓN DE ECOLOGÍA Y
-- DESARROLLO AMBIENTAL.docx» y «Acciones Informe por Indicador\DIF.docx».
-- Aprobado por el usuario el 8 dic 2026
-- (docs/informe-estructura/propuesta_ecologia_dif_2026-12-08.md).
--  · Ecología: periodo enero–agosto de 2026 en sus logros; #22 árboles
--    plantados (no «sobrevivientes al primer año»); #161 la cifra pasa del
--    avance de la meta (60) a la reducción estimada (20 %, 42,500 → 33,600
--    kWh por bimestre); #189 500 luminarias solares en 6 espacios.
--  · DIF: población a la que van dirigidas las despensas (#175) y los
--    aparatos funcionales (#172). #174 sin cambio.
-- Cada UPDATE se guarda con el texto anterior: si ya se aplicó o el texto
-- cambió, no hace nada. Sin BEGIN/COMMIT.
-- ============================================================

-- Antes
SELECT id, cifra_valor, cifra_etiqueta, left(descripcion, 70) AS inicio
FROM public.informe_acciones WHERE id IN (22, 156, 161, 171, 172, 175, 178, 181, 189) ORDER BY id;

-- #22
UPDATE public.informe_acciones
SET descripcion = replace(replace(descripcion,
      'Con el trabajo conjunto de la brigada', 'De enero a agosto de 2026, con el trabajo conjunto de la brigada'),
      'Se dará seguimiento a la sobrevivencia de los árboles durante el primer año de reforestación.',
      'La supervivencia de su primer año se evaluará al cierre de 2026.'),
    cifra_etiqueta = 'árboles plantados, con 100 % de supervivencia verificada'
WHERE id = 22 AND descripcion LIKE 'Con el trabajo conjunto de la brigada%'
  AND descripcion LIKE '%Se dará seguimiento a la sobrevivencia de los árboles durante el primer año de reforestación.';

-- #156
UPDATE public.informe_acciones
SET descripcion = 'De enero a agosto de 2026, mediante la brigada' || substr(descripcion, length('Mediante la brigada') + 1)
WHERE id = 156 AND descripcion LIKE 'Mediante la brigada%';

-- #161
UPDATE public.informe_acciones
SET descripcion = replace(replace(descripcion,
      'En los inmuebles administrativos priorizados', 'De enero a agosto de 2026, en los inmuebles administrativos priorizados'),
      'La cifra refleja el porcentaje de reducción en el consumo energético no renovable alcanzado en los inmuebles administrativos municipales priorizados de Apizaco.',
      'Con ello, el consumo bimestral promedio de esos inmuebles bajó de 42,500 a 33,600 kWh, un ahorro estimado de 8,900 kWh por bimestre.'),
    cifra_valor = '20 %',
    cifra_etiqueta = 'reducción estimada del consumo eléctrico en los inmuebles priorizados'
WHERE id = 161 AND cifra_valor = '60' AND descripcion LIKE 'En los inmuebles administrativos priorizados%'
  AND descripcion LIKE '%La cifra refleja el porcentaje de reducción en el consumo energético no renovable alcanzado en los inmuebles administrativos municipales priorizados de Apizaco.';

-- #171
UPDATE public.informe_acciones
SET descripcion = 'De enero a agosto de 2026 se atendieron 30 escuelas' || substr(descripcion, length('Se atendieron 30 escuelas') + 1)
WHERE id = 171 AND descripcion LIKE 'Se atendieron 30 escuelas%';

-- #178
UPDATE public.informe_acciones
SET descripcion = 'De enero a agosto de 2026, para fomentar' || substr(descripcion, length('Para fomentar') + 1)
WHERE id = 178 AND descripcion LIKE 'Para fomentar%';

-- #181
UPDATE public.informe_acciones
SET descripcion = 'De enero a agosto de 2026, a través de 16 campañas' || substr(descripcion, length('A través de 16 campañas') + 1)
WHERE id = 181 AND descripcion LIKE 'A través de 16 campañas%';

-- #189 (se quita además «la Dirección … reporta», lenguaje de proceso)
UPDATE public.informe_acciones
SET descripcion = replace(descripcion,
      'Como parte de la transición energética en la administración pública, al corte del 31 de agosto de 2026 la Dirección de Ecología y Desarrollo Ambiental reporta el avance en instalaciones municipales con infraestructura de energías limpias en el municipio de Apizaco, con un total de 500 luminarias solares instaladas en inmuebles y áreas de servicio municipales.',
      'Como parte de la transición energética en la administración pública, de enero a agosto de 2026 se instalaron 500 luminarias solares en 6 instalaciones y espacios públicos municipales, la mitad de la meta anual de 1,000.'),
    cifra_etiqueta = 'luminarias solares instaladas en 6 espacios municipales'
WHERE id = 189 AND descripcion LIKE 'Como parte de la transición energética en la administración pública, al corte del 31 de agosto de 2026 la Dirección de Ecología y Desarrollo Ambiental reporta%';

-- DIF #175
UPDATE public.informe_acciones
SET descripcion = descripcion || ' Se entregan a madres solteras, personas adultas mayores, jefas y jefes de familia y personas con discapacidad en situación de vulnerabilidad, con alimentos seleccionados por su calidad nutricional.'
WHERE id = 175 AND descripcion NOT LIKE '%Se entregan a madres solteras%';

-- DIF #172
UPDATE public.informe_acciones
SET descripcion = descripcion || ' Se otorgan sin costo a personas de todas las edades con discapacidad motriz, auditiva o visual, o en rehabilitación, que no cuentan con seguridad social ni recursos para adquirirlos.'
WHERE id = 172 AND descripcion NOT LIKE '%Se otorgan sin costo%';

-- Después
SELECT id, cifra_valor, cifra_etiqueta, left(descripcion, 70) AS inicio, right(descripcion, 90) AS final
FROM public.informe_acciones WHERE id IN (22, 156, 161, 171, 172, 175, 178, 181, 189) ORDER BY id;
