-- ============================================================
-- FASE INFORME 20 — Obras Públicas: acciones nuevas del Excel del 1 dic 2026
-- «MIR Informe Tecnico de Obras Públicas y Desarrollo Urbano (1).xlsx» llegó
-- con siete filas más (14 a 20); las filas 1 a 13 no cambiaron.
-- Se capturan cuatro, cada una como acción propia: filas 16, 17, 18 y 19.
-- NO se capturan, hasta confirmar con el área:
--   · fila 14, Prolongación Morelos: su pavimento ya está en la #224 (y su
--     descripción habla de «concreto hidráulico en calle Revolución»);
--   · fila 15, drenaje del bulevar Emilio Sánchez Piedras (436 m,
--     $5,456,746.35): CAPAMA ya informa la misma obra en la #134 con otras
--     cifras (597 m, $4,393,562);
--   · fila 20, Espacio de Cultura del Agua: ya está en la #67 (Planeación).
-- Siguen sin resolver las dudas del 30 de noviembre: la fila 7 (calle
-- Claveles, repetida) y las cifras de la #224.
-- Fechas, longitudes, superficies, montos, fondos, beneficiarios e indicador
-- MIR son los del Excel; solo se redactó en el estilo del Informe. En la
-- fila 19 el título dice «construcción» y la descripción «se rehabilitó»: se
-- siguió el título.
-- No pisa nada: si una acción ya existe con el mismo título, no se repite.
-- Sin BEGIN/COMMIT: se ejecuta completa en el editor SQL de Supabase.
-- ============================================================

INSERT INTO public.informe_acciones
  (informe_id, area_id, indicador_id, accion, fecha, lugar, monto, beneficiarios, descripcion,
   cifra_valor, cifra_etiqueta, incluir_en_informe, bloque_id, orden_en_bloque)
SELECT g.id, ar.id, i.id, s.accion, s.fecha::date, s.lugar, s.monto, s.beneficiarios, s.descripcion,
       s.cifra_valor, s.cifra_etiqueta, true, b.id,
       (SELECT COALESCE(max(x.orden_en_bloque), 0) FROM public.informe_acciones x WHERE x.bloque_id = b.id)
         + row_number() OVER (PARTITION BY b.id ORDER BY s.n)
FROM (VALUES
  (16, 'E3-OP-A1.6-01', 'Drenaje y saneamiento',
   'Rehabilitación del drenaje pluvial en la parroquia de Cristo Rey, colonia Ferrocarrilera.',
   '2026-08-30', 'Parroquia de Cristo Rey, colonia Ferrocarrilera', 125000.00, 7500,
   'Se rehabilitó el drenaje pluvial en la parroquia de Cristo Rey, en la colonia Ferrocarrilera, con 210 metros lineales. La obra se realizó con ingresos propios, en beneficio directo e indirecto de 7,500 habitantes.',
   '210', 'metros lineales de drenaje pluvial'),
  (17, 'E3-OP-PRO-01', 'Calles, vialidades y alumbrado',
   'Ampliación de la red de energía eléctrica en la calle 1 de Mayo.',
   '2026-07-20', 'Calle 1 de Mayo', 404794.18, 2900,
   'Se amplió la red de energía eléctrica en la calle 1 de Mayo con 130 metros lineales de línea, con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 2,900 habitantes.',
   '130', 'metros lineales de red eléctrica'),
  (18, 'E3-OP-A1.1-01', 'Calles, vialidades y alumbrado',
   'Pavimentación con adoquín de la calle Lázaro Cárdenas.',
   '2026-08-17', 'Calle Lázaro Cárdenas', 1275000.00, 3000,
   'Se construyó pavimento de adoquín en la calle Lázaro Cárdenas, con una superficie de 925.09 metros cuadrados. La obra se realizó con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 3,000 habitantes.',
   '925', 'metros cuadrados de pavimento de adoquín'),
  (19, 'E3-OP-A1.6-01', 'Drenaje y saneamiento',
   'Construcción de la red de drenaje sanitario de la calle Azahares.',
   '2026-08-17', 'Calle Azahares', 885934.21, 4200,
   'Se construyó la red de drenaje sanitario de la calle Azahares, con 343.11 metros lineales de tubería. La obra se realizó con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 4,200 habitantes.',
   '343', 'metros lineales de drenaje sanitario')
) AS s(n, clave, bloque, accion, fecha, lugar, monto, beneficiarios, descripcion, cifra_valor, cifra_etiqueta)
JOIN public.informe_gobierno g ON g.numero = 2
JOIN public.areas ar ON ar.nombre = 'Obras Públicas'
JOIN public.indicadores i ON i.clave = s.clave AND i.area_id = ar.id
JOIN public.informe_bloques b ON b.informe_id = g.id AND b.eje_id = ar.eje_id AND b.titulo = s.bloque
WHERE NOT EXISTS (
  SELECT 1 FROM public.informe_acciones a
  WHERE a.informe_id = g.id AND a.area_id = ar.id AND a.accion = s.accion
);

-- ---------- Comprobación (solo lectura) ----------
-- Esperado: 13 acciones de Obras Públicas; las cuatro nuevas suman
-- $2,690,728.39 y 17,600 beneficiarios, dos en «Drenaje y saneamiento» y dos
-- en «Calles, vialidades y alumbrado».
SELECT a.id, a.fecha, a.monto, a.beneficiarios, i.clave AS indicador,
       b.titulo AS bloque, a.orden_en_bloque AS orden, a.accion
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Obras Públicas'
LEFT JOIN public.indicadores i ON i.id = a.indicador_id
LEFT JOIN public.informe_bloques b ON b.id = a.bloque_id
ORDER BY a.id;
