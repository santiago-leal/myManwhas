-- Fase 1: prioridad de pendientes (RF-06), orden manual y fecha de inicio (HU-02).
-- Solo añade columnas; las políticas RLS por usuario no cambian.
alter table public.manhwas
  add column if not exists priority text not null default 'media',
  add column if not exists position double precision,
  add column if not exists started bigint;

alter table public.manhwas
  add constraint manhwas_priority_check check (priority in ('alta', 'media', 'baja'));
