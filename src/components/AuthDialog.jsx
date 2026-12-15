import { useState } from 'react';
import { authRequest, signupEnabled } from '../lib/supabase.js';
import { useI18n } from '../i18n/I18nContext.jsx';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** Inicio de sesión. `count` es la cantidad de manhwas locales, para decir qué se va a guardar. */
export default function AuthDialog({ count, onAuthed, onClose }) {
  const { t, tf } = useI18n();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { kind: 'error' | 'info', text, field? }

  const title = count === 0 ? t('auth.title.empty')
    : count === 1 ? t('auth.title.one')
    : t('auth.title.other', { n: count });

  // Traduce el error de Supabase por su código; nunca muestra el texto en inglés.
  const errorText = data => tf('auth.error.' + (data.error_code || data.code), t('auth.error.generic'));

  async function go(signup) {
    const mail = email.trim();
    if (!EMAIL_RE.test(mail)) { setMsg({ kind: 'error', text: t('auth.invalidEmail'), field: 'email' }); return; }
    if (pass.length < 6) { setMsg({ kind: 'error', text: t('auth.shortPassword'), field: 'password' }); return; }
    setMsg(null);
    setBusy(true);
    try {
      const { ok, data } = await authRequest(signup, mail, pass);
      if (!ok) { setMsg({ kind: 'error', text: errorText(data) }); return; }
      if (!data.access_token) { setMsg({ kind: 'info', text: t('auth.created') }); return; }
      onAuthed({ access_token: data.access_token, refresh_token: data.refresh_token, email: data.user.email });
      onClose();
    } catch {
      setMsg({ kind: 'error', text: t('auth.noConnection') });
    } finally {
      setBusy(false);
    }
  }

  const badEmail = msg?.field === 'email';
  const badPass = msg?.field === 'password';
  const generalError = msg?.kind === 'error';

  return (
    // noValidate: validamos nosotros para que los mensajes salgan en español
    <form noValidate onSubmit={e => { e.preventDefault(); go(false); }}>
      <div className="auth-head">
        <div className="logo" aria-hidden="true">M</div>
        <div>
          <h3 className="dlg-title">{title}</h3>
          <p className="auth-intro">{t('auth.intro')}</p>
        </div>
      </div>

      <label htmlFor="auth-email">{t('auth.email')}</label>
      <input
        id="auth-email" type="email" inputMode="email" autoComplete="username"
        autoCapitalize="none" autoCorrect="off" spellCheck="false"
        value={email} onChange={e => setEmail(e.target.value)}
        aria-invalid={badEmail || generalError || undefined} disabled={busy}
      />

      <label htmlFor="auth-pass">{t('auth.password')}</label>
      <div className="pw">
        <input
          id="auth-pass" type={showPass ? 'text' : 'password'} autoComplete="current-password"
          value={pass} onChange={e => setPass(e.target.value)}
          aria-invalid={badPass || generalError || undefined} disabled={busy}
        />
        <button type="button" className="pw-toggle" onClick={() => setShowPass(s => !s)} aria-pressed={showPass}>
          {showPass ? t('auth.hide') : t('auth.show')}
        </button>
      </div>

      <div role="alert" aria-live="polite">
        {msg && <p className={`auth-msg ${msg.kind}`}>{msg.text}</p>}
      </div>

      <div className="auth-actions">
        <button className="primary" type="submit" disabled={busy}>{busy ? t('auth.busy') : t('auth.login')}</button>
        {signupEnabled && <button type="button" onClick={() => go(true)} disabled={busy}>{t('auth.signup')}</button>}
        <button type="button" className="ghost" onClick={onClose}>{t('auth.later')}</button>
      </div>

      {!signupEnabled && <p className="auth-note">{t('auth.closed')}</p>}
    </form>
  );
}
