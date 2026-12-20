'use client';
import { Button, InputNumber, Select } from 'antd';
import { NOTE_NAMES } from '@/lib/workbench/noteFreq';
import { TICKS_PER_STEP, type ChiptuneNote } from '@/lib/workbench/chiptune';
import type { ComposerState } from './useComposerState';
import { NoteFeel } from './NoteFeel';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

function DurationSelect({ note, ppq, onChange }: { note: ChiptuneNote; ppq: number; onChange: (v: number) => void }) {
  const { t, noteLengths } = useComposerText();
  const NOTE_LENGTHS = noteLengths();
  const known = NOTE_LENGTHS.some((n) => n.value === note.duration);
  return (
    <Select
      aria-label={t('ui.durationAria')}
      value={note.duration}
      onChange={onChange}
      options={known ? NOTE_LENGTHS : [...NOTE_LENGTHS, { value: note.duration, label: t('ui.beats', { n: +(note.duration / ppq).toFixed(2) }) }]}
    />
  );
}

export function NoteInspector({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const notes = c.song.tracks.find((t) => t.id === c.activeTrackId)?.notes ?? [];
  const selected = notes.filter((n) => c.selectedNoteIds.includes(n.id));
  const note = selected[0];
  if (!note)
    return (
      <p className={styles.hint}>
        {t('ui.tapNoteHint')}
      </p>
    );
  const many = selected.length > 1;
  const change = (patch: Partial<ChiptuneNote>) => c.onChangeNotes(c.selectedNoteIds, patch);
  return (
    <div className={styles.inspector}>
      {many && (
        <p className={styles.hint} style={{ margin: '0 0 8px' }}>
          {t('ui.manySelected', { n: selected.length })}
        </p>
      )}
      <div className={styles.fields}>
        {!many && (
          <label>
            {t('ui.noteLabel')}
            <Select
              aria-label={t('ui.noteAria')}
              value={note.pitch}
              onChange={(v) => change({ pitch: v })}
              options={Array.from({ length: 128 }, (_, value) => ({
                value,
                label: `${NOTE_NAMES[value % 12]}${Math.floor(value / 12) - 1}`,
              }))}
            />
          </label>
        )}
        {!many && (
          <label>
            {t('ui.startLabel')}
            <InputNumber
              aria-label={t('ui.startAria')}
              min={1}
              precision={0}
              value={note.start / TICKS_PER_STEP + 1}
              onChange={(v) => {
                if (v !== null) change({ start: (v - 1) * TICKS_PER_STEP });
              }}
            />
          </label>
        )}
        <label>
          {t('ui.durationLabel')}
          <DurationSelect note={note} ppq={c.song.ppq} onChange={(duration) => change({ duration })} />
        </label>
        <NoteFeel note={note} onChange={change} />
      </div>
      <div className={styles.actions}>
        {!many && <Button onClick={c.duplicateNote}>{t('ui.duplicateNote')}</Button>}
        <Button danger onClick={() => c.onDeleteNotes(c.selectedNoteIds)}>
          {many ? t('ui.deleteMany', { n: selected.length }) : t('ui.deleteOne')}
        </Button>
      </div>
    </div>
  );
}
