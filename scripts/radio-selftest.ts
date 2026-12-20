import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  wavelength, inductiveReactance, capacitiveReactance, resonantFrequency, bandwidth,
  resonatorResponse, resonanceHalfPowerEdges, butterworthLossDb, reflection, magnitude, swr, returnLossDb,
  reflectedPowerFraction, antennaLength, wattsToDbm, dbmToWatts, freeSpaceLossDb,
  radioHorizonKm, peakToRms, solveOhm, planeEarthLossDb, pathLossDb,
} from '../lib/radio/physics.ts';
import { COAX_CABLES, lossPer100m, cableLossDb, powerAfterLoss } from '../lib/radio/coax.ts';
import { QUIZ } from '../lib/radio/quiz.ts';
import { PHONETIC, Q_CODES, MORSE, KOCH_ORDER, textToMorse, morseToText, ditMs } from '../lib/radio/codes.ts';
import { BANDS } from '../lib/radio/bands.ts';
import { BANK_TECNICA } from '../lib/radio/bankTecnica.ts';
import { OFFICIAL_RULES } from '../lib/radio/officialBank.ts';
import { OFFICIAL_BAND_PLAN } from '../lib/radio/bandPlan.ts';
import { PROGRAM } from '../lib/radio/program.ts';
import { CHAPTERS } from '../lib/radio/chapters.ts';
import { EXAM_QUESTIONS, questionsFor, buildMock, MOCK_LAYOUT } from '../lib/radio/exam.ts';
import { filteredHarmonicsDbc } from '../lib/radio/harmonics.ts';
import { buildChirpCsv, CHIRP_CSV_HEADER, CTCSS_SUBCHANNELS, PRESET_CHIRP_CHANNELS, sanitizeUv5rName } from '../lib/radio/chirpBuilder.ts';
import {
  bandwidthAdvantageVsSsbDb,
  modeSnrDb,
  sdrAdcDynamicRangeDb,
  sdrDecimationGainDb,
  sdrEffectiveDynamicRangeDb,
  shannonCapacityBps,
  thermalNoiseFloorDbm,
} from '../lib/radio/sdrSnr.ts';
import { simulateMultimeter } from '../lib/radio/multimeterSim.ts';
import { simulateNanoVna, simulateOscilloscope, simulateSwrMeter } from '../lib/radio/benchInstrumentsSim.ts';
import { sample, spectrum } from '../components/radio/widgets/modulation.ts';

const near = (a: number, b: number, tol: number, msg: string) =>
  assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// Longitud de onda: 2 m a ~150 MHz, 40 m a ~7.5 MHz.
near(wavelength(146e6), 2.053, 0.01, 'λ 146 MHz');
near(wavelength(7.1e6), 42.22, 0.05, 'λ 7.1 MHz');

// Reactancias y resonancia: XL = XC en f0.
const L = 1e-6; const C = 100e-12;
const f0 = resonantFrequency(L, C);
near(f0, 15.915e6, 1e4, 'f0 1µH/100pF');
near(inductiveReactance(f0, L), capacitiveReactance(f0, C), 1e-6, 'XL = XC en f0');
near(bandwidth(7e6, 100), 70e3, 1e-6, 'BW = f0/Q');
near(resonatorResponse(f0, f0, 50), 1, 1e-12, 'respuesta pico');
for (const center of [1.8e6, 7.1e6, 450e6]) {
  for (const q of [2, 50, 300]) {
    const { low, high } = resonanceHalfPowerEdges(center, q);
    near(resonatorResponse(low, center, q), Math.SQRT1_2, 1e-10, 'corte inferior a media potencia');
    near(resonatorResponse(high, center, q), Math.SQRT1_2, 1e-10, 'corte superior a media potencia');
    near((low / center) * (high / center), 1, 1e-12, 'f₀ es media geométrica de los cortes');
    near((high - low) / bandwidth(center, q), 1, 1e-10, 'separación de los cortes = f₀/Q');
  }
}

// Butterworth: -3 dB en el corte, 6 dB/octava por orden lejos del corte.
near(butterworthLossDb(10e6, 10e6, 5), 3.01, 0.01, 'LPF -3 dB en fc');
near(butterworthLossDb(40e6, 10e6, 5) - butterworthLossDb(20e6, 10e6, 5), 30, 0.2, '30 dB/oct orden 5');

