'use client';

import { useLocale, useTranslations } from 'next-intl';
import { groupInt, setFormatLocale, sig } from '@/lib/spectrum/format';
import { SCALE_OBJECTS } from '@/lib/spectrum/landmarks';

/** First token of a sub-band label ('HF · onda corta' → 'HF') mapped to its message key. */
const SUB_KEYS: Record<string, string> = {
  ELF: 'elf', SLF: 'slf', ULF: 'ulf', VLF: 'vlf', LF: 'lf', MF: 'mf', HF: 'hf', VHF: 'vhf', UHF: 'uhf', SHF: 'shf',
  EHF: 'ehf', 'IR-C': 'irc', 'IR-B': 'irb', 'IR-A': 'ira', 'UV-A': 'uva', 'UV-B': 'uvb', 'UV-C': 'uvc',
  'UV extremo': 'uvx', 'Rayos X blandos': 'xsoft', 'Rayos X duros': 'xhard',
};

/** Translator for the spectrum labs; also pins number formatting to the page locale. */
export function useSpectrumText() {
  const locale = useLocale();
  setFormatLocale(locale);
  const t = useTranslations('Spectrum');
  return {
    t,
    locale,
    /** The lib data keeps its Spanish source text; these look up the translated copy by id. */
    subBand: (spanish: string) => {
      const key = SUB_KEYS[spanish.split(' · ')[0]];
      return key ? t(`subBands.${key}`) : spanish;
    },
    /** 'del orden de la Tierra'; Spanish contracts 'de el' into 'del'. */
    order: (spanishName: string) => {
      const i = SCALE_OBJECTS.findIndex((o) => o.name === spanishName);
      const name = i >= 0 ? t(`scale.s${i}`) : spanishName;
      const text = t('ui.orderOf', { name });
      return locale === 'es' ? text.replace(/\bde el\b/g, 'del') : text;
    },
    atmosphere: (logF: number, transmittance: number) => {
      if (logF < 7.2) return t('atmosphere.iono');
      const key = transmittance > 0.75 ? 'open' : transmittance > 0.3 ? 'partial' : transmittance > 0.02 ? 'almost' : 'blocked';
      return t(`atmosphere.${key}`);
    },
    kelvin: (k: number) => `${k < 10 ? sig(k, 4) : groupInt(k)} K`,
  };
}
