// Mismas claves que la versión anterior, para conservar los datos ya guardados.
export const KEYS = {
  items: 'myManwhas.v1',
  auth: 'myManwhas.auth',
  pending: 'myManwhas.pending',
  lang: 'myManwhas.lang',
  hideNotice: 'myManwhas.hideNotice',
};

const mem = {};
const store = (() => {
  try {
    localStorage.setItem('__t', '1');
    localStorage.removeItem('__t');
    return localStorage;
  } catch {
    // Sin almacenamiento disponible: se usa memoria (no persiste).
    return { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } };
  }
})();

export function readJSON(key, fallback = null) {
  try {
    const v = store.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export const writeJSON = (key, value) => store.setItem(key, JSON.stringify(value));
export const removeKey = key => store.removeItem(key);
