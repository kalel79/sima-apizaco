// ── Contenido estático del Informe de Gobierno (catálogos y textos) ───────────

export const PERIODO_INFORME = '1 de septiembre de 2025 – 31 de agosto de 2026'

// v_comparativo_pmd.eje viene como texto libre; solo cubre 7 de los 9 ejes
// (Municipio Solidario y Administración y Procuración de Justicia no tienen
// programas PMD asociados, por lo que esas 2 secciones simplemente no muestran
// la tabla de "Programas PMD del Eje").
export const PMD_EJE_MAP = {
  'Eje 1': 'E1', 'Eje 2': 'E2', 'Eje 3': 'E3', 'Eje 4': 'E4', 'Eje 5': 'E5',
  'Transversal A': 'TA', 'Transversal B': 'TB',
}

export const CABILDO = [
  ['Presidente Municipal', 'Javier Rivera Bonilla'],
  ['Síndica Municipal', 'María de la Paz Flores Hernández'],
  ['Primer Regidor', 'David Morales Hernández'],
  ['Segunda Regidora', 'Leticia Atempa Díaz'],
  ['Tercer Regidor', 'José Arnulfo Alva Sánchez'],
  ['Cuarta Regidora', 'Adriana Eugenia Ramírez Franco'],
  ['Quinta Regidora', 'Rocío Periañez Montiel'],
  ['Sexta Regidora', 'Limitzen Rubí Martínez Serrano'],
  ['Séptimo Regidor', 'Kevin Fernando Bocardo'],
  ['Presidencia de Comunidad Guadalupe Texcalac', 'Valentín Larios Báez'],
  ['Presidencia de Comunidad José María Morelos', 'Leonel Sosa Concha'],
  ['Presidencia de Comunidad Cerrito de Guadalupe', 'Estefany Alejandra Pérez Meza'],
  ['Presidencia de Comunidad San Luis Apizaquito', 'José Daniel Hernández López'],
  ['Presidencia de Comunidad San Isidro', 'Marco Antonio Águila Piedras'],
  ['Presidencia de Comunidad Santa Anita Huiloac', 'Luis Fernando Bonilla Nava'],
  ['Presidencia de Comunidad Santa María Texcalac', 'Abel Hernández Carrasco'],
]

// Comisiones que preside cada regiduría, según el acuerdo 005.SOC/06/09/2024
// de la Primera Sesión Ordinaria de Cabildo (6 de septiembre de 2024).
export const COMISIONES_CABILDO = {
  'David Morales Hernández': ['Hacienda', 'Desarrollo Agropecuario y Fomento Económico'],
  'Leticia Atempa Díaz': ['Desarrollo Urbano, Obras Públicas y Medio Ambiente', 'Transparencia y Acceso a la Información'],
  'José Arnulfo Alva Sánchez': ['Gobernación, Seguridad Pública, Vialidad y Transporte', 'Seguimiento y Evaluación de la Agenda 2030 para el Desarrollo Municipal'],
  'Adriana Eugenia Ramírez Franco': ['Salud Pública y Desarrollo Social', 'Turismo'],
  'Rocío Periañez Montiel': ['Educación Pública', 'Territorio Municipal'],
  'Limitzen Rubí Martínez Serrano': ['Derechos Humanos e Igualdad de Género', 'Asuntos Migratorios'],
  'Kevin Fernando Bocardo': ['Protección y Control del Patrimonio Municipal', 'Juventud y Deporte'],
}

export const GABINETE = [
  ['Presidente Municipal', 'Javier Rivera Bonilla'],
  ['Presidenta Honorífica del DIF', 'Anabel Monter Ríos'],
  ['Secretaría del Ayuntamiento', 'José Víctor Tejeda Rosales'],
  ['Dirección de Gobernación', 'Gregorio Hugo López Alducin'],
  ['Dirección de Planeación y Evaluación', 'Abraham Padilla Vásquez'],
  ['Dirección Administrativa', 'Estela López Montiel'],
  ['Coordinación de Parquímetros', 'Baldomero Galaviz Leal'],
  ['Unidad de Transparencia', 'Cirilo Rosalío Espejel Velazco'],
  ['Coordinación de Tecnologías de la Información', 'Jorge Rosette Jordán'],
  ['Dirección Jurídica', 'Omar Muñoz Torres'],
  ['Tesorería Municipal', 'David Hernández Montiel'],
  ['Órgano Interno de Control', 'Liliana Tamayo Escobar'],
  ['Dirección de Desarrollo Económico', 'David Velázquez Rugerio'],
  ['Instituto Municipal de la Mujer', 'Anabel Alducin Lima'],
  ['Dirección del DIF', 'Reyna Geraldine Fernández Suárez'],
  ['Dirección de Seguridad Pública', 'José Ramón Jacques Mena'],
  ['Dirección de Obras Públicas', 'Jesús Martínez Vázquez'],
  ['Dirección de Servicios Municipales', 'Jesús Galaviz Torres'],
  ['Dirección de Imagen Urbana', 'Manuel Pedro González Báez'],
  ['Dirección de Desarrollo Social', 'Fernando Águila Sánchez'],
  ['Dirección de Turismo y Cultura', 'Ana Laura Lima Meneses'],
  ['Dirección de Juzgado Municipal', 'Miguel Molina Cortés'],
  ['Dirección de Ecología y Desarrollo Ambiental', 'Edgar Torres López'],
  ['CAPAMA', 'Juan Ignacio Muñoz Guevara'],
  ['Coordinación de Comunicación Social', 'David Espinosa del Ángel'],
  ['Coordinación de Protección Civil', 'Israel Méndez Tlapalamatl'],
  ['Coordinación del Sector Agropecuario', 'Samuel Anuar Méndez González'],
  ['Coordinación de Comercio en Vía Pública', 'Fernando Cornejo Montúfar'],
  ['Coordinación de Cultura Física y Deporte', 'Óscar Sánchez Hernández'],
  ['Coordinación de Juventud', 'Azucena Islas Lobato'],
  ['Coordinación de Módulo Canino', 'Adrián Xelhuantzi Juárez'],
  ['Coordinación SIPINNA', 'Marlene Sánchez Fragoso'],
  ['Coordinación de Salud', 'Jesús Servando Cervantes Huerta'],
  ['Rastro Municipal', 'Gerardo Moreno Márquez'],
]

