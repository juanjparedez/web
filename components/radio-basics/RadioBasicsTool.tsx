'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useAllInventoryEntities } from '@/lib/inventory/store';
import { SectionHub } from '@/components/learning/SectionHub';
import { LEARN_SECTIONS } from '@/components/learning/learningNav';
import styles from './radioCourse.module.css';

/** Marcadores de la versión anterior de la página (#concepts, #ohm…) → bloque equivalente. */
const oldSections: Record<string, string> = {
  concepts: '/radio/a-electricidad#ohm', ohm: '/radio/a-electricidad#ohm', connections: '/radio/a-electricidad#ohm',
  power: '/radio/a-electricidad#ohm', practice: '/radio/practica',
  laboratory: '/radio/lecciones/laboratory', glossary: '/radio/lecciones/glossary',
};

function useLegacyCourseLinks() {
  const locale = useLocale();
  const router = useRouter();
  useEffect(() => {
    const resolveHash = () => {
      const target = oldSections[window.location.hash.slice(1)];
      if (target) router.replace('/' + locale + target);
    };
    resolveHash();
    window.addEventListener('hashchange', resolveHash);
    return () => window.removeEventListener('hashchange', resolveHash);
  }, [locale, router]);
}

function StartBanner() {
  const locale = useLocale();
  return (
    <section className={styles.startCard} aria-labelledby="radio-start-title">
      <span className={styles.startEyebrow}>Radioaficionado · Novicio</span>
      <h2 id="radio-start-title">Estudiá el temario, practicá con el banco, rendí</h2>
      <p>Cuatro bloques con teoría, ejemplos resueltos y simuladores. Al final de cada uno están las preguntas del examen con su respuesta.</p>
      <Link className={styles.continueLink} href={`/${locale}/radio/a-electricidad`}>Empezar por el bloque A →</Link>
    </section>
  );
}

/** Paths already in the section menu, so the inventory block only shows extra (e.g. custom) entries. */
const NAV_PATHS = new Set(LEARN_SECTIONS.radio.groups.flatMap((group) => group.items.map((item) => item.path)));

export function RadioBasicsTool() {
  const locale = useLocale();
  const extras = useAllInventoryEntities('radio').filter((entity) => !(entity.builtIn && NAV_PATHS.has(entity.href)));
  useLegacyCourseLinks();
  return (
    <div className={styles.home} data-testid="radio-course-home">
      <SectionHub section="radio" banner={<StartBanner />} testIds={{ learn: 'radio-lesson-list', reference: 'radio-resource-list' }}>
        <section aria-labelledby="radio-extra-title" hidden={extras.length === 0}>
          <h2 id="radio-extra-title">También en el taller</h2>
          <div className={styles.hubGrid} data-testid="radio-hub-entities">
            {extras.map((entity) => (
              <Link key={entity.id} href={`/${locale}${entity.href}`} className={styles.hubCard} data-tone="reference">
                <span className={styles.hubBadge}>{entity.badge}</span>
                <h3>{entity.title}</h3>
                <p>{entity.summary}</p>
                <span className={styles.hubCta}>Abrir →</span>
              </Link>
            ))}
          </div>
        </section>
      </SectionHub>
    </div>
  );
}
