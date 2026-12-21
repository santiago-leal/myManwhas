import { describe, expect, it } from 'vitest';
import {
  MERGE_WINDOW, allTags, applyChange, bumpItem, canMove, findDuplicate, historyFor, liveItems, normalizeTitle,
  parseTags, reorder, visibleItems,
} from './library.js';

const items = [
  { id: '1', title: 'Solo Leveling', ch: 179, status: 'terminado', updated: 100 },
  { id: '2', title: 'Omniscient Reader', ch: 250, status: 'leyendo', updated: 300 },
  { id: '3', title: 'Ávido lector', ch: 12, status: 'leyendo', updated: 200 },
  { id: '4', title: 'Borrado', ch: 5, status: 'leyendo', updated: 400, deleted: true },
];

const ids = list => list.map(i => i.id);

describe('liveItems', () => {
  it('oculta los borrados suaves', () => {
    expect(ids(liveItems(items))).toEqual(['1', '2', '3']);
  });
});

describe('visibleItems', () => {
  const live = liveItems(items);

  it('ordena por recientes por defecto', () => {
    expect(ids(visibleItems(live))).toEqual(['2', '3', '1']);
  });

  it('ordena por título según el idioma', () => {
    expect(ids(visibleItems(live, { sort: 'title', locale: 'es' }))).toEqual(['3', '2', '1']);
  });

  it('ordena por capítulo de mayor a menor', () => {
    expect(ids(visibleItems(live, { sort: 'chapter' }))).toEqual(['2', '1', '3']);
  });

  it('filtra por estado', () => {
    expect(ids(visibleItems(live, { filter: 'terminado' }))).toEqual(['1']);
  });

  it('busca por título sin distinguir mayúsculas', () => {
    expect(ids(visibleItems(live, { query: 'READER' }))).toEqual(['2']);
  });

  it('combina filtro y búsqueda', () => {
    expect(ids(visibleItems(live, { filter: 'leyendo', query: 'solo' }))).toEqual([]);
  });

  it('no modifica la lista original', () => {
    const copy = [...live];
    visibleItems(live, { sort: 'title' });
    expect(live).toEqual(copy);
  });
});

describe('bumpItem', () => {
  const item = { id: 'x', title: 'T', ch: 10, total: 12, status: 'leyendo', updated: 1 };

  it('suma uno y no avisa antes del final', () => {
    expect(bumpItem(item, 1, 5)).toEqual({ item: { ...item, ch: 11, updated: 5 }, reachedEnd: false });
  });

  it('no supera el total y avisa al llegar', () => {
    const r = bumpItem(item, 5);
    expect(r.item.ch).toBe(12);
    expect(r.item.status).toBe('leyendo');
    expect(r.reachedEnd).toBe(true);
  });

  it('sin total no hay tope ni aviso', () => {
    const r = bumpItem({ ...item, total: null }, 5);
    expect(r).toMatchObject({ item: { ch: 15 }, reachedEnd: false });
  });

  it('un pendiente pasa a leyendo con fecha de inicio', () => {
    const r = bumpItem({ ...item, ch: 0, status: 'pendiente' }, 1, 7);
    expect(r.item).toMatchObject({ ch: 1, status: 'leyendo', started: 7 });
  });

  it('restar desde terminado vuelve a leyendo; terminado en el total no vuelve a avisar', () => {
    const done = { ...item, ch: 12, status: 'terminado' };
    expect(bumpItem(done, -1).item.status).toBe('leyendo');
    expect(bumpItem(done, 1)).toMatchObject({ item: { ch: 12, status: 'terminado' }, reachedEnd: false });
  });
});

describe('duplicados', () => {
  const list = [
    { id: '1', title: 'Solo Leveling' },
    { id: '2', title: 'Borrado', deleted: true },
  ];

  it('normaliza mayúsculas, tildes y signos', () => {
    expect(normalizeTitle('  Sólo-Leveling!! ')).toBe('solo leveling');
  });

  it('encuentra el título repetido', () => {
    expect(findDuplicate(list, 'solo leveling')?.id).toBe('1');
  });

  it('ignora el propio manhwa al editar y los borrados', () => {
    expect(findDuplicate(list, 'Solo Leveling', '1')).toBeNull();
    expect(findDuplicate(list, 'borrado')).toBeNull();
  });
});

