import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { PROGRAM } from '@/lib/radio/program';
import { OFFICIAL_PROGRAM_SOURCE } from '@/lib/radio/sources';
import styles from './teach.module.css';

/** Programa oficial de ENACOM, punto por punto, con el enlace a la sección de la guía que lo cubre. */
export function ProgramMap({ base }: { base: string }) {
  const t = useTranslations('RadioProgram.official');
  return (
    <div className={styles.table}>
      <table>
        <thead><tr><th>{t('point')}</th><th>{t('topic')}</th><th>{t('inGuide')}</th></tr></thead>
        <tbody>
          {PROGRAM.flatMap((g) => g.items.map((it) => (
            <tr key={it.code}>
              <td>{it.code}</td>
              <td>{t(`items.${it.code.replaceAll('.', '_')}`)}</td>
              <td>{it.where.length
                ? it.where.map(([href, label], i) => <span key={href}>{i ? ' · ' : ''}<Link href={`${base}/${href}`}>{label}</Link></span>)
                : t('atClub')}</td>
            </tr>
          )))}
        </tbody>
      </table>
      <p className={styles.cite}>
        {t.rich('source', {
          name: OFFICIAL_PROGRAM_SOURCE.name,
          link: (chunks) => <a href={OFFICIAL_PROGRAM_SOURCE.url} target="_blank" rel="noreferrer">{chunks}</a>,
        })}
      </p>
    </div>
  );
}
