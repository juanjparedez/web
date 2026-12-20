import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { makeRadioText } from '@/lib/radio/uiText';
import { createPageMetadata } from '@/lib/seo';
import { MORSE_TRAINERS, getMorseTrainer } from '@/lib/radio/morseTrainers';
import { MorseTrainerPage } from '@/components/radio/morse/MorseTrainerPage';

// Fully static: one HTML per locale and trainer.
export const dynamic = 'force-static';
export const dynamicParams = false;

const locales = ['en', 'es', 'de', 'it'];
export function generateStaticParams() {
  return locales.flatMap((locale) => MORSE_TRAINERS.map((t) => ({ locale, trainer: t.slug })));
}

interface PageProps {
  params: Promise<{ locale: string; trainer: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, trainer } = await params;
  const info = getMorseTrainer(trainer);
  if (!info) return {};
  const tr = makeRadioText(await getTranslations({ locale, namespace: 'RadioUi' }));
  return createPageMetadata(locale, `/radio/morse/${info.slug}`, `${tr(info.title)} · ${tr('Código Morse')} | HIOS`, tr(info.summary));
}

export default async function MorseTrainerRoute({ params }: PageProps) {
  const { locale, trainer } = await params;
  setRequestLocale(locale);
  const info = getMorseTrainer(trainer);
  if (!info) notFound();
  return <MorseTrainerPage trainer={info} locale={locale} />;
}
