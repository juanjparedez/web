import { LABS } from '@/lib/spectrum/labs';
import { MORSE_TRAINERS } from '@/lib/radio/morseTrainers';

export type LabDiscipline = 'physics' | 'instruments' | 'rf' | 'morse' | 'audio';

export interface LabEntry {
  id: string;
  discipline: LabDiscipline;
  href: string;
  badge: string;
  title: string;
  summary: string;
  keywords: string;
}

export const LAB_DISCIPLINES: readonly { id: LabDiscipline; code: string; label: string; summary: string; hubHref?: string }[] = [
  { id: 'physics', code: '01', label: 'Física y Espectro EM (GPU)', summary: 'Seis simuladores interactivos en tiempo real sobre ondas, luz, interferencia y radiación.', hubHref: '/espectro' },
  { id: 'instruments', code: '02', label: 'Instrumentos de banco', summary: 'Entrenadores realistas con perillas, bornes y lectura en vivo antes de conectar un equipo real.', hubHref: '/medicion' },
  { id: 'rf', code: '03', label: 'Circuitos, RF y señales', summary: 'Circuitos DC, antenas, ROE, modulación, SDR, enlace VHF/UHF, QPSK y puerto serie WebUSB.', hubHref: '/radio/lecciones/laboratory' },
  { id: 'morse', code: '04', label: 'Consola Morse (CW)', summary: 'Seis entrenadores progresivos: árbol visual, oído, llave manual, método Koch y traductor.', hubHref: '/radio/morse' },
  { id: 'audio', code: '05', label: 'Estudio de audio y síntesis', summary: 'Producción 8-bit, secuenciador 808, acompañamiento, afinador y analizador FFT en el navegador.', hubHref: '/composer' },
];

const PHYSICS_ENTRIES: LabEntry[] = LABS.map((lab, idx) => ({
  id: `spectrum-${lab.slug}`,
  discipline: 'physics',
  href: `/espectro/${lab.slug}`,
  badge: `GPU · 0${idx + 1}`,
  title: lab.short,
  summary: lab.summary,
  keywords: `espectro gpu fisica ondas ${lab.slug} ${lab.title}`,
}));

const INSTRUMENT_ENTRIES: LabEntry[] = [
  { id: 'inst-multimetro', discipline: 'instruments', href: '/medicion/instrumentos/multimetro', badge: 'V·A·Ω', title: 'Entrenador de multímetro', summary: 'Selector, bornes y puntas en serie o paralelo con diagnóstico de errores.', keywords: 'multimetro tester dmm tension corriente resistencia medicion' },
  { id: 'inst-osciloscopio', discipline: 'instruments', href: '/medicion/instrumentos/osciloscopio', badge: 'DSO', title: 'Osciloscopio digital', summary: 'Puntas ×1/×10, base de tiempo, V/div y disparo en señales reales.', keywords: 'osciloscopio dso sonda señal forma de onda medicion' },
  { id: 'inst-roe', discipline: 'instruments', href: '/medicion/instrumentos/roe', badge: 'SWR', title: 'Medidor de ROE y potencia', summary: 'Potencia directa, reflejada y verificación con carga fantasma de 50 Ω.', keywords: 'roe swr potencia antena transmisor carga fantasma medicion' },
  { id: 'inst-nanovna', discipline: 'instruments', href: '/medicion/instrumentos/nanovna', badge: 'S11', title: 'NanoVNA · analizador vectorial', summary: 'Barrido de frecuencia S11, resonancia de antena y ajuste de longitud.', keywords: 'nanovna vna s11 antena impedancia smith medicion' },
];

