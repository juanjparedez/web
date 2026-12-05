'use client';
import { Button, Checkbox, Select } from 'antd';
import { canTranspose, DEFAULT_SCALE, SCALE_INTERVALS } from '@/lib/workbench/chiptuneMusic';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

interface Props {
  c: ComposerState;
  showScale: boolean;
  snap: boolean;
  onShowScale: (value: boolean) => void;
  onSnap: (value: boolean) => void;
}
export function MusicAssist({ c, showScale, snap, onShowScale, onSnap }: Props) {
  const { t, defaultName, rootNames: ROOT_NAMES } = useComposerText();
  const scale = c.song.scale ?? DEFAULT_SCALE;
  const track = c.song.tracks.find((t) => t.id === c.activeTrackId);
  const percussion = track?.instrument === 'noise-perc';
  return (
    <details className={styles.details}>
      <summary>
        {t('ui.scaleSummary', { root: ROOT_NAMES[scale.root], mode: scale.mode === 'major' ? t('ui.modeMajor') : t('ui.modeMinor') })}
      </summary>
      <div className={styles.generator}>
        <div className={styles.fields}>
          <label>
            {t('ui.rootLabel')}
            <Select
              aria-label={t('ui.rootAria')}
              value={scale.root}
              onChange={(root) => c.setScale({ ...scale, root })}
              options={ROOT_NAMES.map((label, value) => ({ label, value }))}
            />
          </label>
          <label>
            {t('ui.scaleGuide')}
            <Select
              aria-label={t('ui.scaleGuide')}
              value={scale.mode}
              onChange={(mode) => c.setScale({ ...scale, mode })}
              options={[
                { value: 'major', label: t('ui.optMajor') },
                { value: 'minor', label: t('ui.optMinor') },
              ]}
            />
          </label>
        </div>
        <p className={styles.hint}>
          {t('ui.scaleHint', { notes: SCALE_INTERVALS[scale.mode].map((n) => ROOT_NAMES[(n + scale.root) % 12]).join(' · ') })}
        </p>
        <div className={styles.assistOptions}>
          <Checkbox checked={showScale} disabled={percussion} onChange={(e) => onShowScale(e.target.checked)}>
            {t('ui.showScale')}
          </Checkbox>
          <Checkbox checked={snap} disabled={percussion} onChange={(e) => onSnap(e.target.checked)}>
            {t('ui.snapLabel')}
          </Checkbox>
        </div>
        <p className={styles.hint}>
          {percussion
            ? t('ui.percHint')
            : t('ui.onlyTrackHint', { name: defaultName(track?.name ?? '') })}
        </p>
        <Button
          style={{ minHeight: 44 }}
          onClick={c.varyActiveMelody}
          disabled={percussion || !track?.notes.length}
        >
          {t('ui.varyMelody')}
        </Button>
        <div className={styles.transpose} role="group" aria-label={t('ui.transposeAria')}>
          {[-12, -1, 1, 12].map((steps) => (
            <Button
              key={steps}
              disabled={!canTranspose(track, steps)}
              onClick={() => c.transpose(steps)}
              aria-label={Math.abs(steps) === 12 ? (steps < 0 ? t('ui.lowerOctave') : t('ui.raiseOctave')) : steps < 0 ? t('ui.lowerSemitone') : t('ui.raiseSemitone')}
            >
              {steps < 0 ? '−' : '+'}
              {Math.abs(steps) === 12 ? t('ui.octaveShort') : t('ui.semitoneShort')}
            </Button>
          ))}
        </div>
        <span className={styles.hint}>
          {t('ui.transposeHint')}
        </span>
      </div>
    </details>
  );
}
