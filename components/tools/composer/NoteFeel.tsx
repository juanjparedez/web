'use client';
import { Slider } from 'antd';
import { MAX_NOTE_OFFSET, type ChiptuneNote } from '@/lib/workbench/chiptune';
import { useComposerText } from './useComposerText';

interface Props {
  note: ChiptuneNote;
  onChange: (patch: Partial<ChiptuneNote>) => void;
}

/** Intensidad, paneo y micro-timing de una nota (o de la selección, tomando la primera como referencia). */
export function NoteFeel({ note, onChange }: Props) {
  const { t } = useComposerText();
  const panLabel = (pan: number): string =>
    pan === 0 ? t('ui.panCenter') : `${Math.round(Math.abs(pan) * 100)}% ${pan < 0 ? t('ui.panLeft') : t('ui.panRight')}`;
  const offsetLabel = (ticks: number): string =>
    ticks === 0 ? t('ui.onGrid') : t('ui.ticksAmount', { ticks: `${ticks > 0 ? '+' : ''}${ticks}`, when: ticks > 0 ? t('ui.late') : t('ui.early') });
  const pan = note.pan ?? 0;
  const offset = note.offset ?? 0;
  return (
    <>
      <label>
        {t('ui.intensity')} · {note.velocity}
        <Slider ariaLabelForHandle={t('ui.ariaVelocity')} min={1} max={127} value={note.velocity} onChange={(v) => onChange({ velocity: v })} />
      </label>
      <label>
        {t('ui.pan')} · {panLabel(pan)}
        <Slider
          ariaLabelForHandle={t('ui.ariaPan')}
          min={-1}
          max={1}
          step={0.05}
          value={pan}
          marks={{ 0: '' }}
          tooltip={{ formatter: (v) => panLabel(v ?? 0) }}
          onChange={(v) => onChange({ pan: v })}
        />
      </label>
      <label>
        {t('ui.delay')} · {offsetLabel(offset)}
        <Slider
          ariaLabelForHandle={t('ui.ariaDelay')}
          min={-MAX_NOTE_OFFSET}
          max={MAX_NOTE_OFFSET}
          step={5}
          value={offset}
          marks={{ 0: '' }}
          tooltip={{ formatter: (v) => offsetLabel(v ?? 0) }}
          onChange={(v) => onChange({ offset: v })}
        />
      </label>
    </>
  );
}
