-- Pega todo esto en Supabase → SQL Editor → New query → Run.
-- Crea la tabla donde las páginas guardan lo que los dos comparten.
--
-- OJO: la clave «anon» está publicada en la página, así que cualquiera
-- que la tenga puede leer, agregar y cambiar estas filas (no borrarlas).

create table if not exists public.estado_compartido (
  clave       text primary key check (char_length(clave) between 1 and 120),
  valor       jsonb not null check (pg_column_size(valor) <= 100000),
  actualizado timestamptz not null default now()
);

alter table public.estado_compartido enable row level security;

revoke all on public.estado_compartido from anon;
grant select, insert, update on public.estado_compartido to anon;

drop policy if exists "leer"    on public.estado_compartido;
drop policy if exists "agregar" on public.estado_compartido;
drop policy if exists "cambiar" on public.estado_compartido;

create policy "leer"    on public.estado_compartido for select to anon using (true);
create policy "agregar" on public.estado_compartido for insert to anon with check (true);
create policy "cambiar" on public.estado_compartido for update to anon using (true) with check (true);

notify pgrst, 'reload schema';
