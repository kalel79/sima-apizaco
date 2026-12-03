-- Fase 30 · Revisión ortográfica del Informe (3 dic 2026): 112 correcciones.
-- Cada reemplazo solo se aplica si el fragmento original aparece exactamente una vez. Idempotente. Sin BEGIN/COMMIT.

-- a1.0 #22 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'estándares evaluados, se dará seguimiento', 'estándares evaluados. Se dará seguimiento') WHERE id = 22 AND position('estándares evaluados. Se dará seguimiento' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'estándares evaluados, se dará seguimiento', ''))) = length('estándares evaluados, se dará seguimiento');
-- a1.1 #22 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'programada con 3,000 ejemplares integrados al inventario arbóreo municipal, asegurando mediante', 'programada con 3,000 ejemplares integrados al inventario arbóreo municipal, y se aseguró mediante') WHERE id = 22 AND position('programada con 3,000 ejemplares integrados al inventario arbóreo municipal, y se aseguró mediante' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'programada con 3,000 ejemplares integrados al inventario arbóreo municipal, asegurando mediante', ''))) = length('programada con 3,000 ejemplares integrados al inventario arbóreo municipal, asegurando mediante');
-- a1.2 #22 cifra_etiqueta: tilde
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, 'Arboles sobrevivientes al primer año de reforestacion', 'árboles sobrevivientes al primer año de reforestación') WHERE id = 22 AND position('árboles sobrevivientes al primer año de reforestación' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, 'Arboles sobrevivientes al primer año de reforestacion', ''))) = length('Arboles sobrevivientes al primer año de reforestacion');
-- a1.3 #22 cifra_valor: números
UPDATE public.informe_acciones SET cifra_valor = replace(cifra_valor, '3000', '3,000') WHERE id = 22 AND position('3,000' in cifra_valor) = 0 AND (length(cifra_valor) - length(replace(cifra_valor, '3000', ''))) = length('3000');
-- a1.4 #22 pie_foto: tilde
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Foto tomada por: Dirección de Ecologia y Desarrollo Ambiental', 'Foto: Dirección de Ecología y Desarrollo Ambiental.') WHERE id = 22 AND position('Foto: Dirección de Ecología y Desarrollo Ambiental.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Foto tomada por: Dirección de Ecologia y Desarrollo Ambiental', ''))) = length('Foto tomada por: Dirección de Ecologia y Desarrollo Ambiental');
-- a1.5 #23 descripcion: tilde
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'para el area operativa', 'para el área operativa') WHERE id = 23 AND position('para el área operativa' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'para el area operativa', ''))) = length('para el area operativa');
-- a1.6 #23 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'polipastos, bascula, peladora. paila,', 'polipastos, báscula, peladora, paila,') WHERE id = 23 AND position('polipastos, báscula, peladora, paila,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'polipastos, bascula, peladora. paila,', ''))) = length('polipastos, bascula, peladora. paila,');
-- a1.7 #23 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'al rastro municipal, alcanzando un 50% de avance', 'al rastro municipal, con lo que se alcanzó un 50% de avance') WHERE id = 23 AND position('al rastro municipal, con lo que se alcanzó un 50% de avance' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'al rastro municipal, alcanzando un 50% de avance', ''))) = length('al rastro municipal, alcanzando un 50% de avance');
-- a1.8 #23 cifra_valor: números
UPDATE public.informe_acciones SET cifra_valor = replace(cifra_valor, '30000', '30,000') WHERE id = 23 AND position('30,000' in cifra_valor) = 0 AND (length(cifra_valor) - length(replace(cifra_valor, '30000', ''))) = length('30000');
-- a1.9 #28 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'al Presidente Municipal sus peticiones principalmente sobre: descuentos', 'al presidente municipal sus peticiones, principalmente sobre descuentos') WHERE id = 28 AND position('al presidente municipal sus peticiones, principalmente sobre descuentos' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'al Presidente Municipal sus peticiones principalmente sobre: descuentos', ''))) = length('al Presidente Municipal sus peticiones principalmente sobre: descuentos');
-- a1.10 #28 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'asusntos laborales, apoyos economicos', 'asuntos laborales, apoyos económicos') WHERE id = 28 AND position('asuntos laborales, apoyos económicos' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'asusntos laborales, apoyos economicos', ''))) = length('asusntos laborales, apoyos economicos');
-- a1.11 #28 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'agua potable,  entre', 'agua potable, entre') WHERE id = 28 AND position('agua potable, entre' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'agua potable,  entre', ''))) = length('agua potable,  entre');
-- a1.12 #65 descripcion: concordancia
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Por invitación de la secretaria de Turismo federal y estatal, Apizaco participo', 'Por invitación de las secretarías de Turismo federal y estatal, Apizaco participó') WHERE id = 65 AND position('Por invitación de las secretarías de Turismo federal y estatal, Apizaco participó' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Por invitación de la secretaria de Turismo federal y estatal, Apizaco participo', ''))) = length('Por invitación de la secretaria de Turismo federal y estatal, Apizaco participo');
-- a1.13 #65 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'FITUR (Madrid, España) el Tianguis Turístico (Acapulco Guerrero)', 'FITUR (Madrid, España), el Tianguis Turístico (Acapulco, Guerrero)') WHERE id = 65 AND position('FITUR (Madrid, España), el Tianguis Turístico (Acapulco, Guerrero)' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'FITUR (Madrid, España) el Tianguis Turístico (Acapulco Guerrero)', ''))) = length('FITUR (Madrid, España) el Tianguis Turístico (Acapulco Guerrero)');
-- a1.14 #65 descripcion: comillas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, '“Barrio Mágico” para posicionarlos', '«Barrio Mágico» para posicionarlo') WHERE id = 65 AND position('«Barrio Mágico» para posicionarlo' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, '“Barrio Mágico” para posicionarlos', ''))) = length('“Barrio Mágico” para posicionarlos');
-- a1.15 #67 descripcion: comillas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, '"Estamos hechos de agua", "Dejando huella" y "El agua y la agricultura"', '«Estamos hechos de agua», «Dejando huella» y «El agua y la agricultura»') WHERE id = 67 AND position('«Estamos hechos de agua», «Dejando huella» y «El agua y la agricultura»' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, '"Estamos hechos de agua", "Dejando huella" y "El agua y la agricultura"', ''))) = length('"Estamos hechos de agua", "Dejando huella" y "El agua y la agricultura"');
-- a1.16 #67 descripcion: comillas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, '"El sendero del agua en tu municipio"', '«El sendero del agua en tu municipio»') WHERE id = 67 AND position('«El sendero del agua en tu municipio»' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, '"El sendero del agua en tu municipio"', ''))) = length('"El sendero del agua en tu municipio"');
-- a1.17 #90 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'servicio  en la cabecera', 'servicio en la cabecera') WHERE id = 90 AND position('servicio en la cabecera' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'servicio  en la cabecera', ''))) = length('servicio  en la cabecera');
-- a1.18 #90 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en el parque vehicular, fortaleciendo la capacidad operativa', 'en el parque vehicular, con lo que se fortaleció la capacidad operativa') WHERE id = 90 AND position('en el parque vehicular, con lo que se fortaleció la capacidad operativa' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en el parque vehicular, fortaleciendo la capacidad operativa', ''))) = length('en el parque vehicular, fortaleciendo la capacidad operativa');
-- a1.19 #106 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en beneficio de15 productoras', 'en beneficio de 15 productoras') WHERE id = 106 AND position('en beneficio de 15 productoras' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en beneficio de15 productoras', ''))) = length('en beneficio de15 productoras');
-- a1.20 #111 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Entre septiembre 2025 y agosto', 'Entre septiembre de 2025 y agosto') WHERE id = 111 AND position('Entre septiembre de 2025 y agosto' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Entre septiembre 2025 y agosto', ''))) = length('Entre septiembre 2025 y agosto');
-- a1.21 #111 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'respuesta inmediata  en beneficio de los ciudadanos del Municipio de Apizaco', 'respuesta inmediata en beneficio de los ciudadanos del Municipio de Apizaco.') WHERE id = 111 AND position('respuesta inmediata en beneficio de los ciudadanos del Municipio de Apizaco.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'respuesta inmediata  en beneficio de los ciudadanos del Municipio de Apizaco', ''))) = length('respuesta inmediata  en beneficio de los ciudadanos del Municipio de Apizaco');
-- a1.22 #111 cifra_etiqueta: tilde
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, 'Ciudadania Apizaquense', 'ciudadanía apizaquense') WHERE id = 111 AND position('ciudadanía apizaquense' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, 'Ciudadania Apizaquense', ''))) = length('Ciudadania Apizaquense');
-- a1.23 #116 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Entre septiembre 2025 y agosto', 'Entre septiembre de 2025 y agosto') WHERE id = 116 AND position('Entre septiembre de 2025 y agosto' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Entre septiembre 2025 y agosto', ''))) = length('Entre septiembre 2025 y agosto');
-- a1.24 #116 cifra_etiqueta: números
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, '1019 personas atendidas', '1,019 personas atendidas') WHERE id = 116 AND position('1,019 personas atendidas' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, '1019 personas atendidas', ''))) = length('1019 personas atendidas');
-- a1.25 #116 cifra_valor: mayúsculas
UPDATE public.informe_acciones SET cifra_valor = replace(cifra_valor, '9 Campañas', '9 campañas') WHERE id = 116 AND position('9 campañas' in cifra_valor) = 0 AND (length(cifra_valor) - length(replace(cifra_valor, '9 Campañas', ''))) = length('9 Campañas');
-- a1.26 #116 lugar: mayúsculas
UPDATE public.informe_acciones SET lugar = replace(lugar, 'Cabecera Municipal', 'Cabecera municipal') WHERE id = 116 AND position('Cabecera municipal' in lugar) = 0 AND (length(lugar) - length(replace(lugar, 'Cabecera Municipal', ''))) = length('Cabecera Municipal');
-- a1.27 #113 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Recibieron orientación a presidentes de comunidad', 'Recibieron orientación presidentes de comunidad') WHERE id = 113 AND position('Recibieron orientación presidentes de comunidad' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Recibieron orientación a presidentes de comunidad', ''))) = length('Recibieron orientación a presidentes de comunidad');
-- a1.28 #44 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'en 16 de septiembre y Francisco', 'en 16 de Septiembre y Francisco') WHERE id = 44 AND position('en 16 de Septiembre y Francisco' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'en 16 de septiembre y Francisco', ''))) = length('en 16 de septiembre y Francisco');
-- a1.29 #42 cifra_etiqueta: números
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, '1er lugar estatal', '1.er lugar estatal') WHERE id = 42 AND position('1.er lugar estatal' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, '1er lugar estatal', ''))) = length('1er lugar estatal');
-- a1.31 #42 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'como Institución de Educación Superior verificadora', 'como institución de educación superior verificadora') WHERE id = 42 AND position('como institución de educación superior verificadora' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'como Institución de Educación Superior verificadora', ''))) = length('como Institución de Educación Superior verificadora');
-- a1.32 #43 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'campeonato Nacional de Taekwondo', 'Campeonato Nacional de Taekwondo') WHERE id = 43 AND position('Campeonato Nacional de Taekwondo' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'campeonato Nacional de Taekwondo', ''))) = length('campeonato Nacional de Taekwondo');
-- a1.33 #43 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Grand Prix de Para atletismo', 'Grand Prix de Paratletismo') WHERE id = 43 AND position('Grand Prix de Paratletismo' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Grand Prix de Para atletismo', ''))) = length('Grand Prix de Para atletismo');
-- a1.34 #43 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en la ciudad deportiva de alto rendimiento de Apizaco', 'en la Ciudad Deportiva de Alto Rendimiento de Apizaco') WHERE id = 43 AND position('en la Ciudad Deportiva de Alto Rendimiento de Apizaco' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en la ciudad deportiva de alto rendimiento de Apizaco', ''))) = length('en la ciudad deportiva de alto rendimiento de Apizaco');
-- a1.35 #83 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en el Parque Cuauhtémoc', 'en el parque Cuauhtémoc') WHERE id = 83 AND position('en el parque Cuauhtémoc' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en el Parque Cuauhtémoc', ''))) = length('en el Parque Cuauhtémoc');
-- a1.37 #95 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'se habilitaron puntos de red ethernet', 'se habilitaron puntos de red Ethernet') WHERE id = 95 AND position('se habilitaron puntos de red Ethernet' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'se habilitaron puntos de red ethernet', ''))) = length('se habilitaron puntos de red ethernet');
-- a1.38 #95 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'puntos de acceso inalámbrico y red ethernet', 'puntos de acceso inalámbrico y red Ethernet') WHERE id = 95 AND position('puntos de acceso inalámbrico y red Ethernet' in accion) = 0 AND (length(accion) - length(replace(accion, 'puntos de acceso inalámbrico y red ethernet', ''))) = length('puntos de acceso inalámbrico y red ethernet');
-- a1.39 #24 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Se cubrieron las 25 rutas de recolección de residuos sólidos de las 25 programadas', 'Se cubrieron las 25 rutas de recolección de residuos sólidos programadas') WHERE id = 24 AND position('Se cubrieron las 25 rutas de recolección de residuos sólidos programadas' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Se cubrieron las 25 rutas de recolección de residuos sólidos de las 25 programadas', ''))) = length('Se cubrieron las 25 rutas de recolección de residuos sólidos de las 25 programadas');
-- a1.52 #78 descripcion: números
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'aproximadamente 15 mil asistentes', 'aproximadamente 15,000 asistentes') WHERE id = 78 AND position('aproximadamente 15,000 asistentes' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'aproximadamente 15 mil asistentes', ''))) = length('aproximadamente 15 mil asistentes');
-- a1.53 #13 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'desfiles Navideño y de Feria', 'Desfile Navideño y Desfile de Feria') WHERE id = 13 AND position('Desfile Navideño y Desfile de Feria' in accion) = 0 AND (length(accion) - length(replace(accion, 'desfiles Navideño y de Feria', ''))) = length('desfiles Navideño y de Feria');
-- a1.54 #121 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'Revisiones de Control Interno a las áreas', 'Revisiones de control interno a las áreas') WHERE id = 121 AND position('Revisiones de control interno a las áreas' in accion) = 0 AND (length(accion) - length(replace(accion, 'Revisiones de Control Interno a las áreas', ''))) = length('Revisiones de Control Interno a las áreas');
-- a1.55 #62 pie_foto: puntuación
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Avance de la construcción del Edificio Administrativo CAPAMA', 'Avance de la construcción del Edificio Administrativo de CAPAMA') WHERE id = 62 AND position('Avance de la construcción del Edificio Administrativo de CAPAMA' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Avance de la construcción del Edificio Administrativo CAPAMA', ''))) = length('Avance de la construcción del Edificio Administrativo CAPAMA');
-- a1.67 #10 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'la Coordinación del Sector Agropecuario, en coordinación con', 'la Coordinación del Sector Agropecuario, junto con') WHERE id = 10 AND position('la Coordinación del Sector Agropecuario, junto con' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'la Coordinación del Sector Agropecuario, en coordinación con', ''))) = length('la Coordinación del Sector Agropecuario, en coordinación con');
-- a1.68 #125 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'La Coordinación del Sector Agropecuario, en coordinación con', 'La Coordinación del Sector Agropecuario, junto con') WHERE id = 125 AND position('La Coordinación del Sector Agropecuario, junto con' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'La Coordinación del Sector Agropecuario, en coordinación con', ''))) = length('La Coordinación del Sector Agropecuario, en coordinación con');
-- a2.0 #126 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Entrega del programa de Fortalecimiento al campo de Apizaco y sus comunidades', 'Entrega del Programa de Fortalecimiento al Campo de Apizaco y sus Comunidades.') WHERE id = 126 AND position('Entrega del Programa de Fortalecimiento al Campo de Apizaco y sus Comunidades.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Entrega del programa de Fortalecimiento al campo de Apizaco y sus comunidades', ''))) = length('Entrega del programa de Fortalecimiento al campo de Apizaco y sus comunidades');
-- a2.1 #129 pie_foto: sintaxis
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'dirigida a 50 docentes de la Técnica 53,', 'dirigida a 50 docentes de la Escuela Secundaria Técnica 53,') WHERE id = 129 AND position('dirigida a 50 docentes de la Escuela Secundaria Técnica 53,' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'dirigida a 50 docentes de la Técnica 53,', ''))) = length('dirigida a 50 docentes de la Técnica 53,');
-- a2.2 #130 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'del Gobierno municipal en Apizaco', 'del Gobierno Municipal en Apizaco') WHERE id = 130 AND position('del Gobierno Municipal en Apizaco' in accion) = 0 AND (length(accion) - length(replace(accion, 'del Gobierno municipal en Apizaco', ''))) = length('del Gobierno municipal en Apizaco');
-- a2.3 #130 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'El alcance cuenta las cuentas', 'El alcance contabiliza las cuentas') WHERE id = 130 AND position('El alcance contabiliza las cuentas' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'El alcance cuenta las cuentas', ''))) = length('El alcance cuenta las cuentas');
-- a2.4 #132 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Premiación del concurso de caballos bailadores', 'Premiación del Concurso de Caballos Bailadores.') WHERE id = 132 AND position('Premiación del Concurso de Caballos Bailadores.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Premiación del concurso de caballos bailadores', ''))) = length('Premiación del concurso de caballos bailadores');
-- a2.5 #140 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'Entrega de Especies menores', 'Entrega de especies menores') WHERE id = 140 AND position('Entrega de especies menores' in accion) = 0 AND (length(accion) - length(replace(accion, 'Entrega de Especies menores', ''))) = length('Entrega de Especies menores');
-- a2.6 #145 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'CONFLICTO POR HECHO DE TRANSITO RESUELTO MEDIANTE EL DIALOGO Y CONCILIACION POR LAS PARTES.', 'Conflicto por hecho de tránsito resuelto mediante el diálogo y la conciliación entre las partes.') WHERE id = 145 AND position('Conflicto por hecho de tránsito resuelto mediante el diálogo y la conciliación entre las partes.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'CONFLICTO POR HECHO DE TRANSITO RESUELTO MEDIANTE EL DIALOGO Y CONCILIACION POR LAS PARTES.', ''))) = length('CONFLICTO POR HECHO DE TRANSITO RESUELTO MEDIANTE EL DIALOGO Y CONCILIACION POR LAS PARTES.');
-- a2.11 #154 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'rosca de reyes', 'rosca de Reyes') WHERE id = 154 AND position('rosca de Reyes' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'rosca de reyes', ''))) = length('rosca de reyes');
-- a2.13 #160 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'en la escuela secundaria Técnica 53 Matlalcueyetl', 'en la Escuela Secundaria Técnica 53 Matlalcueyetl') WHERE id = 160 AND position('en la Escuela Secundaria Técnica 53 Matlalcueyetl' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'en la escuela secundaria Técnica 53 Matlalcueyetl', ''))) = length('en la escuela secundaria Técnica 53 Matlalcueyetl');
-- a2.14 #161 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'verificadas mediante inspecciones periódicas, la cifra refleja', 'verificadas mediante inspecciones periódicas. La cifra refleja') WHERE id = 161 AND position('verificadas mediante inspecciones periódicas. La cifra refleja' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'verificadas mediante inspecciones periódicas, la cifra refleja', ''))) = length('verificadas mediante inspecciones periódicas, la cifra refleja');
-- a2.15 #161 cifra_etiqueta: errata
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, 'Porcetaje de reducción del consumo de energía no renovable', 'porcentaje de reducción del consumo de energía no renovable') WHERE id = 161 AND position('porcentaje de reducción del consumo de energía no renovable' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, 'Porcetaje de reducción del consumo de energía no renovable', ''))) = length('Porcetaje de reducción del consumo de energía no renovable');
-- a2.16 #164 accion: sintaxis
UPDATE public.informe_acciones SET accion = replace(accion, 'para 300 niñas, niños, adolescentes a favor de', 'para 300 niñas, niños y adolescentes, a favor de') WHERE id = 164 AND position('para 300 niñas, niños y adolescentes, a favor de' in accion) = 0 AND (length(accion) - length(replace(accion, 'para 300 niñas, niños, adolescentes a favor de', ''))) = length('para 300 niñas, niños, adolescentes a favor de');
-- a2.17 #164 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'de la niñez y la adolescencia y entre septiembre y diciembre de 2026, con el apoyo', 'de la niñez y la adolescencia. Entre septiembre y diciembre de 2026, con el apoyo') WHERE id = 164 AND position('de la niñez y la adolescencia. Entre septiembre y diciembre de 2026, con el apoyo' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'de la niñez y la adolescencia y entre septiembre y diciembre de 2026, con el apoyo', ''))) = length('de la niñez y la adolescencia y entre septiembre y diciembre de 2026, con el apoyo');
-- a2.19 #167 accion: sintaxis
UPDATE public.informe_acciones SET accion = replace(accion, 'con el tema protocolos de actuación para personal docente.', 'sobre protocolos de actuación para personal docente.') WHERE id = 167 AND position('sobre protocolos de actuación para personal docente.' in accion) = 0 AND (length(accion) - length(replace(accion, 'con el tema protocolos de actuación para personal docente.', ''))) = length('con el tema protocolos de actuación para personal docente.');
-- a2.20 #167 cifra_etiqueta: errata
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, '0', 'docentes capacitados en protocolos de actuación') WHERE id = 167 AND position('docentes capacitados en protocolos de actuación' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, '0', ''))) = length('0');
-- a2.21 #167 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'en el Municipio de Apizaco.', 'en el municipio de Apizaco.') WHERE id = 167 AND position('en el municipio de Apizaco.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'en el Municipio de Apizaco.', ''))) = length('en el Municipio de Apizaco.');
-- a2.22 #167 pie_foto: sintaxis
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Plática sobre protocolos de actuación con docentes dirigida a 50 docentes', 'Plática sobre protocolos de actuación dirigida a 50 docentes') WHERE id = 167 AND position('Plática sobre protocolos de actuación dirigida a 50 docentes' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Plática sobre protocolos de actuación con docentes dirigida a 50 docentes', ''))) = length('Plática sobre protocolos de actuación con docentes dirigida a 50 docentes');
-- a2.24 #169 pie_foto: sintaxis
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Taller con el tema derechos de la niñez', 'Taller sobre derechos de la niñez') WHERE id = 169 AND position('Taller sobre derechos de la niñez' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Taller con el tema derechos de la niñez', ''))) = length('Taller con el tema derechos de la niñez');
-- a2.25 #189 cifra_etiqueta: tilde
UPDATE public.informe_acciones SET cifra_etiqueta = replace(cifra_etiqueta, 'Instalaciones municipales con energia limpia', 'instalaciones municipales con energía limpia') WHERE id = 189 AND position('instalaciones municipales con energía limpia' in cifra_etiqueta) = 0 AND (length(cifra_etiqueta) - length(replace(cifra_etiqueta, 'Instalaciones municipales con energia limpia', ''))) = length('Instalaciones municipales con energia limpia');
-- a2.26 #189 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en el municipio de Apizaco, alcanzando un total de 500', 'en el municipio de Apizaco, con un total de 500') WHERE id = 189 AND position('en el municipio de Apizaco, con un total de 500' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en el municipio de Apizaco, alcanzando un total de 500', ''))) = length('en el municipio de Apizaco, alcanzando un total de 500');
-- a2.27 #189 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en operación nocturna, contribuyendo a disminuir emisiones contaminantes y optimizar el consumo eléctrico municipal.', 'en operación nocturna. Con ello se contribuye a disminuir las emisiones contaminantes y a optimizar el consumo eléctrico municipal.') WHERE id = 189 AND position('en operación nocturna. Con ello se contribuye a disminuir las emisiones contaminantes y a optimizar el consumo eléctrico municipal.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en operación nocturna, contribuyendo a disminuir emisiones contaminantes y optimizar el consumo eléctrico municipal.', ''))) = length('en operación nocturna, contribuyendo a disminuir emisiones contaminantes y optimizar el consumo eléctrico municipal.');
-- a2.28 #190 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'En coordinación con la Coordinación de Movilidad', 'En colaboración con la Coordinación de Movilidad') WHERE id = 190 AND position('En colaboración con la Coordinación de Movilidad' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'En coordinación con la Coordinación de Movilidad', ''))) = length('En coordinación con la Coordinación de Movilidad');
-- a2.29 #199 descripcion: comillas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en el Centro Cultural La Libertad,', 'en el Centro Cultural «La Libertad»,') WHERE id = 199 AND position('en el Centro Cultural «La Libertad»,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en el Centro Cultural La Libertad,', ''))) = length('en el Centro Cultural La Libertad,');
-- a2.30 #201 descripcion: comillas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'en el Centro Cultural La Libertad,', 'en el Centro Cultural «La Libertad»,') WHERE id = 201 AND position('en el Centro Cultural «La Libertad»,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'en el Centro Cultural La Libertad,', ''))) = length('en el Centro Cultural La Libertad,');
-- a3.0 #211 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'El torneo, que reunió a 7,000 asistentes, contó con un apoyo de $30,000.00 entregado por el Presidente Municipal, preserva', 'El torneo, que reunió a 7,000 asistentes y contó con un apoyo de $30,000.00 entregado por el presidente municipal, preserva') WHERE id = 211 AND position('El torneo, que reunió a 7,000 asistentes y contó con un apoyo de $30,000.00 entregado por el presidente municipal, preserva' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'El torneo, que reunió a 7,000 asistentes, contó con un apoyo de $30,000.00 entregado por el Presidente Municipal, preserva', ''))) = length('El torneo, que reunió a 7,000 asistentes, contó con un apoyo de $30,000.00 entregado por el Presidente Municipal, preserva');
-- a3.1 #217 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'ciudadanos,  Asimismo dicha unidad en el mes de  junio de 2026, se implementa a los operativos de **Cero Tolerancia**,', 'ciudadanos. Asimismo, en junio de 2026, dicha unidad se incorporó a los operativos «Cero Tolerancia»,') WHERE id = 217 AND position('ciudadanos. Asimismo, en junio de 2026, dicha unidad se incorporó a los operativos «Cero Tolerancia»,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'ciudadanos,  Asimismo dicha unidad en el mes de  junio de 2026, se implementa a los operativos de **Cero Tolerancia**,', ''))) = length('ciudadanos,  Asimismo dicha unidad en el mes de  junio de 2026, se implementa a los operativos de **Cero Tolerancia**,');
-- a3.2 #217 descripcion: concordancia
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'el depósito inadecuados de residuos', 'el depósito inadecuado de residuos') WHERE id = 217 AND position('el depósito inadecuado de residuos' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'el depósito inadecuados de residuos', ''))) = length('el depósito inadecuados de residuos');
-- a3.3 #217 descripcion: errata
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'dañaar la salud publica', 'dañar la salud pública') WHERE id = 217 AND position('dañar la salud pública' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'dañaar la salud publica', ''))) = length('dañaar la salud publica');
-- a3.4 #217 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'mantener espacios públicos limpios, prevenir focos de infección.', 'mantener espacios públicos limpios y a prevenir focos de infección.') WHERE id = 217 AND position('mantener espacios públicos limpios y a prevenir focos de infección.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'mantener espacios públicos limpios, prevenir focos de infección.', ''))) = length('mantener espacios públicos limpios, prevenir focos de infección.');
-- a3.5 #224 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Fondo de Infraestructura Social Municipal (FISM)', 'Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM)') WHERE id = 224 AND position('Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM)' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Fondo de Infraestructura Social Municipal (FISM)', ''))) = length('Fondo de Infraestructura Social Municipal (FISM)');
-- a3.6 #225 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'y fortalecimiento del actuar policial en materia de narcóticos y narcomenudeo.', 'y Fortalecimiento del Actuar Policial en Materia de Narcóticos y Narcomenudeo.') WHERE id = 225 AND position('y Fortalecimiento del Actuar Policial en Materia de Narcóticos y Narcomenudeo.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'y fortalecimiento del actuar policial en materia de narcóticos y narcomenudeo.', ''))) = length('y fortalecimiento del actuar policial en materia de narcóticos y narcomenudeo.');
-- a3.7 #229 pie_foto: mayúsculas
UPDATE public.informe_acciones SET pie_foto = replace(pie_foto, 'Rehabilitación del espacio Público del Parque antes y después', 'Rehabilitación del espacio público del parque, antes y después.') WHERE id = 229 AND position('Rehabilitación del espacio público del parque, antes y después.' in pie_foto) = 0 AND (length(pie_foto) - length(replace(pie_foto, 'Rehabilitación del espacio Público del Parque antes y después', ''))) = length('Rehabilitación del espacio Público del Parque antes y después');
-- a3.8 #230 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Para acreditar y evaluar a través de sus exámenes de control y confianza se mandaron 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal; fueron enviados a evaluación al Centro', 'Para su acreditación mediante los exámenes de control de confianza, 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal fueron enviados a evaluación al Centro') WHERE id = 230 AND position('Para su acreditación mediante los exámenes de control de confianza, 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal fueron enviados a evaluación al Centro' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Para acreditar y evaluar a través de sus exámenes de control y confianza se mandaron 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal; fueron enviados a evaluación al Centro', ''))) = length('Para acreditar y evaluar a través de sus exámenes de control y confianza se mandaron 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal; fueron enviados a evaluación al Centro');
-- a3.10 #242 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'con 156 metros lineales de línea,', 'con 156 metros lineales,') WHERE id = 242 AND position('con 156 metros lineales,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'con 156 metros lineales de línea,', ''))) = length('con 156 metros lineales de línea,');
-- a3.11 #216 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'una expo-venta de entrada libre', 'una expoventa de entrada libre') WHERE id = 216 AND position('una expoventa de entrada libre' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'una expo-venta de entrada libre', ''))) = length('una expo-venta de entrada libre');
-- a3.12 #270 descripcion: números
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'con la 2da Regidora.', 'con la 2.ª Regidora.') WHERE id = 270 AND position('con la 2.ª Regidora.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'con la 2da Regidora.', ''))) = length('con la 2da Regidora.');
-- a4.0 #336 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'PROTECCION DE PATRIMONIO MUNICIPAL', 'Protección del patrimonio municipal') WHERE id = 336 AND position('Protección del patrimonio municipal' in accion) = 0 AND (length(accion) - length(replace(accion, 'PROTECCION DE PATRIMONIO MUNICIPAL', ''))) = length('PROTECCION DE PATRIMONIO MUNICIPAL');
-- a4.1 #336 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'SE REALIZO EN EL MES DE JULIO Y DICIEMBRE EL LEVANTAMIENTO Y ACTUALIZACION DE INVENTARIO DE BIENES MUEBLES E INMUEBLES COMO LO ESTIPULA LA LEY MUNICIPAL DEL ESTADO DE TLAXCALA Y SUS MUNICIPIOS ASI COMO EL ETQUETADO PARA IDENTIFICACION DE BIENES ADQUIRIDOS DURANTE EL EJERCICIO 2026', 'En los meses de julio y diciembre se realizaron el levantamiento y la actualización del inventario de bienes muebles e inmuebles, como lo estipula la Ley Municipal del Estado de Tlaxcala y sus Municipios, así como el etiquetado para la identificación de los bienes adquiridos durante el ejercicio 2026.') WHERE id = 336 AND position('En los meses de julio y diciembre se realizaron el levantamiento y la actualización del inventario de bienes muebles e inmuebles, como lo estipula la Ley Municipal del Estado de Tlaxcala y sus Municipios, así como el etiquetado para la identificación de los bienes adquiridos durante el ejercicio 2026.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'SE REALIZO EN EL MES DE JULIO Y DICIEMBRE EL LEVANTAMIENTO Y ACTUALIZACION DE INVENTARIO DE BIENES MUEBLES E INMUEBLES COMO LO ESTIPULA LA LEY MUNICIPAL DEL ESTADO DE TLAXCALA Y SUS MUNICIPIOS ASI COMO EL ETQUETADO PARA IDENTIFICACION DE BIENES ADQUIRIDOS DURANTE EL EJERCICIO 2026', ''))) = length('SE REALIZO EN EL MES DE JULIO Y DICIEMBRE EL LEVANTAMIENTO Y ACTUALIZACION DE INVENTARIO DE BIENES MUEBLES E INMUEBLES COMO LO ESTIPULA LA LEY MUNICIPAL DEL ESTADO DE TLAXCALA Y SUS MUNICIPIOS ASI COMO EL ETQUETADO PARA IDENTIFICACION DE BIENES ADQUIRIDOS DURANTE EL EJERCICIO 2026');
-- a4.2 #342 descripcion: tilde
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'ante la Secretaria de Movilidad', 'ante la Secretaría de Movilidad') WHERE id = 342 AND position('ante la Secretaría de Movilidad' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'ante la Secretaria de Movilidad', ''))) = length('ante la Secretaria de Movilidad');
-- a4.3 #342 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'Estado de Tlaxcala el trámite de placas', 'Estado de Tlaxcala para el trámite de placas') WHERE id = 342 AND position('Estado de Tlaxcala para el trámite de placas' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'Estado de Tlaxcala el trámite de placas', ''))) = length('Estado de Tlaxcala el trámite de placas');
-- a4.4 #342 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'disposiciones legales aplicables para su circulación', 'disposiciones legales aplicables para su circulación.') WHERE id = 342 AND position('disposiciones legales aplicables para su circulación.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'disposiciones legales aplicables para su circulación', ''))) = length('disposiciones legales aplicables para su circulación');
-- a4.5 #351 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'desincorporación de bienes muebles', 'Desincorporación de bienes muebles') WHERE id = 351 AND position('Desincorporación de bienes muebles' in accion) = 0 AND (length(accion) - length(replace(accion, 'desincorporación de bienes muebles', ''))) = length('desincorporación de bienes muebles');
-- a4.6 #351 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'se presentó y se aprobó', 'Se presentó y se aprobó') WHERE id = 351 AND position('Se presentó y se aprobó' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'se presentó y se aprobó', ''))) = length('se presentó y se aprobó');
-- a4.7 #351 descripcion: puntuación
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'diferentes áreas administrativas', 'diferentes áreas administrativas.') WHERE id = 351 AND position('diferentes áreas administrativas.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'diferentes áreas administrativas', ''))) = length('diferentes áreas administrativas');
-- a4.8 #353 accion: tilde
UPDATE public.informe_acciones SET accion = replace(accion, 'revision de cuenta publica', 'Revisión de la cuenta pública') WHERE id = 353 AND position('Revisión de la cuenta pública' in accion) = 0 AND (length(accion) - length(replace(accion, 'revision de cuenta publica', ''))) = length('revision de cuenta publica');
-- a4.9 #353 descripcion: tilde
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'se analizó, reviso y valido cuenta', 'Se analizó, revisó y validó la cuenta') WHERE id = 353 AND position('Se analizó, revisó y validó la cuenta' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'se analizó, reviso y valido cuenta', ''))) = length('se analizó, reviso y valido cuenta');
-- a4.10 #353 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'pública firmando y sellando bajo salvedad de los tres primeros trimestres', 'pública de los tres primeros trimestres, que se firmó y selló con salvedad.') WHERE id = 353 AND position('pública de los tres primeros trimestres, que se firmó y selló con salvedad.' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'pública firmando y sellando bajo salvedad de los tres primeros trimestres', ''))) = length('pública firmando y sellando bajo salvedad de los tres primeros trimestres');
-- a4.12 #329 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada', 'de los alumnos participantes en la convocatoria «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada') WHERE id = 329 AND position('de los alumnos participantes en la convocatoria «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada', ''))) = length('de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada');
-- a4.13 #332 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'con 130 metros lineales de línea,', 'con 130 metros lineales,') WHERE id = 332 AND position('con 130 metros lineales,' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'con 130 metros lineales de línea,', ''))) = length('con 130 metros lineales de línea,');
-- a4.14 #346 descripcion: sintaxis
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'se comprobó que cumplan con', 'se comprobó que cumplieran con') WHERE id = 346 AND position('se comprobó que cumplieran con' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'se comprobó que cumplan con', ''))) = length('se comprobó que cumplan con');
-- a4.15 #318 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'por el día de la concientización del autismo', 'por el Día Mundial de Concienciación sobre el Autismo') WHERE id = 318 AND position('por el Día Mundial de Concienciación sobre el Autismo' in accion) = 0 AND (length(accion) - length(replace(accion, 'por el día de la concientización del autismo', ''))) = length('por el día de la concientización del autismo');
-- a4.16 #318 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'del día de la concientización del autismo', 'del Día Mundial de Concienciación sobre el Autismo') WHERE id = 318 AND position('del Día Mundial de Concienciación sobre el Autismo' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'del día de la concientización del autismo', ''))) = length('del día de la concientización del autismo');
-- a4.18 #343 descripcion: otro
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'USAER No. 41', 'USAER núm. 41') WHERE id = 343 AND position('USAER núm. 41' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'USAER No. 41', ''))) = length('USAER No. 41');
-- a4.19 #344 accion: mayúsculas
UPDATE public.informe_acciones SET accion = replace(accion, 'en la Privada Linda Vista,', 'en la privada Linda Vista,') WHERE id = 344 AND position('en la privada Linda Vista,' in accion) = 0 AND (length(accion) - length(replace(accion, 'en la Privada Linda Vista,', ''))) = length('en la Privada Linda Vista,');
-- a4.20 #344 descripcion: mayúsculas
UPDATE public.informe_acciones SET descripcion = replace(descripcion, 'vecinos de la Privada Linda Vista', 'vecinos de la privada Linda Vista') WHERE id = 344 AND position('vecinos de la privada Linda Vista' in descripcion) = 0 AND (length(descripcion) - length(replace(descripcion, 'vecinos de la Privada Linda Vista', ''))) = length('vecinos de la Privada Linda Vista');
-- a4.21 #344 cabildo_titulo: mayúsculas
UPDATE public.informe_acciones SET cabildo_titulo = replace(cabildo_titulo, 'en la Privada Linda Vista', 'en la privada Linda Vista') WHERE id = 344 AND position('en la privada Linda Vista' in cabildo_titulo) = 0 AND (length(cabildo_titulo) - length(replace(cabildo_titulo, 'en la Privada Linda Vista', ''))) = length('en la Privada Linda Vista');
-- os.0 #42 diagrama.pct: números
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, '1er lugar', '1.er lugar')::jsonb WHERE id = 42 AND position('1.er lugar' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, '1er lugar', ''))) = length('1er lugar');
-- os.2 #122 diagrama.nota: mayúsculas
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, 'El Fin, el Propósito y una actividad', 'El fin, el propósito y una actividad')::jsonb WHERE id = 122 AND position('El fin, el propósito y una actividad' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, 'El Fin, el Propósito y una actividad', ''))) = length('El Fin, el Propósito y una actividad');
-- os.4 #13 diagrama.pasos[1].t: sintaxis
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, 'Concurso de Catrinas de Día de Muertos', 'Concurso de Catrinas del Día de Muertos')::jsonb WHERE id = 13 AND position('Concurso de Catrinas del Día de Muertos' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, 'Concurso de Catrinas de Día de Muertos', ''))) = length('Concurso de Catrinas de Día de Muertos');
-- os.6 #43 diagrama.centro_sub: otro
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, 'stands', 'estands')::jsonb WHERE id = 43 AND position('estands' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, 'stands', ''))) = length('stands');
-- os.7 #43 diagrama.sub: otro
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, 'stand turístico', 'estand turístico')::jsonb WHERE id = 43 AND position('estand turístico' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, 'stand turístico', ''))) = length('stand turístico');
-- os.8 #200 diagrama.titulo: mayúsculas
UPDATE public.informe_acciones SET diagrama = replace(diagrama::text, 'Por un Apizaco más Verde', 'Por un Apizaco más verde')::jsonb WHERE id = 200 AND position('Por un Apizaco más verde' in diagrama::text) = 0 AND (length(diagrama::text) - length(replace(diagrama::text, 'Por un Apizaco más Verde', ''))) = length('Por un Apizaco más Verde');
-- os.9 #7 entradilla: puntuación
UPDATE public.informe_ejes_texto SET entradilla = replace(entradilla, 'La igualdad se construye desde la institución, protege a las mujeres', 'La igualdad se construye desde la institución: protege a las mujeres') WHERE id = 7 AND position('La igualdad se construye desde la institución: protege a las mujeres' in entradilla) = 0 AND (length(entradilla) - length(replace(entradilla, 'La igualdad se construye desde la institución, protege a las mujeres', ''))) = length('La igualdad se construye desde la institución, protege a las mujeres');
-- os.11 #6 cierre: sintaxis
UPDATE public.informe_ejes_texto SET cierre = replace(cierre, 'y programas de educación ambiental', 'y la impartición de programas de educación ambiental') WHERE id = 6 AND position('y la impartición de programas de educación ambiental' in cierre) = 0 AND (length(cierre) - length(replace(cierre, 'y programas de educación ambiental', ''))) = length('y programas de educación ambiental');
-- os.12 #9 destacado_texto: otro
UPDATE public.informe_cabildo_fichas SET destacado_texto = replace(destacado_texto, 'que firmó y selló bajo salvedad', 'que firmó y selló con salvedades') WHERE id = 9 AND position('que firmó y selló con salvedades' in destacado_texto) = 0 AND (length(destacado_texto) - length(replace(destacado_texto, 'que firmó y selló bajo salvedad', ''))) = length('que firmó y selló bajo salvedad');
-- os.13 #1 destacado_texto: otro
UPDATE public.informe_cabildo_fichas SET destacado_texto = replace(destacado_texto, 'que había sufrido una quemadura', 'que se había quemado') WHERE id = 1 AND position('que se había quemado' in destacado_texto) = 0 AND (length(destacado_texto) - length(replace(destacado_texto, 'que había sufrido una quemadura', ''))) = length('que había sufrido una quemadura');
-- os.14 #3 destacado_titulo: puntuación
UPDATE public.informe_cabildo_fichas SET destacado_titulo = replace(destacado_titulo, 'Prolongación 16 de Septiembre, rehabilitada con adoquín', 'Prolongación 16 de Septiembre rehabilitada con adoquín') WHERE id = 3 AND position('Prolongación 16 de Septiembre rehabilitada con adoquín' in destacado_titulo) = 0 AND (length(destacado_titulo) - length(replace(destacado_titulo, 'Prolongación 16 de Septiembre, rehabilitada con adoquín', ''))) = length('Prolongación 16 de Septiembre, rehabilitada con adoquín');
-- os.15 #6 destacado_texto: sintaxis
UPDATE public.informe_cabildo_fichas SET destacado_texto = replace(destacado_texto, 'En cumplimiento, se realizó', 'En cumplimiento de ese acuerdo, se realizó') WHERE id = 6 AND position('En cumplimiento de ese acuerdo, se realizó' in destacado_texto) = 0 AND (length(destacado_texto) - length(replace(destacado_texto, 'En cumplimiento, se realizó', ''))) = length('En cumplimiento, se realizó');

