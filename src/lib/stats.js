import { STATUSES } from './utils.js';
import { allTags } from './library.js';

const monthKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

/**
 * Estadísticas básicas (RF-14, HU-09) a partir de los manhwas no borrados:
 * - byStatus: total por estado.
 * - months: capítulos leídos en los últimos `months` meses (del más antiguo al actual), sumando
 *   los avances del historial. Solo cuenta lo que avanzó; restar capítulos no descuenta.
 * - topTags: las 5 etiquetas más usadas (la app no tiene géneros; las etiquetas hacen ese papel).
 * - rating: promedio de calificación y cuántos están calificados.
 */
export function computeStats(items, { now = Date.now(), months = 6 } = {}) {
  const byStatus = Object.fromEntries(STATUSES.map(s => [s, 0]));
  items.forEach(i => { if (i.status in byStatus) byStatus[i.status] += 1; });

  const base = new Date(now);
  const slots = Array.from({ length: months }, (_, k) => {
    const d = new Date(base.getFullYear(), base.getMonth() - (months - 1 - k), 1);
    return { key: monthKey(d), date: d, chapters: 0 };
  });
  const byKey = Object.fromEntries(slots.map(s => [s.key, s]));
  items.forEach(i => (i.history || []).forEach(e => {
    if (e.type !== 'progress' || !(e.to > e.from)) return;
    const slot = byKey[monthKey(new Date(e.t))];
    if (slot) slot.chapters += +(e.to - e.from).toFixed(2);
  }));

  const count = new Map();
  items.forEach(i => (i.tags || []).forEach(t => count.set(t.toLowerCase(), (count.get(t.toLowerCase()) || 0) + 1)));
  const topTags = allTags(items)
    .map(name => ({ name, count: count.get(name.toLowerCase()) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const rated = items.filter(i => i.rating);
  const avg = rated.length ? Math.round((rated.reduce((s, i) => s + i.rating, 0) / rated.length) * 10) / 10 : null;

  return { total: items.length, byStatus, months: slots, topTags, rating: { avg, count: rated.length } };
}
