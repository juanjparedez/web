'use client';
import { useState } from 'react';
import { Button, Input, InputNumber, Space, Tooltip, Typography } from 'antd';
import type { ComposerState } from './useComposerState';
import { useComposerText } from './useComposerText';
const { Text } = Typography;
export function ArrangementPanel({ c }: { c: ComposerState }) {
  const { t, defaultName } = useComposerText();
  const [sectionName, setSectionName] = useState('');
  const patterns = c.song.patterns ?? [];
  const arrangement = c.song.arrangement ?? [];
  const patternName = (id: string) => defaultName(patterns.find((p) => p.id === id)?.name ?? '');
  return (
    <div>
      <Space direction="vertical" size={10} style={{ width: '100%' }}>
        <Space wrap size={8} align="center">
          <Text type="secondary">{t('ui.sections')}</Text>
          <Input
            size="small"
            placeholder={t('ui.sectionPlaceholder')}
            style={{ width: 180 }}
            value={sectionName}
            onChange={(e) => setSectionName(e.target.value)}
          />
          <Tooltip title={t('ui.saveSectionTip')}>
            <Button
              size="small"
              onClick={() => {
                c.saveAsPattern(sectionName);
                setSectionName('');
              }}
            >
              {t('ui.saveSection')}
            </Button>
          </Tooltip>
        </Space>

        {patterns.length > 0 && (
          <Space direction="vertical" size={4} style={{ width: '100%' }}>
            {patterns.map((p) => (
              <Space key={p.id} wrap size={6}>
                <Text style={{ minWidth: 120 }}>{defaultName(p.name)}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {t('ui.barsShort', { n: p.lengthBars })}
                </Text>
                <Button size="small" onClick={() => c.loadPattern(p.id)}>
                  {t('ui.load')}
                </Button>
                <Button size="small" onClick={() => c.addClip(p.id)}>
                  {t('ui.addToArrangement')}
                </Button>
                <Button size="small" danger onClick={() => c.deletePattern(p.id)}>
                  {t('ui.delete')}
                </Button>
              </Space>
            ))}
          </Space>
        )}

        {arrangement.length > 0 && (
          <>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {t('ui.arrangementHeader')}
            </Text>
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              {arrangement.map((clip) => (
                <Space key={clip.id} wrap size={6}>
                  <Text style={{ minWidth: 120 }}>{patternName(clip.patternId)}</Text>
                  <InputNumber
                    aria-label={t('ui.startBarOf', { name: patternName(clip.patternId) })}
                    size="small"
                    min={1}
                    precision={0}
                    value={clip.startBar + 1}
                    onChange={(v) => {
                      if (v !== null) c.setClipBar(clip.id, v - 1);
                    }}
                  />
                  <Button size="small" danger onClick={() => c.removeClip(clip.id)}>
                    {t('ui.remove')}
                  </Button>
                </Space>
              ))}
            </Space>
            <Button type="primary" onClick={c.compileArrangementNow}>
              {t('ui.applyArrangement')}
            </Button>
          </>
        )}
      </Space>
    </div>
  );
}
