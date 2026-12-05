'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { Button, Tooltip, Switch, Tag, message } from 'antd';
import { ThunderboltOutlined, UploadOutlined } from '@ant-design/icons';
import { useWebMidi } from '@/lib/workbench/useWebMidi';
import { decodeMidi } from '@/lib/workbench/chiptuneMidiImport';
import { createNote, TICKS_PER_STEP } from '@/lib/workbench/chiptune';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

interface MidiToolbarProps {
  c: ComposerState;
}

export function MidiToolbar({ c }: MidiToolbarProps) {
  const { t } = useComposerText();
  const [mounted, setMounted] = useState(false);
  const [recordMode, setRecordMode] = useState(false);
  const playheadRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNoteOn = useCallback((pitch: number, velocity: number) => {
    const activeTrack = c.song.tracks.find((t) => t.id === c.activeTrackId);
    if (!activeTrack) return;
    if (recordMode) {
      const tick = c.isPlaying ? c.getPlayheadTicks() : playheadRef.current;
      c.onAddNote(createNote(pitch, tick, TICKS_PER_STEP * 2, velocity));
      if (!c.isPlaying) playheadRef.current += TICKS_PER_STEP * 2;
    }
  }, [c, recordMode]);

  const { supported, connected, devices, lastNote, connect } = useWebMidi({
    onNoteOn: handleNoteOn,
  });

  const handleImportMidi = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.mid,.midi';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const buffer = await file.arrayBuffer();
        const imported = decodeMidi(buffer);
        c.resetTo(imported);
        message.success(t('ui.midiImported', { name: file.name, n: imported.tracks.length }));
      } catch (err) {
        message.error(err instanceof Error && err.message === 'No es un archivo MIDI estándar' ? t('ui.notMidi') : t('ui.midiImportFail'));
      }
    };
    input.click();
  }, [c, t]);

  const activeDeviceName = devices[0]?.name ?? t('ui.midiKeyboard');

  if (!mounted) return null;

  return (
    <div className={styles.actions} style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
      <Tooltip title={t('ui.midiImportTip')}>
        <Button icon={<UploadOutlined />} onClick={handleImportMidi}>
          {t('ui.midiImportBtn')}
        </Button>
      </Tooltip>

      {supported && !connected && (
        <Tooltip title={t('ui.midiConnectTip')}>
          <Button icon={<ThunderboltOutlined />} onClick={connect}>
            {t('ui.midiConnectBtn')}
          </Button>
        </Tooltip>
      )}

      {connected && (
        <>
          <Tag color="cyan">🎹 {activeDeviceName}</Tag>
          <label className={styles.inlineField}>
            <span>{t('ui.recordWhilePlaying')}</span>
            <Switch size="small" checked={recordMode} onChange={setRecordMode} />
          </label>
          {lastNote && (
            <span style={{ fontSize: 12, opacity: 0.8 }}>
              {t.rich('ui.lastNote', { pitch: lastNote.pitch, velocity: lastNote.velocity, b: (chunks) => <strong>{chunks}</strong> })}
            </span>
          )}
        </>
      )}
    </div>
  );
}