// Fundamento del Informe: Ley Municipal del Estado de Tlaxcala y Código
// Financiero para el Estado de Tlaxcala y sus Municipios.
// (Un texto entre [corchetes] es un marcador por capturar: se resalta en el
// borrador, se lista en «Pendientes de captura» e impide la versión final.)
export const FUNDAMENTO = 'Ley Municipal del Estado de Tlaxcala, artículo 41, fracción XXI; Código Financiero para el Estado de Tlaxcala y sus Municipios, artículo 254'

// Página legal (después de la portada): datos de identificación del documento.
// `{periodo}`, `{corte}` y `{logros}` se sustituyen al generar el Informe.
export const LEGAL = {
  ayuntamiento: 'Honorable Ayuntamiento de Apizaco, Tlaxcala',
  administracion: 'Administración 2024 – 2027',
  filas: [
    ['Documento', 'Segundo Informe de Gobierno'],
    ['Presenta', 'Javier Rivera Bonilla, Presidente Municipal'],
    ['Periodo que se informa', '{periodo}'],
    ['Fecha de corte', 'Indicadores de desempeño con corte al {corte}'],
    ['Fundamento', FUNDAMENTO],
    ['Contenido', '{logros} del periodo, reportados por las áreas municipales con su evidencia'],
    ['Integración', 'Dirección de Planeación y Evaluación, con información registrada en el Sistema de Información Municipal de Avance (SIMA)'],
  ],
  leyenda: 'Documento público de rendición de cuentas. Puede consultarse y reproducirse, total o parcialmente, citando la fuente.',
}

// Logros cuyo resultado proviene de una fuente externa: llevan su fuente al
// pie. Mientras no se capture la cita exacta, va el marcador.
export const FUENTES_LOGRO = [
  { re: /INAFED|Guía Consultiva de Desempeño Municipal/i, nota: 'Fuente: Instituto Nacional para el Federalismo y el Desarrollo Municipal (INAFED), Guía Consultiva de Desempeño Municipal 2026.' },
]

// Logros destacados de eje con infografía que además publican sus fotos
// (id de la acción). Los demás destacados con infografía van sin foto.
export const DESTACADOS_CON_FOTOS = [
  42, // INAFED: entrega del reconocimiento y mesa de revisión
]

// ── Hacienda municipal: finanzas del periodo ─────────────────────────────────
// Segunda página de «Hacienda municipal». Cada dato es de Tesorería: lo que
// vale null se publica como «Pendiente de Tesorería» en el borrador y detiene
// la versión final. Los ingresos propios salen de INGRESOS_PROPIOS.
// Montos en pesos. Encargo 3 de 4, fase 1 (8 dic 2026).
export const HACIENDA = {
  periodo: 'Septiembre de 2025 a agosto de 2026',
  // Ingresos del periodo por fuente (además de los propios).
  ingresos: [
    ['Participaciones federales y estatales', null],
    ['Aportaciones federales: FAISM', null],
    ['Aportaciones federales: FORTAMUN', null],
    ['Convenios y otros ingresos', null],
  ],
  // Presupuesto del ejercicio 2026 (enero a diciembre).
  presupuesto: {
    anio: 2026,
    aprobado: null,
    modificado: null,
    // Tesorería, logro #55: «Al 31 de agosto de 2026 se había ejercido el 73 %
    // del presupuesto aprobado, equivalente a $301,005,909.17».
    ejercido: 301005909.17, ejercidoCorte: '31 de agosto de 2026', ejercidoPct: 73,
  },
  // Egresos ejercidos por capítulo del gasto, al mismo corte.
  egresos: [
    ['1000', 'Servicios personales', null],
    ['2000', 'Materiales y suministros', null],
    ['3000', 'Servicios generales', null],
    ['4000', 'Transferencias, asignaciones, subsidios y otras ayudas', null],
    ['5000', 'Bienes muebles, inmuebles e intangibles', null],
    ['6000', 'Inversión pública', null],
    ['9000', 'Deuda pública', null],
  ],
  // Saldo de la deuda pública al 31 de agosto de 2026 (0 si no hay deuda).
  deuda: null,
  // Si la recaudación de CAPAMA ($79.76 millones) forma parte o no de los
  // ingresos propios del Ayuntamiento. Texto de una o dos frases.
  notaCapama: null,
  fuente: 'Fuente: Tesorería Municipal.',
}
export const PENDIENTE_TESORERIA = 'Pendiente de Tesorería'

// Resumen de inversión, junto a los diez logros. {logros}, {conInversion},
// {sinInversion} y {total} se calculan al generar el Informe.
export const RESUMEN_INVERSION = {
  titulo: 'La inversión del año por eje',
  entradilla: 'De los {logros} logros que se informan, {conInversion} reportan inversión: {total} en total. La tabla muestra cómo se distribuye entre los ejes de gobierno.',
  nota: 'Los {sinInversion} logros restantes no tienen un monto de inversión asociado: son servicios, trámites, gestiones y acciones de operación ordinaria. La inversión de las y los integrantes del Cabildo se presenta en sus páginas y no se suma aquí.',
}

