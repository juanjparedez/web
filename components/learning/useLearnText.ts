import { useTranslations } from 'next-intl';
import type { LearnKind, LearnNavItem, LearnSectionId } from './learningNav';

/**
 * Translated text for the study-area navigation (messages `LearnNav`). The Spanish in
 * learningNav.ts is only a fallback; course pages without a nav label take theirs
 * from `RadioCourse.pages.<id>`.
 */
export function useLearnText() {
  const t = useTranslations('LearnNav');
  const course = useTranslations('RadioCourse');
  const has = (key: string) => t.has(key);
  return {
    label: (item: LearnNavItem) => has(`items.${item.id}.label`) ? t(`items.${item.id}.label`) : item.label ?? course(`pages.${item.id}.title`),
    summary: (item: LearnNavItem) => {
      if (has(`items.${item.id}.summary`)) return t(`items.${item.id}.summary`);
      return item.summary ?? (item.label ? '' : course(`pages.${item.id}.description`));
    },
    section: (id: LearnSectionId) => t(`sections.${id}.title`),
    hint: (id: LearnSectionId, kind: LearnKind) => t(`sections.${id}.hints.${kind}`),
    kindTitle: (kind: LearnKind) => t(`kinds.${kind}.title`),
    kindShort: (kind: LearnKind) => t(`kinds.${kind}.short`),
    ui: (key: string, values?: Record<string, string | number>) => t(`ui.${key}`, values),
  };
}
