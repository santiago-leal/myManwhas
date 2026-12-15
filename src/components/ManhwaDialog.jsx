import { useRef, useState } from 'react';
import AutoSearch from './AutoSearch.jsx';
import { STATUSES } from '../lib/utils.js';

/** Formulario de alta/edición. `item` es null al añadir. */
export default function ManhwaDialog({ item, onSave, onDelete, onClose }) {
  const [f, setF] = useState({
    title: item?.title || '',
    ch: String(item?.ch ?? 0),
    total: item?.total == null ? '' : String(item.total),
    status: item?.status || 'leyendo',
    url: item?.url || '',
    cover: item?.cover || '',
    notes: item?.notes || '',
  });
  const chRef = useRef(null);
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  const pick = m => {
    setF(p => ({
      ...p,
      title: m.title.english || m.title.romaji,
      cover: m.coverImage.large,
      total: m.chapters && m.status === 'FINISHED' ? String(m.chapters) : '',
    }));
    setTimeout(() => { chRef.current?.focus(); chRef.current?.select(); }, 0);
  };

  const submit = e => {
    e.preventDefault();
    const title = f.title.trim();
    if (!title) return;
    onSave({
      title,
      ch: +f.ch || 0,
      total: f.total ? +f.total : null,
      status: f.status,
      url: f.url.trim(),
      cover: f.cover.trim(),
      notes: f.notes.trim(),
    }, item?.id);
    onClose();
  };

  const del = () => {
    if (confirm(`¿Eliminar "${item.title}"?`)) { onDelete(item.id); onClose(); }
  };

  return (
    <form onSubmit={submit}>
      <h3 className="dlg-title">{item ? 'Editar manhwa' : 'Añadir manhwa'}</h3>
      {!item && <AutoSearch onPick={pick} />}
      <label>Título</label>
      <input required value={f.title} onChange={set('title')} />
      <div className="row">
        <div><label>Capítulo actual</label><input ref={chRef} type="number" step="any" min="0" value={f.ch} onChange={set('ch')} /></div>
        <div><label>Total (opcional)</label><input type="number" step="any" min="0" value={f.total} onChange={set('total')} /></div>
      </div>
      <label>Estado</label>
      <select value={f.status} onChange={set('status')}>
        {STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
      </select>
      <label>Enlace a donde lo lees (opcional)</label>
      <input type="url" placeholder="https://…" value={f.url} onChange={set('url')} />
      <label>Portada: enlace a la imagen (opcional)</label>
      <input type="url" placeholder="https://…/portada.jpg" value={f.cover} onChange={set('cover')} />
      <label>Notas</label>
      <textarea rows="2" value={f.notes} onChange={set('notes')} />
      <div className="foot">
        {item ? <button type="button" className="danger" onClick={del}>Eliminar</button> : <span />}
        <span>
          <button type="button" onClick={onClose}>Cancelar</button>{' '}
          <button className="primary" type="submit">Guardar</button>
        </span>
      </div>
    </form>
  );
}
