import { LABS } from '../spectrum/labs.ts';

const chapters = [
  ['a-electricidad', ['ohm', 'wave', 'reactance', 'resonance', 'harmonics']],
  ['b-modulacion-equipos', ['modulation', 'sdr', 'receiver']],
  ['c-antenas-propagacion', ['coax', 'swr', 'antenna', 'ionosphere', 'link']],
] as const;

export const simulationPaths = new Map<string, string>([
  ['qpsk-modulator', '/workbench/qpsk-modulator'],
  ['radio-dc', '/radio/lecciones/laboratory'],
]);
for (const [chapter, names] of chapters) {
  for (const name of names) simulationPaths.set('radio-' + name, '/radio/' + chapter);
}
for (const { slug } of LABS) simulationPaths.set('espectro-' + slug, '/espectro/' + slug);
for (const name of ['multimetro', 'osciloscopio', 'roe', 'nanovna']) {
  simulationPaths.set('medicion-' + name, '/medicion/instrumentos/' + name);
}
