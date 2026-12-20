'use client';
import { Segmented } from 'antd';
import { INSTRUMENTS, type ChiptuneTrack } from '@/lib/workbench/chiptune';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

interface Props {
  track?: ChiptuneTrack;
  drumView: boolean;
  onDrumView: (value: boolean) => void;
}

/** Nombre e instrumento de la pista activa; en batería, elegir grilla o piano roll. */
export function EditorHeading({ track, drumView, onDrumView }: Props) {
  const { t, instrument, defaultName } = useComposerText();
  return (
    <div className={styles.editorHeading}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h2>{track ? defaultName(track.name) : t('ui.pianoRoll')}</h2>
        {track && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              background: `${INSTRUMENTS[track.instrument]?.color ?? '#6366f1'}22`,
              border: `1px solid ${INSTRUMENTS[track.instrument]?.color ?? '#6366f1'}66`,
              color: INSTRUMENTS[track.instrument]?.color ?? 'inherit',
            }}
          >
            {track.instrument === 'noise-perc' ? t('ui.drumBadge') : instrument(track.instrument, INSTRUMENTS[track.instrument]?.label ?? '')}
          </span>
        )}
        {track?.instrument === 'noise-perc' && (
          <Segmented
            aria-label={t('ui.drumViewAria')}
            size="small"
            value={drumView ? 'grid' : 'roll'}
            onChange={(v) => onDrumView(v === 'grid')}
            options={[
              { value: 'grid', label: t('ui.byInstrument') },
              { value: 'roll', label: t('ui.pianoRoll') },
            ]}
          />
        )}
      </div>
      <span className={styles.hint}>
        {track?.instrument === 'noise-perc'
          ? t('ui.hitsHint', { n: track.notes.length })
          : t('ui.notesHint', { n: track?.notes.length ?? 0 })}
      </span>
    </div>
  );
}
