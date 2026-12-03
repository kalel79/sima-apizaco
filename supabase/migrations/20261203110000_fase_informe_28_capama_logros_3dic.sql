-- Fase 28 · CAPAMA, Word «LOGROS RELEVANTES 2024-2026» (3 dic 2026)
-- Cotejo contra SIMA: ya estaban #62, #93, #100, #131, #134, #180, #355 y #356.
--   · #355 y #356 los capturó CAPAMA el 2-3 dic en mayúsculas y sin bloque: se
--     redactan en el estilo del Informe y se colocan en el bloque 17 «Agua potable».
--   · #100 añade la ratificación de 2026 que trae el Word.
--   · Nueva: limpieza y desazolve del río Atenco (Word, sin monto ni beneficiarios).
-- NO se tocan #62 (monto), #93 (equipo) ni #180 (recaudación): requieren decisión.
-- Idempotente. Sin BEGIN/COMMIT.

-- #355 Adquisición de dos inmuebles
UPDATE public.informe_acciones SET
  accion = 'Adquisición de dos inmuebles para la operación de CAPAMA.',
  descripcion = 'CAPAMA incorporó dos inmuebles a su patrimonio. Mediante compraventa, con una inversión de $750,000.00, adquirió el terreno «Hueyotitlán», en Santa Úrsula, municipio de Yauhquemehcan, donde se ubica el pozo de agua potable «El Parral», de San José Tetel. Además, por donación del H. Ayuntamiento de Apizaco, recibió el terreno «El Tejocote», en el bulevar La Libertad número 401, destinado a la construcción del nuevo Edificio Administrativo de la Comisión. Ambos inmuebles respaldan la operación del servicio para los 28,026 usuarios.',
  cifra_valor = '2',
  cifra_etiqueta = 'inmuebles incorporados al patrimonio de CAPAMA',
  lugar = 'Apizaco y Yauhquemehcan',
  pie_foto = 'Terrenos incorporados al patrimonio de CAPAMA.',
  fecha = DATE '2026-08-31',
  bloque_id = 17,
  orden_en_bloque = 5
WHERE id = 355 AND accion <> 'Adquisición de dos inmuebles para la operación de CAPAMA.';

-- #356 Mantenimiento de pozos y alcantarillas
UPDATE public.informe_acciones SET
  accion = 'Mantenimiento de pozos de agua potable y alcantarillas.',
  descripcion = 'Para asegurar el buen funcionamiento de la infraestructura hidráulica y sanitaria, CAPAMA dio mantenimiento a pozos de agua potable y alcantarillas del municipio, con una inversión de $663,193.75, en beneficio de los 28,026 usuarios de los servicios de agua potable y alcantarillado.',
  beneficiarios = 28026,
  cifra_valor = '$663,193.75',
  cifra_etiqueta = 'invertidos en el mantenimiento de pozos y alcantarillas',
  lugar = 'Apizaco',
  pie_foto = 'Trabajos de mantenimiento de la infraestructura hidráulica.',
  fecha = DATE '2026-08-31',
  bloque_id = 17,
  orden_en_bloque = 6
WHERE id = 356 AND accion <> 'Mantenimiento de pozos de agua potable y alcantarillas.';

-- #100 Certificación de pozos: ratificación 2026
UPDATE public.informe_acciones SET
  descripcion = 'En 2025, CAPAMA obtuvo ante la COEPRIST la certificación del 100% de los pozos de agua potable del municipio: los 14 pozos que abastecen a la cabecera municipal y sus comunidades. En 2026 se ratificó la certificación de la calidad del agua de los 14 pozos. Con una inversión anual de $630,252.00, se garantiza la calidad y seguridad del agua que reciben los 28,026 usuarios del servicio.'
WHERE id = 100 AND descripcion NOT LIKE '%se ratificó%';

-- Nueva: río Atenco
INSERT INTO public.informe_acciones
  (informe_id, area_id, coordinacion, justificacion, accion, descripcion, fecha, monto, beneficiarios,
   tiene_foto, tiene_video, revisada, incluir_en_informe, cifra_valor, cifra_etiqueta, lugar, pie_foto,
   tema, bloque_id, orden_en_bloque, destacado_eje, destacado_informe)
SELECT 1, 39, 'CAPAMA',
  'Limpieza del río Atenco, tramo Cerrito de Guadalupe–San Luis Apizaquito, con maquinaria pesada y recursos propios de CAPAMA',
  'Limpieza y desazolve del río Atenco, en el tramo Cerrito de Guadalupe–San Luis Apizaquito.',
  'En el marco del Plan Nacional Hídrico, que contempla el saneamiento de los ríos de la cuenca Atoyac–Zahuapan, CAPAMA realizó con maquinaria pesada y recursos propios —retroexcavadora, excavadora y camión de volteo— trabajos de limpieza y desazolve en el río Atenco, en el tramo comprendido entre las comunidades de Cerrito de Guadalupe y San Luis Apizaquito. Las acciones mejoran las condiciones del cauce y favorecen el adecuado flujo del agua.',
  DATE '2026-08-31', 0, NULL,
  true, false, false, true, NULL, NULL,
  'Río Atenco, Cerrito de Guadalupe y San Luis Apizaquito',
  'Limpieza y desazolve del río Atenco.',
  'Drenaje y saneamiento', 16, 3, false, false
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones WHERE area_id = 39 AND accion LIKE 'Limpieza y desazolve del río Atenco%'
);

-- Comprobación
SELECT id, accion, monto, beneficiarios, cifra_valor, bloque_id, orden_en_bloque
FROM public.informe_acciones
WHERE area_id = 39 ORDER BY bloque_id, orden_en_bloque, id;
