'use client';
import Link from 'next/link';
import { Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { serializeSong } from '@/lib/workbench/chiptune';
import { downloadBlob } from '@/lib/workbench/download';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

export function SongDownloads({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const hasNotes = c.song.tracks.some((track) => track.notes.length > 0);
  return (
    <div className={styles.generator}>
      <p>{t('ui.dlIntro')}</p>
      <div className={styles.actions}>
        <Button
          icon={<DownloadOutlined aria-hidden="true" />}
          onClick={c.exportWav}
          disabled={!hasNotes || c.rendering}
          loading={c.rendering}
        >
          {t('ui.dlWav')}
        </Button>
        <Button
          icon={<DownloadOutlined aria-hidden="true" />}
          onClick={c.exportMp3}
          disabled={!hasNotes || c.rendering}
        >
          {t('ui.dlMp3')}
        </Button>
        <Button icon={<DownloadOutlined aria-hidden="true" />} onClick={c.exportMidi} disabled={!hasNotes}>
          {t('ui.dlMidi')}
        </Button>
        <Button
          onClick={() =>
            downloadBlob(
              new TextEncoder().encode(serializeSong(c.song)),
              'cancion.hios.json',
              'application/json',
            )
          }
        >
          {t('ui.dlProject')}
        </Button>
        <Button onClick={c.exportDevice} disabled={!hasNotes}>
          {t('ui.dlSpeaker')}
        </Button>
      </div>
      <span className={styles.hint}>
        {t.rich('ui.dlHint', {
          code: (chunks) => <code>{chunks}</code>,
          link: (chunks) => (
            <Link href="/projects/speaker" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>
              {chunks}
            </Link>
          ),
        })}
      </span>
    </div>
  );
}