// Texto de la página «Honorable Cabildo de Apizaco» (dado por el usuario el
// 8 dic 2026). La integración lista solo a quienes enviaron información.
export const CABILDO_PRESENTACION = [
  'El Ayuntamiento es un órgano colegiado y plural, en el que cada integrante ejerce la representación que la ciudadanía le confirió. Con ese espíritu republicano, y como ejercicio de apertura y rendición de cuentas, el Presidente Municipal extendió a quienes integran el Honorable Cabildo de Apizaco una invitación para compartir en este Informe Ciudadano sus principales logros y gestiones.',
  'La participación en este espacio fue voluntaria y tiene carácter complementario. No sustituye, modifica ni contraviene la obligación prevista en el artículo 39 de la Ley Municipal del Estado de Tlaxcala, la cual fue cumplida en tiempo y forma por la totalidad de los integrantes del Cabildo al hacer entrega de su informe anual de actividades en la Cuadragésima Séptima Sesión Ordinaria de Cabildo, celebrada el 6 de agosto de 2026.',
  'Las páginas siguientes reúnen, en los términos en que fue proporcionada, la información de quienes optaron por hacer uso de este espacio. La ausencia de algún integrante es resultado de una decisión libre, que este gobierno respeta plenamente, y de ningún modo supone omisión, incumplimiento o demérito de su labor, de la cual da cuenta el informe rendido ante el Cabildo conforme a la ley.',
  'El Gobierno Municipal expresa su reconocimiento a todas y todos los integrantes del Cabildo, cuya labor de representación, gestión y vigilancia contribuye a la vida institucional del municipio.',
]

// ── Retos y pendientes por eje ──────────────────────────────────────────────
// Bloque al cierre de cada eje, antes de la frase «Para 2027…». Textos
// aprobados el 8 dic 2026 (encargo 3 de 4, fase 2), con los indicadores del
// anexo en riesgo (70–89 %) y crítico (< 70 %) al 31 de agosto de 2026.
// `evaluables` y las claves de `items` se cotejan con el anexo al generar: si
// los datos cambian, el borrador lo avisa y la versión final se detiene.
export const RETOS_TITULO = 'Retos y pendientes'
export const RETOS_EJE = {
  E1: { evaluables: 20, intro: 'Al corte, 4 de los 20 indicadores evaluables del eje están por debajo del 90 % de su meta:', items: [
    ['E1-SP-C1-01', 'Policías certificados y capacitados: 8 de 13 programados (62 %, crítico).'],
    ['E1-SP-A1.1-01', 'Policías certificados: 32 de 40 programados (80 %, en riesgo). La meta de 2027 es de 44.'],
    ['E1-SP-A1.3-01', 'Policías evaluados con desempeño satisfactorio: 27 de 35 programados (77 %, en riesgo).'],
    ['E1-JM-C2-01', 'Casos de justicia cívica y mediación resueltos en menos de 30 días: 31 de 36 (86 %, en riesgo).'],
  ] },
  E2: { evaluables: 17, intro: 'Al corte, 4 de los 17 indicadores evaluables del eje están por debajo del 90 % de su meta:', items: [
    ['E2-DS-A6.3-01', 'Diagnóstico social y migratorio: 0 de 1 programado (crítico).'],
    ['E2-DS-A6.4-01', 'Programas para migrantes y juventudes: 1 de 3 programados (33 %, crítico).'],
    ['E2-FYD-A2.2-01', 'Convenios de coordinación interinstitucional en materia deportiva: 1 de 2 programados (50 %, crítico).'],
    ['E2-DIF-A5.2-01', 'Cobertura en la entrega de productos lácteos: 105 de 120 programados (88 %, en riesgo).'],
  ] },
  E3: { evaluables: 6, intro: 'Al corte, 3 de los 6 indicadores evaluables del eje están por debajo del 90 % de su meta; otros 9 no tienen meta programada al corte:', items: [
    ['E3-OP-A1.2-01', 'Avance en la modernización del rastro municipal: 0 de 50 % programado (crítico).'],
    ['E3-IU-A2.1-01', 'Espacios públicos recuperados con acta de entrega: 27 de 32 programados (84 %, en riesgo). La meta de 2027 es de 27.'],
    ['E3-IU-A2.3-01', 'Mantenimiento integral de áreas verdes y espacios públicos: 5 de 6 acciones programadas (83 %, en riesgo).'],
  ] },
  E4: { evaluables: 21, intro: 'Al corte, 2 de los 21 indicadores evaluables del eje están por debajo del 90 % de su meta:', items: [
    ['E4-AGR-A5.2-01', 'Tecnologías de riego instaladas: 4 de 7 programadas (57 %, crítico).'],
    ['E4-CVP-A3.1-01', 'Programas de fomento al empleo: 7 de 8 metas cumplidas (88 %, en riesgo).'],
  ] },
  E5: { evaluables: 24, intro: 'Al corte, 3 de los 24 indicadores evaluables del eje están por debajo del 90 % de su meta:', items: [
    ['E5-ADM-A2.2-01', 'Trámites digitalizados disponibles en línea: 2 de 8 programados (25 %, crítico). La meta de 2027 es de 7.'],
    ['E5-TES-A6.2-01', 'Campañas para el pago de contribuciones: 2 de 4 programadas (50 %, crítico).'],
    ['E5-ADM-A5.2-01', 'Conciliaciones realizadas en tiempo y forma: 7 de 8 (88 %, en riesgo); la proyección al cierre supera la meta.'],
  ] },
  TA: { evaluables: 15, intro: 'Al corte, 1 de los 15 indicadores evaluables del eje está por debajo del 90 % de su meta:', items: [
    ['E6-SM-A4.1-01', 'Residuos sólidos manejados en instalaciones modernizadas: 0 de 80 % programado (crítico).'],
  ] },
  TB: { evaluables: 12, intro: 'Los 12 indicadores evaluables del eje están en nivel adecuado u óptimo al corte. Otros 3 no tienen meta programada al corte.', items: [] },
  MS: { evaluables: 8, intro: 'Los 8 indicadores evaluables del eje están en nivel adecuado u óptimo al corte. Otros 6 no tienen meta programada al corte.', items: [] },
  AJ: { evaluables: 4, intro: 'Los 4 indicadores evaluables del eje están en nivel adecuado al corte. Otros 6 no tienen meta programada al corte.', items: [] },
}

