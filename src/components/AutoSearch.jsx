import { useEffect, useState } from 'react';
import { searchManga } from '../lib/anilist.js';
import { useI18n } from '../i18n/I18nContext.jsx';

/** Buscador de AniList: al elegir un resultado llama a onPick(media). */
export default function AutoSearch({ onPick }) {
  const { t, tf } = useI18n();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [hintKey, setHintKey] = useState('search.hint');

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setHintKey('search.searching');
      try {
        const list = await searchManga(term);
        if (cancelled) return;
        setResults(list);
        setHintKey(list.length ? 'search.pick' : 'search.none');
      } catch {
        if (!cancelled) setHintKey('search.error');
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q]);

  const onType = value => {
    setQ(value);
    // Con menos de 2 letras no se busca: se vacían los resultados al escribir.
    if (value.trim().length < 2) setResults([]);
  };

  const pick = m => {
    onPick(m);
    setResults([]);
    setQ('');
    setHintKey('search.done');
  };

  return (
    <div className="autobox">
      <label>{t('search.label')}</label>
      <input
        type="search"
        placeholder={t('search.placeholder')}
        autoComplete="off"
        value={q}
        onChange={e => onType(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
      />
      <div className="results">
        {results.map(m => (
          <button type="button" className="res" key={m.id} onClick={() => pick(m)}>
            <img src={m.coverImage.large} alt="" referrerPolicy="no-referrer" />
            <span>
              <b>{m.title.english || m.title.romaji}</b>
              <small>
                {tf('format.' + m.format, m.format || '')} · {tf('country.' + m.countryOfOrigin, m.countryOfOrigin || '')} · {m.chapters ? t('search.caps', { n: m.chapters }) : t('search.airing')}
              </small>
            </span>
          </button>
        ))}
      </div>
      <div className="hint">{t(hintKey)}</div>
    </div>
  );
}
