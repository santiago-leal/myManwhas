import { useI18n } from '../i18n/I18nContext.jsx';

export default function Header({ total, reading, auth, syncMsg, configured, onLogin, onLogout }) {
  const { t } = useI18n();
  return (
    <header>
      <div className="head-in">
        <div className="logo">M</div>
        <div>
          <h1>Mis Manhwas</h1>
          <div className="sub">{t('header.stats', { total, reading })}</div>
        </div>
        {configured && (
          <div className="acct">
            {auth ? (
              <>
                {/* En móvil se oculta el correo y solo queda el estado de sincronización */}
                <span className="who" title={auth.email}>
                  <span className="email">☁ {auth.email}</span>
                  <span className="state">{syncMsg && t(syncMsg)}</span>
                </span>
                <button onClick={onLogout}>{t('header.logout')}</button>
              </>
            ) : (
              <button className="primary" onClick={onLogin}>{t('header.login')}</button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
