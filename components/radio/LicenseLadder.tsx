import { useTranslations } from 'next-intl';
import landing from './landing.module.css';

/** ENACOM category names are proper nouns and stay in Spanish in every language. */
const STEPS = [
  { id: 'novicio', name: 'Novicio', active: true },
  { id: 'general', name: 'General' },
  { id: 'superior', name: 'Superior' },
  { id: 'especial', name: 'Especial' },
] as const;

/** Escalera de categorías ENACOM, con requisitos citados del Reglamento. */
export function LicenseLadder() {
  const t = useTranslations('RadioProgram.ladder');
  return (
    <ol className={landing.ladder}>
      {STEPS.map((s, i) => (
        <li key={s.id} className={landing.rung} data-active={'active' in s ? 'true' : undefined}>
          <span className={landing.rungIndex}>{i + 1}</span>
          <div>
            <strong>{s.name}</strong> <em>{t(`${s.id}.state`)}</em>
            <p><span>{t('requirement')}</span> {t(`${s.id}.req`)}</p>
            <p><span>{t('enables')}</span> {t(`${s.id}.gives`)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
