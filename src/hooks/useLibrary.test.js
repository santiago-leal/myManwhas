import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLibrary } from './useLibrary.js';
import { KEYS, readJSON, writeJSON } from '../lib/storage.js';

// Sin sesión: no se llama a la red, solo se guarda en localStorage.
const setup = () => {
  const authRef = { current: null };
  const client = { request: () => { throw new Error('no debería llamarse sin sesión'); } };
  return renderHook(() => useLibrary(authRef, client));
};

const base = { title: 'Solo Leveling', ch: 10, total: 12, status: 'leyendo', url: '', cover: '', notes: '' };

describe('useLibrary', () => {
  it('carga la lista guardada', () => {
    writeJSON(KEYS.items, [{ id: 'x', ...base, updated: 1, deleted: false }]);
    const { result } = setup();
    expect(result.current.items).toHaveLength(1);
  });

  it('crea un manhwa, lo guarda y lo marca como pendiente', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const [item] = result.current.items;
    expect(item).toMatchObject({ ...base, deleted: false });
    expect(item.id).toBeTruthy();
    expect(readJSON(KEYS.items)).toEqual(result.current.items);
    expect(readJSON(KEYS.pending)).toEqual([item.id]);
    expect(result.current.pendingCount()).toBe(1);
  });

  it('edita un manhwa existente', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const id = result.current.items[0].id;
    act(() => result.current.save({ title: 'Nuevo título' }, id));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]).toMatchObject({ id, title: 'Nuevo título', ch: 10 });
  });

  it('eliminar es un borrado suave que se conserva para sincronizar', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const id = result.current.items[0].id;
    act(() => result.current.remove(id));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].deleted).toBe(true);
    expect(readJSON(KEYS.items)[0].deleted).toBe(true);
    expect(readJSON(KEYS.pending)).toContain(id);
  });

  it('sumar capítulos no pasa del total y avisa al llegar, sin marcar terminado (HU-03)', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const id = result.current.items[0].id;
    let reached;
    act(() => { reached = result.current.bump(id, 5); });
    expect(reached).toBe(true);
    expect(result.current.items[0]).toMatchObject({ ch: 12, status: 'leyendo' });
    act(() => result.current.setStatus(id, 'terminado'));
    expect(result.current.items[0].status).toBe('terminado');
  });

  it('empezar un pendiente lo pasa a leyendo y guarda la fecha de inicio (HU-02)', () => {
    const { result } = setup();
    act(() => result.current.save({ ...base, ch: 0, status: 'pendiente' }));
    const id = result.current.items[0].id;
    expect(result.current.items[0].started).toBeUndefined();
    act(() => result.current.setStatus(id, 'leyendo'));
    expect(result.current.items[0]).toMatchObject({ status: 'leyendo', ch: 0 });
    expect(result.current.items[0].started).toEqual(expect.any(Number));
  });

  it('guardar con estado leyendo pone fecha de inicio una sola vez', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const { id, started } = result.current.items[0];
    expect(started).toEqual(expect.any(Number));
    act(() => result.current.save({ ...base, status: 'pausado' }, id));
    act(() => result.current.save({ ...base, status: 'leyendo' }, id));
    expect(result.current.items[0].started).toBe(started);
  });

  it('el orden manual solo marca para sincronizar lo que cambió', () => {
    writeJSON(KEYS.items, [
      { id: 'a', ...base, position: 0, updated: 1, deleted: false },
      { id: 'b', ...base, position: 1, updated: 1, deleted: false },
    ]);
    const { result } = setup();
    act(() => result.current.setPositions({ a: 0, b: 2 }));
    expect(result.current.items.find(i => i.id === 'b').position).toBe(2);
    expect(readJSON(KEYS.pending)).toEqual(['b']);
  });

  it('restar capítulos vuelve a leyendo y nunca baja de 0', () => {
    const { result } = setup();
    act(() => result.current.save({ ...base, ch: 12, status: 'terminado' }));
    const id = result.current.items[0].id;
    act(() => result.current.bump(id, -1));
    expect(result.current.items[0]).toMatchObject({ ch: 11, status: 'leyendo' });
    act(() => result.current.bump(id, -50));
    expect(result.current.items[0].ch).toBe(0);
  });

  it('importar reemplaza la lista con borrados suaves de lo que no viene', () => {
    writeJSON(KEYS.items, [
      { id: 'a', ...base, updated: 1, deleted: false },
      { id: 'b', ...base, title: 'Otro', updated: 1, deleted: false },
    ]);
    const { result } = setup();
    act(() => result.current.replaceAll([{ id: 'b', ...base, title: 'Otro (importado)' }, { id: 'c', ...base }]));
    const byId = Object.fromEntries(result.current.items.map(i => [i.id, i]));
    expect(byId.a.deleted).toBe(true);
    expect(byId.b).toMatchObject({ title: 'Otro (importado)', deleted: false });
    expect(byId.c.deleted).toBe(false);
    expect(result.current.pendingCount()).toBe(3);
  });

  it('las acciones dejan rastro en el historial', () => {
    const { result } = setup();
    act(() => result.current.save({ ...base, ch: 0, status: 'pendiente' }));
    const id = result.current.items[0].id;
    act(() => result.current.bump(id, 1));
    const types = result.current.items[0].history.map(e => e.type + ':' + e.to);
    expect(types).toEqual(['status:pendiente', 'status:leyendo', 'progress:1']);
  });

  it('marcar favorito se guarda y se marca para sincronizar', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const id = result.current.items[0].id;
    act(() => result.current.toggleFavorite(id));
    expect(result.current.items[0].favorite).toBe(true);
    expect(readJSON(KEYS.items)[0].favorite).toBe(true);
    act(() => result.current.toggleFavorite(id));
    expect(result.current.items[0].favorite).toBe(false);
  });
});
