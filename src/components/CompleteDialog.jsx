import { useState } from 'react';
import RatingField from './RatingField.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';

/**
 * Se abre al llegar al último capítulo con +1 y ofrece marcar como Terminado (HU-03),
 * con calificación y reseña opcionales (HU-08).
 */
export default function CompleteDialog({ item, onConfirm, onClose }) {
  const { t } = useI18n();
  const [r, setR] = useState({ rating: item.rating ? String(item.rating) : '', review: item.review || '' });
  return (
    <div>
      <h3 className="dlg-title">{t('complete.title')}</h3>
      <p className="dlg-text">{t('complete.body', { title: item.title, total: item.total })}</p>
      <RatingField value={r} onChange={setR} />
      <div className="foot end">
        <button type="button" onClick={onClose}>{t('complete.later')}</button>
        <button
          type="button" className="primary"
          onClick={() => { onConfirm(item, { rating: r.rating ? +r.rating : null, review: r.review.trim() }); onClose(); }}
        >{t('complete.confirm')}</button>
      </div>
    </div>
  );
}
