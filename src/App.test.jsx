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

  it('avisa de un título duplicado antes de guardar (HU-01)', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 0, total: null, status: 'pendiente', updated: 1, deleted: false },
    ]);
    renderApp();
    fireEvent.click(screen.getByText('+ Añadir'));
    const dialog = document.querySelector('dialog');
    const title = dialog.querySelector('input[required]');
    fireEvent.change(title, { target: { value: 'solo leveling' } });
    fireEvent.click(screen.getByText('Guardar'));
    expect(screen.getByRole('alert')).toHaveTextContent('Ya tienes “Solo Leveling”');
    fireEvent.click(screen.getByText('Guardar de todos modos'));
    expect(titles()).toHaveLength(2);
  });

  it('un nuevo manhwa empieza en Pendiente y se empieza con un toque (HU-01, HU-02)', () => {
    renderApp();
    fireEvent.click(screen.getByText('+ Añadir'));
    fireEvent.change(document.querySelector('dialog input[required]'), { target: { value: 'Nano Machine' } });
    fireEvent.click(screen.getByText('Guardar'));
    expect(document.querySelector('.list .tag').textContent).toBe('Pendiente');
    expect(screen.getByText('Prioridad media')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Empezar a leer'));
    expect(document.querySelector('.list .tag').textContent).toBe('Leyendo');
  });

  it('al llegar al último capítulo ofrece marcar terminado (HU-03)', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 178, total: 179, status: 'leyendo', updated: 1, deleted: false },
    ]);
    renderApp();
    fireEvent.click(screen.getByLabelText('Leí el siguiente'));
    expect(screen.getByText('¿Lo terminaste?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Marcar terminado'));
    expect(document.querySelector('.list .tag').textContent).toBe('Terminado');
    expect(screen.getByLabelText('Leí el siguiente')).toBeDisabled();
  });

  it('al terminar se puede calificar y se ve en la tarjeta (HU-08)', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 178, total: 179, status: 'leyendo', updated: 1, deleted: false },
    ]);
    renderApp();
    fireEvent.click(screen.getByLabelText('Leí el siguiente'));
    fireEvent.change(screen.getByDisplayValue('Sin calificar'), { target: { value: '9' } });
    fireEvent.click(screen.getByText('Marcar terminado'));
    expect(screen.getByLabelText('Calificación: 9 de 10')).toBeInTheDocument();
  });

  it('las etiquetas se guardan, se muestran y filtran (RF-13)', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 1, total: null, status: 'leyendo', updated: 2, deleted: false, tags: ['acción'] },
      { id: '2', title: 'Lookism', ch: 1, total: null, status: 'leyendo', updated: 1, deleted: false },
    ]);
    renderApp();
    fireEvent.change(screen.getByLabelText('Filtrar por etiqueta'), { target: { value: 'acción' } });
    expect(titles()).toEqual(['Solo Leveling']);
  });

  it('el formulario de edición muestra el historial (RF-16)', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 1, total: null, status: 'leyendo', updated: 2, deleted: false,
        history: [{ t: 1, type: 'status', from: 'pendiente', to: 'leyendo' }] },
    ]);
    renderApp();
    fireEvent.click(screen.getByText('Editar'));
    expect(screen.getByText('Historial (1)')).toBeInTheDocument();
    expect(screen.getByText('Pendiente → Leyendo')).toBeInTheDocument();
  });

  it('se puede marcar un favorito y filtrar solo favoritos', () => {
    writeJSON(KEYS.items, [
      { id: '1', title: 'Solo Leveling', ch: 1, total: null, status: 'leyendo', updated: 2, deleted: false },
      { id: '2', title: 'Lookism', ch: 1, total: null, status: 'leyendo', updated: 1, deleted: false },
    ]);
    renderApp();
    const fav = screen.getByLabelText('Marcar Lookism como favorito');
    expect(fav).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(fav);
    expect(screen.getByLabelText('Quitar Lookism de favoritos')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByText('♡ Favoritos'));
    expect(titles()).toEqual(['Lookism']);
  });
});
