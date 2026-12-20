# Decisiones

Decisiones tomadas al implementar el documento de requisitos cuando algo era ambiguo.
Se eligió la opción más simple; cualquiera se puede cambiar.

## Fase 1 (20 dic 2026)

- **Nombres de estados.** Se conservan `pausado` y `terminado` (los que ya usa la app y la base),
  en vez de `en_pausa` y `completado` del documento, para no migrar datos existentes.
- **+1 al llegar al total (HU-03).** El capítulo nunca pasa del total. Al llegar, se abre un diálogo
  que ofrece marcar Terminado; ya no se marca solo. Si el manhwa ya está Terminado, el botón + queda desactivado.
- **Empezar (RF-07, HU-02).** Botón "Empezar a leer" en las tarjetas de Pendiente: cambia a Leyendo,
  conserva el capítulo y guarda la fecha de inicio (`started`). Pulsar +1 en un pendiente hace lo mismo.
  La fecha de inicio se guarda una sola vez (la primera vez que pasa a Leyendo).
- **Estado por defecto al añadir (HU-01).** Pendiente, con prioridad media.
- **Prioridad (RF-06, HU-05).** Campo `priority` (alta, media, baja; media por defecto). Se elige en el
  formulario solo cuando el estado es Pendiente. El filtro por prioridad aparece al filtrar por Pendiente.
- **Orden manual.** Nuevo orden "Prioridad y mi orden": alta → media → baja y, dentro de cada prioridad,
  el orden manual (`position`). Las flechas ↑ ↓ solo mueven dentro de la misma prioridad. Se usan botones
  y no arrastrar para que funcione con teclado y en el celular (RNF-07).
- **Duplicados (RF-15).** Se comparan títulos sin mayúsculas, tildes ni signos. Si ya existe, el formulario
  avisa y el botón pasa a "Guardar de todos modos"; no se bloquea.
- **Migración.** `supabase/migrations/20261220223000_add_priority_position_started.sql` solo añade columnas;
  las políticas RLS por usuario no cambian.
