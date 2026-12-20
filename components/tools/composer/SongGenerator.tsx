'use client';
import { useState } from 'react';
import { Button, Input, Select } from 'antd';
import {
  generateSong,
  roleAt,
  COMPLEXITY_LABELS,
  SONG_STYLES,
  type Complexity,
  type GeneratorOptions,
  type SongStyle,
} from '@/lib/workbench/chiptuneGenerator';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

/** Última generación: permite regenerar una sola pista sin tocar la armonía ni las demás. */
interface LastGeneration {
  options: GeneratorOptions;
  trackIds: string[];
}

export function SongGenerator({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const [style, setStyle] = useState<SongStyle>('adventure');
  const [root, setRoot] = useState(0);
  const [bars, setBars] = useState(8);
  const [trackCount, setTrackCount] = useState(0);
  const [complexity, setComplexity] = useState<Complexity>('normal');
  const [sound, setSound] = useState<'real' | 'retro'>('real');
  const [seed, setSeed] = useState('hios');
  const [last, setLast] = useState<LastGeneration | null>(null);
  const isMinor = SONG_STYLES[style].mode === 'minor';

  const generate = (nextSeed: string, nextStyle: SongStyle = style) => {
    setSeed(nextSeed);
    setStyle(nextStyle);
    const options: GeneratorOptions = { seed: nextSeed, style: nextStyle, root, bars, trackCount: trackCount || undefined, complexity, sound };
    const song = generateSong(options);
    c.resetTo(song);
    setLast({ options, trackIds: song.tracks.map((t) => t.id) });
  };

  const index = last ? last.trackIds.indexOf(c.activeTrackId) : -1;
  const role = last && index >= 0 && c.song.tracks.some((t) => t.id === c.activeTrackId) ? roleAt(last.trackIds.length, index) : undefined;
  const regenerateTrack = () => {
    if (!last || !role) return;
    const options = { ...last.options, partSeeds: { ...last.options.partSeeds, [role]: crypto.randomUUID().slice(0, 8) } };
    c.replaceTrackNotes(c.activeTrackId, generateSong(options).tracks[index].notes);
    setLast({ ...last, options });
  };

  return (
    <div className={styles.generator}>
      <StylePresets active={style} onPick={(s) => generate(crypto.randomUUID().slice(0, 8), s)} />
      <GeneratorFields style={style} setStyle={setStyle} root={root} setRoot={setRoot} isMinor={isMinor}
        bars={bars} setBars={setBars} complexity={complexity} setComplexity={setComplexity}
        sound={sound} setSound={setSound} trackCount={trackCount} setTrackCount={setTrackCount} seed={seed} setSeed={setSeed} />
      <div className={styles.actions}>
        <Button type="primary" onClick={() => generate(crypto.randomUUID().slice(0, 8))}>{t('ui.genAnother')}</Button>
        <Button onClick={() => generate(seed || 'hios')}>{t('ui.useSeed')}</Button>
        <Button disabled={!role} onClick={regenerateTrack}
          title={role ? t('ui.regenTip') : t('ui.regenNeed')}>
          {t('ui.regenTrack')}
        </Button>
        <Button onClick={c.varyActiveMelody} title={t('ui.mutateTip')}>{t('ui.mutate')}</Button>
        <span className={styles.hint}>{t('ui.genHint')}</span>
      </div>
    </div>
  );
}

interface FieldsProps {
  style: SongStyle; setStyle: (v: SongStyle) => void; root: number; setRoot: (v: number) => void; isMinor: boolean;
  bars: number; setBars: (v: number) => void; complexity: Complexity; setComplexity: (v: Complexity) => void;
  sound: 'real' | 'retro'; setSound: (v: 'real' | 'retro') => void; trackCount: number; setTrackCount: (v: number) => void;
  seed: string; setSeed: (v: string) => void;
}

function GeneratorFields(p: FieldsProps) {
  const { t, style: styleLabel, complexity: complexityLabel, rootNames: ROOT_NAMES } = useComposerText();
  const trackOptions = [
    { value: 0, label: t('ui.tracks0') },
    { value: 3, label: t('ui.tracks3') },
    { value: 4, label: t('ui.tracks4') },
    { value: 5, label: t('ui.tracks5') },
    { value: 6, label: t('ui.tracks6') },
  ];
  const soundOptions = [
    { value: 'real', label: t('ui.soundReal') },
    { value: 'retro', label: t('ui.soundRetro') },
  ];
  return (
    <div className={styles.fields}>
      <label>{t('ui.fStyle')}<Select aria-label={t('ui.fStyleAria')} value={p.style} onChange={p.setStyle}
        options={Object.entries(SONG_STYLES).map(([value, item]) => ({ value, label: styleLabel(value, item.label) }))} /></label>
      <label>{t('ui.fKey')}<Select aria-label={t('ui.fKey')} value={p.root} onChange={p.setRoot}
        options={ROOT_NAMES.map((label, value) => ({ value, label: `${label} ${p.isMinor ? t('ui.modeMinor') : t('ui.modeMajor')}` }))} /></label>
      <label>{t('ui.fDuration')}<Select aria-label={t('ui.fDurationAria')} value={p.bars} onChange={p.setBars}
        options={[2, 4, 8, 16].map((value) => ({ value, label: t('ui.barsN', { n: value }) }))} /></label>
      <label>{t('ui.fComplexity')}<Select aria-label={t('ui.fComplexity')} value={p.complexity} onChange={p.setComplexity}
        options={Object.entries(COMPLEXITY_LABELS).map(([value, label]) => ({ value, label: complexityLabel(value, label) }))} /></label>
      <label>{t('ui.fSound')}<Select aria-label={t('ui.fSoundAria')} value={p.sound} onChange={p.setSound} options={soundOptions} /></label>
      <label>{t('ui.fInstrumentation')}<Select aria-label={t('ui.fInstrumentationAria')} value={p.trackCount} onChange={p.setTrackCount} options={trackOptions} /></label>
      <label>{t('ui.fSeed')}<Input aria-label={t('ui.fSeed')} value={p.seed} maxLength={40} onChange={(e) => p.setSeed(e.target.value)} /></label>
    </div>
  );
}

function StylePresets({ active, onPick }: { active: SongStyle; onPick: (s: SongStyle) => void }) {
  const { t, style: styleLabel } = useComposerText();
  return (
    <div className={styles.styleChips} role="group" aria-label={t('ui.presetsAria')}>
      {(Object.entries(SONG_STYLES) as [SongStyle, (typeof SONG_STYLES)[SongStyle]][]).map(([key, item]) => (
        <button key={key} type="button" className={`${styles.styleChip} ${active === key ? styles.styleChipActive : ''}`}
          aria-pressed={active === key} onClick={() => onPick(key)}>
          <span className={styles.styleChipTitle}>{styleLabel(key, item.label)}</span>
          <span className={styles.styleChipMeta}>{item.bpm[0]}–{item.bpm[1]} BPM · {item.mode === 'minor' ? t('ui.modeMinorCap') : t('ui.modeMajorCap')}</span>
        </button>
      ))}
    </div>
  );
}