// ── Agenda 2027: notas donde la meta es menor que el resultado 2026 ─────────
// Junto a cada meta se publica el resultado 2026 al 31 de agosto (decisión del
// 8 dic 2026). Si la meta 2027 es menor, la diferencia lleva una nota del
// usuario (unidad distinta, periodo, alcance); sin ella, la versión final no
// se genera. Clave MIR 2027 → texto de la nota.
// Criterio general del usuario (8 dic 2026): en todos los casos la meta 2027
// es menor porque se refiere al cierre de la administración, cuyo periodo
// concluye el 31 de agosto de 2027. Una nota por clave lo sustituye.
export const AGENDA_NOTA_CIERRE = 'Meta al cierre de la administración, 31 de agosto de 2027.'
export const AGENDA_NOTAS = {}

// ── Fase 3: coherencia editorial (aprobada el 8 dic) ─────────────────────────
// Nombre con que se publica cada área en la línea «área · fecha · lugar» de sus
// logros: el del Gabinete Municipal. Las áreas que no aparecen aquí salen con
// su nombre de SIMA.
export const AREA_PUBLICADA = {
  'Administración': 'Dirección Administrativa',
  'Agropecuario': 'Coordinación del Sector Agropecuario',
  'Comunicación Social': 'Coordinación de Comunicación Social',
  'Control Interno': 'Órgano Interno de Control',
  'Coordinación del Módulo Canino': 'Coordinación de Módulo Canino',
  'Desarrollo Económico': 'Dirección de Desarrollo Económico',
  'Desarrollo Social': 'Dirección de Desarrollo Social',
  'Despacho de Presidente': 'Despacho de la Presidencia Municipal',
  'DIF': 'Sistema Municipal DIF',
  'Ecología': 'Dirección de Ecología y Desarrollo Ambiental',
  'Física y Deporte': 'Coordinación de Cultura Física y Deporte',
  'Gobernación': 'Dirección de Gobernación',
  'Imagen Urbana': 'Dirección de Imagen Urbana',
  'Juventud': 'Coordinación de Juventud',
  'Movilidad y Transporte': 'Coordinación de Movilidad Urbana y Transporte',
  'Obras Públicas': 'Dirección de Obras Públicas',
  'Parquímetros': 'Coordinación de Parquímetros',
  'Planeación': 'Dirección de Planeación y Evaluación',
  'Protección Civil': 'Coordinación de Protección Civil',
  'Rastro': 'Rastro Municipal',
  'Salud': 'Coordinación de Salud',
  'Seguridad Pública': 'Dirección de Seguridad Pública',
  'Servicios Municipales': 'Dirección de Servicios Municipales',
  'SIPINNA': 'Coordinación SIPINNA',
  'Tesorería': 'Tesorería Municipal',
  'TICS': 'Coordinación de Tecnologías de la Información',
  'Transparencia': 'Unidad de Transparencia',
  'Turismo y Cultura': 'Dirección de Turismo y Cultura',
}

// Variantes que no deben aparecer en los textos del Informe: [patrón, forma
// correcta, lo que se quita del texto antes de buscar (opcional)]. El
// validador las lista en «Pendientes de captura».
export const VARIANTES_NOMBRES = [
  [/Joven Go\b/, 'JovenGo'],
  [/Paraatletismo/i, 'Paratletismo'],
  [/\bSTPARK\b/, 'STPark'],
  [/\bríos? Atenco(?![–-]Atoyac)/i, 'río Atenco–Atoyac'],
  [/\bApizaquito\b/, 'San Luis Apizaquito', /San Luis Apizaquito|CEBES 4 de Apizaquito/g],
  [/\bcolonia José María Morelos/i, 'comunidad de José María Morelos'],
  [/Seguridad Pública, Vialidad y Transporte|Seguridad Pública Municipal/, 'Dirección de Seguridad Pública'],
  [/Dirección de la Mujer/, 'Instituto Municipal de la Mujer'],
  [/Dirección de Parquímetros/, 'Coordinación de Parquímetros'],
  [/\bDIF Municipal\b|\bSMDIF\b/, 'Sistema Municipal DIF'],
  [/\bTICS\b/, 'Tecnologías de la Información'],
]

// Objetivo bajo el nombre de cada eje en su portada y en la Presentación, todos
// en infinitivo. Los ejes que no aparecen conservan el texto del catálogo.
export const OBJETIVO_EJE = {
  E3: 'Prestar servicios públicos eficientes que satisfagan a la ciudadanía.',
  TB: 'Reducir la violencia de género y los feminicidios en grado de tentativa.',
  MS: 'Fortalecer la percepción ciudadana sobre el quehacer gubernamental.',
  AJ: 'Fortalecer la gobernabilidad y la legitimidad mediante una gestión jurídica eficiente.',
}

// Temas de la portada de cada eje: uno por bloque del capítulo [pictograma, rótulo].
export const TEMAS_PORTADA = {
  E1: [['co_present', 'Policía preparada'], ['videocam', 'Tecnología y videovigilancia'], ['groups', 'Prevención'], ['traffic', 'Orden vial'], ['balance', 'Justicia cívica'], ['local_fire_department', 'Protección civil']],
  E2: [['volunteer_activism', 'Asistencia social'], ['cardiology', 'Salud'], ['emergency', 'Emergencias'], ['account_circle', 'Juventudes'], ['sports_soccer', 'Deporte'], ['family_restroom', 'Tradiciones familiares']],
  E3: [['water_drop', 'Agua potable'], ['plumbing', 'Drenaje y saneamiento'], ['lightbulb', 'Calles y alumbrado'], ['park', 'Parques y espacios públicos']],
  E4: [['location_on', 'Barrio Mágico'], ['storefront', 'Comercio y emprendimiento'], ['agriculture', 'Campo apizaquense']],
  E5: [['bar_chart', 'Planeación y evaluación'], ['savings', 'Finanzas públicas'], ['verified', 'Control interno'], ['visibility', 'Transparencia'], ['devices', 'Gobierno digital'], ['local_parking', 'Parquímetros']],
  TA: [['delete', 'Residuos y limpia'], ['eco', 'Municipio verde'], ['school', 'Educación ambiental'], ['solar_power', 'Energía sustentable'], ['pets', 'Bienestar animal']],
  TB: [['balance', 'Igualdad desde el gobierno'], ['front_hand', 'Vida libre de violencia'], ['work', 'Autonomía económica'], ['child_care', 'Niñas, niños y adolescentes']],
  MS: [['forum', 'Gobierno cercano'], ['groups', 'Participación vecinal'], ['campaign', 'Comunicación con la ciudadanía']],
  AJ: [['gavel', 'Defensa jurídica'], ['policy', 'Sindicatura']],
}

