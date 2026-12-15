import { safeUrl } from '../lib/utils.js';
import { useI18n } from '../i18n/I18nContext.jsx';

/** Confirmación para eliminar un manhwa. Muestra cuál es y cuánto progreso se pierde. */
export default function DeleteDialog({ item, synced, onConfirm, onClose }) {
  const { t } = useI18n();
  const cover = safeUrl(item.cover);
  const progress = item.total
    ? t('delete.progressOf', { ch: item.ch, total: item.total })
    : t('delete.progress', { ch: item.ch });

  return (
    <div>
      <h3 className="dlg-title">{t('delete.title')}</h3>
      <div className="del-item">
        <div className="del-cover" aria-hidden="true">
          {cover ? <img src={cover} alt="" /> : <span>{item.title.charAt(0).toUpperCase()}</span>}
        </div>
        <div className="del-info">
          <strong>{item.title}</strong>
          <span>{progress}</span>
        </div>
      </div>
      <p className="dlg-text">{t(synced ? 'delete.bodySynced' : 'delete.bodyLocal')}</p>
      <div className="foot end">
        {/* "Cancelar" va primero: es el foco inicial y la opción segura */}
        <button type="button" onClick={onClose}>{t('form.cancel')}</button>
        <button type="button" className="danger-solid" onClick={() => { onConfirm(item); onClose(); }}>{t('form.delete')}</button>
      </div>
    </div>
  );
}
