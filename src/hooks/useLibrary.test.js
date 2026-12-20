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

  it('sumar capítulos marca terminado al llegar al total', () => {
    const { result } = setup();
    act(() => result.current.save(base));
    const id = result.current.items[0].id;
    act(() => result.current.bump(id, 2));
    expect(result.current.items[0]).toMatchObject({ ch: 12, status: 'terminado' });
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
});
