import { OFFICIAL_BAND_PLAN, type PlanBand } from '@/lib/radio/bandPlan';
import { OFFICIAL_PLAN_SOURCE } from '@/lib/radio/sources';
import { useLocale, useTranslations } from 'next-intl';
import styles from './teach.module.css';

type Access = 'si' | 'parcial' | 'no';

function access(b: PlanBand): Access {
  const rows = b.rows.filter((r) => r.cats);
  const n = rows.filter((r) => r.cats.includes('N')).length;
  return n === rows.length ? 'si' : n ? 'parcial' : 'no';
}

/** Plan de Bandas oficial (Anexo A), tabla por banda, con la columna de Novicio destacada. */
export function BandPlanTable() {
  const t = useTranslations('RadioProgram.bandPlan');
  const verbatim = useLocale() !== 'es';
  return (
    <div className={styles.plan}>
      <p className={styles.planNote}>
        {t.rich('source', { name: OFFICIAL_PLAN_SOURCE.name, link: (chunks) => <a href={OFFICIAL_PLAN_SOURCE.url} target="_blank" rel="noreferrer">{chunks}</a> })}
        {' '}{t('legend')}{verbatim ? ` ${t('verbatim')}` : null}
      </p>
      {OFFICIAL_BAND_PLAN.map((b, i) => {
        const a = access(b);
        return (
          <details key={`${b.name}-${i}`} className={styles.planBand} data-access={a}>
            <summary>
              <strong>{b.name}</strong>
              <span>{b.rows[0].from}–{b.rows[b.rows.length - 1].to} {b.unit}</span>
              <span className={styles.planStatus} lang="es">{b.status}</span>
              <span className={styles.planAccess}>{t(a)}</span>
            </summary>
            <div className={styles.planScroll}>
              <table>
                <thead><tr><th>{t('from')}</th><th>{t('to')}</th><th>{t('uses')}</th><th>N</th><th>G</th><th>S</th></tr></thead>
                <tbody>
                  {b.rows.map((r) => (
                    <tr key={r.from + r.to} data-novicio={r.cats.includes('N') ? 'si' : 'no'}>
                      <td>{r.from}</td><td>{r.to}</td><td lang="es">{r.dest}</td>
                      {['N', 'G', 'S'].map((c) => <td key={c}>{r.cats.includes(c) ? '✓' : '—'}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {b.notes.length ? <ol className={styles.planNotes} lang="es">{b.notes.map((n) => <li key={n}>{n}</li>)}</ol> : null}
          </details>
        );
      })}
    </div>
  );
}
