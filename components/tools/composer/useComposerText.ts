'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ROOT_NAMES } from '@/lib/workbench/chiptuneMusic';
import type { ChiptuneSong } from '@/lib/workbench/chiptune';

/** Spanish names the lib gives to new songs and tracks → message key under Composer.defaults. */
const DEFAULT_KEYS: Record<string, string> = {
  'Melodía': 'melody', Bajo: 'bass', 'Batería': 'drums', Arpegio: 'arp', Strings: 'strings', 'Pad SNES': 'padSnes',
  'Melodía Flotante': 'floatLead', Teclas: 'keys', 'Atmósfera / Pad': 'atmosphere', Coro: 'choir',
  'Nueva canción': 'newSong', 'Canción importada (MIDI)': 'importedMidi', 'Sin título': 'untitled',
  'Himno de la Alegria': 'odeToJoy', 'Himno de la Alegría': 'odeToJoy',
};

const LETTER_ROOTS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const GERMAN_ROOTS = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H'];

/**
 * Translator for the composer and the chiptune editor. The lib data (instruments, sounds, styles,
 * songs, drums) keeps its Spanish text as the fallback; these helpers look the translation up by id.
 */
export function useComposerText() {
  const t = useTranslations('Composer');
  const locale = useLocale();
  /** Root names: solfège in Spanish and Italian, letters in English, German note names in German. */
  const rootNames = locale === 'es' || locale === 'it' ? ROOT_NAMES : locale === 'de' ? GERMAN_ROOTS : LETTER_ROOTS;
  const pick = (key: string, fallback: string) => (t.has(key) ? t(key) : fallback);
  const defaultName = (name: string) => {
    const key = DEFAULT_KEYS[name];
    if (key) return t(`defaults.${key}`);
    const track = /^Pista (\d+)$/.exec(name);
    if (track) return t('ui.trackN', { n: track[1] });
    const section = /^Sección (\d+)$/.exec(name);
    return section ? t('ui.sectionN', { n: section[1] }) : name;
  };
  return {
    t,
    rootNames,
    instrument: (id: string, fallback: string) => pick(`instruments.${id}`, fallback),
    sound: (id: string, fallback: string) => pick(`sounds.${id}`, fallback),
    style: (id: string, fallback: string) => pick(`styles.${id}`, fallback),
    complexity: (id: string, fallback: string) => pick(`complexity.${id}`, fallback),
    song: (id: string, fallback: string) => pick(`songs.${id}`, fallback),
    drumName: (pitch: number, fallback: string) => pick(`drums.${pitch}.name`, fallback),
    drumShort: (pitch: number, fallback: string) => pick(`drums.${pitch}.short`, fallback),
    noteLengths: () => [
      { value: 120, label: t('ui.len16') },
      { value: 240, label: t('ui.len8') },
      { value: 480, label: t('ui.len4') },
      { value: 960, label: t('ui.len2') },
      { value: 1920, label: t('ui.len1') },
    ],
    defaultName,
    /** Renames untouched default names to the page language; custom names and ids stay as they are. */
    localizeSong: (song: ChiptuneSong): ChiptuneSong => ({
      ...song,
      name: defaultName(song.name),
      tracks: song.tracks.map((track) => ({ ...track, name: defaultName(track.name) })),
      patterns: song.patterns?.map((pattern) => ({ ...pattern, name: defaultName(pattern.name) })),
    }),
  };
}
