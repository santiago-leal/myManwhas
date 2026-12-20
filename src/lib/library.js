/** Elementos no borrados (los borrados suaves siguen guardados para sincronizar). */
export const liveItems = items => items.filter(i => !i.deleted);

/**
 * Filtra por estado y texto, y ordena: 'title' (alfabético según `locale`),
 * 'chapter' (capítulo descendente) o 'recent' (última modificación primero).
 */
export function visibleItems(items, { query = '', filter = 'todos', sort = 'recent', locale } = {}) {
  const q = query.toLowerCase();
  const v = items.filter(i => (filter === 'todos' || i.status === filter) && i.title.toLowerCase().includes(q));
  v.sort((a, b) =>
    sort === 'title' ? a.title.localeCompare(b.title, locale)
    : sort === 'chapter' ? b.ch - a.ch
    : b.updated - a.updated);
  return v;
}