-- Comprobación: debe salir vacío (todo aplicado)
SELECT * FROM (
SELECT 'a1.0' k, 22 id, position('estándares evaluados. Se dará seguimiento' in descripcion) > 0 AS nuevo_presente, position('estándares evaluados, se dará seguimiento' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 22
UNION ALL
SELECT 'a1.1' k, 22 id, position('programada con 3,000 ejemplares integrados al inventario arbóreo municipal, y se aseguró mediante' in descripcion) > 0 AS nuevo_presente, position('programada con 3,000 ejemplares integrados al inventario arbóreo municipal, asegurando mediante' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 22
UNION ALL
SELECT 'a1.2' k, 22 id, position('árboles sobrevivientes al primer año de reforestación' in cifra_etiqueta) > 0 AS nuevo_presente, position('Arboles sobrevivientes al primer año de reforestacion' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 22
UNION ALL
SELECT 'a1.3' k, 22 id, position('3,000' in cifra_valor) > 0 AS nuevo_presente, position('3000' in cifra_valor) > 0 AS original_presente FROM public.informe_acciones WHERE id = 22
UNION ALL
SELECT 'a1.4' k, 22 id, position('Foto: Dirección de Ecología y Desarrollo Ambiental.' in pie_foto) > 0 AS nuevo_presente, position('Foto tomada por: Dirección de Ecologia y Desarrollo Ambiental' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 22
UNION ALL
SELECT 'a1.5' k, 23 id, position('para el área operativa' in descripcion) > 0 AS nuevo_presente, position('para el area operativa' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 23
UNION ALL
SELECT 'a1.6' k, 23 id, position('polipastos, báscula, peladora, paila,' in descripcion) > 0 AS nuevo_presente, position('polipastos, bascula, peladora. paila,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 23
UNION ALL
SELECT 'a1.7' k, 23 id, position('al rastro municipal, con lo que se alcanzó un 50% de avance' in descripcion) > 0 AS nuevo_presente, position('al rastro municipal, alcanzando un 50% de avance' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 23
UNION ALL
SELECT 'a1.8' k, 23 id, position('30,000' in cifra_valor) > 0 AS nuevo_presente, position('30000' in cifra_valor) > 0 AS original_presente FROM public.informe_acciones WHERE id = 23
UNION ALL
SELECT 'a1.9' k, 28 id, position('al presidente municipal sus peticiones, principalmente sobre descuentos' in descripcion) > 0 AS nuevo_presente, position('al Presidente Municipal sus peticiones principalmente sobre: descuentos' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 28
UNION ALL
SELECT 'a1.10' k, 28 id, position('asuntos laborales, apoyos económicos' in descripcion) > 0 AS nuevo_presente, position('asusntos laborales, apoyos economicos' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 28
UNION ALL
SELECT 'a1.11' k, 28 id, position('agua potable, entre' in descripcion) > 0 AS nuevo_presente, position('agua potable,  entre' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 28
UNION ALL
SELECT 'a1.12' k, 65 id, position('Por invitación de las secretarías de Turismo federal y estatal, Apizaco participó' in descripcion) > 0 AS nuevo_presente, position('Por invitación de la secretaria de Turismo federal y estatal, Apizaco participo' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 65
UNION ALL
SELECT 'a1.13' k, 65 id, position('FITUR (Madrid, España), el Tianguis Turístico (Acapulco, Guerrero)' in descripcion) > 0 AS nuevo_presente, position('FITUR (Madrid, España) el Tianguis Turístico (Acapulco Guerrero)' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 65
UNION ALL
SELECT 'a1.14' k, 65 id, position('«Barrio Mágico» para posicionarlo' in descripcion) > 0 AS nuevo_presente, position('“Barrio Mágico” para posicionarlos' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 65
UNION ALL
SELECT 'a1.15' k, 67 id, position('«Estamos hechos de agua», «Dejando huella» y «El agua y la agricultura»' in descripcion) > 0 AS nuevo_presente, position('"Estamos hechos de agua", "Dejando huella" y "El agua y la agricultura"' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 67
UNION ALL
SELECT 'a1.16' k, 67 id, position('«El sendero del agua en tu municipio»' in descripcion) > 0 AS nuevo_presente, position('"El sendero del agua en tu municipio"' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 67
UNION ALL
SELECT 'a1.17' k, 90 id, position('servicio en la cabecera' in descripcion) > 0 AS nuevo_presente, position('servicio  en la cabecera' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 90
UNION ALL
SELECT 'a1.18' k, 90 id, position('en el parque vehicular, con lo que se fortaleció la capacidad operativa' in descripcion) > 0 AS nuevo_presente, position('en el parque vehicular, fortaleciendo la capacidad operativa' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 90
UNION ALL
SELECT 'a1.19' k, 106 id, position('en beneficio de 15 productoras' in descripcion) > 0 AS nuevo_presente, position('en beneficio de15 productoras' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 106
UNION ALL
SELECT 'a1.20' k, 111 id, position('Entre septiembre de 2025 y agosto' in descripcion) > 0 AS nuevo_presente, position('Entre septiembre 2025 y agosto' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 111
UNION ALL
SELECT 'a1.21' k, 111 id, position('respuesta inmediata en beneficio de los ciudadanos del Municipio de Apizaco.' in descripcion) > 0 AS nuevo_presente, position('respuesta inmediata  en beneficio de los ciudadanos del Municipio de Apizaco' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 111
UNION ALL
SELECT 'a1.22' k, 111 id, position('ciudadanía apizaquense' in cifra_etiqueta) > 0 AS nuevo_presente, position('Ciudadania Apizaquense' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 111
UNION ALL
SELECT 'a1.23' k, 116 id, position('Entre septiembre de 2025 y agosto' in descripcion) > 0 AS nuevo_presente, position('Entre septiembre 2025 y agosto' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 116
UNION ALL
SELECT 'a1.24' k, 116 id, position('1,019 personas atendidas' in cifra_etiqueta) > 0 AS nuevo_presente, position('1019 personas atendidas' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 116
UNION ALL
SELECT 'a1.25' k, 116 id, position('9 campañas' in cifra_valor) > 0 AS nuevo_presente, position('9 Campañas' in cifra_valor) > 0 AS original_presente FROM public.informe_acciones WHERE id = 116
UNION ALL
SELECT 'a1.26' k, 116 id, position('Cabecera municipal' in lugar) > 0 AS nuevo_presente, position('Cabecera Municipal' in lugar) > 0 AS original_presente FROM public.informe_acciones WHERE id = 116
UNION ALL
SELECT 'a1.27' k, 113 id, position('Recibieron orientación presidentes de comunidad' in descripcion) > 0 AS nuevo_presente, position('Recibieron orientación a presidentes de comunidad' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 113
UNION ALL
SELECT 'a1.28' k, 44 id, position('en 16 de Septiembre y Francisco' in pie_foto) > 0 AS nuevo_presente, position('en 16 de septiembre y Francisco' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 44
UNION ALL
SELECT 'a1.29' k, 42 id, position('1.er lugar estatal' in cifra_etiqueta) > 0 AS nuevo_presente, position('1er lugar estatal' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 42
UNION ALL
SELECT 'a1.31' k, 42 id, position('como institución de educación superior verificadora' in descripcion) > 0 AS nuevo_presente, position('como Institución de Educación Superior verificadora' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 42
UNION ALL
SELECT 'a1.32' k, 43 id, position('Campeonato Nacional de Taekwondo' in descripcion) > 0 AS nuevo_presente, position('campeonato Nacional de Taekwondo' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 43
UNION ALL
SELECT 'a1.33' k, 43 id, position('Grand Prix de Paratletismo' in descripcion) > 0 AS nuevo_presente, position('Grand Prix de Para atletismo' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 43
UNION ALL
SELECT 'a1.34' k, 43 id, position('en la Ciudad Deportiva de Alto Rendimiento de Apizaco' in descripcion) > 0 AS nuevo_presente, position('en la ciudad deportiva de alto rendimiento de Apizaco' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 43
UNION ALL
SELECT 'a1.35' k, 83 id, position('en el parque Cuauhtémoc' in descripcion) > 0 AS nuevo_presente, position('en el Parque Cuauhtémoc' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 83
UNION ALL
SELECT 'a1.37' k, 95 id, position('se habilitaron puntos de red Ethernet' in descripcion) > 0 AS nuevo_presente, position('se habilitaron puntos de red ethernet' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 95
UNION ALL
SELECT 'a1.38' k, 95 id, position('puntos de acceso inalámbrico y red Ethernet' in accion) > 0 AS nuevo_presente, position('puntos de acceso inalámbrico y red ethernet' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 95
UNION ALL
SELECT 'a1.39' k, 24 id, position('Se cubrieron las 25 rutas de recolección de residuos sólidos programadas' in descripcion) > 0 AS nuevo_presente, position('Se cubrieron las 25 rutas de recolección de residuos sólidos de las 25 programadas' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 24
UNION ALL
SELECT 'a1.52' k, 78 id, position('aproximadamente 15,000 asistentes' in descripcion) > 0 AS nuevo_presente, position('aproximadamente 15 mil asistentes' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 78
UNION ALL
SELECT 'a1.53' k, 13 id, position('Desfile Navideño y Desfile de Feria' in accion) > 0 AS nuevo_presente, position('desfiles Navideño y de Feria' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 13
UNION ALL
SELECT 'a1.54' k, 121 id, position('Revisiones de control interno a las áreas' in accion) > 0 AS nuevo_presente, position('Revisiones de Control Interno a las áreas' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 121
UNION ALL
SELECT 'a1.55' k, 62 id, position('Avance de la construcción del Edificio Administrativo de CAPAMA' in pie_foto) > 0 AS nuevo_presente, position('Avance de la construcción del Edificio Administrativo CAPAMA' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 62
UNION ALL
SELECT 'a1.67' k, 10 id, position('la Coordinación del Sector Agropecuario, junto con' in descripcion) > 0 AS nuevo_presente, position('la Coordinación del Sector Agropecuario, en coordinación con' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 10
UNION ALL
SELECT 'a1.68' k, 125 id, position('La Coordinación del Sector Agropecuario, junto con' in descripcion) > 0 AS nuevo_presente, position('La Coordinación del Sector Agropecuario, en coordinación con' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 125
UNION ALL
SELECT 'a2.0' k, 126 id, position('Entrega del Programa de Fortalecimiento al Campo de Apizaco y sus Comunidades.' in pie_foto) > 0 AS nuevo_presente, position('Entrega del programa de Fortalecimiento al campo de Apizaco y sus comunidades' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 126
UNION ALL
SELECT 'a2.1' k, 129 id, position('dirigida a 50 docentes de la Escuela Secundaria Técnica 53,' in pie_foto) > 0 AS nuevo_presente, position('dirigida a 50 docentes de la Técnica 53,' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 129
UNION ALL
SELECT 'a2.2' k, 130 id, position('del Gobierno Municipal en Apizaco' in accion) > 0 AS nuevo_presente, position('del Gobierno municipal en Apizaco' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 130
UNION ALL
SELECT 'a2.3' k, 130 id, position('El alcance contabiliza las cuentas' in descripcion) > 0 AS nuevo_presente, position('El alcance cuenta las cuentas' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 130
UNION ALL
SELECT 'a2.4' k, 132 id, position('Premiación del Concurso de Caballos Bailadores.' in pie_foto) > 0 AS nuevo_presente, position('Premiación del concurso de caballos bailadores' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 132
UNION ALL
SELECT 'a2.5' k, 140 id, position('Entrega de especies menores' in accion) > 0 AS nuevo_presente, position('Entrega de Especies menores' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 140
UNION ALL
SELECT 'a2.6' k, 145 id, position('Conflicto por hecho de tránsito resuelto mediante el diálogo y la conciliación entre las partes.' in pie_foto) > 0 AS nuevo_presente, position('CONFLICTO POR HECHO DE TRANSITO RESUELTO MEDIANTE EL DIALOGO Y CONCILIACION POR LAS PARTES.' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 145
UNION ALL
SELECT 'a2.11' k, 154 id, position('rosca de Reyes' in descripcion) > 0 AS nuevo_presente, position('rosca de reyes' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 154
UNION ALL
SELECT 'a2.13' k, 160 id, position('en la Escuela Secundaria Técnica 53 Matlalcueyetl' in pie_foto) > 0 AS nuevo_presente, position('en la escuela secundaria Técnica 53 Matlalcueyetl' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 160
UNION ALL
SELECT 'a2.14' k, 161 id, position('verificadas mediante inspecciones periódicas. La cifra refleja' in descripcion) > 0 AS nuevo_presente, position('verificadas mediante inspecciones periódicas, la cifra refleja' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 161
UNION ALL
SELECT 'a2.15' k, 161 id, position('porcentaje de reducción del consumo de energía no renovable' in cifra_etiqueta) > 0 AS nuevo_presente, position('Porcetaje de reducción del consumo de energía no renovable' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 161
UNION ALL
SELECT 'a2.16' k, 164 id, position('para 300 niñas, niños y adolescentes, a favor de' in accion) > 0 AS nuevo_presente, position('para 300 niñas, niños, adolescentes a favor de' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 164
UNION ALL
SELECT 'a2.17' k, 164 id, position('de la niñez y la adolescencia. Entre septiembre y diciembre de 2026, con el apoyo' in descripcion) > 0 AS nuevo_presente, position('de la niñez y la adolescencia y entre septiembre y diciembre de 2026, con el apoyo' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 164
UNION ALL
SELECT 'a2.19' k, 167 id, position('sobre protocolos de actuación para personal docente.' in accion) > 0 AS nuevo_presente, position('con el tema protocolos de actuación para personal docente.' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 167
UNION ALL
SELECT 'a2.20' k, 167 id, position('docentes capacitados en protocolos de actuación' in cifra_etiqueta) > 0 AS nuevo_presente, position('0' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 167
UNION ALL
SELECT 'a2.21' k, 167 id, position('en el municipio de Apizaco.' in pie_foto) > 0 AS nuevo_presente, position('en el Municipio de Apizaco.' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 167
UNION ALL
SELECT 'a2.22' k, 167 id, position('Plática sobre protocolos de actuación dirigida a 50 docentes' in pie_foto) > 0 AS nuevo_presente, position('Plática sobre protocolos de actuación con docentes dirigida a 50 docentes' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 167
UNION ALL
SELECT 'a2.24' k, 169 id, position('Taller sobre derechos de la niñez' in pie_foto) > 0 AS nuevo_presente, position('Taller con el tema derechos de la niñez' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 169
UNION ALL
SELECT 'a2.25' k, 189 id, position('instalaciones municipales con energía limpia' in cifra_etiqueta) > 0 AS nuevo_presente, position('Instalaciones municipales con energia limpia' in cifra_etiqueta) > 0 AS original_presente FROM public.informe_acciones WHERE id = 189
UNION ALL
SELECT 'a2.26' k, 189 id, position('en el municipio de Apizaco, con un total de 500' in descripcion) > 0 AS nuevo_presente, position('en el municipio de Apizaco, alcanzando un total de 500' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 189
UNION ALL
SELECT 'a2.27' k, 189 id, position('en operación nocturna. Con ello se contribuye a disminuir las emisiones contaminantes y a optimizar el consumo eléctrico municipal.' in descripcion) > 0 AS nuevo_presente, position('en operación nocturna, contribuyendo a disminuir emisiones contaminantes y optimizar el consumo eléctrico municipal.' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 189
UNION ALL
SELECT 'a2.28' k, 190 id, position('En colaboración con la Coordinación de Movilidad' in descripcion) > 0 AS nuevo_presente, position('En coordinación con la Coordinación de Movilidad' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 190
UNION ALL
SELECT 'a2.29' k, 199 id, position('en el Centro Cultural «La Libertad»,' in descripcion) > 0 AS nuevo_presente, position('en el Centro Cultural La Libertad,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 199
UNION ALL
SELECT 'a2.30' k, 201 id, position('en el Centro Cultural «La Libertad»,' in descripcion) > 0 AS nuevo_presente, position('en el Centro Cultural La Libertad,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 201
UNION ALL
SELECT 'a3.0' k, 211 id, position('El torneo, que reunió a 7,000 asistentes y contó con un apoyo de $30,000.00 entregado por el presidente municipal, preserva' in descripcion) > 0 AS nuevo_presente, position('El torneo, que reunió a 7,000 asistentes, contó con un apoyo de $30,000.00 entregado por el Presidente Municipal, preserva' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 211
UNION ALL
SELECT 'a3.1' k, 217 id, position('ciudadanos. Asimismo, en junio de 2026, dicha unidad se incorporó a los operativos «Cero Tolerancia»,' in descripcion) > 0 AS nuevo_presente, position('ciudadanos,  Asimismo dicha unidad en el mes de  junio de 2026, se implementa a los operativos de **Cero Tolerancia**,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 217
UNION ALL
SELECT 'a3.2' k, 217 id, position('el depósito inadecuado de residuos' in descripcion) > 0 AS nuevo_presente, position('el depósito inadecuados de residuos' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 217
UNION ALL
SELECT 'a3.3' k, 217 id, position('dañar la salud pública' in descripcion) > 0 AS nuevo_presente, position('dañaar la salud publica' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 217
UNION ALL
SELECT 'a3.4' k, 217 id, position('mantener espacios públicos limpios y a prevenir focos de infección.' in descripcion) > 0 AS nuevo_presente, position('mantener espacios públicos limpios, prevenir focos de infección.' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 217
UNION ALL
SELECT 'a3.5' k, 224 id, position('Fondo de Aportaciones para la Infraestructura Social Municipal (FAISM)' in descripcion) > 0 AS nuevo_presente, position('Fondo de Infraestructura Social Municipal (FISM)' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 224
UNION ALL
SELECT 'a3.6' k, 225 id, position('y Fortalecimiento del Actuar Policial en Materia de Narcóticos y Narcomenudeo.' in descripcion) > 0 AS nuevo_presente, position('y fortalecimiento del actuar policial en materia de narcóticos y narcomenudeo.' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 225
UNION ALL
SELECT 'a3.7' k, 229 id, position('Rehabilitación del espacio público del parque, antes y después.' in pie_foto) > 0 AS nuevo_presente, position('Rehabilitación del espacio Público del Parque antes y después' in pie_foto) > 0 AS original_presente FROM public.informe_acciones WHERE id = 229
UNION ALL
SELECT 'a3.8' k, 230 id, position('Para su acreditación mediante los exámenes de control de confianza, 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal fueron enviados a evaluación al Centro' in descripcion) > 0 AS nuevo_presente, position('Para acreditar y evaluar a través de sus exámenes de control y confianza se mandaron 32 elementos de nuevo ingreso y 28 elementos en estado de permanencia de la policía municipal; fueron enviados a evaluación al Centro' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 230
UNION ALL
SELECT 'a3.10' k, 242 id, position('con 156 metros lineales,' in descripcion) > 0 AS nuevo_presente, position('con 156 metros lineales de línea,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 242
UNION ALL
SELECT 'a3.11' k, 216 id, position('una expoventa de entrada libre' in descripcion) > 0 AS nuevo_presente, position('una expo-venta de entrada libre' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 216
UNION ALL
SELECT 'a3.12' k, 270 id, position('con la 2.ª Regidora.' in descripcion) > 0 AS nuevo_presente, position('con la 2da Regidora.' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 270
UNION ALL
SELECT 'a4.0' k, 336 id, position('Protección del patrimonio municipal' in accion) > 0 AS nuevo_presente, position('PROTECCION DE PATRIMONIO MUNICIPAL' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 336
UNION ALL
SELECT 'a4.1' k, 336 id, position('En los meses de julio y diciembre se realizaron el levantamiento y la actualización del inventario de bienes muebles e inmuebles, como lo estipula la Ley Municipal del Estado de Tlaxcala y sus Municipios, así como el etiquetado para la identificación de los bienes adquiridos durante el ejercicio 2026.' in descripcion) > 0 AS nuevo_presente, position('SE REALIZO EN EL MES DE JULIO Y DICIEMBRE EL LEVANTAMIENTO Y ACTUALIZACION DE INVENTARIO DE BIENES MUEBLES E INMUEBLES COMO LO ESTIPULA LA LEY MUNICIPAL DEL ESTADO DE TLAXCALA Y SUS MUNICIPIOS ASI COMO EL ETQUETADO PARA IDENTIFICACION DE BIENES ADQUIRIDOS DURANTE EL EJERCICIO 2026' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 336
UNION ALL
SELECT 'a4.2' k, 342 id, position('ante la Secretaría de Movilidad' in descripcion) > 0 AS nuevo_presente, position('ante la Secretaria de Movilidad' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 342
UNION ALL
SELECT 'a4.3' k, 342 id, position('Estado de Tlaxcala para el trámite de placas' in descripcion) > 0 AS nuevo_presente, position('Estado de Tlaxcala el trámite de placas' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 342
UNION ALL
SELECT 'a4.4' k, 342 id, position('disposiciones legales aplicables para su circulación.' in descripcion) > 0 AS nuevo_presente, position('disposiciones legales aplicables para su circulación' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 342
UNION ALL
SELECT 'a4.5' k, 351 id, position('Desincorporación de bienes muebles' in accion) > 0 AS nuevo_presente, position('desincorporación de bienes muebles' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 351
UNION ALL
SELECT 'a4.6' k, 351 id, position('Se presentó y se aprobó' in descripcion) > 0 AS nuevo_presente, position('se presentó y se aprobó' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 351
UNION ALL
SELECT 'a4.7' k, 351 id, position('diferentes áreas administrativas.' in descripcion) > 0 AS nuevo_presente, position('diferentes áreas administrativas' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 351
UNION ALL
SELECT 'a4.8' k, 353 id, position('Revisión de la cuenta pública' in accion) > 0 AS nuevo_presente, position('revision de cuenta publica' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 353
UNION ALL
SELECT 'a4.9' k, 353 id, position('Se analizó, revisó y validó la cuenta' in descripcion) > 0 AS nuevo_presente, position('se analizó, reviso y valido cuenta' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 353
UNION ALL
SELECT 'a4.10' k, 353 id, position('pública de los tres primeros trimestres, que se firmó y selló con salvedad.' in descripcion) > 0 AS nuevo_presente, position('pública firmando y sellando bajo salvedad de los tres primeros trimestres' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 353
UNION ALL
SELECT 'a4.12' k, 329 id, position('de los alumnos participantes en la convocatoria «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada' in descripcion) > 0 AS nuevo_presente, position('de los alumnos participantes en «Alumnos destacados: reconociendo tu esfuerzo, ciclo 2025-2026», derivada' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 329
UNION ALL
SELECT 'a4.13' k, 332 id, position('con 130 metros lineales,' in descripcion) > 0 AS nuevo_presente, position('con 130 metros lineales de línea,' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 332
UNION ALL
SELECT 'a4.14' k, 346 id, position('se comprobó que cumplieran con' in descripcion) > 0 AS nuevo_presente, position('se comprobó que cumplan con' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 346
UNION ALL
SELECT 'a4.15' k, 318 id, position('por el Día Mundial de Concienciación sobre el Autismo' in accion) > 0 AS nuevo_presente, position('por el día de la concientización del autismo' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 318
UNION ALL
SELECT 'a4.16' k, 318 id, position('del Día Mundial de Concienciación sobre el Autismo' in descripcion) > 0 AS nuevo_presente, position('del día de la concientización del autismo' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 318
UNION ALL
SELECT 'a4.18' k, 343 id, position('USAER núm. 41' in descripcion) > 0 AS nuevo_presente, position('USAER No. 41' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 343
UNION ALL
SELECT 'a4.19' k, 344 id, position('en la privada Linda Vista,' in accion) > 0 AS nuevo_presente, position('en la Privada Linda Vista,' in accion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 344
UNION ALL
SELECT 'a4.20' k, 344 id, position('vecinos de la privada Linda Vista' in descripcion) > 0 AS nuevo_presente, position('vecinos de la Privada Linda Vista' in descripcion) > 0 AS original_presente FROM public.informe_acciones WHERE id = 344
UNION ALL
SELECT 'a4.21' k, 344 id, position('en la privada Linda Vista' in cabildo_titulo) > 0 AS nuevo_presente, position('en la Privada Linda Vista' in cabildo_titulo) > 0 AS original_presente FROM public.informe_acciones WHERE id = 344
UNION ALL
SELECT 'os.0' k, 42 id, position('1.er lugar' in diagrama::text) > 0 AS nuevo_presente, position('1er lugar' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 42
UNION ALL
SELECT 'os.2' k, 122 id, position('El fin, el propósito y una actividad' in diagrama::text) > 0 AS nuevo_presente, position('El Fin, el Propósito y una actividad' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 122
UNION ALL
SELECT 'os.4' k, 13 id, position('Concurso de Catrinas del Día de Muertos' in diagrama::text) > 0 AS nuevo_presente, position('Concurso de Catrinas de Día de Muertos' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 13
UNION ALL
SELECT 'os.6' k, 43 id, position('estands' in diagrama::text) > 0 AS nuevo_presente, position('stands' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 43
UNION ALL
SELECT 'os.7' k, 43 id, position('estand turístico' in diagrama::text) > 0 AS nuevo_presente, position('stand turístico' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 43
UNION ALL
SELECT 'os.8' k, 200 id, position('Por un Apizaco más verde' in diagrama::text) > 0 AS nuevo_presente, position('Por un Apizaco más Verde' in diagrama::text) > 0 AS original_presente FROM public.informe_acciones WHERE id = 200
UNION ALL
SELECT 'os.9' k, 7 id, position('La igualdad se construye desde la institución: protege a las mujeres' in entradilla) > 0 AS nuevo_presente, position('La igualdad se construye desde la institución, protege a las mujeres' in entradilla) > 0 AS original_presente FROM public.informe_ejes_texto WHERE id = 7
UNION ALL
SELECT 'os.11' k, 6 id, position('y la impartición de programas de educación ambiental' in cierre) > 0 AS nuevo_presente, position('y programas de educación ambiental' in cierre) > 0 AS original_presente FROM public.informe_ejes_texto WHERE id = 6
UNION ALL
SELECT 'os.12' k, 9 id, position('que firmó y selló con salvedades' in destacado_texto) > 0 AS nuevo_presente, position('que firmó y selló bajo salvedad' in destacado_texto) > 0 AS original_presente FROM public.informe_cabildo_fichas WHERE id = 9
UNION ALL
SELECT 'os.13' k, 1 id, position('que se había quemado' in destacado_texto) > 0 AS nuevo_presente, position('que había sufrido una quemadura' in destacado_texto) > 0 AS original_presente FROM public.informe_cabildo_fichas WHERE id = 1
UNION ALL
SELECT 'os.14' k, 3 id, position('Prolongación 16 de Septiembre rehabilitada con adoquín' in destacado_titulo) > 0 AS nuevo_presente, position('Prolongación 16 de Septiembre, rehabilitada con adoquín' in destacado_titulo) > 0 AS original_presente FROM public.informe_cabildo_fichas WHERE id = 3
UNION ALL
SELECT 'os.15' k, 6 id, position('En cumplimiento de ese acuerdo, se realizó' in destacado_texto) > 0 AS nuevo_presente, position('En cumplimiento, se realizó' in destacado_texto) > 0 AS original_presente FROM public.informe_cabildo_fichas WHERE id = 6
) v WHERE NOT nuevo_presente OR (original_presente AND NOT nuevo_presente);