// Leyenda del Cabildo cuando la acción no lleva monto (sin_monto_motivo);
// 'otra_area': el gasto se publica en un área del Ayuntamiento, sin leyenda.
export const LEYENDA_SIN_MONTO = {
  sin_costo: 'sin costo para el municipio',
  otra_instancia: 'con recursos de otra instancia',
  no_reportado: 'monto no reportado',
  otra_area: '',
}

// Logro estelar de «El segundo año en diez logros» (id de la acción;
// decisión del 8 dic 2026: el alumbrado público). Debe estar entre los diez
// marcados; si no, se usa la regla general (el primero que abre su eje).
export const LOGRO_ESTELAR = 183

// Acciones del Cabildo que se publican sin monto y sin «sin erogación», y que
// no detienen la versión final (id de la acción; decisión del 8 dic 2026).
export const CABILDO_SIN_MONTO = [
  256, 250, // Morelos: calles Francisco Villa y Prolongación Libertad (monto vacío en su Excel)
  287, 268, // Santa Anita Huiloac: calles Caobas y Pedro Zedillo (monto vacío en su Excel)
  247,      // Morelos: planta de tratamiento; su inversión se publica en CAPAMA (#134)
  269,      // Huiloac: Prolongación Morelos; su inversión se publica en Obras Públicas (#224)
  366,      // 2da Regidora: despensas a bajo costo, sin «con recursos de otra instancia» (10 dic 2026)
]

// Integrantes del Cabildo cuyas acciones sin monto se publican sin leyenda
// («monto no reportado», etc.), por su clave de coordinación (10 dic 2026).
export const CABILDO_SIN_LEYENDA = [
  '7mo Regidor, Kevin Fernando Lozano Bocardo',
]

// Texto que sigue a la fecha y el monto de una acción en la página del
// integrante del Cabildo, por id de la acción (10 dic 2026).
export const CABILDO_NOTA_ACCION = {
  363: 'Publicado en el Periódico Oficial del Estado de Tlaxcala el 01 de junio de 2026.', // 2da Regidora: Ordenamiento Territorial
}

export const PRESENTACION_PARRAFOS = [
  'El Segundo Informe de Gobierno del Municipio de Apizaco tiene por objetivo presentar de manera clara, estructurada y fundamentada el estado que guarda la administración pública municipal durante el periodo comprendido entre el 1 de septiembre de 2025 y el 31 de agosto de 2026, en cumplimiento de lo dispuesto por la Ley Municipal del Estado de Tlaxcala (artículo 41, fracción XXI) y el Código Financiero para el Estado de Tlaxcala y sus Municipios (artículo 254), así como con las obligaciones de transparencia, rendición de cuentas y evaluación de resultados que rigen el ejercicio público.',
  'Este informe tiene como finalidad dar a conocer al Honorable Cabildo y a la ciudadanía los avances, logros, retos y acciones emprendidas por la administración municipal en cada uno de los Ejes Rectores y Ejes Transversales del Plan Municipal de Desarrollo 2024 – 2027, que guían la política pública local:',
]
export const PRESENTACION_EJES = [
  '1. Seguridad Pública, Justicia y Combate a la Corrupción',
  '2. Bienestar para Todas y Todos',
  '3. Infraestructura y Servicios Públicos de Calidad',
  '4. Desarrollo Económico Equitativo',
  '5. Gobernanza, Innovación y Transparencia',
  'Transversal A. Sustentabilidad y Medio Ambiente',
  'Transversal B. Igualdad Sustantiva',
]

// Ejes adicionales de la administración (no forman parte del PMD).
export const PRESENTACION_ADICIONALES_TEXTO = 'A ellos se suman dos ejes adicionales de la administración municipal:'
export const PRESENTACION_ADICIONALES = ['Municipio Solidario', 'Administración y Procuración de Justicia']

// [0] cita de apertura · [1..n-2] cuerpo · [n-1] lugar y fecha de la firma.
export const MENSAJE_PRESIDENTE = [
  'Gobernar es cumplir, y cumplir es rendir cuentas con resultados que la gente pueda ver en su calle, en su colonia y en su comunidad.',
  'A las y los apizaquenses:',
  'Con respeto y sentido de responsabilidad presento el Segundo Informe de Gobierno, que da cuenta del estado que guarda la administración pública municipal del 1 de septiembre de 2025 al 31 de agosto de 2026.',
  'Somos un gobierno humanista, que pone al ciudadano en el centro de cada acción y de cada decisión. Por eso este documento reúne los logros de las áreas del Ayuntamiento en cada uno de los ejes de gobierno: cada logro tiene fecha, lugar, inversión y evidencia, porque informar no es enumerar buenas intenciones, sino mostrar lo que se hizo, a quién sirvió y cuánto costó.',
  'En este segundo año consolidamos los programas que iniciamos y pusimos orden en la forma de medir nuestro trabajo: hoy las áreas municipales reportan cada mes sus resultados y la evidencia que los respalda. Esa disciplina nos permite reconocer lo que avanzó y también lo que falta.',
  'Sé que quedan pendientes. Los asumimos como la agenda del tercer año, con el mismo compromiso: un Apizaco más seguro, con mejores servicios y con oportunidades para todas y todos.',
  'Agradezco al Honorable Cabildo, a las presidencias de comunidad, a las y los servidores públicos y, sobre todo, a la ciudadanía que participa, exige y acompaña. Este informe es de ustedes.',
  'Apizaco, Tlaxcala, 2026.',
]
// Lema de la administración: cierra el mensaje, antes de la firma.
export const MENSAJE_LEMA = '¡Por un mejor futuro!'


