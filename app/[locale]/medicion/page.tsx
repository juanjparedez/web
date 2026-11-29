import { setRequestLocale } from 'next-intl/server';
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
  return createPageMetadata(
    locale,
    '/medicion',
    'Medición: multímetro, osciloscopio, ROE y NanoVNA · HIOS',
    'Cómo medir con multímetro, osciloscopio, medidor de ROE y NanoVNA, con simuladores interactivos de banco.',
  );
}

export default async function MeasurementHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <MeasurementShell page="home" eyebrow="Radio y medición" title="Medición"
      description="Dónde se conecta cada instrumento, cómo leer lo que marca y qué pasa si te equivocás al medir.">
      <SectionHub section="medicion" />
    </MeasurementShell>
  );
}
