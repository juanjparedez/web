
import { useLocale, useTranslations } from 'next-intl';
import { setNumberLocale } from './format';
import { uiKey } from '@/lib/radio/uiHash';

/**
 * Translates the Spanish text of the radio widgets: the Spanish string itself is the lookup key
 * (hashed) into messages RadioUi. Anything without an entry (numbers, units, user input) passes through.
 */
export function useRadioText() {
  const t = useTranslations('RadioUi');
  setNumberLocale(useLocale());
  const tr = (text: string): string => {
    if (!text) return text;
    const key = uiKey(text);
    return t.has(key) ? t.raw(key) : text;
  };
  /** Messages with values: `tr.msg('dyn.pathLoss', { path, extra })`. */
  tr.msg = (key: string, values?: Record<string, string | number>): string => t(key, values);
  return tr;
}
