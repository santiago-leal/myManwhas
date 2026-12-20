-- Fase 2: calificación y reseña (RF-11), fecha de fin, etiquetas (RF-13) e historial (RF-16).
-- Solo añade columnas; las políticas RLS por usuario no cambian.
alter table public.manhwas
  add column if not exists rating smallint,
  add column if not exists review text not null default '',
  add column if not exists finished bigint,
  add column if not exists tags text[] not null default '{}',
  add column if not exists history jsonb not null default '[]'::jsonb;

alter table public.manhwas
  add constraint manhwas_rating_check check (rating is null or rating between 1 and 10);
