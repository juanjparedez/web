import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { PageIntro } from '@/components/ui/PageIntro';
import { RadioCourseNavigation } from '@/components/radio-basics/RadioCourseNavigation';
import courseStyles from '@/components/radio-basics/radioCourse.module.css';
import { CHAPTERS } from '@/lib/radio/chapters';
import { localizeChapter } from '@/lib/radio/chapterText';
import { LicenseLadder } from './LicenseLadder';
import { ProgramMap } from './ProgramMap';
import { LicenseSteps } from './LicenseSteps';
import { Callout } from './ui/Prose';
import landing from './landing.module.css';
import styles from './radio.module.css';

const TOOLS = [
  { href: 'a-electricidad#alterna', id: 'wavelength', badge: 'λ' },
  { href: 'a-electricidad#resonancia', id: 'lc', badge: 'LC' },
  { href: 'a-electricidad#filtros', id: 'filter', badge: 'LPF' },
  { href: 'b-modulacion-equipos#modulacion', id: 'modulation', badge: 'MOD' },
  { href: 'b-modulacion-equipos#digitales', id: 'sdr', badge: 'SDR' },
  { href: 'c-antenas-propagacion#roe', id: 'swr', badge: 'ROE' },
  { href: 'c-antenas-propagacion#antenas', id: 'antenna', badge: 'ANT' },
  { href: 'c-antenas-propagacion#coaxil', id: 'coax', badge: 'COAX' },
  { href: 'c-antenas-propagacion#alcance', id: 'link', badge: 'LINK' },
  { href: 'd-reglamento#bandas', id: 'bands', badge: 'BANDAS' },
  { href: 'morse/arbol', id: 'tree', badge: '·−' },
  { href: 'morse/alfabeto', id: 'table', badge: 'A–Z' },
  { href: 'morse/traductor', id: 'translator', badge: 'CW' },
  { href: 'morse/transmitir', id: 'send', badge: 'CW' },
  { href: 'morse/koch', id: 'koch', badge: 'KOCH' },
  { href: 'practica#quiz', id: 'quiz', badge: 'QUIZ' },
] as const;

export function RadioLanding({ locale }: { locale: string }) {
  const base = `/${locale}/radio`;
  const t = useTranslations('RadioProgram');
  const tc = useTranslations('RadioChapters');
  return (
    <main className={courseStyles.page}>
      <div className={courseStyles.shell} data-wide="true">
        <RadioCourseNavigation page="programa" />
        <div className={courseStyles.reading}>
          <PageIntro
            eyebrow={<Link href={base}>{t('intro.eyebrow')}</Link>}
            title={t('intro.title')}
            description={t('intro.description')}
            area="knowledge"
            compact
          />
          <p className={landing.lead}>
            {t.rich('pdf', {
              pdf: (chunks) => <a href="/downloads/radio/guia-radioaficionado-novicio.pdf" download className={landing.pdf}>{chunks}</a>,
              print: (chunks) => <Link href={`${base}/imprimir`}>{chunks}</Link>,
            })}
            {locale !== 'es' ? <> {t('pdfNote')}</> : null}
          </p>

          <section className={landing.block}>
            <h2>{t('path.title')}</h2>
            <p className={landing.lead}>{t('path.lead')}</p>
            <LicenseLadder />
          </section>

          <section className={landing.block}>
            <h2>{t('syllabus.title')}</h2>
            <div className={landing.grid}>
              {CHAPTERS.map((chapter) => localizeChapter(tc, chapter)).map((c) => (
                <Link key={c.slug} href={`${base}/${c.slug}`} className={landing.card}>
                  <span className={landing.code}>{c.code}</span>
                  <strong>{c.title}</strong>
                  <span>{c.summary}</span>
                  <span className={landing.count}>{t('syllabus.topics', { n: c.sections.length })}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className={landing.block}>
            <h2>{t('official.title')}</h2>
            <p className={landing.lead}>{t('official.lead')}</p>
            <ProgramMap base={base} />
          </section>

          <section className={landing.block}>
            <h2>{t('tools.title')}</h2>
            <div className={landing.tools}>
              {TOOLS.map((tool) => (
                <Link key={tool.href} href={`${base}/${tool.href}`} className={landing.tool}>
                  <span className={styles.badge}>{tool.badge}</span>{t(`tools.items.${tool.id}`)}
                </Link>
              ))}
            </div>
          </section>

          <section className={landing.block}>
            <h2>{t('howTo.title')}</h2>
            <LicenseSteps className={landing.steps} />
            <Callout tone="info"><p>{t('howTo.sources', { text: t('howTo.sourcesText') })}</p></Callout>
          </section>
        </div>
      </div>
    </main>
  );
}
