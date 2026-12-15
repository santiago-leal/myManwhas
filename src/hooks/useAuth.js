import { useCallback, useRef, useState } from 'react';
import { KEYS, readJSON } from '../lib/storage.js';
import { persistAuth } from '../lib/supabase.js';

/** Sesión del usuario. `authRef` se actualiza al instante para usarlo en código asíncrono. */
export function useAuth() {
  const [auth, setAuthState] = useState(() => readJSON(KEYS.auth));
  const authRef = useRef(auth);

  const setAuth = useCallback(a => {
    authRef.current = a;
    persistAuth(a);
    setAuthState(a);
  }, []);

  return { auth, authRef, setAuth };
}
