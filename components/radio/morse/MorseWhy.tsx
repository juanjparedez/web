import { useTranslations } from 'next-intl';
import { rich } from '../chapters/rich';
import { Section, Prose } from '../ui/Prose';

/** Why Morse still matters: shared by the Morse hub and the printable guide. */
export function MorseWhy() {
  const t = useTranslations('RadioChapters');
  return (
    <Section id="por-que" kicker="CW.1" title={t('morsewhy.por-que.1')}>
      <Prose>
        <p>{t.rich('morsewhy.por-que.2', rich)}</p>
        <ul>
          <li>{t.rich('morsewhy.por-que.3', rich)}</li>
          <li>{t.rich('morsewhy.por-que.4', rich)}</li>
          <li>{t('morsewhy.por-que.5')}</li>
        </ul>
        <p>{t.rich('morsewhy.por-que.6', rich)}</p>
      </Prose>
    </Section>
  );
}
