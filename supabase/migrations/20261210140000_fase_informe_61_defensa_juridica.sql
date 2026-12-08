-- Respuesta al oficio DIC/R3/003/2026, obs. 23: la defensa jurídica reduce
-- lo reclamado; no es un pago menor. Aprobado por el usuario el 8 dic.
-- Sin BEGIN/COMMIT.

-- Antes
select id, accion, descripcion, diagrama->>'cifra_etiqueta' etiqueta from informe_acciones where id = 354;

update informe_acciones set
  accion = 'Defensa jurídica en juicios laborales: reclamaciones reducidas en $36,332,365',
  descripcion = replace(descripcion,
    'el municipio cubrió sus obligaciones legales y pagó $36,332,365 menos que el monto reclamado: $27,847,536 en juicios laborales, $2,206,488 en convenios fuera de juicio y $6,278,341 por las estrategias jurídicas.',
    'el municipio cubrió sus obligaciones legales y las cantidades reclamadas se redujeron en $36,332,365: $27,847,536 en juicios laborales, $2,206,488 en convenios fuera de juicio y $6,278,341 mediante estrategias jurídicas.'),
  diagrama = jsonb_set(diagrama, '{cifra_etiqueta}', '"de reducción en lo reclamado"')
 where id = 354 and descripcion like '%pagó $36,332,365 menos%';

update informe_acciones set cifra_etiqueta = 'de reducción en lo reclamado en juicios y convenios'
 where id = 354 and cifra_etiqueta = 'menos que lo reclamado en juicios y convenios';

-- Después
select id, accion, descripcion, diagrama->>'cifra_etiqueta' etiqueta from informe_acciones where id = 354;