// Un RC con corte en f deja pasar 1/2 de la potencia de f y 1/5 de la de 2f.
// Una armónica de -20 dBc queda en -20 + 10·log10((1/5)/(1/2)), no -26,99 dBc.
const filtered = filteredHarmonicsDbc([0, -20], 1e6, 1e6, 1);
near(filtered[0], 0, 1e-12, 'portadora filtrada conserva referencia 0 dBc');
near(filtered[1], -23.979400086720375, 1e-10, 'armónica relativa a portadora filtrada');
const nearCutoff = filteredHarmonicsDbc([0, -15, -20, -28, -32], 146e6, 146e6 * 1.05, 1);
near(Math.max(...nearCutoff.slice(1)), -18.850470089181584, 1e-10, 'peor armónica con pérdida de portadora');

// Medición Fourier de la onda USB: fc = 24 y fm = 2 ciclos por pantalla.
function usbAmplitude(cycles: number, level: number, time: number): number {
  const count = 512;
  let real = 0; let imaginary = 0;
  for (let index = 0; index < count; index++) {
    const u = index / count;
    const value = sample('USB', u, time, level, 1).rf;
    real += value * Math.cos(2 * Math.PI * cycles * u);
    imaginary += value * Math.sin(2 * Math.PI * cycles * u);
  }
  return 2 * Math.hypot(real, imaginary) / count;
}
for (const time of [0, 1.25]) {
  const level = 0.7;
  const upper = spectrum('USB', level, 1).find((line) => line.offset === 1);
  assert.ok(upper, 'espectro USB contiene fc + fm');
  near(usbAmplitude(26, level, time), upper.amp, 1e-10, 'USB temporal coincide con espectro fc + fm');
  for (const cycles of [22, 24, 28]) near(usbAmplitude(cycles, level, time), 0, 1e-10, 'USB sin portadora ni frecuencias extra');
}
near(usbAmplitude(26, 0, 0), 0, 1e-12, 'USB sin audio no transmite');

// Fourier independently measures FM sidebands with the same beta passed to spectrum.
function fmAmplitude(cycles: number, level: number, beta: number): number {
  const count = 2048;
  let real = 0; let imaginary = 0;
  for (let index = 0; index < count; index++) {
    const u = index / count;
    const value = sample('FM', u, 0, level, beta).rf;
    real += value * Math.cos(2 * Math.PI * cycles * u);
    imaginary += value * Math.sin(2 * Math.PI * cycles * u);
  }
  return 2 * Math.hypot(real, imaginary) / count;
}
for (const [level, beta] of [[0, 5], [0.8, 0.2], [0.8, 1.5], [1, 5]]) {
  for (const line of spectrum('FM', level, beta)) {
    const measured = fmAmplitude(24 + 2 * line.offset, level, beta);
    // The finite carrier/audio ratio admits tiny high-order negative-frequency terms.
    near(measured, line.amp, 1e-6, 'onda FM coincide con amplitud del espectro');
  }
}

// ROE.
const openReflection = reflection(null);
assert.deepEqual(openReflection, { re: 1, im: 0 }, 'circuito abierto ideal tiene Γ = +1');
assert.equal(swr(magnitude(openReflection)), Infinity, 'circuito abierto ideal tiene ROE infinita');
assert.equal(reflectedPowerFraction(magnitude(openReflection)), 1, 'circuito abierto devuelve el 100 % de la potencia');
assert.equal(magnitude(reflection({ re: 50, im: 0 })), 0);
near(swr(magnitude(reflection({ re: 100, im: 0 }))), 2, 1e-9, 'ROE 100 Ω');
near(swr(magnitude(reflection({ re: 25, im: 0 }))), 2, 1e-9, 'ROE 25 Ω');
near(magnitude(reflection({ re: 0, im: 0 })), 1, 1e-12, 'corto Γ=1');
near(magnitude(reflection({ re: 50, im: 50 })), 0.447, 0.001, 'Γ 50+j50');
assert.equal(swr(1), Infinity);
near(returnLossDb(1 / 3), 9.54, 0.01, 'RL ROE 2');
near(reflectedPowerFraction(1 / 3), 0.111, 0.001, 'potencia reflejada ROE 2');

