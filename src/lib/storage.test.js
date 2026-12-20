import { describe, expect, it } from 'vitest';
import { KEYS, readJSON, removeKey, writeJSON } from './storage.js';

describe('storage', () => {
  it('guarda y lee JSON', () => {
    writeJSON(KEYS.items, [{ id: 'a', title: 'Solo Leveling' }]);
    expect(readJSON(KEYS.items)).toEqual([{ id: 'a', title: 'Solo Leveling' }]);
  });

  it('devuelve el valor por defecto si no hay nada guardado', () => {
    expect(readJSON(KEYS.items, [])).toEqual([]);
    expect(readJSON(KEYS.auth)).toBeNull();
  });

  it('devuelve el valor por defecto si el JSON está corrupto', () => {
    localStorage.setItem(KEYS.items, '{roto');
    expect(readJSON(KEYS.items, [])).toEqual([]);
  });

  it('borra claves', () => {
    writeJSON(KEYS.hideNotice, true);
    removeKey(KEYS.hideNotice);
    expect(readJSON(KEYS.hideNotice)).toBeNull();
  });

  it('conserva las claves de la versión anterior', () => {
    expect(KEYS.items).toBe('myManwhas.v1');
    expect(KEYS.pending).toBe('myManwhas.pending');
  });
});
