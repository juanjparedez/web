import type { ReactNode } from 'react';
import { Cite } from '../ui/Teach';

/** Inline tags the chapter messages may use: `<strong>…</strong>`, `<Cite>Banco I.2</Cite>`, … */
export const rich = {
  strong: (chunks: ReactNode) => <strong>{chunks}</strong>,
  b: (chunks: ReactNode) => <b>{chunks}</b>,
  em: (chunks: ReactNode) => <em>{chunks}</em>,
  i: (chunks: ReactNode) => <i>{chunks}</i>,
  code: (chunks: ReactNode) => <code>{chunks}</code>,
  sub: (chunks: ReactNode) => <sub>{chunks}</sub>,
  sup: (chunks: ReactNode) => <sup>{chunks}</sup>,
  Cite: (chunks: ReactNode) => <Cite>{chunks}</Cite>,
};
