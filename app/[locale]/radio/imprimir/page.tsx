import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createPageMetadata } from '@/lib/seo';
import { PrintGuide } from '@/components/radio/print/PrintGuide';

// Versión imprimible de la guía (fuente del PDF en /es). Los bancos de examen quedan en español.
export const dynamic = 'force-static';
export const dynamicParams = false;

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'RadioProgram.print' });
  return createPageMetadata(locale, '/radio/imprimir', t('metaTitle'), t('metaDescription'));
}

export default async function RadioPrintPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PrintGuide />;
}
