// Páginas de apoyo del curso de radio. El estudio del temario vive en los
// bloques A–D (lib/radio/chapters.ts); acá quedan las herramientas y la consulta.
export const radioResources = [
  { id: 'laboratory' },
  { id: 'bands' },
  { id: 'glossary' },
  { id: 'sources' },
] as const;

export const radioPages = radioResources;
export type RadioPageId = typeof radioPages[number]['id'];

export function isRadioPageId(value: string): value is RadioPageId {
  return radioPages.some((page) => page.id === value);
}

export const radioCoursePath = '/radio';

export function radioPagePath(page: RadioPageId) {
  return `/radio/lecciones/${page}` as const;
}

/** Lecciones que se unificaron en los bloques del temario: viejo id → destino. */
export const LEGACY_LESSON_TARGETS: Record<string, string> = {
  voltage: '/radio/a-electricidad#ohm',
  current: '/radio/a-electricidad#ohm',
  resistance: '/radio/a-electricidad#ohm',
  ohm: '/radio/a-electricidad#ohm',
  series: '/radio/a-electricidad#ohm',
  parallel: '/radio/a-electricidad#ohm',
  power: '/radio/a-electricidad#ohm',
  waves: '/radio/a-electricidad#alterna',
  propagation: '/radio/c-antenas-propagacion#ionosfera',
  morse: '/radio/morse',
  practice: '/radio/practica',
};
