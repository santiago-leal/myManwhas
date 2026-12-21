import { PRIORITIES, STATUSES } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function Toolbar({ query, setQuery, filter, setFilter, priority, setPriority, tags = [], tag, setTag, favorites, setFavorites, sort, setSort, onAdd }) {
  const { t } = useI18n();
  return (
    <div className="bar">
      <input className="search" type="search" placeholder={t('toolbar.search')} value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label={t('toolbar.statusLabel')} value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="todos">{t('toolbar.all')}</option>
        {STATUSES.map(s => <option key={s} value={s}>{t('status.' + s)}</option>)}
      </select>
      {filter === 'pendiente' && (
        <select aria-label={t('toolbar.priorityLabel')} value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="todas">{t('priority.all')}</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{t('priority.' + p)}</option>)}
        </select>
      )}
      {tags.length > 0 && (
        <select aria-label={t('toolbar.tagLabel')} value={tag} onChange={e => setTag(e.target.value)}>
          <option value="">{t('toolbar.allTags')}</option>
          {tags.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      )}
      <button
        type="button" className={`fav-filter${favorites ? ' on' : ''}`} aria-pressed={favorites}
        onClick={() => setFavorites(!favorites)}
      >{favorites ? '♥' : '♡'} {t('toolbar.favorites')}</button>
      <select aria-label={t('toolbar.sortLabel')} value={sort} onChange={e => setSort(e.target.value)}>
        <option value="recent">{t('sort.recent')}</option>
        <option value="title">{t('sort.title')}</option>
        <option value="chapter">{t('sort.chapter')}</option>
        <option value="priority">{t('sort.priority')}</option>
        <option value="rating">{t('sort.rating')}</option>
      </select>
      <button className="primary add" onClick={onAdd}>{t('toolbar.add')}</button>
    </div>
  );
}
