import { useState } from 'react';
import { authRequest } from '../lib/supabase.js';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function AuthDialog({ onAuthed, onClose }) {
  const { t, tf } = useI18n();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');

  // Traduce el error de Supabase usando su código; nunca muestra el texto en inglés.
  const errorText = data => tf('auth.error.' + (data.error_code || data.code), t('auth.error.generic'));

  async function go(signup) {
    const mail = email.trim();
    if (!mail || pass.length < 6) { setMsg(t('auth.fillIn')); return; }
    setMsg(t('auth.wait'));
    try {
      const { ok, data } = await authRequest(signup, mail, pass);
      if (!ok) { setMsg(errorText(data)); return; }
      if (!data.access_token) { setMsg(t('auth.created')); return; }
      onAuthed({ access_token: data.access_token, refresh_token: data.refresh_token, email: data.user.email });
      onClose();
    } catch {
      setMsg(t('auth.noConnection'));
    }
  }

  return (
    <form onSubmit={e => { e.preventDefault(); go(false); }}>
      <h3 className="dlg-title">{t('auth.title')}</h3>
      <div className="hint">{t('auth.intro')}</div>
      <label>{t('auth.email')}</label>
      <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      <label>{t('auth.password')}</label>
      <input type="password" required minLength={6} autoComplete="current-password" value={pass} onChange={e => setPass(e.target.value)} />
      <div className="authmsg">{msg}</div>
      <div className="foot">
        <button type="button" onClick={onClose}>{t('form.cancel')}</button>
        <span>
          <button type="button" onClick={() => go(true)}>{t('auth.signup')}</button>{' '}
          <button className="primary" type="submit">{t('auth.login')}</button>
        </span>
      </div>
    </form>
  );
}
