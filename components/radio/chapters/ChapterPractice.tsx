import { useTranslations } from 'next-intl';
import { rich } from './rich';
import { Section, Prose, Callout } from '../ui/Prose';
import { Widget } from '../widgets/Widget';
import { MOCK_LAYOUT } from '@/lib/radio/exam';
import { BANK_TECNICA_SOURCE } from '@/lib/radio/bankTecnica';
import { OFFICIAL_BANK_SOURCE, OFFICIAL_PROGRAM_SOURCE } from '@/lib/radio/sources';

export function ChapterPractice() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="examen" kicker="✓.1" title={t('practice.examen.1')}>
        <Prose>
          <ul>
            <li>{t.rich('practice.examen.2', rich)}</li>
            <li>{t.rich('practice.examen.3', rich)}</li>
            <li>{t('practice.examen.4')}</li>
          </ul>
          <p>{t.rich('practice.examen.150', {
            ...rich,
            program: (c) => <a href={OFFICIAL_PROGRAM_SOURCE.url} target="_blank" rel="noreferrer">{c}</a>,
            tecnica: (c) => <a href={BANK_TECNICA_SOURCE.url} target="_blank" rel="noreferrer">{c}</a>,
            oficial: (c) => <a href={OFFICIAL_BANK_SOURCE.url} target="_blank" rel="noreferrer">{c}</a>,
          })}</p>
        </Prose>
        <Callout tone="info"><p>{t('practice.examen.151', { tecnica: MOCK_LAYOUT.tecnica, reglamento: MOCK_LAYOUT.reglamento, minutes: MOCK_LAYOUT.minutes })}</p></Callout>
      </Section>
      <Section id="quiz" kicker="✓.2" title={t('practice.quiz.1')}>
        <Widget name="quiz" />
      </Section>
      <Section id="fichas" kicker="✓.3" title={t('practice.fichas.1')}>
        <Widget name="cards" />
      </Section>
    </>
  );
}
