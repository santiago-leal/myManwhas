import { useState } from 'react';
import { safeUrl } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

function Cover({ src, title }) {
  const [broken, setBroken] = useState(false);
  const letter = title.charAt(0).toUpperCase();
  if (!src || broken) return <div className="cover">{letter}</div>;
  return (
    <img className="cover" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  );
}

export default function ManhwaCard({ item, onBump, onEdit }) {
  const { t, locale } = useI18n();
  const url = safeUrl(item.url);
  const pct = item.total ? Math.min(100, (item.ch / item.total) * 100) : 0;

  // .cell es el "contenedor" del que depende el diseño de la tarjeta (ver styles.css)
  return (
    <div className="cell">
      <div className="item">
        <Cover key={item.cover} src={safeUrl(item.cover)} title={item.title} />
        <div className="info">
          <div className="title" title={item.title}>{item.title}</div>
          <div className="meta">
            <span className={`tag ${item.status}`}>{t('status.' + item.status)}</span>
            <span>{new Date(item.updated).toLocaleDateString(locale)}</span>
          </div>
        </div>
        <div className="ctrl">
          <button title={t('card.minus')} aria-label={t('card.minus')} onClick={() => onBump(item.id, -1)}>−</button>
          <div className="cap">
            {item.ch}
            <small>{item.total ? t('card.of', { total: item.total }) : t('card.chapter')}</small>
          </div>
          <button className="plus" title={t('card.plus')} aria-label={t('card.plus')} onClick={() => onBump(item.id, 1)}>+</button>
        </div>
        {item.total ? <div className="progress"><i style={{ width: pct + '%' }} /></div> : null}
        {item.notes ? <div className="note">{item.notes}</div> : null}
        <div className="acts">
          {url && <a href={url} target="_blank" rel="noopener noreferrer">{t('card.continue')}</a>}
          <button onClick={() => onEdit(item)}>{t('card.edit')}</button>
        </div>
      </div>
    </div>
  );
}
