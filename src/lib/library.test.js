import { describe, expect, it } from 'vitest';
import { liveItems, visibleItems } from './library.js';

const items = [
  { id: '1', title: 'Solo Leveling', ch: 179, status: 'terminado', updated: 100 },
  { id: '2', title: 'Omniscient Reader', ch: 250, status: 'leyendo', updated: 300 },
  { id: '3', title: 'Ávido lector', ch: 12, status: 'leyendo', updated: 200 },
  { id: '4', title: 'Borrado', ch: 5, status: 'leyendo', updated: 400, deleted: true },
];

const ids = list => list.map(i => i.id);

describe('liveItems', () => {
  it('oculta los borrados suaves', () => {
    expect(ids(liveItems(items))).toEqual(['1', '2', '3', '4']); // ROTA A PROPÓSITO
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
