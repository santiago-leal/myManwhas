import { useRef } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function Footer({ items, onImport, onStats }) {
  const { t } = useI18n();
  const fileRef = useRef(null);

  const doExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mis-manhwas-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const doImport = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error('formato');
      if (confirm(t('footer.importConfirm', { n: data.length }))) onImport(data);
    } catch {
      alert(t('footer.invalidFile'));
    }
  };

  return (
    <footer>
      {t('footer.note')}{' '}
      <button onClick={onStats}>{t('footer.stats')}</button>{' '}
      <button onClick={doExport}>{t('footer.export')}</button>{' '}
      <button onClick={() => fileRef.current.click()}>{t('footer.import')}</button>
      <input ref={fileRef} type="file" accept=".json" hidden onChange={doImport} />
    </footer>
  );
}
