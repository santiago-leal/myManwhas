import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App.jsx';
import { I18nProvider } from './i18n/I18nContext.jsx';
import { KEYS, writeJSON } from './lib/storage.js';

const renderApp = () => render(<I18nProvider><App /></I18nProvider>);
const titles = () => [...document.querySelectorAll('.list .title')].map(n => n.textContent);

describe('App', () => {
  it('muestra el mensaje de lista vacía', () => {
    renderApp();
    expect(screen.getByText(/Aún no tienes manhwas/)).toBeInTheDocument();
  });

  it('no muestra los borrados y aplica búsqueda, filtro y orden', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 179, total: 179, status: 'terminado', updated: 100, deleted: false },
      { id: '2', title: 'Omniscient Reader', ch: 250, total: null, status: 'leyendo', updated: 300, deleted: false },
      { id: '3', title: 'Borrado', ch: 1, total: null, status: 'leyendo', updated: 400, deleted: true },
    ]);
    renderApp();
    expect(titles()).toEqual(['Omniscient Reader', 'Solo Leveling']);

    const [filter, sort] = screen.getAllByRole('combobox');
    fireEvent.change(sort, { target: { value: 'title' } });
    expect(titles()).toEqual(['Omniscient Reader', 'Solo Leveling']);
    fireEvent.change(filter, { target: { value: 'terminado' } });
    expect(titles()).toEqual(['Solo Leveling']);

    fireEvent.change(screen.getByPlaceholderText('Buscar…'), { target: { value: 'reader' } });
    expect(screen.getByText('Sin resultados.')).toBeInTheDocument();
  });
});
