import { describe, expect, it } from 'vitest';
import { computeStats } from './stats.js';

const now = new Date(2026, 11, 20).getTime(); // 20 dic 2026
const day = (y, m, d) => new Date(y, m, d).getTime();

const items = [
  { status: 'leyendo', rating: null, tags: ['Acción', 'isekai'], history: [
    { t: day(2026, 11, 2), type: 'progress', from: 0, to: 10 },
    { t: day(2026, 11, 5), type: 'progress', from: 10, to: 8 }, // restar no descuenta
    { t: day(2026, 10, 3), type: 'progress', from: 2, to: 5 },
    { t: day(2025, 0, 1), type: 'progress', from: 0, to: 99 }, // fuera de los 6 meses
    { t: day(2026, 11, 1), type: 'status', from: 'pendiente', to: 'leyendo' },
  ] },
  { status: 'terminado', rating: 9, tags: ['acción'] },
  { status: 'terminado', rating: 6 },
  { status: 'pendiente' },
];

describe('computeStats', () => {
  const s = computeStats(items, { now });

  it('cuenta por estado', () => {
    expect(s.total).toBe(4);
    expect(s.byStatus).toEqual({ leyendo: 1, pendiente: 1, pausado: 0, terminado: 2, abandonado: 0 });
  });

  it('suma capítulos leídos por mes en los últimos 6 meses', () => {
    expect(s.months.map(m => m.key)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    expect(s.months.map(m => m.chapters)).toEqual([0, 0, 0, 0, 3, 10]);
  });

  it('ordena las etiquetas por uso sin distinguir mayúsculas', () => {
    expect(s.topTags).toEqual([{ name: 'Acción', count: 2 }, { name: 'isekai', count: 1 }]);
  });

  it('promedia solo los calificados', () => {
    expect(s.rating).toEqual({ avg: 7.5, count: 2 });
  });

  it('funciona con la lista vacía', () => {
    expect(computeStats([], { now })).toMatchObject({ total: 0, topTags: [], rating: { avg: null, count: 0 } });
  });
});
