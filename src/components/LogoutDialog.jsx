import { useI18n } from '../i18n/I18nContext.jsx';

/** Confirmación de cierre de sesión. Avisa si hay cambios sin enviar a la nube. */
export default function LogoutDialog({ email, pending, onConfirm, onClose }) {
  const { t } = useI18n();
  return (
    <div>
      <h3 className="dlg-title">{t('logout.title')}</h3>
      <p className="dlg-text">{t('logout.body', { email })}</p>
      {pending > 0 && (
        <p className="dlg-warn">{pending === 1 ? t('logout.pending.one') : t('logout.pending.other', { n: pending })}</p>
      )}
      <div className="foot end">
        {/* "Cancelar" va primero: es el foco inicial y la opción segura */}
        <button type="button" onClick={onClose}>{t('form.cancel')}</button>
        <button type="button" className="primary" onClick={() => { onConfirm(); onClose(); }}>{t('logout.confirm')}</button>
      </div>
    </div>
  );
}
