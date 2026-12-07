-- ============================================================
-- FASE INFORME 35 — Juzgado Municipal #141: infografía unificada
-- Las fotos de la #141 eran actas convenio con datos de particulares (se
-- borraron el 7 dic 2026). El gráfico del convenio que las sustituyó salía a
-- 4 cm en la columna lateral, ilegible; se integra aquí en la infografía de
-- la acción (tipo «flujo»), a tamaño completo. Mismas cifras: 31 de 36, 86 %.
-- La foto 658 (el gráfico como imagen) se borra desde la app, no aquí.
-- Diagrama anterior (tipo «proporcion»), por si hay que volver:
-- {"pct":"86%","pie":"Justicia cívica","tipo":"proporcion","lista":{"items":["Mediación entre las partes","Conciliación","Sin escalar a instancias judiciales"],"titulo":"Cómo se resolvieron"},"parte":31,"total":36,"titulo":"Conflictos resueltos con diálogo","unidad":"casos de justicia cívica","pie_der":"Sep 2025 – Ago 2026","etiqueta":"Juzgado Municipal · Justicia cívica","pct_etiqueta":"de los casos con resolución favorable","parte_etiqueta":"31 resueltos favorablemente","resto_etiqueta":"Otros casos"}
-- Solo cambia si sigue siendo el diagrama anterior. Se puede ejecutar más de una vez.
-- ============================================================

UPDATE public.informe_acciones
SET diagrama = '{"tipo":"flujo","etiqueta":"Juzgado Municipal · Justicia cívica","titulo":"Conflictos resueltos con diálogo","cifra":"86%","cifra_etiqueta":"de los casos con resolución favorable","sub":"31 de 36 casos de justicia cívica","pasos":[{"t":"Presentación del conflicto","s":"Ante el Juzgado Municipal"},{"t":"Mediación entre las partes","s":"Diálogo para llegar a un acuerdo"},{"t":"Acta convenio","s":"Firmada por las partes"},{"t":"Caso concluido","s":"Sin instancias judiciales"}],"pie":"Justicia cívica","pie_der":"Sep 2025 – Ago 2026"}'::jsonb
WHERE id = 141 AND diagrama->>'tipo' = 'proporcion';

-- Comprobación: tipo flujo, cifra 86%, 4 pasos.
SELECT id, diagrama->>'tipo' AS tipo, diagrama->>'cifra' AS cifra, jsonb_array_length(diagrama->'pasos') AS pasos
FROM public.informe_acciones WHERE id = 141;
