'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { funcVar } from '@/config/pinouts/modules';
import type { BoardPinout, PinFunc } from '@/config/pinouts/modules';
import { VizSchematic } from '@/components/viz/VizSchematic';
import { BoardArtwork } from './BoardArtwork';
import { BoardInspector } from './BoardInspector';
import { BoardPinSvg } from './BoardPinSvg';
import { boardGeometry, diagramPinNumber, primaryOf } from './boardGeometry';
import type { AssignMap } from './boardGeometry';
import styles from './board-diagram.module.css';

export type { AssignMap, PinAssign } from './boardGeometry';

export function BoardDiagram({ board, name, assign }: { board: BoardPinout; name: string; assign?: AssignMap }) {
  const t = useTranslations('Pinouts');
  const [selected, setSelected] = useState('');
  const [activeFunc, setActiveFunc] = useState<PinFunc | null>(null);
  const geometry = boardGeometry(board, assign);
  const pins = [...board.left, ...board.right];
  const funcs = [...new Set(pins.flatMap((pin) => pin.labels.map((label) => label.func)))];
  const used = assign ? pins.filter((pin) => assign.has(primaryOf(pin).text)).length : 0;

  const legendFooter = assign ? (
    <p className={styles.hint}>{t('assignedPins', { count: used })}</p>
  ) : (
    <div className={styles.legend} role="group" aria-label={name}>
      {funcs.map((func) => {
        const pressed = activeFunc === func;
        return (
          <button
            key={func}
            type="button"
            aria-pressed={pressed}
            onClick={() => setActiveFunc((cur) => (cur === func ? null : func))}
            className={`${styles.chip} ${pressed ? styles.chipActive : ''}`}
            style={{ color: funcVar(func), borderColor: funcVar(func) }}
          >
            <span className={styles.dot} style={{ background: funcVar(func) }} />
            {t(`Functions.${func}`)}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <BoardInspector board={board} selected={selected} onSelect={setSelected} assign={assign} />
      <VizSchematic hint={t('boardOrientation')} footer={legendFooter}>
        <div className={styles.wrap}>
          <svg
            width={geometry.width}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            role="group"
            aria-label={name}
            fontFamily="var(--font-stack-mono, ui-monospace, Menlo, monospace)"
          >
            <title>{name}</title>
            <desc>{t('boardOrientation')}</desc>
            <BoardArtwork board={board} x={geometry.boardX} bottom={geometry.bottom} />
            {(['left', 'right'] as const).flatMap((side) =>
              board[side].map((pin, index) => {
                const matchesBus = !activeFunc || pin.labels.some((label) => label.func === activeFunc);
                return (
                  <BoardPinSvg
                    key={`${side}-${pin.pos}`}
                    pin={pin}
                    index={index}
                    side={side}
                    edge={side === 'left' ? geometry.boardX : geometry.boardR}
                    number={diagramPinNumber(board, side, index)}
                    assign={assign}
                    selected={selected === `${side}-${pin.pos}`}
                    dimmed={!matchesBus}
                    onSelect={() => setSelected(`${side}-${pin.pos}`)}
                    accessibleName={`${board.headers[side]}-${pin.pos} ${primaryOf(pin).text}`}
                  />
                );
              }),
            )}
          </svg>
        </div>
      </VizSchematic>
    </>
  );
}
