import { useRef } from 'react';

export default function Footer({ items, onImport }) {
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
      if (confirm(`Importar ${data.length} manhwas? Reemplaza la lista actual.`)) onImport(data);
    } catch {
      alert('Archivo no válido.');
    }
  };

  return (
    <footer>
      Los datos se guardan en este navegador.{' '}
      <button onClick={doExport}>Exportar copia</button>{' '}
      <button onClick={() => fileRef.current.click()}>Importar copia</button>
      <input ref={fileRef} type="file" accept=".json" hidden onChange={doImport} />
    </footer>
  );
}
