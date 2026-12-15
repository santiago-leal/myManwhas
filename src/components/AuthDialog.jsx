import { useState } from 'react';
import { authRequest } from '../lib/supabase.js';

export default function AuthDialog({ onAuthed, onClose }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');

  async function go(signup) {
    const mail = email.trim();
    if (!mail || pass.length < 6) {
      setMsg('Escribe un correo y una contraseña de al menos 6 caracteres.');
      return;
    }
    setMsg('Un momento…');
    try {
      const { ok, data } = await authRequest(signup, mail, pass);
      if (!ok) { setMsg(data.msg || data.error_description || data.message || 'No se pudo entrar.'); return; }
      if (!data.access_token) { setMsg('Cuenta creada. Revisa tu correo para confirmarla y luego pulsa Entrar.'); return; }
      onAuthed({ access_token: data.access_token, refresh_token: data.refresh_token, email: data.user.email });
      onClose();
    } catch {
      setMsg('No hay conexión con el servidor.');
    }
  }

  return (
    <form onSubmit={e => { e.preventDefault(); go(false); }}>
      <h3 className="dlg-title">Sincronizar con tu cuenta</h3>
      <div className="hint">Entra con el mismo correo en tu PC y en tu celular para ver la misma lista.</div>
      <label>Correo</label>
      <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      <label>Contraseña (mín. 6 caracteres)</label>
      <input type="password" required minLength={6} autoComplete="current-password" value={pass} onChange={e => setPass(e.target.value)} />
      <div className="authmsg">{msg}</div>
      <div className="foot">
        <button type="button" onClick={onClose}>Cancelar</button>
        <span>
          <button type="button" onClick={() => go(true)}>Crear cuenta</button>{' '}
          <button className="primary" type="submit">Entrar</button>
        </span>
      </div>
    </form>
  );
}
