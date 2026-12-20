import { MORSE_TRAINERS } from '@/lib/radio/morseTrainers';
import { softwareProjects, softwarePath, type SoftwareProjectSlug } from '@/config/project-software';
import type { MetadataRoute } from 'next';
import { workbenchTools } from '@/config/workbench';
import { getAllPostMeta } from '@/lib/blog';
import { getProjectSlugs } from '@/lib/projects';
import type { PagePath } from '@/lib/seo';
import { CHAPTERS } from '@/lib/radio/chapters';
import { radioPages, radioPagePath } from '@/config/radio-course';
import { createLocalizedSitemap, createSpanishOnlySitemap } from '@/lib/seo-sitemap';
import { LABS } from '@/lib/spectrum/labs';

// Filesystem-backed catalogs are read at build time, including on Workers.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: PagePath[] = [
    '',
    '/tools',
    '/workbench',
    '/explore',
    '/laboratorio',
    '/guias',
    '/workbench/spaces',
    '/calculators',
    '/composer',
    '/radio',
    '/medicion',
    '/medicion/multimetro',
    '/medicion/instrumentos',
    ...['multimetro', 'osciloscopio', 'roe', 'nanovna'].map((slug): PagePath => `/medicion/instrumentos/${slug}`),
    '/espectro',
    ...LABS.map(({ slug }): PagePath => `/espectro/${slug}`),
    '/radio/programa',
    '/radio/tutoriales',
    ...radioPages.map(({ id }) => radioPagePath(id)),
    '/radio/morse',
    ...MORSE_TRAINERS.map((t): PagePath => `/radio/morse/${t.slug}`),
    '/radio/imprimir',
    '/pinouts',
    '/pinouts/pad',
    '/pinouts/btdac',
    '/pinouts/speaker',
    '/projects',
    ...Object.keys(softwareProjects).map((slug) => softwarePath(slug as SoftwareProjectSlug)),
    '/blog',
    '/prints',
    '/guestbook',
    '/stats',
    '/colophon',
    ...workbenchTools.filter((tool) => !tool.external).map((tool) => tool.href as PagePath),
    ...getProjectSlugs().map((slug): PagePath => `/projects/${encodeURIComponent(slug)}`),
    ...getAllPostMeta().map((post): PagePath => `/blog/${encodeURIComponent(post.slug)}`),
  ];
  const spanishOnly = CHAPTERS.filter((c) => c.slug !== 'morse').map((c): PagePath => `/radio/${c.slug}`);
  return [...createLocalizedSitemap(paths), ...createSpanishOnlySitemap(spanishOnly)];
}
