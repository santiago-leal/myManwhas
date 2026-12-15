import { useEffect, useState } from 'react';
import { searchManga } from '../lib/anilist.js';

const DEFAULT_HINT = 'Rellena título, portada y total de capítulos (datos de AniList).';

/** Buscador de AniList: al elegir un resultado llama a onPick(media). */
export default function AutoSearch({ onPick }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [hint, setHint] = useState(DEFAULT_HINT);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setResults([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      setHint('Buscando…');
      try {
        const list = await searchManga(term);
        if (cancelled) return;
        setResults(list);
        setHint(list.length ? 'Pulsa un resultado para rellenar el formulario.' : 'Sin resultados. Puedes rellenarlo a mano.');
      } catch {
        if (!cancelled) setHint('No se pudo buscar (¿sin internet?). Rellénalo a mano.');
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [q]);

  const pick = m => {
    onPick(m);
    setResults([]);
    setQ('');
    setHint('Listo. Pon tu capítulo actual y guarda.');
  };

  return (
    <div className="autobox">
      <label>Buscar automáticamente</label>
      <input
        type="search"
        placeholder="Escribe el título y elige un resultado…"
        autoComplete="off"
        value={q}
        onChange={e => setQ(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
      />
      <div className="results">
        {results.map(m => (
          <button type="button" className="res" key={m.id} onClick={() => pick(m)}>
            <img src={m.coverImage.large} alt="" referrerPolicy="no-referrer" />
            <span>
              <b>{m.title.english || m.title.romaji}</b>
              <small>{m.format || ''} · {m.countryOfOrigin || ''} · {m.chapters ? m.chapters + ' caps' : 'en emisión'}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="hint">{hint}</div>
    </div>
  );
}
