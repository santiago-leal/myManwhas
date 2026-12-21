import { PRIORITIES, priorityOf } from './utils.js';

/** Elementos no borrados (los borrados suaves siguen guardados para sincronizar). */
export const liveItems = items => items.filter(i => !i.deleted);

/** Título normalizado para comparar: sin mayúsculas, tildes ni signos. */
export const normalizeTitle = s =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Devuelve el manhwa (no borrado) con el mismo título, ignorando `exceptId`, o null. */
export function findDuplicate(items, title, exceptId) {
  const n = normalizeTitle(title);
  if (!n) return null;
  return items.find(i => !i.deleted && i.id !== exceptId && normalizeTitle(i.title) === n) || null;
}

const rank = i => PRIORITIES.indexOf(priorityOf(i));
const pos = i => (typeof i.position === 'number' ? i.position : Infinity);

/** Orden por prioridad (alta primero) y, dentro de cada prioridad, por el orden manual. */
const byPriority = (a, b) => rank(a) - rank(b) || pos(a) - pos(b) || a.updated - b.updated;

/**
 * Filtra por estado, prioridad, etiqueta, favoritos y texto (título o etiquetas), y ordena: 'title'
 * (alfabético según `locale`), 'chapter' (capítulo descendente), 'priority' (prioridad y orden
 * manual), 'rating' (calificación, sin calificar al final) o 'recent' (última modificación primero).
 */
export function visibleItems(items, { query = '', filter = 'todos', priority = 'todas', tag = '', favorites = false, sort = 'recent', locale } = {}) {
  const q = query.toLowerCase();
  const tg = tag.toLowerCase();
  const tagsOf = i => (i.tags || []).map(t => t.toLowerCase());
  const v = items.filter(i =>
    (filter === 'todos' || i.status === filter)
    && (priority === 'todas' || priorityOf(i) === priority)
    && (!favorites || i.favorite)
    && (!tg || tagsOf(i).includes(tg))
    && (i.title.toLowerCase().includes(q) || tagsOf(i).some(t => t.includes(q))));
  v.sort((a, b) =>
    sort === 'title' ? a.title.localeCompare(b.title, locale)
    : sort === 'chapter' ? b.ch - a.ch
    : sort === 'priority' ? byPriority(a, b)
    : sort === 'rating' ? (b.rating || 0) - (a.rating || 0) || b.updated - a.updated
    : b.updated - a.updated);
  return v;
}

/**
 * Avanza o retrocede `d` capítulos. Nunca baja de 0 ni pasa del total (si está definido).
 * Pendiente pasa a Leyendo (y guarda la fecha de inicio); restar desde Terminado vuelve a Leyendo.
 * Ya no marca Terminado sola: devuelve `reachedEnd` para que la interfaz lo ofrezca (HU-03).
 */
export function bumpItem(item, d, now = Date.now()) {
  let ch = Math.max(0, +(item.ch + d).toFixed(2));
  if (item.total) ch = Math.min(ch, item.total);
  const next = { ...item, ch, updated: now };
  if (item.status === 'pendiente' && d > 0) Object.assign(next, startFields(item, now));
  if (item.status === 'terminado' && item.total && ch < item.total) next.status = 'leyendo';
  const reachedEnd = !!item.total && ch >= item.total && next.status !== 'terminado';
  return { item: next, reachedEnd };
}

/** Campos al empezar a leer (HU-02): estado Leyendo y fecha de inicio. */
export const startFields = (item, now = Date.now()) => ({ status: 'leyendo', started: item.started || now });

/**
 * Mueve `id` una posición arriba (dir = -1) o abajo (dir = 1) dentro de su prioridad,
 * según el orden de `list` (la lista visible ordenada por prioridad).
 * Devuelve un mapa id → nueva posición, o null si no se puede mover.
 */
export function reorder(list, id, dir) {
  const i = list.findIndex(x => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length || priorityOf(list[i]) !== priorityOf(list[j])) return null;
  const group = list.filter(x => priorityOf(x) === priorityOf(list[i])).map(x => x.id);
  const a = group.indexOf(id);
  [group[a], group[a + dir]] = [group[a + dir], group[a]];
  return Object.fromEntries(group.map((gid, k) => [gid, k]));
}

/** ¿Se puede mover `id` en la dirección `dir`? (para activar o no los botones ↑ ↓) */
export const canMove = (list, id, dir) => reorder(list, id, dir) !== null;

/** Convierte "acción, Romance ,acción" en ['acción', 'Romance'] (sin vacíos ni repetidas). */
export function parseTags(text) {
  const seen = new Set();
  return (text || '').split(',').map(s => s.trim()).filter(s => {
    const k = s.toLowerCase();
    if (!s || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Todas las etiquetas usadas, sin repetir y en orden alfabético. */
export function allTags(items, locale) {
  const map = new Map();
  items.forEach(i => (i.tags || []).forEach(t => { if (!map.has(t.toLowerCase())) map.set(t.toLowerCase(), t); }));
  return [...map.values()].sort((a, b) => a.localeCompare(b, locale));
}

export const HISTORY_MAX = 300;
/** Avances seguidos dentro de esta ventana se juntan en un solo evento. */
export const MERGE_WINDOW = 30 * 60 * 1000;

/**
 * Agrega al historial los cambios de estado y de capítulo entre `prev` (null al crear) y `next`.
 * Eventos: { t, type: 'status' | 'progress', from, to }.
 */
export function historyFor(prev, next, now) {
  const h = [...(prev?.history || [])];
  if ((prev?.status ?? null) !== next.status) {
    h.push({ t: now, type: 'status', from: prev?.status ?? null, to: next.status });
  }
  if (prev && prev.ch !== next.ch) {
    const last = h[h.length - 1];
    if (last?.type === 'progress' && now - last.t < MERGE_WINDOW) {
      h[h.length - 1] = { ...last, t: now, to: next.ch };
    } else {
      h.push({ t: now, type: 'progress', from: prev.ch, to: next.ch });
    }
  }
  return h.slice(-HISTORY_MAX);
}

/**
 * Completa un cambio: fecha de inicio al pasar a Leyendo, fecha de fin al pasar a Terminado,
 * historial y fecha de modificación.
 */
export function applyChange(prev, next, now = Date.now()) {
  const out = { ...next, updated: now };
  if (out.status === 'leyendo' && !out.started) out.started = now;
  if (out.status === 'terminado' && prev?.status !== 'terminado') out.finished = now;
  out.history = historyFor(prev, out, now);
  return out;
}
