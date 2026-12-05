import { useTranslations } from 'next-intl';
import { questionsFor, answerText, type ExamPool } from '@/lib/radio/exam';
import { BANK_TECNICA_SOURCE } from '@/lib/radio/bankTecnica';
import { OFFICIAL_SKIPPED } from '@/lib/radio/officialBank';
import { OFFICIAL_BANK_SOURCE } from '@/lib/radio/sources';
import { BankPractice } from './BankPractice';
import styles from './radio.module.css';

/** Lista de estudio: todas las preguntas del banco de examen de un bloque, con su respuesta. */
export function BankList({ pool }: { pool: Exclude<ExamPool, 'repaso'> }) {
  const t = useTranslations('RadioChapters');
  const link = (src: { url: string }) => ({ link: (c: React.ReactNode) => <a href={src.url} target="_blank" rel="noreferrer">{c}</a> });
  const qs = questionsFor(pool);
  const official = pool === 'D';
  const src = official ? OFFICIAL_BANK_SOURCE : BANK_TECNICA_SOURCE;
  return (
    <details className={styles.bank}>
      <summary>
        <span className={styles.badge}>{t('ui.examBadge')}</span>
        {t('ui.bankTitle', { n: qs.length })}
      </summary>
      <p className={styles.bankNote}>
        {official
          ? t.rich('ui.bankOfficial', { ...link(src), name: src.name, skipped: OFFICIAL_SKIPPED.join('; ') })
          : t.rich('ui.bankTecnica', { ...link(src), name: src.name })}
        {' '}{t('ui.bankSpanish')}
      </p>
      {/* The exam banks are reproduced verbatim in Spanish. */}
      <div lang="es" style={{ display: 'contents' }}>
        <BankPractice items={qs.map((q) => ({ key: q.key, source: q.source, q: q.q, answer: answerText(q), warn: q.warn }))} />
      </div>
    </details>
  );
}
