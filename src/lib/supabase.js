import { writeJSON, removeKey, KEYS } from './storage.js';

// Las credenciales vienen de variables de entorno (ver .env.example).
const SB = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;

export const configured = Boolean(SB && KEY);

// El registro de cuentas nuevas está cerrado en Supabase. Si lo reabres, pon
// VITE_ALLOW_SIGNUP=true para mostrar el botón "Crear cuenta".
export const signupEnabled = import.meta.env.VITE_ALLOW_SIGNUP === 'true';

/** Crea cuenta o inicia sesión con correo y contraseña. */
export async function authRequest(signup, email, password) {
  // redirect_to: a dónde vuelve el usuario tras confirmar el correo (debe estar en la lista
  // "Redirect URLs" de Supabase; si no, Supabase usa la "Site URL").
  const back = encodeURIComponent(location.origin + location.pathname);
  const url = SB + (signup ? `/auth/v1/signup?redirect_to=${back}` : '/auth/v1/token?grant_type=password');
  const r = await fetch(url, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return { ok: r.ok, data: await r.json() };
}

export function persistAuth(auth) {
  auth ? writeJSON(KEYS.auth, auth) : removeKey(KEYS.auth);
}

/** Cliente mínimo de la API REST de Supabase con renovación de sesión. */
export function createClient(authRef, setAuth) {
  async function refresh() {
    try {
      const r = await fetch(SB + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: authRef.current.refresh_token }),
      });
      if (!r.ok) return false;
      const j = await r.json();
      setAuth({ ...authRef.current, access_token: j.access_token, refresh_token: j.refresh_token });
      return true;
    } catch {
      return false;
    }
  }

  async function request(path, opt = {}, retry = true) {
    const headers = { apikey: KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) };
    if (authRef.current) headers.Authorization = 'Bearer ' + authRef.current.access_token;
    const r = await fetch(SB + path, { ...opt, headers });
    if (r.status === 401 && authRef.current && retry) {
      if (await refresh()) return request(path, opt, false);
      setAuth(null);
    }
    return r;
  }

  return { request };
}