// Antenas: dipolo 7.1 MHz ≈ 20 m, cuarto de onda 146 MHz ≈ 49 cm.
near(antennaLength(7.1e6, 0.5), 20.05, 0.05, 'dipolo 40 m');
near(antennaLength(146e6, 0.25), 0.4876, 0.002, 'λ/4 2 m');

// Recalcula el ejemplo impreso en cada idioma: las ramas se redondean desde el valor completo.
// El texto de los capítulos vive en messages/*.json (RadioChapters).
const ARM_LABEL: Record<string, string> = { es: 'Cada rama', en: 'Each leg', de: 'Jeder Schenkel', it: 'Ogni ramo' };
const decimal = (text: string) => Number(text.replace(',', '.'));
for (const [locale, armLabel] of Object.entries(ARM_LABEL)) {
  const chapters = JSON.stringify(JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), 'utf8')).RadioChapters);
  const printedDipole = /L = ([\d,.]+) \/ ([\d,.]+) · ([\d,.]+) = ([\d,.]+) m/.exec(chapters);
  const printedArm = new RegExp(`${armLabel}: ([\\d,.]+) m`).exec(chapters);
  assert.ok(printedDipole && printedArm, `ejemplo de dipolo con datos y resultados (${locale})`);
  const dipoleMeters = decimal(printedDipole[1]) / decimal(printedDipole[2]) * decimal(printedDipole[3]);
  assert.equal(decimal(printedDipole[4]), Number(dipoleMeters.toFixed(2)), `largo total impreso redondeado (${locale})`);
  assert.equal(decimal(printedArm[1]), Number((dipoleMeters / 2).toFixed(2)), `rama impresa redondeada desde el valor sin truncar (${locale})`);
}

// Decibeles y enlace.
near(wattsToDbm(1), 30, 1e-9, '1 W = 30 dBm');
near(dbmToWatts(53), 199.5, 0.1, '53 dBm ≈ 200 W');
near(freeSpaceLossDb(5, 146), 89.7, 0.1, 'FSPL 5 km 146 MHz');
near(planeEarthLossDb(5, 1.5, 1.5), 140.9, 0.1, 'tierra plana handies');
near(pathLossDb(5, 146, 30, 30), freeSpaceLossDb(5, 146), 1e-9, 'antenas altas: espacio libre');
near(radioHorizonKm(10, 10), 26.06, 0.05, 'horizonte 10 m/10 m');
near(peakToRms(10), 7.071, 0.001, 'RMS');

// Ley de Ohm desde cualquier par.
const o = solveOhm('p', 100, 'r', 50);
assert.ok(o);
near(o.v, 70.71, 0.01, 'V desde P,R');
near(o.i, 1.414, 0.001, 'I desde P,R');
assert.equal(solveOhm('v', 1, 'v', 2), null);

// Coaxiles: más grueso pierde menos, más frecuencia pierde más.
const [rg58, rg213, lmr] = COAX_CABLES;
near(lossPer100m(rg58, 100), 15.4, 1e-9, 'punto exacto');
assert.ok(lossPer100m(rg58, 146) > lossPer100m(rg213, 146));
assert.ok(lossPer100m(rg213, 146) > lossPer100m(lmr, 146));
assert.ok(lossPer100m(lmr, 1300) > lossPer100m(lmr, 1000), 'extrapola creciente');
near(powerAfterLoss(10, cableLossDb(rg58, 100, 100 * 3 / 15.4)), 5.01, 0.01, '3 dB = mitad');

// Datos de práctica bien formados.
for (const q of QUIZ) {
  assert.ok(q.options.length >= 3, `opciones ${q.id}`);
  assert.ok(q.answer >= 0 && q.answer < q.options.length, `respuesta ${q.id}`);
  assert.ok(q.explain.length > 10, `explicación ${q.id}`);
}
assert.equal(new Set(QUIZ.map((q) => q.id)).size, QUIZ.length, 'ids únicos');
assert.equal(PHONETIC.length, 26);
assert.ok(Q_CODES.length >= 10);

// Morse ida y vuelta.
assert.equal(textToMorse('sos'), '... --- ...');
assert.equal(textToMorse('LU1 DXX'), '.-.. ..- .---- / -.. -..- -..-');
assert.equal(morseToText('.-.. ..- .---- / -.. -..- -..-'), 'LU1 DXX');
assert.equal(morseToText('·−·· ··−'), 'LU');
assert.equal(morseToText(textToMorse('Ñandú 73?')), 'NANDU 73?');
assert.equal(ditMs(20), 60);
for (const ch of KOCH_ORDER) assert.ok(MORSE[ch], `Koch ${ch}`);
assert.equal(new Set(KOCH_ORDER).size, KOCH_ORDER.length, 'Koch sin repetidos');

