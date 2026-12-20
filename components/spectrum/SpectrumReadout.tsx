import { transmittance } from '@/lib/spectrum/atmosphere';
import { bandAt, subBandAt } from '@/lib/spectrum/bands';
import { cssColor, spectralLinear, toSrgb, type Rgb } from '@/lib/spectrum/color';
import { duration, length, sci, si } from '@/lib/spectrum/format';
import { closestScale, LANDMARKS } from '@/lib/spectrum/landmarks';
import { ionizingThresholdEv, photonEnergyEv, photonEnergyJ, wavelength, wienTemperature } from '@/lib/spectrum/physics';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

function energyText(ev: number) {
  return ev >= 1e-3 && ev < 1e15 ? si(ev, 'eV') : `${sci(ev)} eV`;
}

function swatch(logF: number): string {
  const band = bandAt(logF);
  if (band.id === 'visible') return cssColor(toSrgb(spectralLinear(1e9 * wavelength(10 ** logF)), 0.95));
  return cssColor(band.tint as Rgb);
}

function Cell({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={styles.cell}>
      <dt>{label}</dt>
      <dd>{value}{hint && <small>{hint}</small>}</dd>
    </div>
  );
}

/** Everything physics says about the selected frequency. */
export function SpectrumReadout({ logF }: { logF: number }) {
  const { t: tx, subBand, order, atmosphere, kelvin: kelvinBase } = useSpectrumText();
  const kelvin = (k: number) => (k >= 10 && k < 1e7 ? kelvinBase(k) : `${sci(k)} K`);
  const f = 10 ** logF;
  const lambda = wavelength(f);
  const ev = photonEnergyEv(f);
  const band = bandAt(logF);
  const subRaw = subBandAt(logF);
  const sub = subRaw ? subBand(subRaw) : null;
  const t = transmittance(logF);
  const ionizing = ev >= ionizingThresholdEv;
  const near = LANDMARKS.find((l) => Math.abs(l.logF - logF) < 0.04);
  const scale = closestScale(lambda);
  return (
    <section className={styles.readout} data-testid="spectrum-readout" data-band={band.id} aria-live="polite">
      <header className={styles.readoutHead}>
        <span className={styles.swatch} style={{ background: swatch(logF) }} />
        <div>
          <h3>{tx(`bands.${band.id}.name`)}{sub && <small> · {sub}</small>}</h3>
          <span className={styles.badge} data-ionizing={ionizing}>{ionizing ? tx('ui.ionizing') : tx('ui.nonIonizing')}</span>
        </div>
      </header>
      <dl className={styles.cells}>
        <Cell label={tx('ui.axisFrequency')} value={si(f, 'Hz')} />
        <Cell label={tx('ui.axisWavelength')} value={length(lambda)} hint={order(scale.name)} />
        <Cell label={tx('ui.axisEnergy')} value={energyText(ev)} hint={`${sci(photonEnergyJ(f))} J`} />
        <Cell label={tx('ui.period')} value={duration(1 / f)} />
        <Cell label={tx('ui.photonsPerSecond')} value={sci(1 / photonEnergyJ(f))} />
        <Cell label={tx('ui.blackbodyHere')} value={kelvin(wienTemperature(lambda))} hint={tx('ui.wienLaw')} />
      </dl>
      {near && <p className={styles.landmarkNote}><strong>{tx(`landmarks.${near.id}.label`)}.</strong> {tx(`landmarks.${near.id}.note`)}</p>}
      <p><strong>{tx('ui.withMatter')}</strong> {tx(`bands.${band.id}.matter`)}</p>
      <p><strong>{tx('ui.whereFrom')}</strong> {tx(`bands.${band.id}.sources`)}</p>
      <p className={styles.atm}>
        <span className={styles.meter}><span style={{ width: `${Math.round(t * 100)}%` }} /></span>
        <span><strong>{tx('ui.atmosphereLabel', { pct: Math.round(t * 100) })}</strong> {atmosphere(logF, t)}</span>
      </p>
    </section>
  );
}
