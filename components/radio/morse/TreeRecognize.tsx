'use client';

import { useState } from 'react';
import { MORSE } from '@/lib/radio/codes';
import { MorseTree, type TreeMark } from '../MorseTree';
import { DrillBar } from './DrillBar';
import { lettersUpTo, pickOther, prettyCode } from './treeLevels';
import { useDrillScore } from './useDrillScore';
import { useMorsePlayer } from './useMorsePlayer';
import s from './morse.module.css';
import { useRadioText } from '../ui/useRadioText';

/** Listening drill: a letter sounds and you answer by tapping it in the tree. */
export function TreeRecognize() {
  const tr = useRadioText();
  const [depth, setDepth] = useState(2);
  const [target, setTarget] = useState('');
  const [marks, setMarks] = useState<Record<string, TreeMark>>({});
  const [hide, setHide] = useState(false);
  const [wpm, setWpm] = useState(14);
  const play = useMorsePlayer(wpm);
  const score = useDrillScore();
  const answered = Object.keys(marks).length > 0;

  const next = (nextDepth = depth) => {
    const letter = pickOther(lettersUpTo(nextDepth), target);
    setTarget(letter); setMarks({}); play(MORSE[letter]);
  };
  const answer = (letter: string) => {
    if (!target || answered) return;
    const ok = letter === target;
    score.record(ok);
    setMarks(ok ? { [letter]: 'ok' } : { [letter]: 'bad', [target]: 'ok' });
  };
  const changeDepth = (value: number) => { setDepth(value); score.reset(); if (target) next(value); };

  const message = !target ? tr('Tocá Empezar y escuchá.') : !answered ? tr('¿Qué letra sonó? Tocála en el árbol.')
    : marks[target] === 'ok' && Object.keys(marks).length === 1 ? tr.msg('dyn.treeRight', { letter: target, code: prettyCode(MORSE[target]) })
      : tr.msg('dyn.treeWas', { letter: target, code: prettyCode(MORSE[target]) });
  return (
    <div className={s.trainer}>
      <DrillBar depth={depth} setDepth={changeDepth} ok={score.ok} tries={score.tries} streak={score.streak} />
      <div className={s.stage}>
        <div className={s.prompt}>
          <span>{tr('Escuchá')}</span>
          <strong aria-hidden="true">{answered ? target : target ? '♪' : '—'}</strong>
          <output aria-live="polite">{message}</output>
        </div>
        <div className={s.actions}>
          <button type="button" className={s.primary} onClick={() => next()}>{tr(!target ? 'Empezar' : answered ? 'Siguiente letra' : 'Otra letra')}</button>
          <button type="button" disabled={!target} onClick={() => play(MORSE[target])}>{tr('Repetir sonido')}</button>
        </div>
        <div className={s.options}>
          <label><input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} /> {tr('Ocultar letras (más difícil)')}</label>
          <label>{tr.msg('dyn.wpm', { wpm })}<input type="range" min={8} max={25} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} /></label>
        </div>
      </div>
      <MorseTree code={answered ? MORSE[target] : ''} choose={answer} marks={marks} depth={depth} hideLetters={hide && !answered} />
      <p className={s.tip}>{tr('Con las letras ocultas solo ves los signos de cada rama: tenés que reconocer el ritmo, no la etiqueta.')}</p>
    </div>
  );
}
