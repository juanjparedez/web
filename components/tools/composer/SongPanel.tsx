'use client';
import { Button, Select, Tooltip } from 'antd';
import { ShareAltOutlined, ApiOutlined } from '@ant-design/icons';
import { FAMOUS_SONGS } from '@/lib/workbench/chiptuneSongs';
import type { ComposerState } from './useComposerState';
import styles from './composer.module.css';

export { SongDownloads } from './SongDownloads';
export { SongLibrary } from './SongLibrary';

export function SongPanel({ c }: { c: ComposerState }) {
  return (
    <div className={styles.songRow} style={{ flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <Select
        aria-label="Cargar tema clásico"
        placeholder="Cargar tema clásico…"
        style={{ minWidth: 180 }}
        value={null}
        options={FAMOUS_SONGS.map((s) => ({ value: s.id, label: s.label }))}
        onChange={(id) => {
          const song = FAMOUS_SONGS.find((s) => s.id === id);
          if (song) c.resetTo(song.make());
        }}
      />
      <Tooltip title="Copia un enlace con la canción entera en la URL">
        <Button icon={<ShareAltOutlined aria-hidden="true" />} onClick={c.copyShareLink}>
          Compartir
        </Button>
      </Tooltip>
      <Tooltip title="Exporta para el firmware del parlante HIOS">
        <Button icon={<ApiOutlined aria-hidden="true" />} onClick={c.exportDevice}>
          {c.deviceCopied ? '✓ Device' : 'Para parlante'}
        </Button>
      </Tooltip>
    </div>
  );
}
