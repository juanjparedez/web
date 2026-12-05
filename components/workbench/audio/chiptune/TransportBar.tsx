'use client';
import { useEffect, useState } from 'react';
import { Button, InputNumber, Slider } from 'antd';
import { PlayCircleOutlined, StopOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTapTempo } from '../useTapTempo';
import { TransportExtras } from './TransportExtras';
import type { ComposerState } from '@/components/tools/composer/useComposerState';
import { useComposerText } from '@/components/tools/composer/useComposerText';
import styles from '@/components/tools/composer/composer.module.css';

function Position({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const [position, setPosition] = useState('1.1');
  const [beatIdx, setBeatIdx] = useState(0);
  const {
    getPlayheadTicks,
    isPlaying,
    song: { ppq, beatsPerBar },
  } = c;
  useEffect(() => {
    const update = () => {
      const tick = getPlayheadTicks() ?? 0;
      const beat = Math.floor(tick / ppq);
      const inBar = beat % beatsPerBar;
      setBeatIdx(inBar);
      setPosition(`${Math.floor(beat / beatsPerBar) + 1}.${inBar + 1}`);
    };
    update();
    const timer = window.setInterval(update, 80);
    return () => window.clearInterval(timer);
  }, [getPlayheadTicks, ppq, beatsPerBar]);
  return (
    <div className={styles.lcdDisplay} title={t('ui.positionTip')}>
      <output aria-label={t('ui.positionAria')} className={styles.position}>
        {position}
      </output>
      <span className={styles.beatLeds} aria-hidden="true">
        {Array.from({ length: beatsPerBar }, (_, i) => (
          <i key={i} data-active={(isPlaying && beatIdx === i) || undefined} />
        ))}
      </span>
    </div>
  );
}

const BPM_PRESETS = [90, 120, 140, 160];

export function TransportBar({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const tap = useTapTempo(c.setBpm);
  return (
    <div className={styles.transport}>
      <div className={styles.actions}>
        <Button
          type="primary"
          icon={c.isPlaying ? <StopOutlined aria-hidden="true" /> : <PlayCircleOutlined aria-hidden="true" />}
          onClick={c.isPlaying ? c.stop : c.play}
        >
          {c.isPlaying ? t('ui.stop') : t('ui.play')}
        </Button>
        <Position c={c} />
        <Button aria-pressed={c.loop} type={c.loop ? 'primary' : 'default'} onClick={c.toggleLoop}>
          {t('ui.loop')}
        </Button>
        <Button aria-pressed={c.metronome} onClick={c.toggleMetronome}>
          {t('ui.metronome')} {c.metronome ? '✓' : ''}
        </Button>
        <TransportExtras c={c} />
        <Button icon={<ReloadOutlined />} onClick={c.loadDemo} title={t('ui.demoTip')}>
          {t('ui.demo')}
        </Button>
        <Button danger icon={<DeleteOutlined />} onClick={c.clear} title={t('ui.clearTip')}>
          {t('ui.clear')}
        </Button>
      </div>

      <div className={styles.actions}>
        <label className={styles.inlineField}>
          {t('ui.tempo')}{' '}
          <InputNumber
            aria-label={t('ui.tempo')}
            min={40}
            max={300}
            precision={0}
            value={c.song.bpm}
            onChange={(v) => {
              if (v !== null) c.setBpm(v);
            }}
            suffix="BPM"
          />
        </label>
        {BPM_PRESETS.map((preset) => (
          <Button
            key={preset}
            size="small"
            type={c.song.bpm === preset ? 'primary' : 'default'}
            onClick={() => c.setBpm(preset)}
          >
            {preset}
          </Button>
        ))}
        <Button onClick={tap} title={t('ui.tapTip')}>
          {t('ui.tap')}
        </Button>
        <label className={styles.inlineField}>
          {t('ui.barsLabel')}{' '}
          <InputNumber
            aria-label={t('ui.barsLabel')}
            min={1}
            max={16}
            precision={0}
            value={c.song.lengthBars}
            onChange={(v) => {
              if (v !== null) c.setLength(v);
            }}
          />
        </label>
        <label className={styles.volume}>
          {t('ui.volume')}{' '}
          <Slider
            aria-label={t('ui.masterVolume')}
            min={0}
            max={1}
            step={0.05}
            value={c.masterVolume}
            onChange={c.setMasterVolume}
          />
        </label>
        <span className={styles.shortcutBadge} title={t('ui.shortcutsTip')}>
          {t('ui.shortcutsBadge')}
        </span>
      </div>

    </div>
  );
}