// Bandas ordenadas y sin solaparse.
for (let i = 1; i < BANDS.length; i++) assert.ok(BANDS[i].startMHz > BANDS[i - 1].endMHz, `orden ${BANDS[i].name}`);
for (const b of BANDS) assert.ok(b.endMHz > b.startMHz, b.name);

// Bancos de examen.
assert.equal(BANK_TECNICA.length, 150, 'banco técnico completo');
assert.deepEqual(BANK_TECNICA.map((q) => q.n), Array.from({ length: 150 }, (_, i) => i + 1), 'numeración 1..150');
assert.equal(OFFICIAL_RULES.length, 181, 'banco oficial Novicio completo');
assert.equal(new Set(OFFICIAL_RULES.map((q) => q.id)).size, OFFICIAL_RULES.length, 'ids oficiales únicos');
for (const q of OFFICIAL_RULES) assert.ok(q.ok.length && q.ok.every((i) => i >= 0 && i < q.opts.length), `clave ${q.id}`);
assert.deepEqual(OFFICIAL_RULES.find((q) => q.id === 'I.45')?.ok, [0, 2, 4, 6], 'I.45 = a, c, e y g');
assert.deepEqual(OFFICIAL_RULES.find((q) => q.id === 'PBN.1')?.ok, [0, 3], 'PBN.1 = a y d');
// Plan de bandas oficial: tramos ordenados y Novicio fuera de 30, 17 y 12 m.
for (const b of OFFICIAL_BAND_PLAN) assert.ok(b.endMHz > b.startMHz && b.rows.length, `plan ${b.name}`);
for (const n of ['30 m', '17 m', '12 m']) assert.ok(OFFICIAL_BAND_PLAN.filter((b) => b.name === n).every((b) => b.rows.every((r) => !r.cats.includes('N'))), `Novicio sin ${n}`);
assert.ok(OFFICIAL_BAND_PLAN.find((b) => b.name === '2 m')?.rows.some((r) => r.cats.includes('N')), 'Novicio en 2 m');
for (const q of EXAM_QUESTIONS) {
  const opts = q.options;
  assert.ok(q.q.trim() && opts.every((o) => o.trim()), `vacío ${q.key}`);
  // El banco oficial repite una opción en VII.5: lo dejamos literal.
  if (q.key !== 'rVII.5') assert.equal(new Set(opts).size, opts.length, `opciones repetidas ${q.key}`);
  assert.ok(opts.length >= 2 && q.correct.length >= 1, `opciones ${q.key}`);
}
assert.equal(new Set(EXAM_QUESTIONS.map((q) => q.key)).size, EXAM_QUESTIONS.length, 'keys únicas');
for (const pool of ['A', 'B', 'C', 'D', 'repaso'] as const) assert.ok(questionsFor(pool).length > 0, `pool ${pool}`);
let seed = 1;
const mock = buildMock(() => ((seed = (seed * 16807) % 2147483647) / 2147483647));
assert.equal(mock.length, MOCK_LAYOUT.tecnica + MOCK_LAYOUT.reglamento, 'largo simulacro');
assert.equal(new Set(mock.map((q) => q.key)).size, mock.length, 'simulacro sin repetidas');

// Cada punto del programa oficial apunta a secciones que existen.
for (const it of PROGRAM.flatMap((g) => g.items)) {
  for (const [href] of it.where) {
    const [slug, id] = href.split('#');
    assert.ok(CHAPTERS.find((c) => c.slug === slug)?.sections.some((s) => s.id === id), `programa ${it.code} → ${href}`);
  }
}

