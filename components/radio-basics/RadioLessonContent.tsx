'use client';

import type { RadioPageId } from '@/config/radio-course';
import { LaboratorySection } from './LaboratorySection';
import { RadioGlossary } from './RadioGlossary';
import { LessonSources } from './LessonResources';
import { RadioBands } from './RadioBands';

export function RadioLessonContent({ page }: { page: RadioPageId }) {
  switch (page) {
    case 'laboratory':
      return <LaboratorySection />;
    case 'bands':
      return <RadioBands />;
    case 'glossary':
      return <RadioGlossary showTitle={false} />;
    case 'sources':
      return <LessonSources />;
  }
}