describe('prioridad y orden manual', () => {
  const pend = [
    { id: 'a', title: 'A', ch: 0, status: 'pendiente', priority: 'baja', updated: 1 },
    { id: 'b', title: 'B', ch: 0, status: 'pendiente', priority: 'alta', position: 1, updated: 2 },
    { id: 'c', title: 'C', ch: 0, status: 'pendiente', priority: 'alta', position: 0, updated: 3 },
    { id: 'd', title: 'D', ch: 0, status: 'pendiente', updated: 4 },
  ];

  it('ordena alta, media (o sin prioridad), baja y luego por posición', () => {
    expect(ids(visibleItems(pend, { sort: 'priority' }))).toEqual(['c', 'b', 'd', 'a']);
  });

  it('filtra por prioridad; sin prioridad cuenta como media', () => {
    expect(ids(visibleItems(pend, { priority: 'alta' }))).toEqual(['c', 'b']);
    expect(ids(visibleItems(pend, { priority: 'media' }))).toEqual(['d']);
  });

  it('reordena dentro de la misma prioridad', () => {
    const v = visibleItems(pend, { sort: 'priority' });
    expect(reorder(v, 'b', -1)).toEqual({ b: 0, c: 1 });
  });

  it('no mueve a otra prioridad ni fuera de la lista', () => {
    const v = visibleItems(pend, { sort: 'priority' });
    expect(canMove(v, 'c', -1)).toBe(false);
    expect(canMove(v, 'b', 1)).toBe(false);
    expect(canMove(v, 'a', 1)).toBe(false);
    expect(canMove(v, 'c', 1)).toBe(true);
  });
});

describe('etiquetas', () => {
  it('separa por comas, quita vacíos y repetidas sin importar mayúsculas', () => {
    expect(parseTags(' acción, Romance,, ACCIÓN ,isekai')).toEqual(['acción', 'Romance', 'isekai']);
  });

  it('lista todas las etiquetas sin repetir', () => {
    const list = [{ tags: ['Romance', 'acción'] }, { tags: ['romance'] }, {}];
    expect(allTags(list, 'es')).toEqual(['acción', 'Romance']);
  });

  it('filtra por etiqueta y la búsqueda también mira las etiquetas', () => {
    const list = [
      { id: '1', title: 'A', ch: 0, updated: 1, tags: ['Isekai'] },
      { id: '2', title: 'B', ch: 0, updated: 2, tags: ['romance'] },
    ];
    expect(ids(visibleItems(list, { tag: 'isekai' }))).toEqual(['1']);
    expect(ids(visibleItems(list, { query: 'roman' }))).toEqual(['2']);
  });
});

describe('orden por calificación', () => {
  it('pone primero la más alta y al final las sin calificar', () => {
    const list = [
      { id: '1', title: 'A', ch: 0, updated: 3 },
      { id: '2', title: 'B', ch: 0, updated: 1, rating: 9 },
      { id: '3', title: 'C', ch: 0, updated: 2, rating: 6 },
    ];
    expect(ids(visibleItems(list, { sort: 'rating' }))).toEqual(['2', '3', '1']);
  });
});

describe('historial y fechas', () => {
  const base = { id: 'x', title: 'T', ch: 3, status: 'leyendo', started: 1, history: [] };

  it('al crear anota el estado inicial', () => {
    expect(historyFor(null, { ...base }, 10)).toEqual([{ t: 10, type: 'status', from: null, to: 'leyendo' }]);
  });

  it('anota cambios de estado y de capítulo', () => {
    const h = historyFor(base, { ...base, ch: 5, status: 'pausado' }, 10);
    expect(h).toEqual([
      { t: 10, type: 'status', from: 'leyendo', to: 'pausado' },
      { t: 10, type: 'progress', from: 3, to: 5 },
    ]);
  });

  it('junta avances seguidos y separa los que están lejos en el tiempo', () => {
    let item = { ...base };
    item = applyChange(item, { ...item, ch: 4 }, 100);
    item = applyChange(item, { ...item, ch: 5 }, 200);
    expect(item.history).toEqual([{ t: 200, type: 'progress', from: 3, to: 5 }]);
    item = applyChange(item, { ...item, ch: 6 }, 200 + MERGE_WINDOW);
    expect(item.history).toHaveLength(2);
  });

  it('pone fecha de fin al terminar y no la cambia si sigue terminado', () => {
    const done = applyChange(base, { ...base, status: 'terminado' }, 50);
    expect(done.finished).toBe(50);
    expect(applyChange(done, { ...done, notes: 'x' }, 90).finished).toBe(50);
  });

  it('no anota nada si no cambian estado ni capítulo', () => {
    expect(applyChange(base, { ...base, notes: 'hola' }, 10).history).toEqual([]);
  });
});

describe('favoritos', () => {
  const list = [
    { id: '1', title: 'A', ch: 0, updated: 1, favorite: true },
    { id: '2', title: 'B', ch: 0, updated: 2 },
  ];
  it('muestra solo favoritos y se combina con los otros filtros', () => {
    expect(ids(visibleItems(list, { favorites: true }))).toEqual(['1']);
    expect(ids(visibleItems(list, { favorites: true, query: 'b' }))).toEqual([]);
    expect(ids(visibleItems(list))).toEqual(['2', '1']);
  });
});
