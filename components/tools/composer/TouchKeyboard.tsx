'use client';

import { useState } from 'react';
import { Button } from 'antd';
import { inScale, type MusicalScale } from '@/lib/workbench/chiptuneMusic';
import { getDrumInfo } from '@/lib/workbench/drumMap';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

const KEY_LAYOUT = [
  { offset: 0, label: 'C', sharp: false },
  { offset: 1, label: 'C#', sharp: true },
  { offset: 2, label: 'D', sharp: false },
  { offset: 3, label: 'D#', sharp: true },
  { offset: 4, label: 'E', sharp: false },
  { offset: 5, label: 'F', sharp: false },
  { offset: 6, label: 'F#', sharp: true },
  { offset: 7, label: 'G', sharp: false },
  { offset: 8, label: 'G#', sharp: true },
  { offset: 9, label: 'A', sharp: false },
  { offset: 10, label: 'A#', sharp: true },
  { offset: 11, label: 'B', sharp: false },
  { offset: 12, label: 'C', sharp: false },
] as const;

const DRUM_PAD_PITCHES = [36, 38, 42, 46, 39, 45, 48, 56] as const;

interface TouchKeyboardProps {
  melodic: boolean;
  scale?: MusicalScale;
  onPreview: (pitch: number) => void;
}

export function TouchKeyboard({ melodic, scale, onPreview }: TouchKeyboardProps) {
  const { t, drumShort } = useComposerText();
  const [octave, setOctave] = useState(4);

  if (!melodic) {
    return (
      <div className={styles.touchDeck} role="group" aria-label={t('ui.padsAria')}>
        <div className={styles.touchBar}>
          <span className={styles.touchTitle}>{t('ui.padsTitle')}</span>
        </div>
        <div className={styles.drumPads}>
          {DRUM_PAD_PITCHES.map((pitch) => {
            const info = getDrumInfo(pitch);
            const label = info ? drumShort(pitch, info.shortName) : t('ui.percN', { pitch });
            return (
              <button
                key={pitch}
                type="button"
                className={styles.drumPad}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onPreview(pitch);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPreview(pitch);
                  }
                }}
              >
                <span className={styles.drumPadNote}>{pitch}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const baseMidi = (octave + 1) * 12;

  return (
    <div className={styles.touchDeck} role="group" aria-label={t('ui.keyboardAria')}>
      <div className={styles.touchBar}>
        <span className={styles.touchTitle}>
          {t('ui.keyboardTitle', { o: octave, o2: octave + 1 })}
        </span>
        <div className={styles.actions}>
          <Button
            size="small"
            aria-label={t('ui.lowerOct')}
            disabled={octave <= 2}
            onClick={() => setOctave((o) => Math.max(2, o - 1))}
          >
            {t('ui.octMinus')}
          </Button>
          <Button
            size="small"
            aria-label={t('ui.raiseOct')}
            disabled={octave >= 6}
            onClick={() => setOctave((o) => Math.min(6, o + 1))}
          >
            {t('ui.octPlus')}
          </Button>
        </div>
      </div>
      <div className={styles.pianoKeys}>
        {KEY_LAYOUT.map(({ offset, label, sharp }) => {
          const pitch = baseMidi + offset;
          const marked = scale ? inScale(pitch, scale) : false;
          return (
            <button
              key={offset}
              type="button"
              className={`${styles.pianoKey} ${sharp ? styles.pianoKeySharp : ''}`}
              data-in-scale={marked || undefined}
              aria-label={`${label}${octave + (offset === 12 ? 1 : 0)}`}
              onPointerDown={(e) => {
                e.preventDefault();
                onPreview(pitch);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPreview(pitch);
                }
              }}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
