import { useI18n } from '../i18n/I18nContext.jsx';

/** Historial de cambios de estado y progreso de un manhwa, del más reciente al más antiguo (RF-16). */
export default function History({ events = [] }) {
  const { t, locale } = useI18n();
  if (!events.length) return null;
  const fmt = n => t('history.when', {
    date: new Date(n).toLocaleDateString(locale),
    time: new Date(n).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
  });
  const text = e => (e.type === 'status'
    ? (e.from ? t('history.status', { from: t('status.' + e.from), to: t('status.' + e.to) }) : t('history.created', { to: t('status.' + e.to) }))
    : t('history.progress', { from: e.from, to: e.to }));

  return (
    <details className="history">
      <summary>{t('history.title', { n: events.length })}</summary>
      <ol>
        {[...events].reverse().map((e, k) => (
          <li key={k}><time>{fmt(e.t)}</time> {text(e)}</li>
        ))}
      </ol>
    </details>
  );
}
