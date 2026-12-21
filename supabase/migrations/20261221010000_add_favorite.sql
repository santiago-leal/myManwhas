-- Favoritos: marca simple por manhwa. Solo añade una columna; las políticas RLS por usuario no cambian.
alter table public.manhwas
  add column if not exists favorite boolean not null default false;
