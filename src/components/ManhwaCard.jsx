import { useState } from 'react';
import { safeUrl } from '../lib/utils.js';

function Cover({ src, title }) {
  const [broken, setBroken] = useState(false);
  const letter = title.charAt(0).toUpperCase();
  if (!src || broken) return <div className="cover">{letter}</div>;
  return (
    <img className="cover" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  );
}

export default function ManhwaCard({ item, onBump, onEdit }) {
  const url = safeUrl(item.url);
  const pct = item.total ? Math.min(100, (item.ch / item.total) * 100) : 0;

  return (
    <div className="item">
      <Cover key={item.cover} src={safeUrl(item.cover)} title={item.title} />
      <div className="info">
        <div className="title">{item.title}</div>
        <div className="meta">
          <span className={`tag ${item.status}`}>{item.status}</span>
          <span>{new Date(item.updated).toLocaleDateString()}</span>
        </div>
      </div>
      <div className="ctrl">
        <button title="Restar" onClick={() => onBump(item.id, -1)}>−</button>
        <div className="cap">
          {item.ch}
          <small>{item.total ? 'de ' + item.total : 'capítulo'}</small>
        </div>
        <button className="plus" title="Leí el siguiente" onClick={() => onBump(item.id, 1)}>+</button>
      </div>
      {item.total ? <div className="progress"><i style={{ width: pct + '%' }} /></div> : null}
      {item.notes ? <div className="note">{item.notes}</div> : null}
      <div className="acts">
        {url && <a href={url} target="_blank" rel="noopener noreferrer">Seguir leyendo ↗</a>}
        <button onClick={() => onEdit(item)}>Editar</button>
      </div>
    </div>
  );
}
