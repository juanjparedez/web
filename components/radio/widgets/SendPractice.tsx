'use client';

import { useRef } from 'react';
import { textToMorse } from '@/lib/radio/codes';
import { MorseTree } from '../MorseTree';
import { PracticeSettings, usePracticeSettings } from './PracticeSettings';
import { SendControls } from './SendControls';
import { useSendPractice } from './useSendPractice';
import s from '../morsePractice.module.css';
import { useRadioText } from '../ui/useRadioText';

const status = {
  idle: 'Elegí un ejercicio y pulsá Empezar.', listen: 'Escuchá el modelo…',
  send: 'Tu turno. Transmití el objetivo.', correct: 'Correcto. Podés subir la velocidad o pasar al siguiente.',
  retry: 'Revisá tu envío y volvé a intentarlo.', audioError: 'El audio no está disponible. Intentá de nuevo.',
};
const pretty = (code: string) => code.replaceAll('.', '·').replaceAll('-', '−');
const sample = (pool: string[]) => pool[Math.floor(Math.random() * pool.length)];

export function SendPractice() {
  const tr = useRadioText();
  const round = useSendPractice();
  const pad = useRef<HTMLDivElement>(null);
  const settings = usePracticeSettings();
  const { mode, alphabet, words, size, speed, manual } = settings;
  const normalize = (value: string) => value.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const letters = [...new Set(normalize(alphabet).match(/[A-Z]/g))];
  const pool = mode === 'word' ? normalize(words).match(/[A-Z]+/g) ?? [] : letters;
  function start(target: string) {
    if (!target) return;
    round.begin(target, speed);
    pad.current?.focus({ preventScroll: true });
  }
  function next() {
    const others = pool.filter(x => x !== round.target);
    start(mode === 'group' ? Array.from({ length: size }, () => sample(pool)).join('')
      : sample(others.length ? others : pool));
  }
  return (
    <div className={s.practice}>
      <p className={s.hint}>{tr("Escuchá el objetivo y repetilo. Mantené ← para una serie de puntos o → para rayas. Con ↓ o tu tecla manual, la duración de cada pulsación decide el signo. Dejá tres puntos de silencio entre letras.")}</p>
      <div className={s.display}>
        <span>{tr('Objetivo')}</span><strong>{round.phase === 'idle' ? '—' : round.target}</strong>
        <p role="status">{tr(status[round.phase])}</p>
        <span>{tr("Tu transmisión")}</span><output>{round.received || '—'}　{pretty(round.marks)}</output>
        {round.phase === 'retry' && <p>{tr('Modelo:')} {pretty(textToMorse(round.target))}</p>}
      </div>
      <div className={s.actions}>
        <button type="button" disabled={!pool.length} onClick={next}>{tr(round.phase === 'idle' ? 'Empezar' : 'Siguiente objetivo')}</button>
        {round.phase !== 'idle' && <button type="button" onClick={() => start(round.target)}>{tr("Repetir objetivo")}</button>}
        {(round.phase === 'listen' || round.phase === 'send') && <button type="button" onClick={round.reset}>{tr('Detener')}</button>}
      </div>
      <SendControls input={round.keyer} pad={pad}
        enabled={round.phase === 'send'} manual={manual} />
      <MorseTree code={round.phase === 'listen' ? round.modelPath : round.marks} choose={start} />
      <p className={s.hint}>{tr("Tu recorrido se ilumina en el árbol mientras transmitís. Tocá una letra del árbol para practicarla.")}</p>
      <h3>{tr("Ajustes del ejercicio")}</h3>
      <PracticeSettings settings={settings} reset={round.reset} />
    </div>
  );
}
