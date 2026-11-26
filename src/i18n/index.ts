// Textos de la interfaz. La primera versión usa español rioplatense con voseo; el catálogo de cartas vive en
// domain/catalog.ts. Para sumar otro idioma o variante regional: agregar un diccionario con las mismas claves
// y elegirlo en `setLocale`. Los códigos de las cartas no cambian entre idiomas.
export type Locale = 'es-PY';
export const LOCALES: Record<Locale, { label: string; voseo: boolean }> = { 'es-PY': { label: 'Español (Paraguay y Río de la Plata)', voseo: true } };
let current: Locale = 'es-PY';
export const setLocale = (l: Locale) => { current = l; document.documentElement.lang = l.split('-')[0]; };
export const locale = () => current;
setLocale(current);
