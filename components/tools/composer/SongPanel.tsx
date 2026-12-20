'use client';
import { Button, Select, Tooltip } from 'antd';
import { ShareAltOutlined, ApiOutlined } from '@ant-design/icons';
import { FAMOUS_SONGS } from '@/lib/workbench/chiptuneSongs';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
import styles from './composer.module.css';

export { SongDownloads } from './SongDownloads';
export { SongLibrary } from './SongLibrary';

export function SongPanel({ c }: { c: ComposerState }) {
  const { t, song: songLabel } = useComposerText();
  return (
    <div className={styles.songRow} style={{ flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <Select
        aria-label={t('ui.loadClassicAria')}
        placeholder={t('ui.loadClassic')}
        style={{ minWidth: 180 }}
        value={null}
        options={FAMOUS_SONGS.map((s) => ({ value: s.id, label: songLabel(s.id, s.label) }))}
        onChange={(id) => {
          const song = FAMOUS_SONGS.find((s) => s.id === id);
          if (song) c.resetTo(song.make());
        }}
      />
      <Tooltip title={t('ui.shareTip')}>
        <Button icon={<ShareAltOutlined aria-hidden="true" />} onClick={c.copyShareLink}>
          {t('ui.share')}
        </Button>
      </Tooltip>
      <Tooltip title={t('ui.speakerTip')}>
        <Button icon={<ApiOutlined aria-hidden="true" />} onClick={c.exportDevice}>
          {c.deviceCopied ? t('ui.deviceCopied') : t('ui.speakerBtn')}
        </Button>
      </Tooltip>
    </div>
  );
}
