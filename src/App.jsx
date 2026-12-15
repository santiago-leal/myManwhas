import { useEffect, useMemo, useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useLibrary } from './hooks/useLibrary.js';
import { configured, createClient } from './lib/supabase.js';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import ManhwaCard from './components/ManhwaCard.jsx';
import ManhwaDialog from './components/ManhwaDialog.jsx';
import AuthDialog from './components/AuthDialog.jsx';
import Footer from './components/Footer.jsx';
import Modal from './components/Modal.jsx';
import { useI18n } from './i18n/I18nContext.jsx';

export default function App() {
  const { t, locale } = useI18n();
  const { auth, authRef, setAuth } = useAuth();
  const client = useMemo(() => createClient(authRef, setAuth), [authRef, setAuth]);
  const { items, syncMsg, save, bump, remove, replaceAll, pull } = useLibrary(authRef, client);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('todos');
  const [sort, setSort] = useState('recent');
  const [editing, setEditing] = useState(undefined); // undefined = cerrado, null = nuevo, objeto = editar
  const [authOpen, setAuthOpen] = useState(false);

  // Sincroniza al abrir, al volver a la pestaña y al recuperar la conexión.
  useEffect(() => {
    pull();
    const onVisible = () => { if (!document.hidden) pull(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', pull);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', pull);
    };
  }, [pull]);

  const live = useMemo(() => items.filter(i => !i.deleted), [items]);

  const visible = useMemo(() => {
    const q = query.toLowerCase();
    const v = live.filter(i => (filter === 'todos' || i.status === filter) && i.title.toLowerCase().includes(q));
    v.sort((a, b) =>
      sort === 'title' ? a.title.localeCompare(b.title, locale)
      : sort === 'chapter' ? b.ch - a.ch
      : b.updated - a.updated);
    return v;
  }, [live, query, filter, sort, locale]);

  const logout = () => {
    if (confirm(t('library.logoutConfirm'))) setAuth(null);
  };

  return (
    <>
      <Header
        total={live.length}
        reading={live.filter(i => i.status === 'leyendo').length}
        auth={auth}
        syncMsg={syncMsg}
        configured={configured}
        onLogin={() => setAuthOpen(true)}
        onLogout={logout}
      />
      <main>
        <Toolbar
          query={query} setQuery={setQuery}
          filter={filter} setFilter={setFilter}
          sort={sort} setSort={setSort}
          onAdd={() => setEditing(null)}
        />
        <h2 className="sec">{t('library.title')}</h2>
        <div className="list">
          {visible.length
            ? visible.map(i => <ManhwaCard key={i.id} item={i} onBump={bump} onEdit={setEditing} />)
            : <div className="empty">{t(live.length ? 'library.noResults' : 'library.empty')}</div>}
        </div>
        <Footer items={live} onImport={replaceAll} />
      </main>

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)}>
        <ManhwaDialog
          key={editing?.id ?? 'nuevo'}
          item={editing ?? null}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(undefined)}
        />
      </Modal>

      <Modal open={authOpen} onClose={() => setAuthOpen(false)}>
        <AuthDialog
          onAuthed={a => { setAuth(a); pull(); }}
          onClose={() => setAuthOpen(false)}
        />
      </Modal>
    </>
  );
}
