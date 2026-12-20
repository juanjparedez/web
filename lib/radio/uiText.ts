import { uiKey } from './uiHash';

type Translator = { has: (key: string) => boolean; raw: (key: string) => unknown };

/** Same lookup as useRadioText, for code that only has a translator (metadata, server helpers). */
export const makeRadioText = (t: Translator) => (text: string): string => {
  if (!text) return text;
  const key = uiKey(text);
  return t.has(key) ? String(t.raw(key)) : text;
};
