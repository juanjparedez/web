'use client';

import { useState } from 'react';
import styles from './radio.module.css';

export interface BankItem {
  key: string;
  source: string;
  q: string;
  answer: string;
  warn?: string;
}

const GREEK = /([ΩµμλπΔ])/g;

/** La fuente monoespaciada no trae griego: se dibuja con la sans para que no salte de tamaño. */
function Text({ children }: { children: string }) {
  return <>{children.split(GREEK).map((part, i) => (i % 2 ? <span key={i} className={styles.greek}>{part}</span> : part))}</>;
}

/** Lista de estudio: cada pregunta oculta su respuesta hasta que se la pide. */
export function BankPractice({ items }: { items: BankItem[] }) {
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const toggle = (key: string) => setShown((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });
  const all = shown.size === items.length;

  return (
    <>
      <div className={styles.bankBar}>
        <span>{shown.size} de {items.length} respuestas a la vista</span>
        <button type="button" className={styles.bankBtn}
          onClick={() => setShown(all ? new Set() : new Set(items.map((i) => i.key)))}>
          {all ? 'Ocultar todas' : 'Mostrar todas'}
        </button>
      </div>
      <ol className={styles.bankList}>
        {items.map((it) => {
          const open = shown.has(it.key);
          return (
            <li key={it.key}>
              <span className={styles.bankSource}>{it.source}</span>
              <span><Text>{it.q}</Text></span>
              <button type="button" className={styles.bankBtn} aria-expanded={open} onClick={() => toggle(it.key)}>
                {open ? 'Ocultar respuesta' : 'Mostrar respuesta'}
              </button>
              <div className={styles.bankAnswer} data-open={open}>
                <strong><Text>{it.answer}</Text></strong>
                {it.warn ? <em>⚠ {it.warn}</em> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