// CHIRP builder para Baofeng UV-5R (RX-only y subtonos CTCSS walkie-talkie).
assert.equal(CTCSS_SUBCHANNELS.length, 38, '38 subcanales CTCSS estándar');
assert.equal(CTCSS_SUBCHANNELS.find((s) => s.code === 12)?.hz, 100.0, 'Subcanal 12 = 100.0 Hz');
assert.equal(sanitizeUv5rName('Repetidora Córdoba 1'), 'REPETID', 'LCD UV-5R máx 7 caracteres ASCII');
const chirpCsv = buildChirpCsv(PRESET_CHIRP_CHANNELS, { forceRxOnly: true, walkieToneHz: 100.0, includeToneOnRx: false });
const chirpLines = chirpCsv.split('\n');
assert.equal(chirpLines[0], CHIRP_CSV_HEADER, 'cabecera oficial CHIRP de 18 columnas');
assert.equal(chirpLines.length, PRESET_CHIRP_CHANNELS.length + 1, 'una fila por memoria CHIRP');
for (const line of chirpLines.slice(1)) {
  const cols = line.split(',');
  assert.equal(cols.length, 18, '18 columnas CHIRP por fila');
  assert.equal(cols[3], 'off', 'forceRxOnly fuerza Duplex = off en todas las memorias');
}
const frsLine = chirpLines.find((l) => l.includes('FRS C01'))?.split(',');
assert.ok(frsLine, 'canal FRS C01 presente');
assert.equal(frsLine[5], 'Tone', 'subtono CTCSS en TX para abrir squelch de walkie-talkie');
assert.equal(frsLine[6], '100.0', 'frecuencia CTCSS 100.0 Hz en columna rToneFreq');
assert.equal(frsLine[10], 'NFM', 'walkie-talkies UHF operan en FM Narrow (12,5 kHz)');

// Física térmica de ruido, SNR por modo, Shannon-Hartley y rango dinámico SDR.
near(thermalNoiseFloorDbm(2400, 0), -140.175, 0.01, 'piso de ruido térmico kTB en 2400 Hz a 290 K');
near(bandwidthAdvantageVsSsbDb(150), 12.041, 0.01, 'CW 150 Hz gana +12,04 dB de piso de ruido frente a SSB 2400 Hz');
near(bandwidthAdvantageVsSsbDb(50), 16.812, 0.01, 'FT8 50 Hz gana +16,81 dB de piso de ruido frente a SSB 2400 Hz');
assert.ok(modeSnrDb(-130, 150, 5) > modeSnrDb(-130, 2400, 5), 'a igual señal en antena, CW tiene mayor SNR que SSB');
near(shannonCapacityBps(2400, 0), 2400, 1e-6, 'con SNR = 0 dB (S/N = 1), capacidad de Shannon C = B');
near(sdrAdcDynamicRangeDb(8), 49.92, 0.01, 'RTL-SDR 8 bits DR ≈ 49,92 dB');
near(sdrDecimationGainDb(2.4e6, 2400), 30, 0.01, 'diezmado I/Q de 2,4 MS/s a 2,4 kHz suma +30 dB de ganancia de procesado');
near(sdrEffectiveDynamicRangeDb(8, 2.4e6, 2400), 79.92, 0.01, 'DR efectivo RTL-SDR 8b en 2,4 kHz ≈ 79,92 dB');

// Simulador físico de Multímetro Digital (DMM): bornes, impedancias, fusibles y punta de RF.
const dmmOkV = simulateMultimeter({
  scenarioId: 'psu-transceiver',
  mode: 'dcv',
  redJack: 'v-ohm',
  placement: 'parallel',
  circuitPowered: true,
});
assert.equal(dmmOkV.displayMain, '13,80');
assert.equal(dmmOkV.status, 'ok');
assert.equal(dmmOkV.fuseBlown, false);

const dmmShort = simulateMultimeter({
  scenarioId: 'psu-transceiver',
  mode: 'dcv',
  redJack: 'ma',
  placement: 'parallel',
  circuitPowered: true,
});
assert.equal(dmmShort.status, 'danger', 'punta roja en borne mA puesta en paralelo provoca cortocircuito');
assert.equal(dmmShort.fuseBlown, true);

const dmm10a = simulateMultimeter({
  scenarioId: 'psu-transceiver',
  mode: '10a',
  redJack: '10a',
  placement: 'series',
  circuitPowered: true,
});
assert.equal(dmm10a.displayMain, '1,50', 'medición de 1,5 A en serie por shunt de 0,01 Ω');
assert.equal(dmm10a.status, 'ok');

