-- Fase 3 (coherencia editorial), parte 3: fusiones y reubicaciones (sección 1.1),
-- aprobadas el 8 dic. Al fusionar se conservan las cifras de ambos registros;
-- el registro absorbido sale del Informe (incluir_en_informe = false), no se borra.
-- Sin BEGIN/COMMIT. SELECT antes y después.

-- Antes
select count(*) logros from v_informe_acciones
 where incluir_en_informe and area not in ('Sindicatura', 'Regidurías', 'Presidencias de Comunidad');
select id, eje_codigo, bloque, left(accion, 60) accion, monto, incluir_en_informe, en_breve
  from v_informe_acciones where id in (177, 188, 198, 158, 186, 91, 96, 22, 151, 129, 167, 67, 218, 168, 63, 113, 111) order by id;

-- F1. Parques (Imagen Urbana): #188 se integra en #177.
update informe_acciones set
  accion = 'Mantenimiento y recuperación de 46 parques y áreas verdes y mantenimiento integral de 18 parques',
  descripcion = 'En la cabecera municipal y en las comunidades de Santa Anita Huiloac, Santa María Texcalac, San Luis Apizaquito, Guadalupe Texcalac, Cerrito de Guadalupe, San Isidro y José María Morelos se realizaron trabajos de mantenimiento y recuperación en 46 parques y áreas verdes, con una inversión de $605,315.16, y de mantenimiento integral en 18 parques, en beneficio de 72,000 habitantes, con una inversión de $202,367.23. Estas labores conservan y mejoran los espacios públicos y ofrecen lugares limpios, seguros y adecuados para la convivencia familiar, la recreación y el esparcimiento de las 80,725 personas que habitan el municipio.',
  monto = 807682.39
 where id = 177;
update informe_acciones set incluir_en_informe = false where id = 188;

-- F2. Canchas: son trabajos distintos (fechas, sedes y tareas); se aclara en #198.
update informe_acciones set
  descripcion = descripcion || ' Estos trabajos complementan el mantenimiento de canchas que realizó la Coordinación de Cultura Física y Deporte.'
 where id = 198 and descripcion not like '%complementan el mantenimiento de canchas%';

-- F3. Transparencia: #186 se integra en #158 (45 fracciones y 94 formatos, una sola vez).
update informe_acciones set
  accion = 'Publicación de las obligaciones de transparencia en la Plataforma Nacional de Transparencia y en el portal municipal',
  descripcion = 'Mediante cargas trimestrales se realizaron 8 publicaciones de información en la Plataforma Nacional de Transparencia (PNT) y 8 actualizaciones en el portal oficial del municipio (www.apizaco.gob.mx), que abarcan las 45 fracciones y los 94 formatos del artículo 63 de la Ley de Transparencia y Acceso a la Información Pública del Estado de Tlaxcala. En el portal se publicó además información de transparencia proactiva.',
  lugar = 'Plataforma Nacional de Transparencia y www.apizaco.gob.mx'
 where id = 158;
update informe_acciones set incluir_en_informe = false where id = 186;

-- F4. STPark solo en Parquímetros (#91); #96 conserva el predial. Sus dos fotos
-- son de STPark: va en renglón compacto, sin fotos.
update informe_acciones set
  accion = 'Pago en línea del impuesto predial',
  descripcion = 'Se colaboró en el proyecto de la ventanilla única digital EGOB SIVU, con el que la ciudadanía puede pagar el impuesto predial en línea.',
  cifra_valor = null, cifra_etiqueta = null,
  lugar = 'Portal web institucional',
  pie_foto = null,
  en_breve = true
 where id = 96;

-- F5. Reforestación (Ecología): #151 se integra en #22.
update informe_acciones set
  accion = 'Ejecución de 26 campañas de reforestación con la plantación de 3,000 árboles en espacios públicos.',
  descripcion = 'Con el trabajo conjunto de la brigada operativa municipal, instituciones y ciudadanía, se ejecutaron las 26 campañas de reforestación programadas, el 100 % de la meta, con plantación y mantenimiento de arbolado en el Parque Andén y en distintas colonias del municipio. Hasta agosto de 2026, la brigada de la Dirección de Ecología completó la fase intensiva de plantación, monitoreo fitosanitario y verificación de supervivencia en diversos polígonos urbanos y periurbanos de Apizaco: 3,000 ejemplares se integraron al inventario arbóreo municipal y, mediante riegos de auxilio y mantenimiento de cajetes, se mantiene una tasa de supervivencia del 100 % dentro de los estándares evaluados. Se dará seguimiento a la sobrevivencia de los árboles durante el primer año de reforestación.',
  lugar = 'Parque Andén, colonias y espacios públicos de Apizaco'
 where id = 22;
update informe_acciones set incluir_en_informe = false where id = 151;

-- F7. SIPINNA: #167 se integra en #129 (se conservan las 13 y las 20 capacitaciones).
update informe_acciones set
  accion = 'Capacitación a más de 300 docentes en primeros auxilios psicológicos y protocolos de actuación ante vulneraciones de derechos de niñas, niños y adolescentes.',
  descripcion = 'Entre enero y agosto de 2026, con el apoyo del SIPINNA Estatal y del Sistema Municipal DIF, se impartieron al personal docente de escuelas del municipio 13 de las 27 capacitaciones programadas sobre primeros auxilios psicológicos y 20 capacitaciones sobre protocolos de actuación ante posibles vulneraciones de los derechos de niñas, niños y adolescentes. Más de 300 docentes fortalecieron sus capacidades para brindar una respuesta inmediata y adecuada ante situaciones de crisis emocional en el entorno escolar, con prioridad en el interés superior de la niñez, en favor de espacios escolares seguros, incluyentes y libres de violencia.'
 where id = 129;
update informe_acciones set incluir_en_informe = false where id = 167;

-- F8. Cultura del Agua (#67) pasa al Eje 3, bloque «Agua potable».
update informe_acciones set
  eje_publicacion_id = (select id from ejes where codigo = 'E3'),
  bloque_id = 17,
  orden_en_bloque = (select coalesce(max(orden_en_bloque), 0) + 1 from informe_acciones where bloque_id = 17),
  eje_referencia_id = null
 where id = 67;

-- F9. Decoración de calles (#218) sale de Sustentabilidad: Eje 4, «Barrio Mágico».
update informe_acciones set
  eje_publicacion_id = (select id from ejes where codigo = 'E4'),
  bloque_id = 20,
  orden_en_bloque = (select coalesce(max(orden_en_bloque), 0) + 1 from informe_acciones where bloque_id = 20)
 where id = 218;

-- F10. Municipio Solidario: el bloque 2 ya no anuncia mesas con el comercio (#107 está en el Eje 4).
update informe_bloques set
  titulo = 'Participación vecinal',
  texto_puente = 'De la atención a cada persona a la organización colectiva en comités vecinales.'
 where id = 38;

-- F11. Acciones de rutina: renglón compacto «En breve» (siguen contando).
update informe_acciones set en_breve = true where id in (168, 63, 113, 111);

-- Después
select count(*) logros from v_informe_acciones
 where incluir_en_informe and area not in ('Sindicatura', 'Regidurías', 'Presidencias de Comunidad');
select id, eje_codigo, bloque, left(accion, 60) accion, monto, incluir_en_informe, en_breve
  from v_informe_acciones where id in (177, 188, 198, 158, 186, 91, 96, 22, 151, 129, 167, 67, 218, 168, 63, 113, 111) order by id;
select id, titulo, texto_puente from informe_bloques where id = 38;