const RF_ENTRIES: LabEntry[] = [
  { id: 'rf-dc-lab', discipline: 'rf', href: '/radio/lecciones/laboratory', badge: 'DC', title: 'Laboratorio de circuitos DC', summary: 'Armá circuitos serie y paralelo y observá tensiones, corrientes y potencia.', keywords: 'circuito dc serie paralelo ohm resistencias laboratorio' },
  { id: 'rf-qpsk', discipline: 'rf', href: '/workbench/qpsk-modulator', badge: 'I/Q', title: 'Modulador QPSK (DSP)', summary: 'Constelación I/Q, símbolos, fase y señal modulada paso a paso.', keywords: 'qpsk dsp modulacion constelacion iq rf' },
  { id: 'rf-serial', discipline: 'rf', href: '/workbench/serial-monitor', badge: 'UART', title: 'Monitor Serial WebUSB', summary: 'Terminal serie directa desde el navegador para depurar ESP32 y microcontroladores.', keywords: 'serial uart usb esp32 monitor consola puerto' },
  { id: 'rf-wavelength', discipline: 'rf', href: '/radio/a-electricidad#alterna', badge: 'λ', title: 'Longitud de onda y frecuencia', summary: 'Relación en vivo entre frecuencia, período y largo de onda.', keywords: 'longitud de onda lambda frecuencia periodo alterna rf' },
  { id: 'rf-lc', discipline: 'rf', href: '/radio/a-electricidad#resonancia', badge: 'LC', title: 'Resonancia LC y factor Q', summary: 'Ajustá inductancia y capacitancia para encontrar la resonancia y ancho de banda.', keywords: 'resonancia lc bobina capacitor filtro q rf' },
  { id: 'rf-filter', discipline: 'rf', href: '/radio/a-electricidad#filtros', badge: 'LPF', title: 'Filtro pasabajos y armónicas', summary: 'Cómo un filtro atenúa las armónicas espurias de un transmisor en dBc.', keywords: 'filtro pasabajos armonicas dbc transmisor rf' },
  { id: 'rf-modulation', discipline: 'rf', href: '/radio/b-modulacion-equipos#modulacion', badge: 'MOD', title: 'Osciloscopio de modulación', summary: 'Compará AM, FM y banda lateral única (BLU/SSB) en el dominio del tiempo.', keywords: 'modulacion am fm blu ssb osciloscopio rf' },
  { id: 'rf-sdr', discipline: 'rf', href: '/radio/b-modulacion-equipos#digitales', badge: 'SDR', title: 'SDR, SNR y capacidad Shannon', summary: 'Ancho de banda, relación señal/ruido y límite teórico de un canal digital.', keywords: 'sdr snr shannon ruido digitales canal rf' },
  { id: 'rf-swr', discipline: 'rf', href: '/radio/c-antenas-propagacion#roe', badge: 'ROE', title: 'ROE en línea coaxial', summary: 'Onda directa, onda reflejada y desadaptación según la impedancia de carga.', keywords: 'roe swr coaxil reflejada impedancia rf' },
  { id: 'rf-antenna', discipline: 'rf', href: '/radio/c-antenas-propagacion#antenas', badge: 'ANT', title: 'Calculadora de antenas', summary: 'Dimensionado de dipolo media onda y vertical cuarto de onda por frecuencia.', keywords: 'antena dipolo vertical cuarto de onda calculo rf' },
  { id: 'rf-coax', discipline: 'rf', href: '/radio/c-antenas-propagacion#coaxil', badge: 'COAX', title: 'Pérdida en cable coaxial', summary: 'Atenuación según tipo de cable, frecuencia y metros de tirada.', keywords: 'coaxil cable perdida atenuacion db rg58 rg213 rf' },
  { id: 'rf-link', discipline: 'rf', href: '/radio/c-antenas-propagacion#alcance', badge: 'LINK', title: 'Presupuesto de enlace VHF/UHF', summary: 'Calculá si tu señal llega según potencia, antenas, altura y distancia.', keywords: 'enlace alcance vhf uhf pire friis presupuesto rf' },
];

const MORSE_ENTRIES: LabEntry[] = MORSE_TRAINERS.map((trainer) => ({
  id: `morse-${trainer.slug}`,
  discipline: 'morse',
  href: `/radio/morse/${trainer.slug}`,
  badge: trainer.glyph,
  title: `Morse · ${trainer.title}`,
  summary: trainer.summary,
  keywords: `morse cw telegrafia ${trainer.slug} ${trainer.skill} ${trainer.level}`,
}));

const AUDIO_ENTRIES: LabEntry[] = [
  { id: 'audio-composer', discipline: 'audio', href: '/composer', badge: '8-BIT', title: 'Compositor Chiptune', summary: 'Piano roll retro, generador procedural y exportación MIDI, WAV y MP3.', keywords: 'chiptune compositor 8-bit midi wav mp3 musica sintetizador' },
  { id: 'audio-beatmaker', discipline: 'audio', href: '/workbench/beatmaker', badge: 'DAW', title: 'Beatmaker 808', summary: 'Secuenciador urbano de 16 pasos con 808 sub-bass, trap y boombap.', keywords: 'beatmaker 808 bateria looper daw ritmos' },
  { id: 'audio-jam', discipline: 'audio', href: '/workbench/jam-station', badge: 'JAM', title: 'Jam Station', summary: 'Escalas de guitarra y bases interactivas para practicar improvisación.', keywords: 'jam escalas guitarra acordes practica musica' },
  { id: 'audio-fft', discipline: 'audio', href: '/workbench/spectrum-analyzer', badge: 'FFT', title: 'Analizador de espectro audio', summary: 'Visualización FFT en vivo desde el micrófono para calibrar audio y parlantes.', keywords: 'espectro fft audio microfono frecuencias parlantes' },
  { id: 'audio-tuner', discipline: 'audio', href: '/workbench/guitar-tuner', badge: 'HZ', title: 'Afinador cromático', summary: 'Detección precisa de nota y desviación en cents desde el micrófono.', keywords: 'afinador guitarra cromatica notas hz audio' },
];

export const LAB_ENTRIES: readonly LabEntry[] = [
  ...PHYSICS_ENTRIES,
  ...INSTRUMENT_ENTRIES,
  ...RF_ENTRIES,
  ...MORSE_ENTRIES,
  ...AUDIO_ENTRIES,
];
