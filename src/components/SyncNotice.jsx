import { useI18n } from '../i18n/I18nContext.jsx';

/** Franja que aparece sin sesión. El borde punteado significa "no está guardado en la nube". */
export default function SyncNotice({ onLogin, onDismiss }) {
  const { t } = useI18n();
  return (
    <section className="notice" aria-label={t('notice.title')}>
      <svg className="ico" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 18a4.5 4.5 0 0 1-.7-8.95A6 6 0 0 1 17.9 9.6 4 4 0 0 1 17 18H7Z" />
        <path d="M4 4l16 16" />
      </svg>
      <div className="txt">
        <b>{t('notice.title')}</b>
        <p>{t('notice.text')}</p>
      </div>
      <button className="primary go" onClick={onLogin}>{t('header.login')}</button>
      <button className="x" onClick={onDismiss} aria-label={t('notice.dismiss')} title={t('notice.dismiss')}>×</button>
    </section>
  );
}
