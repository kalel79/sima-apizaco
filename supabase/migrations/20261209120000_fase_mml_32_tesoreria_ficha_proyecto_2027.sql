-- fase_mml_32: Tesorería captura la Ficha del Proyecto 2027 de TODOS los programas.
--
-- La Ficha del Proyecto (pestaña Encabezado del Expediente MML) escribe en tres
-- tablas: ficha_proyecto, ficha_fuente_financiamiento y presupuesto_programa.
-- Hasta ahora solo admin/planeación podían escribirlas. Se agrega una política
-- adicional (las políticas permisivas se suman con OR) para los usuarios del
-- área 21 (Tesorería), limitada al ejercicio 2027 y a cualquier programa.
-- Las demás tablas del Expediente no cambian: Tesorería sigue editando solo
-- las de su propio programa (037), como cualquier enlace.

drop policy if exists ficha_proyecto_write_tesoreria_2027 on public.ficha_proyecto;
create policy ficha_proyecto_write_tesoreria_2027 on public.ficha_proyecto
  for all to authenticated
  using      (get_my_area_id() = 21 and anio = 2027)
  with check (get_my_area_id() = 21 and anio = 2027);

drop policy if exists ficha_fuente_write_tesoreria_2027 on public.ficha_fuente_financiamiento;
create policy ficha_fuente_write_tesoreria_2027 on public.ficha_fuente_financiamiento
  for all to authenticated
  using      (get_my_area_id() = 21 and anio = 2027)
  with check (get_my_area_id() = 21 and anio = 2027);

drop policy if exists presupuesto_write_tesoreria_2027 on public.presupuesto_programa;
create policy presupuesto_write_tesoreria_2027 on public.presupuesto_programa
  for all to authenticated
  using      (get_my_area_id() = 21 and anio = 2027)
  with check (get_my_area_id() = 21 and anio = 2027);
