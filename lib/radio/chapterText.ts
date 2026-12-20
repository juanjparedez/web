import type { Chapter } from './chapters';

/** Chapter titles, summaries and section titles live in messages (RadioChapters.chapters.*). */
export function localizeChapter(t: (key: string) => string, chapter: Chapter): Chapter {
  return {
    ...chapter,
    title: t(`chapters.${chapter.slug}.title`),
    summary: t(`chapters.${chapter.slug}.summary`),
    sections: chapter.sections.map((s) => ({ id: s.id, title: t(`chapters.${chapter.slug}.s.${s.id}`) })),
  };
}
