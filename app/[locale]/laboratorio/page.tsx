import { setRequestLocale } from 'next-intl/server';
import { translatedMetadata } from '@/lib/seo-metadata';
import { LabHub } from '@/components/lab/LabHub';

export const dynamic = 'force-static';
export const generateMetadata = translatedMetadata('/laboratorio', 'LabHub', 'description');

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LaboratoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LabHub />;
}
