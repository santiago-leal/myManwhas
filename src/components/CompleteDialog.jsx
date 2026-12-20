import { useI18n } from '../i18n/I18nContext.jsx';

/** Se abre al llegar al último capítulo con +1 y ofrece marcar como Terminado (HU-03). */
export default function CompleteDialog({ item, onConfirm, onClose }) {
  const { t } = useI18n();
  return (
    <div>
      <h3 className="dlg-title">{t('complete.title')}</h3>
      <p className="dlg-text">{t('complete.body', { title: item.title, total: item.total })}</p>
      <div className="foot end">
        <button type="button" onClick={onClose}>{t('complete.later')}</button>
        <button type="button" className="primary" onClick={() => { onConfirm(item); onClose(); }}>{t('complete.confirm')}</button>
      </div>
    </div>
  );
}
