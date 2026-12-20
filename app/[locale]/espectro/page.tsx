import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getTranslatedMetadata } from '@/lib/seo-metadata';
import { LABS } from '@/lib/spectrum/labs';
import { PageIntro } from '@/components/ui/PageIntro';
import { SpectrumFacts } from '@/components/spectrum/SpectrumFacts';
import { SpectrumNav } from '@/components/spectrum/SpectrumNav';
import styles from '@/components/spectrum/spectrum.module.css';

export const dynamic = 'force-static';

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return getTranslatedMetadata(locale, '/espectro', 'Spectrum');
}

/** Index of the spectrum section: no simulator runs here, each one lives on its own page. */
export default async function SpectrumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Spectrum' });
  return (
    <main className={styles.page} lang={locale} data-spectrum-page>
      <SpectrumNav locale={locale} />
      <PageIntro eyebrow={t('ui.pageEyebrow')} title={t('ui.pageTitle')} area="knowledge" compact
        description={t('ui.pageDescription')} />
      <section className={styles.section} aria-labelledby="spectrum-labs-title">
        <h2 id="spectrum-labs-title">{t('ui.labsTitle')}</h2>
        <p className={styles.lead}>
          {t('ui.labsLead')}
        </p>
        <div className={styles.labGrid}>
          {LABS.map((lab, i) => (
            <Link key={lab.slug} className={styles.labCard} href={`/${locale}/espectro/${lab.slug}`} prefetch={false}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/spectrum/${lab.preview}.webp`} alt="" loading="lazy" decoding="async" />
              <span className={styles.labCardText}>
                <em>{i + 1} · {t(`labs.${lab.slug}.short`)}</em>
                <strong>{t(`labs.${lab.slug}.title`)}</strong>
                <span>{t(`labs.${lab.slug}.summary`)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className={styles.section} aria-labelledby="spectrum-laws-title">
        <h2 id="spectrum-laws-title">{t('ui.lawsTitle')}</h2>
        <SpectrumFacts />
      </section>
      <p className={styles.related}>
        {t.rich('ui.related', {
          radio: (c) => <Link href={`/${locale}/radio`} prefetch={false}>{c}</Link>,
          measure: (c) => <Link href={`/${locale}/medicion`} prefetch={false}>{c}</Link>,
        })}
      </p>
    </main>
  );
}