const dmmHighZ = simulateMultimeter({
  scenarioId: 'high-z-divider',
  mode: 'dcv',
  redJack: 'v-ohm',
  placement: 'parallel',
  circuitPowered: true,
});
assert.equal(dmmHighZ.displayMain, '4,00', 'divisor 10 MΩ / 10 MΩ cargado con R_in = 10 MΩ cae de 6 V a 4 V');
const highZ = (mode: 'dcv' | 'ohm' | 'ma', redJack: 'v-ohm' | 'ma', placement: 'parallel' | 'series', circuitPowered: boolean) =>
  simulateMultimeter({ scenarioId: 'high-z-divider', mode, redJack, placement, circuitPowered });
assert.doesNotMatch(highZ('dcv', 'v-ohm', 'series', true).physicalExplanation, /transceptor|13,8/, 'el divisor no reutiliza textos de la fuente de 13,8 V');
assert.equal(highZ('ohm', 'v-ohm', 'parallel', false).displayMain, '5,00', 'R2 en circuito: el óhmetro ve R2 ∥ R1');
assert.equal(highZ('ohm', 'v-ohm', 'series', false).displayMain, '10,00', 'R2 con una pata levantada: 10 MΩ');
assert.equal(highZ('ma', 'ma', 'series', true).displayMain, '0,60', 'corriente del divisor 12 V / 20 MΩ');
assert.equal(highZ('ma', 'ma', 'parallel', true).displayMain, '1,20', 'amperímetro sobre R2: 12 V / 10 MΩ');
assert.equal(highZ('ma', 'ma', 'parallel', true).fuseBlown, false, 'R1 limita la corriente: no se funde el fusible');

const dmmRf = simulateMultimeter({
  scenarioId: 'rf-dummy-load',
  mode: 'dcv',
  redJack: 'v-ohm',
  placement: 'parallel',
  circuitPowered: true,
});
assert.equal(dmmRf.displayMain, '22,11', '5 W en 50 Ω → V_p = 22,36 V − 0,25 V Schottky = 22,11 V DC');

// Simuladores de Osciloscopio (DSO), Medidor de ROE + Carga 50 Ω y NanoVNA.
const scopeAc = simulateOscilloscope({
  signalId: 'psu-ripple',
  coupling: 'ac',
  probeRatio: '10x',
  compensation: 'calibrated',
  groundClip: 'circuit-gnd',
  triggerLocked: true,
});
assert.equal(scopeAc.status, 'ok');
assert.ok(scopeAc.vppText.includes('0,60 Vpp'), 'acoplamiento AC muestra los 0,60 Vpp de ripple centrados');

const scopeShortPe = simulateOscilloscope({
  signalId: 'psu-ripple',
  coupling: 'ac',
  probeRatio: '10x',
  compensation: 'calibrated',
  groundClip: 'hot-node',
  triggerLocked: true,
});
assert.equal(scopeShortPe.status, 'danger', 'cocodrilo BNC a nodo vivo provoca corto a tierra PE');

const swrDummy = simulateSwrMeter({ termination: 'dummy-50-tx', txMode: 'fm-cw', txPowerW: 5 });
assert.equal(swrDummy.swrText, '1,00 : 1');
assert.equal(swrDummy.pRefW, 0);

const swrDetuned = simulateSwrMeter({ termination: 'detuned-antenna', txMode: 'fm-cw', txPowerW: 5 });
assert.equal(swrDetuned.swrText, '3,00 : 1');
near(swrDetuned.pRefW, 1.25, 0.01, 'con ROE 3:1 (|Γ|=0,5) se refleja el 25 % de 5 W = 1,25 W');

const vnaLong = simulateNanoVna({ calibratedSolt: true, elementLengthCm: 52.0 });
assert.ok(vnaLong.resonantFreqMHz < 145.0, 'varilla más larga resuena por debajo de 145 MHz');
assert.ok(vnaLong.impedanceAt145Text.includes('+ j'), 'antena larga presenta reactancia inductiva +jX_L en 145 MHz');

const vnaResonant = simulateNanoVna({ calibratedSolt: true, elementLengthCm: 49.0 });
assert.equal(vnaResonant.resonantFreqMHz, 145.0);
assert.equal(vnaResonant.status, 'ok');

console.log(`All radio self-tests passed (${QUIZ.length} propias, ${BANK_TECNICA.length} técnicas, ${OFFICIAL_RULES.length} reglamento oficial)`);
