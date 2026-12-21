import { useState } from 'react';
import { priorityOf, safeUrl } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

function Cover({ src, title }) {
  const [broken, setBroken] = useState(false);
  const letter = title.charAt(0).toUpperCase();
  if (!src || broken) return <div className="cover">{letter}</div>;
  return (
    <img className="cover" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  );
}

/**
 * `onMove` (opcional) recibe -1 o 1; `canUp`/`canDown` activan las flechas del orden manual.
 */
export default function ManhwaCard({ item, onBump, onEdit, onStart, onFavorite, onMove, canUp, canDown }) {
  const { t, locale } = useI18n();
  const url = safeUrl(item.url);
  const pct = item.total ? Math.min(100, (item.ch / item.total) * 100) : 0;
  const pending = item.status === 'pendiente';
  const prio = priorityOf(item);
  const atEnd = !!item.total && item.ch >= item.total && item.status === 'terminado';

  // .cell es el "contenedor" del que depende el diseño de la tarjeta (ver styles.css)
  return (
    <div className="cell">
      <div className="item">
        <Cover key={item.cover} src={safeUrl(item.cover)} title={item.title} />
        <div className="info">
          <div className="title-row">
            <div className="title" title={item.title}>{item.title}</div>
            <button
              className={`fav${item.favorite ? ' on' : ''}`} aria-pressed={!!item.favorite}
              aria-label={t(item.favorite ? 'card.unfavorite' : 'card.favorite', { title: item.title })}
              title={t(item.favorite ? 'card.unfavorite' : 'card.favorite', { title: item.title })}
              onClick={() => onFavorite(item.id)}
            >{item.favorite ? '♥' : '♡'}</button>
          </div>
          <div className="meta">
            <span className={`tag ${item.status}`}>{t('status.' + item.status)}</span>
            {pending && <span className={`prio ${prio}`}>{t('priority.tag.' + prio)}</span>}
            {item.rating ? <span className="rating" aria-label={t('card.rating', { n: item.rating })}>★ {item.rating}</span> : null}
            <span>{new Date(item.updated).toLocaleDateString(locale)}</span>
          </div>
        </div>
        <div className="ctrl">
          <button title={t('card.minus')} aria-label={t('card.minus')} onClick={() => onBump(item.id, -1)}>−</button>
          <div className="cap">
            {item.ch}
            <small>{item.total ? t('card.of', { total: item.total }) : t('card.chapter')}</small>
          </div>
          <button className="plus" title={t('card.plus')} aria-label={t('card.plus')} disabled={atEnd} onClick={() => onBump(item.id, 1)}>+</button>
        </div>
        {item.total ? <div className="progress"><i style={{ width: pct + '%' }} /></div> : null}
        {item.tags?.length ? (
          <div className="tags">{item.tags.map(x => <span key={x} className="chip">{x}</span>)}</div>
        ) : null}
        {item.review ? <div className="note review">“{item.review}”</div> : null}
        {item.notes ? <div className="note">{item.notes}</div> : null}
        <div className="acts">
          {pending && <button className="start" onClick={() => onStart(item.id)}>{t('card.start')}</button>}
          {url && <a href={url} target="_blank" rel="noopener noreferrer">{t('card.continue')}</a>}
          <button onClick={() => onEdit(item)}>{t('card.edit')}</button>
          {onMove && (
            <span className="move">
              <button aria-label={t('card.moveUp', { title: item.title })} title={t('card.moveUp', { title: item.title })} disabled={!canUp} onClick={() => onMove(-1)}>↑</button>
              <button aria-label={t('card.moveDown', { title: item.title })} title={t('card.moveDown', { title: item.title })} disabled={!canDown} onClick={() => onMove(1)}>↓</button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
