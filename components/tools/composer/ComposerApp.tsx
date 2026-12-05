'use client';

import { useState } from 'react';
import { Alert, Button, Input } from 'antd';
import { BarChartOutlined, SoundOutlined } from '@ant-design/icons';
import { ToolHeader } from '@/components/workbench/ToolHeader';
import { AudioScopeCanvas } from '@/components/viz/AudioScopeCanvas';
import { TransportBar } from '@/components/workbench/audio/chiptune/TransportBar';
import { TrackPanel } from '@/components/workbench/audio/chiptune/TrackPanel';
import { useComposerState } from './useComposerState';
import { SongPanel, SongLibrary, SongDownloads } from './SongPanel';
import { SongGenerator } from './SongGenerator';
import { MidiToolbar } from './MidiToolbar';
import { QuickExport } from './QuickExport';
import { ComposerEditor } from './ComposerEditor';
import { ArrangementPanel } from './ArrangementPanel';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

type StudioTab = 'sequencer' | 'generator' | 'arrangement' | 'export';

const STUDIO_TABS: readonly { id: StudioTab; key: string }[] = [
  { id: 'sequencer', key: 'tabSequencer' },
  { id: 'generator', key: 'tabGenerator' },
  { id: 'arrangement', key: 'tabArrangement' },
  { id: 'export', key: 'tabExport' },
];

export function ComposerApp() {
  const c = useComposerState();
  const { t } = useComposerText();
  const [tab, setTab] = useState<StudioTab>('sequencer');

  return (
    <div className={styles.composer}>
      {c.contextHolder}
      <ToolHeader
        eyebrow="Audio Lab"
        title={t('ui.appTitle')}
        description={t('ui.appDescription')}
        locality="local"
        guideId="composer"
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="small" icon={<BarChartOutlined />} href="/workbench/spectrum-analyzer">
              {t('ui.fftAnalyzer')}
            </Button>
            <Button size="small" icon={<SoundOutlined />} href="/workbench/guitar-tuner">
              {t('ui.tuner')}
            </Button>
          </div>
        }
      />

      <div className={styles.studio}>
        <section className={`${styles.panel} ${styles.transportSticky}`} aria-label={t('ui.transportRegion')}>
          <div className={styles.songRow} style={{ marginBottom: 10 }}>
            <Input
              aria-label={t('ui.songName')}
              value={c.song.name}
              maxLength={80}
              onChange={(e) => c.setName(e.target.value)}
              onBlur={() => {
                if (!c.song.name.trim()) c.setName(t('defaults.untitled'));
              }}
              className={styles.songName}
            />
          </div>
          <div className={styles.transportGrid}>
            <TransportBar c={c} />
            <AudioScopeCanvas getAnalyser={c.getAnalyser} active={c.isPlaying} height={74} />
          </div>
          {c.playbackError && <Alert type="error" message={c.playbackError} showIcon style={{ marginTop: 10 }} />}
        </section>

        <nav className={styles.consoleTabs} role="tablist" aria-label={t('ui.studioSections')}>
          {STUDIO_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`${styles.consoleTab} ${tab === item.id ? styles.consoleTabActive : ''}`}
              onClick={() => setTab(item.id)}
            >
              {t(`ui.${item.key}`)}
            </button>
          ))}
        </nav>

        {tab === 'sequencer' && (
          <div className={styles.workspace} role="tabpanel" aria-label={t('ui.tabSequencer')}>
            <aside className={styles.panel} aria-label={t('ui.tracksTitle')}>
              <h2>{t('ui.tracksTitle')}</h2>
              <TrackPanel
                song={c.song}
                activeTrackId={c.activeTrackId}
                onActivate={c.setActiveTrackId}
                onInstrument={c.onInstrument}
                onSound={c.onSound}
                onMute={c.onMute}
                onSolo={c.onSolo}
                onVolume={c.onVolume}
                onRename={c.onRenameTrack}
                onTimbre={c.onTimbre}
                onResetTimbre={c.onResetTimbre}
                onAddTrack={c.onAddTrack}
                onRemoveTrack={c.onRemoveTrack}
              />
            </aside>
            <ComposerEditor c={c} />
          </div>
        )}

        {tab === 'generator' && (
          <section className={styles.panel} role="tabpanel" aria-label={t('ui.generatorRegion')}>
            <h2>{t('ui.generatorTitle')}</h2>
            <SongGenerator c={c} />
          </section>
        )}

        {tab === 'arrangement' && (
          <section className={styles.panel} role="tabpanel" aria-label={t('ui.arrangementTitle')}>
            <h2>{t('ui.arrangementTitle')}</h2>
            <ArrangementPanel c={c} />
          </section>
        )}

        {tab === 'export' && (
          <div className={styles.studio} role="tabpanel" aria-label={t('ui.exportRegion')}>
            <section className={styles.panel} aria-label={t('ui.songShareMidi')}>
              <SongPanel c={c} />
              <QuickExport c={c} />
              <MidiToolbar c={c} />
            </section>
            <section className={styles.panel} aria-label={t('ui.downloadRegion')}>
              <h2>{t('ui.downloadTitle')}</h2>
              <SongDownloads c={c} />
            </section>
            <section className={styles.panel} aria-label={t('ui.libraryTitle')}>
              <h2>{t('ui.libraryTitle')}</h2>
              <SongLibrary c={c} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
