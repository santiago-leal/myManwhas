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

## Fase 2 (20 dic 2026)

- **Calificación (RF-11, HU-08).** Campo `rating` de 1 a 10 (opcional) y reseña corta (`review`, hasta 500
  caracteres). Se piden en el diálogo que aparece al llegar al último capítulo, y en el formulario solo
  cuando el estado es Terminado. La tarjeta muestra ★ y la reseña.
- **Fecha de fin.** `finished` se guarda cuando el manhwa pasa a Terminado (y se renueva si se vuelve a terminar).
- **Etiquetas (RF-13).** Se guardan como lista (`tags text[]`) dentro de la misma fila, no en una tabla
  aparte con relación muchos a muchos: así se sincronizan igual que el resto sin cambiar el sistema de sync.
  Se escriben separadas por comas y el formulario sugiere las ya usadas. Hay filtro por etiqueta y la
  búsqueda también encuentra etiquetas. Las mayúsculas no cuentan para comparar.
- **Orden por calificación (RF-13).** "Calificación ↓": de mayor a menor, las sin calificar al final.
  El orden por fecha ya existía ("Último leído").
- **Historial (RF-16).** Se guarda como lista JSON (`history jsonb`) en la fila del manhwa, no como tabla
  `evento_lectura`, por la misma razón que las etiquetas. Cada evento: `{ t, type: 'status' | 'progress', from, to }`.
  Los avances seguidos en menos de 30 minutos se juntan en uno ("Capítulo 10 → 15") y se guardan los últimos
  300 eventos. Si se edita el mismo manhwa en dos dispositivos sin conexión, gana la última versión
  completa, como ya pasaba con el resto de campos. Se ve al editar, en "Historial".
- **Migración.** `supabase/migrations/20261220224000_add_rating_tags_history.sql` solo añade columnas;
  las políticas RLS por usuario no cambian.

## Estadísticas (20 dic 2026)

- **Prioridad baja, a pedido.** Una ventana sencilla desde el botón "Estadísticas" del pie de página, sin
  pantalla propia ni librería de gráficos.
- **Qué muestra (RF-14, HU-09).** Total por estado, calificación media, capítulos leídos por mes (últimos
  6 meses) y las 5 etiquetas más usadas.
- **Capítulos por mes.** Salen del historial: se suman los avances y restar no descuenta. Como el historial
  empezó con la fase 2, los meses anteriores salen en 0.
- **Géneros.** La app no tiene campo de géneros, así que "géneros más leídos" se muestra con las etiquetas.

## Favoritos (21 dic 2026)

- **Marca simple.** Columna `favorite boolean` (falso por defecto) en cada manhwa. No es un estado ni una
  lista aparte: es independiente del estado de lectura y de la prioridad.
- **Dónde se marca.** Botón ♡/♥ en la tarjeta (un toque) y casilla "Favorito" al editar.
- **Cómo se ven.** Botón "Favoritos" en la barra que muestra solo los favoritos y se combina con el resto de
  filtros. No se añadió un orden especial ni una sección fija arriba; si lo quieres, es un cambio pequeño.
- **Migración.** `supabase/migrations/20261221010000_add_favorite.sql` solo añade una columna; la
  política RLS por usuario no cambia.
