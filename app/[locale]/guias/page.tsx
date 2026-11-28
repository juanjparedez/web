import { setRequestLocale } from 'next-intl/server';
import { translatedMetadata } from '@/lib/seo-metadata';
import { GuidesHub } from '@/components/guides/GuidesHub';

export const dynamic = 'force-static';
export const generateMetadata = translatedMetadata('/guias', 'GuidesHub', 'description');

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <GuidesHub />;
}
