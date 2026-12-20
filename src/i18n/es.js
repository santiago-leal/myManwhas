// Diccionario en español. Para añadir un idioma: crea otro archivo con las mismas claves
// (por ejemplo en.js) y regístralo en I18nContext.jsx.
export default {
  // Cabecera
  'header.stats': '{total} manhwas · {reading} leyendo',
  'header.login': 'Iniciar sesión',
  'header.logout': 'Salir',

  // Barra de herramientas
  'toolbar.search': 'Buscar…',
  'toolbar.all': 'Todos',
  'toolbar.add': '+ Añadir',
  'sort.recent': 'Último leído',
  'sort.title': 'Título A-Z',
  'sort.chapter': 'Capítulo ↓',
  'sort.priority': 'Prioridad y mi orden',
  'sort.rating': 'Calificación ↓',
  'toolbar.tagLabel': 'Filtrar por etiqueta',
  'toolbar.allTags': 'Toda etiqueta',
  'toolbar.statusLabel': 'Filtrar por estado',
  'toolbar.priorityLabel': 'Filtrar por prioridad',
  'toolbar.sortLabel': 'Ordenar',

  // Prioridad (pendientes)
  'priority.all': 'Toda prioridad',
  'priority.alta': 'Alta',
  'priority.media': 'Media',
  'priority.baja': 'Baja',
  'priority.tag.alta': 'Prioridad alta',
  'priority.tag.media': 'Prioridad media',
  'priority.tag.baja': 'Prioridad baja',

  // Estados
  'status.leyendo': 'Leyendo',
  'status.pendiente': 'Pendiente',
  'status.pausado': 'Pausado',
  'status.terminado': 'Terminado',
  'status.abandonado': 'Abandonado',

  // Biblioteca
  'library.title': 'Mi biblioteca',
  'library.empty': 'Aún no tienes manhwas. Pulsa “+ Añadir”.',
  'library.noResults': 'Sin resultados.',

  // Cierre de sesión
  'logout.title': 'Cerrar sesión',
  'logout.body': 'Saldrás de {email}. Tus manhwas seguirán en tu cuenta y en este dispositivo; vuelve a iniciar sesión para verlos en otro.',
  'logout.pending.one': 'Hay 1 cambio que aún no se envió a la nube. Se enviará cuando vuelvas a iniciar sesión.',
  'logout.pending.other': 'Hay {n} cambios que aún no se enviaron a la nube. Se enviarán cuando vuelvas a iniciar sesión.',
  'logout.confirm': 'Cerrar sesión',
  'toast.loggedOut': 'Sesión cerrada. Tu lista sigue en este dispositivo.',

  // Aviso cuando no hay sesión
  'notice.title': 'Tu lista solo está en este dispositivo',
  'notice.text': 'Inicia sesión para guardarla en la nube y abrirla también en tu celular o tu PC.',
  'notice.dismiss': 'Ocultar aviso',

  // Tarjeta
  'card.minus': 'Restar',
  'card.plus': 'Leí el siguiente',
  'card.of': 'de {total}',
  'card.chapter': 'capítulo',
  'card.continue': 'Seguir leyendo ↗',
  'card.edit': 'Editar',
  'card.start': 'Empezar a leer',
  'card.rating': 'Calificación: {n} de 10',
  'card.moveUp': 'Subir {title}',
  'card.moveDown': 'Bajar {title}',
  'toast.started': 'Empezaste: {title}',

  // Último capítulo (HU-03)
  'complete.title': '¿Lo terminaste?',
  'complete.body': 'Llegaste al capítulo {total} de {title}, el último. ¿Lo marco como Terminado?',
  'complete.later': 'Ahora no',
  'complete.confirm': 'Marcar terminado',
  'toast.completed': 'Terminado: {title}',

  // Formulario
  'form.addTitle': 'Añadir manhwa',
  'form.editTitle': 'Editar manhwa',
  'form.name': 'Título',
  'form.chapter': 'Capítulo actual',
  'form.total': 'Total (opcional)',
  'form.status': 'Estado',
  'form.url': 'Enlace a donde lo lees (opcional)',
  'form.cover': 'Portada: enlace a la imagen (opcional)',
  'form.coverPlaceholder': 'https://…/portada.jpg',
  'form.notes': 'Notas',
  'form.priority': 'Prioridad',
  'form.tags': 'Etiquetas (opcional)',
  'form.tagsPlaceholder': 'acción, isekai, favoritos…',

  // Calificación (RF-11)
  'rating.label': 'Calificación (opcional)',
  'rating.none': 'Sin calificar',
  'rating.review': 'Reseña corta (opcional)',

  // Historial (RF-16)
  'history.title': 'Historial ({n})',
  'history.when': '{date} {time}',
  'history.created': 'Añadido como {to}',
  'history.status': '{from} → {to}',
  'history.progress': 'Capítulo {from} → {to}',
  'form.duplicate': 'Ya tienes “{title}” en tu lista ({status}). Pulsa “Guardar de todos modos” si quieres añadirlo otra vez.',
  'form.saveAnyway': 'Guardar de todos modos',
  'form.delete': 'Eliminar',
  'form.cancel': 'Cancelar',
  'form.save': 'Guardar',
  'delete.title': '¿Eliminar este manhwa?',
  'delete.progress': 'Vas en el capítulo {ch}',
  'delete.progressOf': 'Vas en el capítulo {ch} de {total}',
  'delete.bodySynced': 'Se quitará de tu lista en todos tus dispositivos y perderás tu progreso. No se puede deshacer.',
  'delete.bodyLocal': 'Se quitará de tu lista en este dispositivo y perderás tu progreso. No se puede deshacer.',
  'toast.deleted': 'Eliminado: {title}',

  // Búsqueda automática (AniList)
  'search.label': 'Buscar automáticamente',
  'search.placeholder': 'Escribe el título y elige un resultado…',
  'search.hint': 'Rellena título, portada y total de capítulos (datos de AniList).',
  'search.searching': 'Buscando…',
  'search.pick': 'Pulsa un resultado para rellenar el formulario.',
  'search.none': 'Sin resultados. Puedes rellenarlo a mano.',
  'search.error': 'No se pudo buscar (¿sin internet?). Rellénalo a mano.',
  'search.done': 'Listo. Pon tu capítulo actual y guarda.',
  'search.caps': '{n} caps',
  'search.airing': 'en emisión',
  'format.MANGA': 'Manga',
  'format.ONE_SHOT': 'One-shot',
  'format.NOVEL': 'Novela',
  'country.KR': 'Corea',
  'country.JP': 'Japón',
  'country.CN': 'China',
  'country.TW': 'Taiwán',

  // Cuenta
  'auth.title.empty': 'Entra a tu cuenta',
  'auth.title.one': 'Guarda tu manhwa en la nube',
  'auth.title.other': 'Guarda tus {n} manhwas en la nube',
  'auth.intro': 'Tu lista se abre igual en tu celular y en tu PC.',
  'auth.email': 'Correo',
  'auth.password': 'Contraseña',
  'auth.show': 'Mostrar',
  'auth.hide': 'Ocultar',
  'auth.signup': 'Crear cuenta',
  'auth.login': 'Entrar',
  'auth.busy': 'Entrando…',
  'auth.later': 'Ahora no',
  'auth.closed': 'El registro está cerrado: solo puedes entrar con una cuenta existente.',
  'auth.invalidEmail': 'Escribe un correo válido.',
  'auth.shortPassword': 'La contraseña tiene al menos 6 caracteres.',
  'auth.created': 'Cuenta creada. Revisa tu correo para confirmarla y luego pulsa Entrar.',
  'auth.noConnection': 'No hay conexión con el servidor.',
  'toast.loggedIn': 'Sesión iniciada. Sincronizando tu lista…',
  // Errores de Supabase, por su código (error_code)
  'auth.error.invalid_credentials': 'Correo o contraseña incorrectos.',
  'auth.error.user_already_exists': 'Ya existe una cuenta con ese correo. Pulsa Entrar.',
  'auth.error.email_exists': 'Ya existe una cuenta con ese correo. Pulsa Entrar.',
  'auth.error.weak_password': 'La contraseña es muy débil. Prueba con una más larga.',
  'auth.error.over_email_send_rate_limit': 'Se enviaron demasiados correos. Espera un rato e inténtalo de nuevo.',
  'auth.error.over_request_rate_limit': 'Demasiados intentos. Espera unos minutos.',
  'auth.error.signup_disabled': 'El registro de cuentas nuevas está cerrado.',
  'auth.error.email_address_invalid': 'El correo no es válido.',
  'auth.error.validation_failed': 'Revisa el correo y la contraseña.',
  'auth.error.email_not_confirmed': 'Debes confirmar tu correo antes de entrar.',
  'auth.error.generic': 'No se pudo completar la operación. Inténtalo de nuevo.',

  // Sincronización
  'sync.saving': 'Guardando…',
  'sync.synced': 'Sincronizado ✓',
  'sync.syncing': 'Sincronizando…',
  'sync.offlineLater': 'Sin conexión, se enviará luego',
  'sync.offline': 'Sin conexión',

  // Estadísticas (RF-14)
  'stats.title': 'Estadísticas',
  'stats.avgRating': 'Calificación media · {n} con nota',
  'stats.chapters': 'Capítulos leídos por mes',
  'stats.chaptersTip': '{n} capítulos en {month}',
  'stats.chaptersNote': 'Se cuentan desde que la app guarda el historial (diciembre de 2026).',
  'stats.tags': 'Etiquetas más usadas',
  'stats.tagTip': '{tag}: {n} manhwas',
  'stats.noTags': 'Aún no usas etiquetas.',
  'stats.close': 'Cerrar',

  // Pie de página
  'footer.note': 'Los datos se guardan en este navegador.',
  'footer.stats': 'Estadísticas',
  'footer.export': 'Exportar copia',
  'footer.import': 'Importar copia',
  'footer.importConfirm': '¿Importar {n} manhwas? Reemplaza la lista actual.',
  'footer.invalidFile': 'Archivo no válido.',
};
