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
                <span className="who" title={auth.email}>
                  ☁ {auth.email}<br />{syncMsg && t(syncMsg)}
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
