-- fase_mml_33: nuevo titular de la Secretaría del Ayuntamiento en el
-- Expediente MML: Mtro. José Víctor Tejeda Rosales.
--
-- El nombre del titular puede estar en cuatro lugares del Expediente:
--   1. area_titulares           → firma Vo. Bo. del Acuse de MIR y POA del área.
--   2. firmas_programa (ELABORO) → firma "Responsable del Proyecto" al pie.
--   3. programas.elaboro_*      → respaldo de esa misma firma.
--   4. ficha_proyecto.lider_*   → "Líder del proyecto" de la Ficha.
-- El 1 se cambia siempre. Del 2 al 4 solo se cambian los renglones cuyo cargo
-- es el del Secretario del Ayuntamiento, para no pisar a otro responsable.
-- Los cargos existentes se conservan. Idempotente.

do $$
declare
  v_area   integer;
  v_nombre constant text := 'Mtro. José Víctor Tejeda Rosales';
  -- "Secretario/a/ía del (H.) Ayuntamiento", con o sin acento.
  v_cargo  constant text := 'secretar%ayuntamiento%';
begin
  select id into strict v_area
    from public.areas
   where nombre ilike 'Secretar_a del Ayuntamiento';

  insert into public.area_titulares (area_id, nombre, cargo)
  values (v_area, v_nombre, 'Secretario del Ayuntamiento')
  on conflict (area_id) do update set nombre = excluded.nombre;

  update public.firmas_programa
     set nombre = v_nombre
   where rol_firma = 'ELABORO' and cargo ilike v_cargo and nombre <> v_nombre;

  update public.programas
     set elaboro_nombre = v_nombre
   where elaboro_cargo ilike v_cargo and elaboro_nombre is distinct from v_nombre;

  update public.ficha_proyecto
     set lider_nombre = v_nombre
   where lider_cargo ilike v_cargo and lider_nombre is distinct from v_nombre;
end $$;
