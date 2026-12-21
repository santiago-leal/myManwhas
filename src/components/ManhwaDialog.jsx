import { useRef, useState } from 'react';
import AutoSearch from './AutoSearch.jsx';
import RatingField from './RatingField.jsx';
import History from './History.jsx';
import { PRIORITIES, STATUSES, priorityOf } from '../lib/utils.js';
import { allTags, findDuplicate, parseTags } from '../lib/library.js';
import { useI18n } from '../i18n/I18nContext.jsx';

/** Formulario de alta/edición. `item` es null al añadir; `items` sirve para avisar de duplicados. */
export default function ManhwaDialog({ item, items = [], onSave, onDelete, onClose }) {
  const { t } = useI18n();
  const [f, setF] = useState({
    title: item?.title || '',
    ch: String(item?.ch ?? 0),
    total: item?.total == null ? '' : String(item.total),
    status: item?.status || 'pendiente',
    priority: item ? priorityOf(item) : 'media',
    url: item?.url || '',
    cover: item?.cover || '',
    notes: item?.notes || '',
    tags: (item?.tags || []).join(', '),
    rating: item?.rating ? String(item.rating) : '',
    review: item?.review || '',
    favorite: !!item?.favorite,
  });
  const chRef = useRef(null);
  // Duplicado ya avisado: un segundo "Guardar" lo guarda igual. Se olvida al cambiar el título.
  const [dupWarned, setDupWarned] = useState(null);
  const set = k => e => {
    if (k === 'title') setDupWarned(null);
    setF(p => ({ ...p, [k]: e.target.value }));
  };

  const pick = m => {
    setDupWarned(null);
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
    const dup = findDuplicate(items, title, item?.id);
    if (dup && dupWarned?.id !== dup.id) { setDupWarned(dup); return; }
    onSave({
      title,
      ch: +f.ch || 0,
      total: f.total ? +f.total : null,
      status: f.status,
      priority: f.priority,
      url: f.url.trim(),
      cover: f.cover.trim(),
      notes: f.notes.trim(),
      tags: parseTags(f.tags),
      rating: f.rating ? +f.rating : null,
      review: f.review.trim(),
      favorite: f.favorite,
    }, item?.id);
    onClose();
  };

  // Etiquetas ya usadas en otros manhwas que aún no tiene este: un toque las añade.
  const mine = parseTags(f.tags).map(x => x.toLowerCase());
  const suggestions = allTags(items).filter(x => !mine.includes(x.toLowerCase())).slice(0, 12);
  const addTag = tag => setF(p => ({ ...p, tags: parseTags(p.tags).concat(tag).join(', ') }));

  return (
    <form onSubmit={submit}>
      <h3 className="dlg-title">{item ? t('form.editTitle') : t('form.addTitle')}</h3>
      {!item && <AutoSearch onPick={pick} />}
      <label>{t('form.name')}</label>
      <input required value={f.title} onChange={set('title')} />
      <div className="row">
        <div><label>{t('form.chapter')}</label><input ref={chRef} type="number" step="any" min="0" value={f.ch} onChange={set('ch')} /></div>
        <div><label>{t('form.total')}</label><input type="number" step="any" min="0" value={f.total} onChange={set('total')} /></div>
      </div>
      <label>{t('form.status')}</label>
      <select value={f.status} onChange={set('status')}>
        {STATUSES.map(s => <option key={s} value={s}>{t('status.' + s)}</option>)}
      </select>
      {f.status === 'pendiente' && (
        <>
          <label>{t('form.priority')}</label>
          <select value={f.priority} onChange={set('priority')}>
            {PRIORITIES.map(p => <option key={p} value={p}>{t('priority.' + p)}</option>)}
          </select>
        </>
      )}
      {f.status === 'terminado' && (
        <RatingField value={f} onChange={v => setF(p => ({ ...p, rating: v.rating, review: v.review }))} />
      )}
      <label>{t('form.tags')}</label>
      <input placeholder={t('form.tagsPlaceholder')} value={f.tags} onChange={set('tags')} />
      {suggestions.length > 0 && (
        <div className="tag-suggest">
          {suggestions.map(x => <button type="button" key={x} onClick={() => addTag(x)}>+ {x}</button>)}
        </div>
      )}
      <label className="check">
        <input type="checkbox" checked={f.favorite} onChange={e => setF(p => ({ ...p, favorite: e.target.checked }))} />
        {t('form.favorite')}
      </label>
      <label>{t('form.url')}</label>
      <input type="url" placeholder="https://…" value={f.url} onChange={set('url')} />
      <label>{t('form.cover')}</label>
      <input type="url" placeholder={t('form.coverPlaceholder')} value={f.cover} onChange={set('cover')} />
      <label>{t('form.notes')}</label>
      <textarea rows="2" value={f.notes} onChange={set('notes')} />
      {item && <History events={item.history} />}
      {dupWarned && (
        <p className="warn-box" role="alert">
          {t('form.duplicate', { title: dupWarned.title, status: t('status.' + dupWarned.status) })}
        </p>
      )}
      <div className="foot">
        {item ? <button type="button" className="danger" onClick={() => onDelete(item)}>{t('form.delete')}</button> : <span />}
        <span>
          <button type="button" onClick={onClose}>{t('form.cancel')}</button>{' '}
          <button className="primary" type="submit">{t(dupWarned ? 'form.saveAnyway' : 'form.save')}</button>
        </span>
      </div>
    </form>
  );
}