// Nota metodológica y glosario del anexo estadístico. `{corte}` se sustituye
// por la fecha de corte de los indicadores.
export const NOTA_METODOLOGICA = [
  'Cada área municipal tiene indicadores con una meta programada mes a mes. El avance de un indicador es su resultado acumulado dividido entre su meta acumulada, expresado en porcentaje.',
  'El avance de un indicador puede superar el 100 % cuando el resultado acumulado rebasa la meta programada al corte. Se publica tal como resulta, sin ajustes.',
  'El semáforo clasifica ese avance en cuatro niveles: óptimo (110 % o más), adecuado (de 90 a 109 %), riesgo (de 70 a 89 %) y crítico (menos de 70 %).',
  'Un indicador aparece «sin meta» cuando no tiene meta programada al corte, aunque reporte resultado: no se califica ni entra en los promedios. Aparece «sin dato» cuando el área no ha reportado resultado.',
  'El avance promedio de un programa, un área, un eje o del Informe es el promedio del avance de sus indicadores evaluables, con un tope de 150 % por indicador: así no se mezclan unidades distintas y un indicador sobrecumplido no compensa a otro rezagado.',
  'La proyección al 31 de diciembre suma lo ya logrado y el ritmo de los tres meses previos al corte (resultado entre meta programada) aplicado a las metas de los meses que faltan. El rango probable, de 80 %, se calcula con la variación mensual del indicador; su confianza es alta, media o baja según qué tan regular ha sido. No se proyectan los indicadores sin meta, los de Fin y Propósito, que se miden al cierre, ni los que tienen menos de tres meses con captura. La proyección es una estimación estadística: no sustituye el resultado del ejercicio.',
  'Los logros abarcan de septiembre de 2025 a agosto de 2026, el periodo del Informe. Los beneficiarios y la inversión se informan por logro; los beneficiarios no se suman entre logros, porque una misma persona puede recibir varios. Los montos se publican en pesos cerrados y cada total es la suma exacta de los montos que lo componen.',
  'Los indicadores corresponden al ejercicio fiscal 2026, de enero al corte del {corte}, porque así se programan en la MIR, y provienen del Sistema de Información Municipal de Avance (SIMA). Cuando una cifra se refiere a otro periodo, el texto lo indica.',
]
export const GLOSARIO = [
  ['Indicador', 'Medida que permite saber si un programa cumple lo que se propuso.'],
  ['Meta', 'Cantidad que el área se comprometió a alcanzar en el periodo.'],
  ['Matriz de Indicadores para Resultados (MIR)', 'Tabla que reúne los objetivos de un programa y los indicadores con que se evalúa.'],
  ['Plan Municipal de Desarrollo (PMD)', 'Documento que fija los ejes, programas y compromisos del gobierno municipal para 2024 – 2027.'],
  ['Eje', 'Cada uno de los cinco ejes y dos ejes transversales del Plan Municipal de Desarrollo. El Informe agrega dos ejes adicionales, Municipio Solidario y Administración y Procuración de Justicia, para acciones que el Plan no ubica en un eje propio.'],
  ['Logro', 'Acción concreta que un área reporta como resultado destacado del periodo, con su evidencia.'],
  ['Corte', 'Fecha en que se cierran las cifras para elaborar el Informe.'],
  ['Evaluable', 'Indicador con meta programada y resultado al corte: el que se califica con el semáforo.'],
  ['Proyección al cierre', 'Estimación del avance al 31 de diciembre si el indicador mantiene el ritmo de sus tres meses más recientes.'],
  ['SIMA', 'Sistema de Información Municipal de Avance: plataforma del Ayuntamiento donde las áreas capturan sus resultados y evidencias.'],
]

// Presentación del anexo estadístico: la Matriz de Indicadores para
// Resultados por nivel y su vinculación con el Plan Municipal de Desarrollo.
// Las cifras se calculan al generar el Informe: {total}, {anio}, {corte},
// {fin}, {finEv}, {prop}, {propEv}, {finProp}, {finPropEv}, {comp}, {compEv},
// {act}, {actEv}, {ejes}, {pmd}, {pmdAv} y {conPmd}.
export const ANEXO_PRESENTACION = {
  titulo: 'Los indicadores y el Plan Municipal de Desarrollo',
  entradilla: 'El desempeño del gobierno municipal se mide con {total} indicadores, organizados con la Metodología de Marco Lógico en la Matriz de Indicadores para Resultados de cada programa presupuestario. Cada nivel de la matriz responde a una pregunta distinta: para qué existe el programa, qué cambia en la población, qué se le entrega y cómo se produce.',
  // Niveles de la MIR, del objetivo superior a la gestión. `re` reconoce el
  // nivel_mir de SIMA («Fin», «Proposito», «Componente 1», «Actividad 1.1»).
  niveles: [
    { re: /^fin/i, nombre: 'Fin', tipo: 'Impacto', n: 'fin', ev: 'finEv', medicion: 'Anual, al cierre del ejercicio',
      mide: 'Contribución del programa a un objetivo del Plan Municipal de Desarrollo: el cambio de largo plazo en el bienestar de la población.' },
    { re: /^prop/i, nombre: 'Propósito', tipo: 'Resultado', n: 'prop', ev: 'propEv', medicion: 'Anual, al cierre del ejercicio',
      mide: 'Efecto directo que el programa logra en su población objetivo: el problema público que atiende y resuelve.' },
    { re: /^comp/i, nombre: 'Componentes', tipo: 'Productos', n: 'comp', ev: 'compEv', medicion: 'Durante el ejercicio, mensual o trimestral',
      mide: 'Bienes y servicios que el programa entrega a la ciudadanía: obras, apoyos, servicios y atenciones.' },
    { re: /^act/i, nombre: 'Actividades', tipo: 'Gestión', n: 'act', ev: 'actEv', medicion: 'Durante el ejercicio, mensual o trimestral',
      mide: 'Tareas y procesos que las áreas realizan para producir cada componente.' },
  ],
  secciones: [
    { titulo: 'Fin y Propósito: resultados que se miden al cierre',
      texto: 'Los indicadores de Fin y de Propósito son métricas de resultado. Miden efectos en la población —cobertura, satisfacción ciudadana, reducción de rezagos— que solo pueden valorarse con la información completa del año: encuestas, registros anuales y estadísticas oficiales. Su meta se programa al término del ejercicio; por eso, al corte del {corte}, los indicadores evaluables de estos dos niveles son {finPropEv} de {finProp}. No se califican ni se proyectan antes de tiempo: su valor definitivo se conocerá al cierre de {anio}.' },
    { titulo: 'Componentes y Actividades: la aportación del año',
      texto: 'Los indicadores de Componente y de Actividad son de producto y de gestión: registran lo que el Ayuntamiento entregó a la ciudadanía y lo que hizo para lograrlo. Al corte son evaluables {compEv} de {comp} indicadores de Componente y {actEv} de {act} de Actividad. Su avance es la evidencia, durante el año, de que cada programa camina hacia su Propósito y su Fin: las actividades cumplidas producen los componentes, los componentes que llegan a la población logran el propósito y el propósito contribuye al fin.' },
  ],
  vinculacion: {
    titulo: 'Vinculación con el Plan Municipal de Desarrollo',
    cadena: [['Plan Municipal de Desarrollo', '2024 – 2027'], ['{ejes}', 'ejes de gobierno'], ['{pmd}', 'programas del Plan'], ['{total}', 'indicadores de la MIR']],
    texto: 'La Matriz de Indicadores para Resultados es el puente entre la planeación y la operación: {conPmd} de los {total} indicadores están alineados a un programa del Plan Municipal de Desarrollo 2024 – 2027, y cada programa a uno de sus ejes de gobierno. Así, el avance de los indicadores se integra en el de su programa, el de los programas en el de su eje y el de los ejes en el total del Informe, con el método que describe la nota metodológica. De los {pmd} programas del Plan, {pmdAv} cuentan con al menos un indicador evaluable al corte.',
  },
}

