import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createPageMetadata } from '@/lib/seo';
import { MeasurementShell } from '@/components/measurement/MeasurementShell';
import { SectionHub } from '@/components/learning/SectionHub';

export const dynamic = 'force-static';

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'LearnNav.medicionHome' });
  return createPageMetadata(locale, '/medicion', t('metaTitle'), t('metaDescription'));
}

export default async function MeasurementHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('LearnNav.medicionHome');
  return (
    <MeasurementShell page="home" eyebrow={t('eyebrow')} title={t('title')} description={t('description')}>
      <SectionHub section="medicion" />
    </MeasurementShell>
  );
}
