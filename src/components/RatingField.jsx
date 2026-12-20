import { useI18n } from '../i18n/I18nContext.jsx';

/** Calificación opcional de 1 a 10 y reseña corta (RF-11). `value` es { rating, review } como texto. */
export default function RatingField({ value, onChange }) {
  const { t } = useI18n();
  return (
    <>
      <label>{t('rating.label')}</label>
      <select value={value.rating} onChange={e => onChange({ ...value, rating: e.target.value })}>
        <option value="">{t('rating.none')}</option>
        {Array.from({ length: 10 }, (_, k) => 10 - k).map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <label>{t('rating.review')}</label>
      <textarea rows="2" maxLength={500} value={value.review} onChange={e => onChange({ ...value, review: e.target.value })} />
    </>
  );
}