// ── La agenda del tercer año ─────────────────────────────────────────────────
// Única página del Informe que habla del futuro: los diez compromisos del año
// siguiente (uno principal y uno por eje), cada uno con metas programadas en
// la MIR de ese año. Todo el contenido sale de este arreglo de datos.
//
// Voz: impersonal, como el resto del Informe. Cada renglón enuncia la meta
// programada en la MIR del año siguiente, sin promesa ni eslogan (redacción
// aprobada el 1 dic 2026; antes iba en futuro y primera persona).
//
// · `metas`: [clave del indicador, qué cuenta, rótulo breve]. El NÚMERO no se
//   escribe aquí: se lee de la meta anual capturada en SIMA (tabla `metas`,
//   mes 0). La primera es la meta principal del eje; las demás van como
//   «También en 2027». Solo van indicadores cuya meta es una cantidad (no un
//   porcentaje ni una suma mensual). Sin meta en SIMA, la meta se omite.
// · En los textos, las cifras van como marcas para que nunca se desfasen de
//   SIMA: {m1}, {m2}, {m3} = metas del eje ({m1:letra} la escribe con letra si
//   va del uno al nueve); {metas} = total de metas de la página; {areas} =
//   áreas responsables; {anio} = año de la agenda.
// · Un texto entre [corchetes] es un pendiente: se resalta en el borrador e
//   impide la versión final.
export const AGENDA_ANIO = 2027
// 'v3' = tablero (banda guinda y una tarjeta por eje en la retícula);
// 'v2' = hoja de ruta (renglones sobre una línea); 'v1' = mosaico de tarjetas.
export const AGENDA_DISENO = 'v3'
export const AGENDA_ENTRADILLA = 'La Matriz de Indicadores para Resultados (MIR) {anio} programa las metas del tercer año de la administración. Esta página presenta {metas} de ellas, a cargo de {areas} áreas municipales, con una meta principal por eje.'
export const AGENDA_PRINCIPAL = 'El cumplimiento de las {metas} metas de esta agenda se evaluará con los indicadores de la MIR {anio} y se informará en el Tercer Informe de Gobierno.'
export const AGENDA_CIERRE = 'Las metas completas del ejercicio {anio} constan en la MIR aprobada.'
// Tramos de la ruta. Municipio Solidario y Procuración de Justicia son los
// «ejes adicionales» de la Presentación del Informe.
export const AGENDA_TRAMOS = [
  { rotulo: 'Ejes Rectores', ejes: ['E1', 'E2', 'E3', 'E4', 'E5'] },
  { rotulo: 'Ejes Transversales', ejes: ['TA', 'TB'] },
  { rotulo: 'Ejes adicionales', ejes: ['MS', 'AJ'] },
]
export const AGENDA_EJES = {
  E1: {
    icono: 'local_police',
    compromiso: 'Certificación de {m1} policías municipales y operación de los comités vecinales de prevención del delito.',
    metas: [['E1-SP-A1.1-01', 'policías certificados', 'policías certificados'], ['E1-SP-A4.2-01', 'comités vecinales activos', 'comités vecinales'], ['E1-PC-C5-01', 'personas capacitadas en prevención', 'personas capacitadas']],
  },
  E2: {
    icono: 'favorite',
    compromiso: 'Entrega de {m1} despensas a familias en situación de vulnerabilidad y de apoyos funcionales a personas con discapacidad y personas adultas mayores.',
    metas: [['E2-DIF-A5.3-01', 'despensas entregadas', 'despensas'], ['E2-DIF-A5.1-01', 'apoyos funcionales entregados', 'apoyos funcionales'], ['E2-FYD-C2-01', 'espacios deportivos rehabilitados', 'espacios deportivos']],
  },
  E3: {
    icono: 'lightbulb',
    compromiso: 'Renovación de {m1} luminarias en calles, parques y accesos; recuperación de espacios públicos y rehabilitación de vialidades.',
    metas: [['E3-IU-A2.2-01', 'luminarias renovadas', 'luminarias'], ['E3-IU-A2.1-01', 'espacios públicos recuperados', 'espacios recuperados'], ['E3-OP-A1.1-01', 'calles rehabilitadas', 'calles rehabilitadas']],
  },
  E4: {
    icono: 'storefront',
    compromiso: 'Capacitación y digitalización de {m1} empresas locales.',
    // Los complementarios son de Turismo y Cultura, áreas que SIMA ubica en el Eje 4.
    metas: [['E4-DE-A1.3-01', 'empresas capacitadas o digitalizadas', 'empresas'], ['E4-TUR-A6.2-01', 'eventos culturales difundidos', 'eventos culturales'], ['E4-CUL-C6-02', 'actividades culturales', 'actividades culturales']],
  },
  E5: {
    icono: 'account_balance',
    compromiso: 'Puesta en línea de {m1:letra} trámites municipales y entrega en tiempo de la Cuenta Pública.',
    metas: [['E5-ADM-A2.2-01', 'trámites digitalizados disponibles en línea', 'trámites en línea'], ['E5-TES-A6.1-01', 'entregas de la Cuenta Pública en tiempo', 'entregas de Cuenta Pública'], ['E5-CI-A1.1-01', 'auditorías de control interno', 'auditorías internas']],
  },
  TA: {
    icono: 'forest',
    compromiso: 'Conservación de {m1} árboles de reforestación y programas de educación ambiental en {m3} escuelas.',
    metas: [['E6-ECO-C1-01', 'árboles de reforestación en pie', 'árboles en pie'], ['E6-MC-A5.1-01', 'vacunas y esterilizaciones de mascotas', 'vacunas y esterilizaciones'], ['E6-ECO-A3.1-01', 'escuelas con programas ambientales', 'escuelas atendidas']],
  },
  TB: {
    icono: 'wc',
    compromiso: 'Unidades de género en operación en {m1:letra} dependencias municipales.',
    // TODO(Hugo): validar. Solo hay un complementario: el resto de las metas 2027
    // del Instituto de la Mujer valen 4 o 1 y no se distingue si son cantidades.
    metas: [['E7-IMM-C1-01', 'dependencias con unidad de género operativa', 'unidades de género'], ['E7-IMM-A2.3-01', 'módulos de atención a mujeres', 'módulos de atención a mujeres']],
  },
  MS: {
    icono: 'volunteer_activism',
    compromiso: 'Atención de {m1} personas en las jornadas de Martes Ciudadano.',
    metas: [['E8-DP-A1.1-01', 'personas atendidas en Martes Ciudadano', 'personas atendidas'], ['E8-DP-PRO-01', 'trámites o servicios atendidos en plazo', 'trámites en plazo'], ['E8-PDC-C6-01', 'procesos estandarizados', 'procesos estandarizados']],
  },
  AJ: {
    icono: 'gavel',
    compromiso: '{m1} asesorías e intervenciones jurídicas a la ciudadanía y a las áreas del Ayuntamiento.',
    metas: [['E9-DJ-A2.1-02', 'asesorías e intervenciones jurídicas', 'asesorías jurídicas'], ['E9-DJ-A2.2-01', 'convenios con visto bueno jurídico', 'convenios revisados'], ['E9-SIN-A1.1-02', 'acciones de vigilancia y fiscalización', 'acciones de vigilancia']],
  },
}
// Claves de los indicadores que usa la agenda (para pedir sus metas a SIMA).
export const AGENDA_CLAVES = [...new Set(Object.values(AGENDA_EJES).flatMap(e => e.metas.map(m => m[0])))]
// Textos de la agenda que siguen siendo plantilla.
const ES_PLANTILLA = /\[[^\]\n]{1,120}\]/
export const agendaPendientes = () => [
  ...[AGENDA_ENTRADILLA, AGENDA_PRINCIPAL].filter(t => ES_PLANTILLA.test(t)).map(t => ({ cod: '', marca: t })),
  ...Object.entries(AGENDA_EJES).filter(([, e]) => ES_PLANTILLA.test(e.compromiso)).map(([cod, e]) => ({ cod, marca: e.compromiso })),
]

