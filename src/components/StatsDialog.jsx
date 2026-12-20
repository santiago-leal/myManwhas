import { useMemo } from 'react';
import { computeStats } from '../lib/stats.js';
import { STATUSES } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

/** Barra horizontal con su valor en texto: la misma fila sirve de tabla de datos. */
function BarRow({ label, value, max, title }) {
  return (
    <li className="bar-row" title={title}>
      <span className="bar-label">{label}</span>
      <span className="bar-track" aria-hidden="true">
        {value > 0 && <i style={{ width: Math.max(2, (value / max) * 100) + '%' }} />}
      </span>
      <span className="bar-value">{value}</span>
    </li>
  );
}

/** Estadísticas básicas de la biblioteca (RF-14, HU-09). */
export default function StatsDialog({ items, onClose }) {
  const { t, locale } = useI18n();
  const s = useMemo(() => computeStats(items), [items]);
  const maxMonth = Math.max(1, ...s.months.map(m => m.chapters));
  const maxTag = Math.max(1, ...s.topTags.map(x => x.count));
  const monthName = d => d.toLocaleDateString(locale, { month: 'short', year: '2-digit' });

  return (
    <div className="stats">
      <h3 className="dlg-title">{t('stats.title')}</h3>

      <ul className="stat-tiles">
        {STATUSES.map(st => (
          <li key={st}><strong>{s.byStatus[st]}</strong><span className={`tag ${st}`}>{t('status.' + st)}</span></li>
        ))}
        <li><strong>{s.rating.avg ?? '—'}</strong><span>{t('stats.avgRating', { n: s.rating.count })}</span></li>
      </ul>

      <h4>{t('stats.chapters')}</h4>
      <ol className="bars">
        {s.months.map(m => (
          <BarRow
            key={m.key} label={monthName(m.date)} value={m.chapters} max={maxMonth}
            title={t('stats.chaptersTip', { n: m.chapters, month: monthName(m.date) })}
          />
        ))}
      </ol>
      <p className="dlg-text small">{t('stats.chaptersNote')}</p>

      <h4>{t('stats.tags')}</h4>
      {s.topTags.length
        ? <ol className="bars">{s.topTags.map(x => <BarRow key={x.name} label={x.name} value={x.count} max={maxTag} title={t('stats.tagTip', { n: x.count, tag: x.name })} />)}</ol>
        : <p className="dlg-text small">{t('stats.noTags')}</p>}

      <div className="foot end">
        <button type="button" onClick={onClose}>{t('stats.close')}</button>
      </div>
    </div>
  );
}
