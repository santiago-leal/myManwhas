export const STATUSES = ['leyendo', 'pendiente', 'pausado', 'terminado', 'abandonado'];

export const PRIORITIES = ['alta', 'media', 'baja'];

/** Prioridad de un manhwa; los datos antiguos o importados sin prioridad cuentan como media. */
export const priorityOf = i => (PRIORITIES.includes(i.priority) ? i.priority : 'media');

export const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '');

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
