import { useCallback, useRef, useState } from 'react';
import { KEYS, readJSON, writeJSON } from '../lib/storage.js';
import { newId } from '../lib/utils.js';

const toRow = i => ({
  id: i.id, title: i.title, ch: i.ch, total: i.total ?? null, status: i.status,
  url: i.url || '', cover: i.cover || '', notes: i.notes || '',
  updated: i.updated, deleted: !!i.deleted,
});

const fromRow = m => ({
  id: m.id, title: m.title, ch: +m.ch, total: m.total == null ? null : +m.total,
  status: m.status, url: m.url, cover: m.cover, notes: m.notes,
  updated: +m.updated, deleted: m.deleted,
});

/**
 * Lista de manhwas: guarda en localStorage y sincroniza con Supabase.
 * Los borrados son "suaves" (deleted:true) para que se propaguen entre dispositivos.
 */
export function useLibrary(authRef, client) {
  const [items, setItems] = useState(() => readJSON(KEYS.items, []));
  const [syncMsg, setSyncMsg] = useState('');
  const itemsRef = useRef(items);
  const pending = useRef(new Set(readJSON(KEYS.pending, [])));
  const timer = useRef(null);
  const syncing = useRef(false);

  const commit = useCallback(next => {
    itemsRef.current = next;
    setItems(next);
    writeJSON(KEYS.items, next);
  }, []);

  const savePending = () => writeJSON(KEYS.pending, [...pending.current]);

  const flush = useCallback(async () => {
    if (!authRef.current || !pending.current.size) return;
    const ids = [...pending.current];
    const rows = itemsRef.current.filter(i => ids.includes(i.id)).map(toRow);
    try {
      setSyncMsg('sync.saving');
      const r = await client.request('/rest/v1/manhwas?on_conflict=user_id,id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows),
      });
      if (!r.ok) throw new Error('flush');
      ids.forEach(id => pending.current.delete(id));
      savePending();
      setSyncMsg('sync.synced');
    } catch {
      setSyncMsg('sync.offlineLater');
    }
  }, [authRef, client]);

  const touch = useCallback(ids => {
    [].concat(ids).forEach(id => pending.current.add(id));
    savePending();
    if (authRef.current) {
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 700);
    }
  }, [authRef, flush]);

  const pull = useCallback(async () => {
    if (!authRef.current || syncing.current) return;
    syncing.current = true;
    try {
      setSyncMsg('sync.syncing');
      const r = await client.request('/rest/v1/manhwas?select=*');
      if (!r.ok) throw new Error('pull');
      const remote = await r.json();
      const next = [...itemsRef.current];
      const seen = new Set();
      for (const m of remote) {
        seen.add(m.id);
        const n = fromRow(m);
        const k = next.findIndex(x => x.id === m.id);
        if (k < 0) next.push(n);
        else if (n.updated > next[k].updated) next[k] = n;
        else if (n.updated < next[k].updated) pending.current.add(m.id);
      }
      next.forEach(x => { if (!seen.has(x.id)) pending.current.add(x.id); });
      savePending();
      commit(next);
      await flush();
      // flush() no escribe mensaje si no había nada pendiente: damos el estado final aquí.
      if (!pending.current.size) setSyncMsg('sync.synced');
    } catch {
      setSyncMsg('sync.offline');
    }
    syncing.current = false;
  }, [authRef, client, commit, flush]);

  /** Crea (sin id) o edita (con id) un manhwa. */
  const save = useCallback((data, id) => {
    const now = Date.now();
    const cur = itemsRef.current;
    let tid = id;
    let next;
    if (id) {
      next = cur.map(i => (i.id === id ? { ...i, ...data, updated: now } : i));
    } else {
      tid = newId();
      next = [...cur, { id: tid, ...data, updated: now, deleted: false }];
    }
    commit(next);
    touch(tid);
  }, [commit, touch]);

  const bump = useCallback((id, d) => {
    const next = itemsRef.current.map(i => {
      if (i.id !== id) return i;
      const ch = Math.max(0, +(i.ch + d).toFixed(2));
      let status = i.status;
      if (i.total && ch >= i.total) status = 'terminado';
      else if (status === 'pendiente' || status === 'terminado') status = 'leyendo';
      return { ...i, ch, status, updated: Date.now() };
    });
    commit(next);
    touch(id);
  }, [commit, touch]);

  const remove = useCallback(id => {
    commit(itemsRef.current.map(i => (i.id === id ? { ...i, deleted: true, updated: Date.now() } : i)));
    touch(id);
  }, [commit, touch]);

  /** Reemplaza la lista actual por la importada. */
  const replaceAll = useCallback(data => {
    const now = Date.now();
    const keep = new Set(data.map(x => x.id));
    const touched = [];
    const next = itemsRef.current.map(x => {
      if (keep.has(x.id) || x.deleted) return x;
      touched.push(x.id);
      return { ...x, deleted: true, updated: now };
    });
    data.forEach(d => {
      const n = { ...d, deleted: false, updated: now };
      const k = next.findIndex(x => x.id === d.id);
      if (k >= 0) next[k] = n; else next.push(n);
      touched.push(d.id);
    });
    commit(next);
    touch(touched);
  }, [commit, touch]);

  /** Cambios locales que todavía no llegaron a la nube. */
  const pendingCount = useCallback(() => pending.current.size, []);

  return { items, syncMsg, save, bump, remove, replaceAll, pull, pendingCount };
}
