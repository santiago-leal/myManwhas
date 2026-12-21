import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useLibrary } from './hooks/useLibrary.js';
import { configured, createClient } from './lib/supabase.js';
import { KEYS, readJSON, removeKey, writeJSON } from './lib/storage.js';
import { allTags, canMove, liveItems, reorder, visibleItems } from './lib/library.js';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import ManhwaCard from './components/ManhwaCard.jsx';
import ManhwaDialog from './components/ManhwaDialog.jsx';
import AuthDialog from './components/AuthDialog.jsx';
import LogoutDialog from './components/LogoutDialog.jsx';
import DeleteDialog from './components/DeleteDialog.jsx';
import CompleteDialog from './components/CompleteDialog.jsx';
import StatsDialog from './components/StatsDialog.jsx';
import SyncNotice from './components/SyncNotice.jsx';
import Toast from './components/Toast.jsx';
import Footer from './components/Footer.jsx';
import Modal from './components/Modal.jsx';
import { useI18n } from './i18n/I18nContext.jsx';

export default function App() {
  const { t, locale } = useI18n();
  const { auth, authRef, setAuth } = useAuth();
  const client = useMemo(() => createClient(authRef, setAuth), [authRef, setAuth]);
  const { items, syncMsg, save, bump, setStatus, toggleFavorite, setPositions, remove, replaceAll, pull, pendingCount } = useLibrary(authRef, client);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('todos');
  const [priority, setPriority] = useState('todas'); // solo se aplica en la vista Pendiente
  const [tag, setTag] = useState(''); // '' = todas las etiquetas
  const [favorites, setFavorites] = useState(false);
  const [sort, setSort] = useState('recent');
  const [editing, setEditing] = useState(undefined); // undefined = cerrado, null = nuevo, objeto = editar
  const [deleting, setDeleting] = useState(null); // null = cerrado, objeto = manhwa por eliminar
  const [completing, setCompleting] = useState(null); // manhwa que llegó al último capítulo
  const [statsOpen, setStatsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(null); // null = cerrado, número = cambios sin enviar
  const [toast, setToast] = useState('');
  const [noticeHidden, setNoticeHidden] = useState(() => !!readJSON(KEYS.hideNotice));
  const clearToast = useCallback(() => setToast(''), []);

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

  const live = useMemo(() => liveItems(items), [items]);

  const tags = useMemo(() => allTags(live, locale), [live, locale]);
  const prioFilter = filter === 'pendiente' ? priority : 'todas';
  // Si se borró la última etiqueta seleccionada, el filtro deja de aplicarse.
  const tagFilter = tags.some(x => x.toLowerCase() === tag.toLowerCase()) ? tag : '';
  const visible = useMemo(
    () => visibleItems(live, { query, filter, priority: prioFilter, tag: tagFilter, favorites, sort, locale }),
    [live, query, filter, prioFilter, tagFilter, favorites, sort, locale]
  );

  const onBump = (id, d) => {
    if (bump(id, d)) setCompleting(live.find(i => i.id === id));
  };

  const onStart = id => {
    const item = live.find(i => i.id === id);
    setStatus(id, 'leyendo');
    setToast(t('toast.started', { title: item.title }));
  };

  const onMove = (id, dir) => {
    const map = reorder(visible, id, dir);
    if (map) setPositions(map);
  };

  const confirmLogout = () => {
    setAuth(null);
    // Tras cerrar sesión el aviso vuelve a mostrarse aunque se hubiera ocultado antes.
    removeKey(KEYS.hideNotice);
    setNoticeHidden(false);
    setToast(t('toast.loggedOut'));
  };

  const dismissNotice = () => {
    writeJSON(KEYS.hideNotice, true);
    setNoticeHidden(true);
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
        onLogout={() => setLogoutPending(pendingCount())}
      />
      <main>
        {configured && !auth && !noticeHidden && (
          <SyncNotice onLogin={() => setAuthOpen(true)} onDismiss={dismissNotice} />
        )}
        <Toolbar
          query={query} setQuery={setQuery}
          filter={filter} setFilter={setFilter}
          priority={priority} setPriority={setPriority}
          tags={tags} tag={tagFilter} setTag={setTag}
          favorites={favorites} setFavorites={setFavorites}
          sort={sort} setSort={setSort}
          onAdd={() => setEditing(null)}
        />
        <h2 className="sec">{t('library.title')}</h2>
        <div className="list">
          {visible.length
            ? visible.map(i => (
              <ManhwaCard
                key={i.id} item={i} onBump={onBump} onEdit={setEditing} onStart={onStart} onFavorite={toggleFavorite}
                {...(sort === 'priority' && {
                  onMove: dir => onMove(i.id, dir),
                  canUp: canMove(visible, i.id, -1),
                  canDown: canMove(visible, i.id, 1),
                })}
              />
            ))
            : <div className="empty">{t(live.length ? (favorites ? 'library.noFavorites' : 'library.noResults') : 'library.empty')}</div>}
        </div>
        <Footer items={live} onImport={replaceAll} onStats={() => setStatsOpen(true)} />
      </main>

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)}>
        <ManhwaDialog
          key={editing?.id ?? 'nuevo'}
          item={editing ?? null}
          items={live}
          onSave={save}
          onDelete={i => { setEditing(undefined); setDeleting(i); }}
          onClose={() => setEditing(undefined)}
        />
      </Modal>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)}>
        {deleting && (
          <DeleteDialog
            item={deleting}
            synced={!!auth}
            onConfirm={i => { remove(i.id); setToast(t('toast.deleted', { title: i.title })); }}
            onClose={() => setDeleting(null)}
          />
        )}
      </Modal>

      <Modal open={completing !== null} onClose={() => setCompleting(null)}>
        {completing && (
          <CompleteDialog
            item={completing}
            onConfirm={(i, extra) => { setStatus(i.id, 'terminado', extra); setToast(t('toast.completed', { title: i.title })); }}
            onClose={() => setCompleting(null)}
          />
        )}
      </Modal>

      <Modal open={statsOpen} onClose={() => setStatsOpen(false)}>
        <StatsDialog items={live} onClose={() => setStatsOpen(false)} />
      </Modal>

      <Modal open={authOpen} onClose={() => setAuthOpen(false)}>
        <AuthDialog
          count={live.length}
          onAuthed={a => { setAuth(a); setToast(t('toast.loggedIn')); pull(); }}
          onClose={() => setAuthOpen(false)}
        />
      </Modal>

      <Modal open={logoutPending !== null} onClose={() => setLogoutPending(null)}>
        <LogoutDialog
          email={auth?.email ?? ''}
          pending={logoutPending ?? 0}
          onConfirm={confirmLogout}
          onClose={() => setLogoutPending(null)}
        />
      </Modal>

      <Toast message={toast} onDone={clearToast} />
    </>
  );
}
