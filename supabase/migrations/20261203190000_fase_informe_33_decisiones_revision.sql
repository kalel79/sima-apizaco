-- Fase 33 · Decisiones del usuario sobre los pendientes de la revisión (3 dic 2026)
--   #164 SIPINNA: periodo del Informe (sep 2025 – ago 2026) y 200 participantes.
--   #167 SIPINNA: «más de 300» docentes y periodo «enero a agosto de 2026».
--   #26  SIPINNA: 20 de las 27 pláticas.
--   Entradilla eje 8: el usuario eligió al final «2 millones de cuentas» (coincide con #130); queda como en la fase 32.
--   #325: la clave 29EPR00780 se queda como está (con cero). #336 ya corregido en la fase 32.
-- Idempotente. Sin BEGIN/COMMIT.

UPDATE public.informe_acciones SET
  accion = 'Realización de 40 mediaciones escolares para 200 niñas, niños y adolescentes, a favor de la convivencia y los derechos de la niñez.',
  descripcion = 'Entre septiembre de 2025 y agosto de 2026, con el apoyo del Sistema Municipal DIF, se realizaron 40 mediaciones escolares en escuelas, colonias y comunidades del municipio, con la participación de 200 niñas, niños, adolescentes, madres y padres de familia. El SIPINNA brindó acompañamiento y orientación para generar acuerdos que favorecen la convivencia escolar, la comunicación y la resolución pacífica de conflictos, con prioridad en el interés superior de la niñez y la adolescencia.',
  cifra_valor = '200',
  beneficiarios = 200
WHERE id = 164;

UPDATE public.informe_acciones SET
  accion = 'Capacitación a más de 300 maestros y maestras sobre protocolos de actuación para personal docente.',
  beneficiarios = 300
WHERE id = 167;

UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Entre enero y diciembre de 2026', 'Entre enero y agosto de 2026')
WHERE id = 167 AND descripcion LIKE 'Entre enero y diciembre de 2026%';

UPDATE public.informe_acciones SET
  accion = 'Realización de 20 pláticas de fortalecimiento socioemocional y crianza positiva para 300 niñas, niños, adolescentes, madres y padres de familia.'
WHERE id = 26;

SELECT id, accion, cifra_valor, beneficiarios FROM public.informe_acciones WHERE id IN (26, 164, 167)
UNION ALL SELECT id, right(entradilla, 80), null, null FROM public.informe_ejes_texto WHERE id = 8;
