import { useTranslations } from 'next-intl';

const STEPS = ['club', 'study', 'practice', 'exam', 'filing'] as const;

/** Pasos para sacar la licencia de Novicio, con su artículo del reglamento. */
export function LicenseSteps({ className }: { className?: string }) {
  const t = useTranslations('RadioProgram.howTo.steps');
  return (
    <ol className={className}>
      {STEPS.map((step) => <li key={step}>{t.rich(step, { strong: (chunks) => <strong>{chunks}</strong> })}</li>)}
    </ol>
  );
}

/** Fuentes citadas por la guía (Reglamento, Res. 508/2018 y bancos de preguntas). */
export function LicenseSources() {
  const t = useTranslations('RadioProgram.howTo');
  return <>{t('sourcesText')}</>;
}
