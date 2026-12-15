import { STATUSES } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function Toolbar({ query, setQuery, filter, setFilter, sort, setSort, onAdd }) {
  const { t } = useI18n();
  return (
    <div className="bar">
      <input className="search" type="search" placeholder={t('toolbar.search')} value={query} onChange={e => setQuery(e.target.value)} />
      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="todos">{t('toolbar.all')}</option>
        {STATUSES.map(s => <option key={s} value={s}>{t('status.' + s)}</option>)}
      </select>
      <select value={sort} onChange={e => setSort(e.target.value)}>
        <option value="recent">{t('sort.recent')}</option>
        <option value="title">{t('sort.title')}</option>
        <option value="chapter">{t('sort.chapter')}</option>
      </select>
      <button className="primary add" onClick={onAdd}>{t('toolbar.add')}</button>
    </div>
  );
}
