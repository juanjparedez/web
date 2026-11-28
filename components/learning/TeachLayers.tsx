'use client';

import { useState } from 'react';
import { MathLine } from '@/components/common/MathLine';
import styles from './teachLayers.module.css';

export type LayerMode = 'all' | 'physics' | 'engineering' | 'analogy';

export interface TeachLayersContent {
  physics: { title: string; body: string };
  engineering: { title: string; body: string; equation?: string };
  analogy: { title: string; items: readonly string[]; limit: string };
}

/**
 * Three-layer pedagogical block for OpenHIOS technical manuals:
 * 01 Physics (exact reality) -> 02 Engineering (numbers & bench) -> 03 Analogies (with explicit boundary).
 */
export function TeachLayers({ content, testId }: { content: TeachLayersContent; testId?: string }) {
  const [mode, setMode] = useState<LayerMode>('all');
  const show = (layer: Exclude<LayerMode, 'all'>) => mode === 'all' || mode === layer;

  return (
    <div className={styles.wrapper} data-testid={testId}>
      <div className={styles.bar}>
        <span className={styles.barLabel}>Niveles de lectura</span>
        <div className={styles.pills} role="group" aria-label="Filtrar nivel de profundidad">
          {(
            [
              ['all', 'Completo'],
              ['physics', '01 Física'],
              ['engineering', '02 Ingeniería'],
              ['analogy', '03 Analogías'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={`${styles.pill} ${mode === id ? styles.pillActive : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.layers}>
        {show('physics') ? (
          <article className={styles.card} data-layer="physics">
            <span className={styles.kicker}>01 / FÍSICA · QUÉ OCURRE EN REALIDAD</span>
            <h3>{content.physics.title}</h3>
            <p>{content.physics.body}</p>
          </article>
        ) : null}

        {show('engineering') ? (
          <article className={styles.card} data-layer="engineering">
            <span className={styles.kicker}>02 / INGENIERÍA · ECUACIONES Y TALLER</span>
            <h3>{content.engineering.title}</h3>
            <p>{content.engineering.body}</p>
            {content.engineering.equation ? <MathLine>{content.engineering.equation}</MathLine> : null}
          </article>
        ) : null}

        {show('analogy') ? (
          <article className={styles.card} data-layer="analogy">
            <span className={styles.kicker}>03 / INTUICIÓN · ANALOGÍAS Y SU LÍMITE</span>
            <h3>{content.analogy.title}</h3>
            <ul className={styles.analogies}>
              {content.analogy.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={styles.limit}>
              <strong>Dónde deja de valer:</strong> {content.analogy.limit}
            </p>
          </article>
        ) : null}
      </div>
    </div>
  );
}
