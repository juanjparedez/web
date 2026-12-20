'use client';
import { Button, Input, Popover, Select, Slider } from 'antd';
import { PlusOutlined, SlidersOutlined } from '@ant-design/icons';
import {
  INSTRUMENTS,
  INSTRUMENT_IDS,
  type ChiptuneSong,
  type InstrumentId,
  type TrackTimbre,
} from '@/lib/workbench/chiptune';
import { SAMPLED_SOUNDS, soundsFor, type SampledSoundId } from '@/lib/workbench/sampledSounds';
import { TimbreEditor } from './TimbreEditor';
import { TrackCard } from './TrackCard';
import { useComposerText } from '@/components/tools/composer/useComposerText';
import styles from './chiptune.module.css';

interface Props {
  song: ChiptuneSong;
  activeTrackId: string;
  onActivate: (id: string) => void;
  onInstrument: (id: string, instrument: InstrumentId) => void;
  onSound: (id: string, sound: SampledSoundId | undefined) => void;
  onMute: (id: string) => void;
  onSolo: (id: string) => void;
  onVolume: (id: string, volume: number) => void;
  onRename: (id: string, name: string) => void;
  onTimbre: (id: string, patch: TrackTimbre) => void;
  onResetTimbre: (id: string) => void;
  onAddTrack: () => void;
  onRemoveTrack: (id: string) => void;
}

export function TrackPanel(p: Props) {
  const { t, instrument, sound, defaultName } = useComposerText();
  const track = p.song.tracks.find((t) => t.id === p.activeTrackId);
  return (
    <div className={styles.tracks}>
      <div className={styles.trackList} aria-label={t('ui.tracksList')}>
        {p.song.tracks.map((t) => (
          <TrackCard
            key={t.id}
            track={t}
            isActive={t.id === p.activeTrackId}
            onActivate={p.onActivate}
            onMute={p.onMute}
            onSolo={p.onSolo}
          />
        ))}
      </div>

      <div style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <Select
          aria-label={t('ui.activeTrack')}
          value={p.activeTrackId}
          onChange={p.onActivate}
          options={p.song.tracks.map((item) => ({
            value: item.id,
            label: `${defaultName(item.name)}${item.muted ? t('ui.mutedSuffix') : ''}${item.solo ? t('ui.soloSuffix') : ''}`,
          }))}
        />
      </div>

      {track && (
        <div className={styles.activeTrackInspector}>
          <Input
            aria-label={t('ui.trackNameAria')}
            value={track.name}
            onChange={(e) => p.onRename(track.id, e.target.value)}
          />
          <Select
            aria-label={t('ui.instrument')}
            value={track.instrument}
            onChange={(value) => p.onInstrument(track.id, value)}
            options={INSTRUMENT_IDS.map((value) => ({ value, label: instrument(value, INSTRUMENTS[value].label) }))}
          />
          <Select<SampledSoundId | 'synth'>
            aria-label={t('ui.soundAria')}
            value={track.sound ?? 'synth'}
            onChange={(value) => p.onSound(track.id, value === 'synth' ? undefined : value)}
            options={[
              { value: 'synth', label: t('ui.soundSynth') },
              ...soundsFor(track.instrument === 'noise-perc').map((value) => ({
                value,
                label: t('ui.soundOf', { name: sound(value, SAMPLED_SOUNDS[value].label) }),
              })),
            ]}
          />
          <div className={styles.trackActions}>
            <Button
              aria-pressed={!!track.solo}
              type={track.solo ? 'primary' : 'default'}
              onClick={() => p.onSolo(track.id)}
            >
              {t('ui.solo')}
            </Button>
            <Button aria-pressed={track.muted} onClick={() => p.onMute(track.id)}>
              {track.muted ? t('ui.unmute') : t('ui.mute')}
            </Button>
            <Popover
              trigger="click"
              placement="bottom"
              content={<TimbreEditor track={track} onTimbre={p.onTimbre} onResetTimbre={p.onResetTimbre} />}
            >
              <Button icon={<SlidersOutlined aria-hidden="true" />}>{t('ui.timbre')}</Button>
            </Popover>
          </div>
          <label>
            {t('ui.trackVolume')}
            <Slider
              aria-label={t('ui.trackVolume')}
              min={0}
              max={1}
              step={0.05}
              value={track.volume}
              onChange={(value) => p.onVolume(track.id, value)}
            />
          </label>
          <div className={styles.trackActions}>
            <Button
              icon={<PlusOutlined aria-hidden="true" />}
              onClick={p.onAddTrack}
              disabled={p.song.tracks.length >= 6}
            >
              {t('ui.addTrack')}
            </Button>
            <Button danger onClick={() => p.onRemoveTrack(track.id)} disabled={p.song.tracks.length <= 1}>
              {t('ui.deleteTrack')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
