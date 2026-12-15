export const STATUSES = ['leyendo', 'pendiente', 'pausado', 'terminado', 'abandonado'];

export const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '');

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
