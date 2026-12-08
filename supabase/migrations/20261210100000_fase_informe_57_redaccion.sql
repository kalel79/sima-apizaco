-- Fase 4 (redacción): filas T-01 a T-18 aprobadas el 8 dic. Se aplica solo lo
-- que no depende de un dato por confirmar: T-03, T-04, T-12 y T-13 esperan
-- datos de las áreas; de T-01 falta la oración con juicios, reclamado y pagado.
-- Sin BEGIN/COMMIT. SELECT antes y después.

-- Antes
select id, left(accion, 70) accion, incluir_en_informe from informe_acciones
 where id in (354, 353, 180, 35, 211, 28, 215, 226, 126, 217, 101, 262, 310, 291, 294, 334, 78, 108, 106, 13, 83, 23, 111) order by id;

-- T-01 Jurídica (#354)
update informe_acciones set
  accion = 'Defensa jurídica en juicios laborales: $36,332,365 menos que lo reclamado',
  descripcion = 'La Dirección Jurídica atendió los juicios laborales en contra del Ayuntamiento y los pagos de prestaciones pendientes fuera de juicio. Mediante convenios y la defensa en cada caso, el municipio cubrió sus obligaciones legales y pagó $36,332,365 menos que el monto reclamado: $27,847,536 en juicios laborales, $2,206,488 en convenios fuera de juicio y $6,278,341 por las estrategias jurídicas.',
  cifra_etiqueta = 'menos que lo reclamado en juicios y convenios',
  pie_foto = 'Diferencia entre lo reclamado y lo pagado, por concepto.',
  diagrama = jsonb_set(diagrama, '{cifra_etiqueta}', '"menos que lo reclamado"')
 where id = 354;

-- T-02 Sindicatura (#353 y ficha de la Síndica)
update informe_acciones set descripcion = 'Se analizó, revisó y validó la cuenta pública de los tres primeros trimestres.' where id = 353;
update informe_cabildo_fichas set destacado_texto = 'La Sindicatura analizó, revisó y validó la cuenta pública de los tres primeros trimestres.'
 where id = 9 and destacado_texto like '%salvedad%';

-- T-05 CAPAMA (#180)
update informe_acciones set
  descripcion = 'La Comisión de Agua Potable y Alcantarillado de Apizaco (CAPAMA) recaudó $79,757,545.13 entre septiembre de 2025 y agosto de 2026, aportados por sus 28,026 personas usuarias. Estos ingresos fortalecen la operación y el mantenimiento de los sistemas de agua potable y alcantarillado del municipio.'
 where id = 180;

-- T-06 SIMA (#35)
update informe_acciones set descripcion = regexp_replace(descripcion, '\s*Es una herramienta sin antecedente público.*$', '') where id = 35;

-- T-07 Sujeto institucional (#211, #28)
update informe_acciones set descripcion = replace(descripcion, 'con un apoyo de $30,000.00 entregado por el presidente municipal', 'con un apoyo municipal de $30,000.00') where id = 211;
update informe_acciones set descripcion = replace(descripcion, 'la ciudadanía presentó directamente al presidente municipal sus peticiones', 'la ciudadanía presentó sus peticiones al presidente municipal en audiencia directa') where id = 28;

-- T-08 Copa Mundial (#215)
update informe_acciones set descripcion = replace(descripcion,
  'fue sede de la Caravana Corona Mundial FIFA 2026 «Corona Fest Apizaco», realizada en coordinación con Grupo Modelo.',
  'fue sede de una caravana de transmisión pública de la Copa Mundial de la FIFA 2026, organizada con patrocinio privado.') where id = 215;

-- T-09 Marcas comerciales
update informe_acciones set descripcion = replace(descripcion, 'camionetas pick-up RAM 1200 de doble cabina', 'camionetas pick-up de doble cabina') where id = 226;
update informe_acciones set
  descripcion = replace(descripcion, 'semilla de maíz híbrido Z-60 Poncho', 'semilla de maíz híbrido'),
  diagrama = replace(diagrama::text, 'Semilla de maíz híbrido Z-60 Poncho', 'Semilla de maíz híbrido')::jsonb
 where id = 126;
update informe_acciones set
  accion = 'Adquisición de una barredora y una camioneta de carga.',
  descripcion = replace(replace(descripcion, 'una camioneta Foton', 'una camioneta de carga'), 'la camioneta Foton', 'la camioneta')
 where id = 217;
update informe_acciones set
  descripcion = replace(descripcion, 'dispositivos de seguridad perimetral FortiGate', 'dispositivos de seguridad perimetral (cortafuegos)'),
  diagrama = replace(diagrama::text, 'Seguridad perimetral FortiGate', 'Seguridad perimetral (cortafuegos)')::jsonb
 where id = 101;

-- T-10 Inmuebles y festividades religiosas
-- #262 es una partida de las que suman #310 ($157,300): se conserva, sin «capilla».
update informe_acciones set
  accion = 'Colocación del zaguán del salón de usos múltiples de la comunidad.',
  descripcion = 'Se fabricó y colocó un zaguán en el salón de usos múltiples de San Isidro, para que sus actividades se realicen con mayor seguridad.'
 where id = 262;
update informe_acciones set descripcion = replace(descripcion, 'en el salón de usos múltiples de la capilla.', 'en el salón de usos múltiples de la comunidad.') where id = 310;
update informe_acciones set
  accion = 'Feria patronal de Santa María Texcalac (septiembre).',
  cabildo_titulo = 'Feria patronal de septiembre',
  descripcion = 'Se organizó la feria patronal de septiembre en la comunidad, en beneficio de 2,000 habitantes.'
 where id = 291;
update informe_acciones set
  accion = 'Feria patronal de Santa María Texcalac (diciembre).',
  cabildo_titulo = 'Feria patronal de diciembre',
  descripcion = 'Se organizó la feria patronal de diciembre en la comunidad, en beneficio de 2,000 habitantes.'
 where id = 294;
update informe_acciones set
  accion = 'Rehabilitación del drenaje pluvial en el entorno de la parroquia de Cristo Rey, colonia Ferrocarrilera.',
  descripcion = replace(descripcion, 'en la parroquia de Cristo Rey', 'en el entorno de la parroquia de Cristo Rey'),
  lugar = 'Entorno de la parroquia de Cristo Rey, colonia Ferrocarrilera'
 where id = 334;
update informe_acciones set
  descripcion = replace(descripcion, 'enfermería, vestidores, baños y capilla,', 'enfermería, vestidores y baños,'),
  diagrama = replace(diagrama::text, 'Enfermería, vestidores, baños y capilla en la Plaza de Toros', 'Enfermería, vestidores y baños en la Plaza de Toros')::jsonb
 where id = 78;
update informe_acciones set descripcion = replace(descripcion, 'y la imagen de la Virgen de Guadalupe, en la calle Emilio Carranza', 'y un mural en la calle Emilio Carranza') where id = 108;

-- T-11 Domicilio (#106)
update informe_acciones set descripcion = replace(descripcion, 'ubicado en Camino Nacional No. 1604, en la comunidad', 'ubicado en la comunidad') where id = 106;

-- T-14 Orden de los bloques del Eje 2: la convivencia va al final.
update informe_bloques set orden = 2 where id = 11;   -- Salud cerca de la gente
update informe_bloques set orden = 3 where id = 10;   -- Solidaridad ante emergencias
update informe_bloques set orden = 4 where id = 7;    -- Juventudes
update informe_bloques set orden = 5, texto_puente = 'El deporte suma espacios en buen estado y reconocimiento a quienes representan a Apizaco.' where id = 6;
update informe_bloques set orden = 6, texto_puente = 'El bienestar también es convivir: el recorrido cierra con las fechas que reúnen a las familias y los espacios para la niñez y las personas adultas mayores.' where id = 9;
update informe_ejes_texto set entradilla = 'El bienestar empieza por quien más lo necesita y se extiende a toda la familia: asistencia, salud, juventud, deporte y convivencia.'
 where eje_id = (select id from ejes where codigo = 'E2');

-- T-15 a T-18
update informe_acciones set accion = 'Aniversario de Apizaco «Barrio Mágico», Concurso de Catrinas, Desfile Navideño y Desfile de Feria.' where id = 13;
update informe_acciones set descripcion = replace(descripcion, 'como danzoneros de Apizaco, salsa y sabor y la orquesta danzonera de Apizaco', 'como Danzoneros de Apizaco, Salsa y Sabor y la Orquesta Danzonera de Apizaco') where id = 83;
update informe_acciones set descripcion = replace(descripcion,
  'Se adquirió e instaló equipo y maquinaria especializada para el área operativa, consistente en polipastos, báscula, peladora, paila, sierra industrial y pistolete al rastro municipal, con lo que',
  'Se adquirió e instaló en el área operativa del rastro municipal equipo y maquinaria especializada —polipastos, báscula, peladora, paila, sierra industrial y pistolete—, con lo que') where id = 23;
update informe_acciones set descripcion = replace(descripcion, 'en beneficio de los ciudadanos del Municipio de Apizaco', 'en beneficio de la población de Apizaco') where id = 111;

-- Después: ninguno de los textos observados debe quedar.
with t as (select id, concat_ws(' | ', accion, descripcion, lugar, pie_foto, cabildo_titulo, diagrama::text) tx from informe_acciones where incluir_en_informe)
select id, (regexp_match(tx, '(ahorro de \$36|salvedad|más alta de su historia|sin antecedente|entregado por el presidente|directamente al presidente|Corona|Grupo Modelo|RAM 1200|Z-60|Foton|FortiGate|capilla|Virgen|Cristo Rey(?<!entorno de la parroquia de Cristo Rey)|Camino Nacional|Desfile Navideño y|salsa y sabor|pistolete al rastro|de los ciudadanos del Municipio)'))[1] queda
  from t where tx ~ '(ahorro de \$36|salvedad|más alta de su historia|sin antecedente|entregado por el presidente|directamente al presidente|Corona|Grupo Modelo|RAM 1200|Z-60|Foton|FortiGate|capilla|Virgen|Camino Nacional|Desfile Navideño y|salsa y sabor|pistolete al rastro|de los ciudadanos del Municipio)';
select id, orden, titulo from informe_bloques where eje_id = (select id from ejes where codigo = 'E2') order by orden;
