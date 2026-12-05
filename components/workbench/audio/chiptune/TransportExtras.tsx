'use client';
import { Button, Tooltip } from 'antd';
import { UndoOutlined, RedoOutlined } from '@ant-design/icons';
import type { ComposerState } from '@/components/tools/composer/useComposerState';
import { useComposerText } from '@/components/tools/composer/useComposerText';

const barLabel = (tick: number, ticksPerBar: number) => +(tick / ticksPerBar + 1).toFixed(2);

/** Deshacer/rehacer y la región de loop, junto al Play para no ir a buscarlos. */
export function TransportExtras({ c }: { c: ComposerState }) {
  const { t } = useComposerText();
  const region = c.song.loopRegion;
  const ticksPerBar = c.song.beatsPerBar * c.song.ppq;
  return (
    <>
      <Tooltip title={t('ui.undoTip')}>
        <Button aria-label={t('ui.undo')} icon={<UndoOutlined aria-hidden="true" />} disabled={!c.canUndo} onClick={c.undo} />
      </Tooltip>
      <Tooltip title={t('ui.redoTip')}>
        <Button aria-label={t('ui.redo')} icon={<RedoOutlined aria-hidden="true" />} disabled={!c.canRedo} onClick={c.redo} />
      </Tooltip>
      {region ? (
        <Button onClick={() => c.setLoopRegion(null)} title={t('ui.regionTip')}>
          {t('ui.regionLabel', { a: barLabel(region.start, ticksPerBar), b: barLabel(region.end, ticksPerBar) })}
        </Button>
      ) : (
        <span style={{ fontSize: 12, opacity: 0.7 }}>{t('ui.loopDragHint')}</span>
      )}
    </>
  );
}
