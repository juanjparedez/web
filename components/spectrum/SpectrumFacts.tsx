import { useTranslations } from 'next-intl';
import styles from './spectrum.module.css';

const LAWS: readonly { id: 'c' | 'e' | 'wien' | 'stefan'; formula: string }[] = [
  { id: 'c', formula: 'c = λ · f' },
  { id: 'e', formula: 'E = h · f' },
  { id: 'wien', formula: 'λmax = b / T' },
  { id: 'stefan', formula: 'M = σ · T⁴' },
];

export function SpectrumFacts() {
  const t = useTranslations('Spectrum');
  return (
    <>
      <div className={styles.laws}>
        {LAWS.map((l) => (
          <article key={l.formula} className={styles.law}>
            <code>{l.formula}</code>
            <h3>{t(`facts.${l.id}.name`)}</h3>
            <p>{t(`facts.${l.id}.text`)}</p>
          </article>
        ))}
      </div>
      <ul className={styles.notes}>
        {[0, 1, 2, 3].map((i) => <li key={i}>{t(`notes.${i}`)}</li>)}
      </ul>
    </>
  );
}
