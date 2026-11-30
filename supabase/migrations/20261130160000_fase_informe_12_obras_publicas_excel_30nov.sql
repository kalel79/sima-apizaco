-- ============================================================
-- FASE INFORME 12 — Obras Públicas: acciones nuevas del Excel del 30 nov 2026
-- «MIR Informe Tecnico de Obras Públicas y Desarrollo Urbano.xlsx» llegó
-- otra vez el 30 de noviembre de 2026 con siete filas más (7 a 13); las filas
-- 1 a 6 no cambiaron y ya están en SIMA (#224, #229, #242 y #243).
-- Se capturan cinco de las siete, cada una como acción propia, igual que
-- #242 y #243: filas 9, 10, 11, 12 y 13.
-- NO se capturan, hasta confirmar con el área:
--   · fila 7, calle Claveles: repite la fila 4 (misma superficie, 1,464.98 m²)
--     con otro monto y otros beneficiarios;
--   · fila 8, calle Revolución: su pavimento de concreto ya está en la #224.
-- Fechas, superficies, montos, fondos, beneficiarios e indicador MIR son los
-- del Excel; solo se redactó en el estilo del Informe.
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
  (9, 'E3-OP-A1.6-01', 'Drenaje y saneamiento',
   'Rehabilitación del drenaje sanitario de la calle Revolución.',
   '2026-06-16', 'Calle Revolución', 761070.06, 4200,
   'Se rehabilitó el drenaje sanitario de la calle Revolución, con 205.50 metros lineales de tubería. La obra se realizó con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 4,200 habitantes.',
   '205.5', 'metros lineales de drenaje sanitario'),
  (10, 'E3-OP-A1.1-01', 'Calles, vialidades y alumbrado',
   'Rehabilitación con adocreto de la calle Ejido, entre las calles Libertad y 22 de Julio.',
   '2026-08-17', 'Calle Ejido, entre las calles Libertad y 22 de Julio', 630793.62, 5300,
   'Se rehabilitó con adocreto el pavimento de la calle Ejido, entre las calles Libertad y 22 de Julio, con una superficie de 697.20 metros cuadrados. La obra se realizó con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 5,300 habitantes.',
   '697', 'metros cuadrados de pavimento de adocreto'),
  (11, 'E3-OP-A1.1-01', 'Calles, vialidades y alumbrado',
   'Pavimentación con adoquín de la calle Jorge «El Ranchero» Aguilar.',
   '2026-08-10', 'Calle Jorge «El Ranchero» Aguilar', 776068.38, 2900,
   'Se pavimentó con adoquín la calle Jorge «El Ranchero» Aguilar, con una superficie de 936.65 metros cuadrados. La obra se realizó con recursos del Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM), en beneficio directo e indirecto de 2,900 habitantes.',
   '937', 'metros cuadrados de pavimento de adoquín'),
  (12, 'E3-OP-A1.5-01', 'Parques y espacios públicos',
   'Rehabilitación de la explanada del Mercado 12 de Mayo y de la calle Barberán y Collar.',
   '2026-07-10', 'Mercado 12 de Mayo y calle Barberán y Collar', 1126073.38, 25000,
   'Se rehabilitaron la explanada del Mercado 12 de Mayo y la calle Barberán y Collar, con una superficie de 2,415.11 metros cuadrados. La obra se realizó con ingresos propios, en beneficio directo e indirecto de 25,000 habitantes.',
   '2,415', 'metros cuadrados rehabilitados'),
  (13, 'E3-OP-A1.6-01', 'Parques y espacios públicos',
   'Rehabilitación de la barda perimetral del Centro de Monitoreo de Seguridad Pública y Protección Civil.',
   '2026-08-14', 'Centro de Monitoreo de Seguridad Pública y Protección Civil', 274875.10, 11200,
   'Se rehabilitó la barda perimetral del Centro de Monitoreo de Seguridad Pública y Protección Civil, con 40.50 metros lineales. La obra se realizó con ingresos propios, en beneficio directo e indirecto de 11,200 habitantes.',
   '40.5', 'metros lineales de barda rehabilitada')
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
-- Esperado: 9 acciones de Obras Públicas; las cinco nuevas suman
-- $3,568,880.54 y 48,600 beneficiarios. Bloques de las nuevas: drenaje en
-- «Drenaje y saneamiento» (orden 3); Ejido y Ranchero Aguilar en «Calles,
-- vialidades y alumbrado» (7 y 8); mercado y barda en «Parques y espacios
-- públicos» (5 y 6).
SELECT a.id, a.fecha, a.monto, a.beneficiarios, i.clave AS indicador,
       b.titulo AS bloque, a.orden_en_bloque AS orden, a.accion
FROM public.informe_acciones a
JOIN public.areas ar ON ar.id = a.area_id AND ar.nombre = 'Obras Públicas'
LEFT JOIN public.indicadores i ON i.id = a.indicador_id
LEFT JOIN public.informe_bloques b ON b.id = a.bloque_id
ORDER BY a.id;
