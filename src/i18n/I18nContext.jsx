import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS, readJSON, writeJSON } from '../lib/storage.js';
import es from './es.js';

// Idiomas disponibles. Para añadir uno: importa su diccionario y agrégalo aquí.
const dictionaries = { es };
// eslint-disable-next-line react-refresh/only-export-components
export const LANGUAGES = { es: 'Español' };
const DEFAULT_LANG = 'es';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = readJSON(KEYS.lang);
    return dictionaries[saved] ? saved : DEFAULT_LANG;
  });

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback(l => {
    if (!dictionaries[l]) return;
    writeJSON(KEYS.lang, l);
    setLangState(l);
  }, []);

  const lookup = useCallback(
    key => dictionaries[lang]?.[key] ?? dictionaries[DEFAULT_LANG][key],
    [lang]
  );

  /** Traduce `key`; reemplaza {param}. Si falta la clave devuelve la propia clave. */
  const t = useCallback((key, params) => {
    const s = lookup(key) ?? key;
    return params ? s.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? `{${k}}`) : s;
  }, [lookup]);

  /** Como t(), pero devuelve `fallback` si no existe la clave (útil para datos externos). */
  const tf = useCallback((key, fallback) => lookup(key) ?? fallback, [lookup]);

  const value = useMemo(() => ({ t, tf, lang, setLang, locale: lang }), [t, tf, lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = () => useContext(I18nContext);
