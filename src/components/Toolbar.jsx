import { STATUSES } from '../lib/utils.js';

export default function Toolbar({ query, setQuery, filter, setFilter, sort, setSort, onAdd }) {
  return (
    <div className="bar">
      <input className="search" type="search" placeholder="Buscar…" value={query} onChange={e => setQuery(e.target.value)} />
      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="todos">Todos</option>
        {STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
      </select>
      <select value={sort} onChange={e => setSort(e.target.value)}>
        <option value="recent">Último leído</option>
        <option value="title">Título A-Z</option>
        <option value="chapter">Capítulo ↓</option>
      </select>
      <button className="primary" onClick={onAdd}>+ Añadir</button>
    </div>
  );
}
