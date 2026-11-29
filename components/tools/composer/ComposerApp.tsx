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
import styles from './composer.module.css';

type StudioTab = 'sequencer' | 'generator' | 'arrangement' | 'export';

const STUDIO_TABS: readonly { id: StudioTab; label: string }[] = [
  { id: 'sequencer', label: 'Secuenciador' },
  { id: 'generator', label: 'Generador' },
  { id: 'arrangement', label: 'Arreglo' },
  { id: 'export', label: 'Exportar y Biblioteca' },
];

export function ComposerApp() {
  const c = useComposerState();
  const [tab, setTab] = useState<StudioTab>('sequencer');

  return (
    <div className={styles.composer}>
      {c.contextHolder}
      <ToolHeader
        eyebrow="Audio Lab"
        title="Estudio Synth & Secuenciador"
        description="Estación de síntesis, batería por pasos y piano roll en el navegador. Creá ritmos y melodías, probá el teclado táctil y exportá en MIDI, WAV o MP3."
        locality="local"
        guideId="composer"
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="small" icon={<BarChartOutlined />} href="/workbench/spectrum-analyzer">
              Analizador FFT
            </Button>
            <Button size="small" icon={<SoundOutlined />} href="/workbench/guitar-tuner">
              Afinador
            </Button>
          </div>
        }
      />

      <div className={styles.studio}>
        <section className={`${styles.panel} ${styles.transportSticky}`} aria-label="Reproducción y bus maestro">
          <div className={styles.songRow} style={{ marginBottom: 10 }}>
            <Input
              aria-label="Nombre de la canción"
              value={c.song.name}
              maxLength={80}
              onChange={(e) => c.setName(e.target.value)}
              onBlur={() => {
                if (!c.song.name.trim()) c.setName('Sin título');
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

        <nav className={styles.consoleTabs} role="tablist" aria-label="Secciones del estudio">
          {STUDIO_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`${styles.consoleTab} ${tab === item.id ? styles.consoleTabActive : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === 'sequencer' && (
          <div className={styles.workspace} role="tabpanel" aria-label="Secuenciador">
            <aside className={styles.panel} aria-label="Pistas">
              <h2>Pistas</h2>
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
          <section className={styles.panel} role="tabpanel" aria-label="Generador de ideas musicales">
            <h2>Generar una idea musical</h2>
            <SongGenerator c={c} />
          </section>
        )}

        {tab === 'arrangement' && (
          <section className={styles.panel} role="tabpanel" aria-label="Secciones y arreglo">
            <h2>Secciones y arreglo</h2>
            <ArrangementPanel c={c} />
          </section>
        )}

        {tab === 'export' && (
          <div className={styles.studio} role="tabpanel" aria-label="Exportación y biblioteca">
            <section className={styles.panel} aria-label="Canción, compartir y MIDI">
              <SongPanel c={c} />
              <QuickExport c={c} />
              <MidiToolbar c={c} />
            </section>
            <section className={styles.panel} aria-label="Descargar canción">
              <h2>Descargar tu música</h2>
              <SongDownloads c={c} />
            </section>
            <section className={styles.panel} aria-label="Biblioteca, guardar y abrir proyectos">
              <h2>Biblioteca, guardar y abrir proyectos</h2>
              <SongLibrary c={c} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
