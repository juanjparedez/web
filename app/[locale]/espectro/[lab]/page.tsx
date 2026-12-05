import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createPageMetadata } from '@/lib/seo';
import { LABS, labBySlug } from '@/lib/spectrum/labs';
import { PageIntro } from '@/components/ui/PageIntro';
import { SpectrumNav } from '@/components/spectrum/SpectrumNav';
import { LabView } from '@/components/spectrum/labs';
import styles from '@/components/spectrum/spectrum.module.css';

export const dynamic = 'force-static';
export const dynamicParams = false;

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.flatMap((locale) => LABS.map((lab) => ({ locale, lab: lab.slug })));
}

type Params = { params: Promise<{ locale: string; lab: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale, lab: slug } = await params;
  const lab = labBySlug(slug);
  if (!lab) return {};
  const t = await getTranslations({ locale, namespace: 'Spectrum' });
  return createPageMetadata(locale, `/espectro/${lab.slug}`, `${t(`labs.${lab.slug}.title`)} · ${t('ui.metaSuffix')} | HIOS`, t(`labs.${lab.slug}.summary`));
}

/** One simulator per page: leaving the page unmounts it and frees its GPU context. */
export default async function SpectrumLabPage({ params }: Params) {
  const { locale, lab: slug } = await params;
  setRequestLocale(locale);
  const lab = labBySlug(slug);
  if (!lab) notFound();
  const t = await getTranslations({ locale, namespace: 'Spectrum' });
  const i = LABS.indexOf(lab), prev = LABS[i - 1], next = LABS[i + 1];
  const base = `/${locale}/espectro`;
  return (
    <main className={styles.page} lang={locale} data-spectrum-page data-lab={lab.slug}>
      <SpectrumNav locale={locale} />
      <PageIntro eyebrow={t('ui.labEyebrow', { i: i + 1, n: LABS.length })} title={t(`labs.${lab.slug}.title`)} area="knowledge" compact
        description={t(`labs.${lab.slug}.summary`)} />
      <div className={styles.labBody}>
        <LabView slug={lab.slug} />
      </div>
      <section className={styles.section} aria-labelledby="lab-about">
        <h2 id="lab-about">{t('ui.labAbout')}</h2>
        <p className={styles.lead}>{t(`labs.${lab.slug}.lead`)}</p>
        {lab.footnote && <p className={styles.footnote}>{t(`labs.${lab.slug}.footnote`)}</p>}
      </section>
      <nav className={styles.pager} aria-label={t('ui.pagerAria')}>
        <Link href={prev ? `${base}/${prev.slug}` : base} prefetch={false} data-dir="prev">
          <small>← {prev ? t('ui.prev') : t('ui.back')}</small>{prev ? t(`labs.${prev.slug}.short`) : t('ui.indexName')}
        </Link>
        {next && <Link href={`${base}/${next.slug}`} prefetch={false} data-dir="next"><small>{t('ui.next')}</small>{t(`labs.${next.slug}.short`)}</Link>}
      </nav>
    </main>
  );
}