// ── Hacienda municipal: ingresos propios ─────────────────────────────────────
// Hoja «Ingresos sin participaciones» de la Tesorería Municipal (2 dic 2026;
// fuente confirmada por Planeación). `meses`: periodo del
// Informe (sep 2025 – ago 2026); `periodos`: total de cada año de la hoja
// (2026 = suma de los doce meses). Montos en pesos con centavos; el PDF los
// publica en pesos cerrados o en millones.
export const INGRESOS_PROPIOS = {
  meses: [
    ['Sep', 2025, 9601438.14], ['Oct', 2025, 9288035.87], ['Nov', 2025, 11260623.28], ['Dic', 2025, 22982141.22],
    ['Ene', 2026, 16204448.21], ['Feb', 2026, 12869766.42], ['Mar', 2026, 21302655.35], ['Abr', 2026, 14443165.05],
    ['May', 2026, 18756437.17], ['Jun', 2026, 10546842.57], ['Jul', 2026, 13089870.85], ['Ago', 2026, 8793327.12],
  ],
  periodos: [[2024, 104974856.93], [2025, 131569974.55], [2026, 169138751.25]],
  // {total}, {crecimiento}, {dosAnios}, {maximo}, {mesMaximo}, {segundo},
  // {mesSegundo} y {promedio} se calculan al generar el Informe.
  textos: [
    'Entre septiembre de 2025 y agosto de 2026, el Ayuntamiento de Apizaco obtuvo {total} de ingresos propios, sin contar las participaciones federales y estatales. Es la cifra más alta de los tres últimos años: {crecimiento} más que en 2025 y {dosAnios} más que en 2024.',
    'Más recursos propios dan al municipio mayor capacidad para sostener los servicios públicos, la obra y los programas sociales con menor dependencia de las transferencias. {mesMaximo} y {mesSegundo} concentraron la mayor recaudación del periodo, con {maximo} y {segundo}; el promedio mensual fue de {promedio}.',
  ],
  nota: 'Ingresos propios: ingresos del municipio sin participaciones. Cada año corresponde al periodo de septiembre a agosto. Fuente: Tesorería Municipal.',
}
