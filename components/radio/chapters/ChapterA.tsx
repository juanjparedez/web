import { useTranslations } from 'next-intl';
import { Section } from '../ui/Prose';
import { Def, Defs, Eq, Example, Fig, Key, Sim, Table } from '../ui/Teach';
import { OhmCircuit, SineAnatomy, Wavelength, ReactanceVsFrequency, ResonanceCurve } from '../diagrams/basics';

export function ChapterA() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="ohm" kicker="A.1" title={t('a.ohm.1')}>
        <Defs>
          <Def term={t('a.ohm.101')} symbol="V" unit={t('a.ohm.2')}>{t('a.ohm.3')}</Def>
          <Def term={t('a.ohm.102')} symbol="I" unit={t('a.ohm.4')}>{t('a.ohm.5')}</Def>
          <Def term={t('a.ohm.103')} symbol="R" unit={t('a.ohm.104')}>{t('a.ohm.6')}</Def>
          <Def term={t('a.ohm.105')} symbol="P" unit={t('a.ohm.7')}>{t('a.ohm.8')}</Def>
        </Defs>
        <Fig caption={t('a.ohm.9')}>
          <OhmCircuit />
        </Fig>
        <Eq vars={[['V', t('a.ohm.10')], ['I', t('a.ohm.11')], ['R', t('a.ohm.12')], ['P', t('a.ohm.13')]]}
          lines={['V = I · R', 'P = V · I = I²·R = V²/R']} />
        <Example
          title={t('a.ohm.14')}
          steps={[t('a.ohm.15'), t('a.ohm.16')]}
          result={t('a.ohm.17')}
        />
        <Key>
          <ul>
            <li>{t('a.ohm.18')}</li>
            <li>{t('a.ohm.19')}</li>
            <li>{t('a.ohm.20')}</li>
          </ul>
        </Key>
        <Defs>
          <Def term={t('a.ohm.21')}>{t('a.ohm.22')}</Def>
          <Def term={t('a.ohm.23')}>{t('a.ohm.24')}</Def>
          <Def term={t('a.ohm.106')} symbol="E" unit={t('a.ohm.25')}>{t('a.ohm.26')}</Def>
        </Defs>
        <Sim name="ohm" label={t('a.ohm.107')} />
      </Section>

      <Section id="alterna" kicker="A.2" title={t('a.alterna.1')}>
        <Defs>
          <Def term={t('a.alterna.2')} >{t('a.alterna.3')}</Def>
          <Def term={t('a.alterna.4')}>{t('a.alterna.5')}</Def>
          <Def term={t('a.alterna.101')} symbol="f" unit={t('a.alterna.6')}>{t('a.alterna.7')}</Def>
          <Def term={t('a.alterna.102')} symbol="T" unit={t('a.alterna.8')}>{t('a.alterna.9')}</Def>
        </Defs>
        <Fig caption={t('a.alterna.10')}>
          <SineAnatomy />
        </Fig>
        <Eq vars={[['Vpp', '= 2 · Vp'], ['Vrms', t('a.alterna.11')], ['T', '= 1 / f']]}>{t('a.alterna.12')}</Eq>
        <Example
          title={t('a.alterna.13')}
          steps={[t('a.alterna.14'), t('a.alterna.15')]}
          result="Vp = 311 V; Vpp = 622 V."
        />
        <Def term={t('a.alterna.16')} symbol="λ" unit={t('a.alterna.17')}>{t('a.alterna.18')}</Def>
        <Fig caption={t('a.alterna.19')}>
          <Wavelength />
        </Fig>
        <Eq vars={[['λ', t('a.alterna.20')], ['c', t('a.alterna.21')], ['f', t('a.alterna.22')]]}
          lines={['λ = c / f', 'λ (m) = 300 / f (MHz)']} />
        <Example title={t('a.alterna.23')} steps={[t('a.alterna.24')]} result={t('a.alterna.25')} />
        <Table
          head={[t('a.alterna.103'), t('a.alterna.104'), t('a.alterna.26')]}
          rows={[
            ['LF', '30–300 kHz', '10–1 km'], ['MF', '300 kHz–3 MHz', '1 km–100 m'], ['HF', '3–30 MHz', '100–10 m'],
            ['VHF', '30–300 MHz', '10–1 m'], ['UHF', '300 MHz–3 GHz', '1 m–10 cm'], ['SHF', '3–30 GHz', '10–1 cm'],
          ]}
          cite={t('a.alterna.27')}
        />
        <Sim name="wave" label={t('a.alterna.28')} />
      </Section>

      <Section id="reactancia" kicker="A.3" title={t('a.reactancia.1')}>
        <Defs>
          <Def term={t('a.reactancia.101')} symbol="L" unit={t('a.reactancia.2')}>{t('a.reactancia.3')}</Def>
          <Def term={t('a.reactancia.102')} symbol="C" unit={t('a.reactancia.4')}>{t('a.reactancia.5')}</Def>
          <Def term={t('a.reactancia.103')} symbol="X" unit={t('a.reactancia.104')}>{t('a.reactancia.6')}</Def>
          <Def term={t('a.reactancia.105')} symbol="Z" unit={t('a.reactancia.106')}>{t('a.reactancia.7')}</Def>
        </Defs>
        <Fig caption={t('a.reactancia.8')}>
          <ReactanceVsFrequency />
        </Fig>
        <Eq vars={[['XL', t('a.reactancia.9')], ['XC', t('a.reactancia.10')], ['f', t('a.reactancia.11')], ['L', t('a.reactancia.12')], ['C', t('a.reactancia.13')]]}
          lines={['XL = 2π·f·L', 'XC = 1 / (2π·f·C)']} />
        <Key>
          <ul>
            <li>{t('a.reactancia.14')}</li>
            <li>{t('a.reactancia.15')}</li>
            <li>{t('a.reactancia.16')}</li>
          </ul>
        </Key>
        <Sim name="reactance" label={t('a.reactancia.17')} />
      </Section>

      <Section id="resonancia" kicker="A.4" title={t('a.resonancia.1')}>
        <Defs>
          <Def term={t('a.resonancia.2')} symbol="f₀" unit="Hz">{t('a.resonancia.3')}</Def>
          <Def term={t('a.resonancia.4')} symbol="Q">{t('a.resonancia.5')}</Def>
          <Def term={t('a.resonancia.6')} symbol="BW" unit="Hz">{t('a.resonancia.7')}</Def>
        </Defs>
        <Fig caption={t('a.resonancia.8')}>
          <ResonanceCurve />
        </Fig>
        <Eq vars={[['f₀', t('a.resonancia.9')], ['L', t('a.resonancia.10')], ['C', t('a.resonancia.11')], ['Q', t('a.resonancia.12')]]}
          lines={['f₀ = 1 / (2π·√(L·C))', 'BW = f₀ / Q']} />
        <Example
          title={t('a.resonancia.13')}
          steps={['BW = f₀ / Q = 7 000 000 / 100']}
          result="BW = 70 kHz."
        />
        <Key>
          <ul>
            <li>{t('a.resonancia.14')}</li>
            <li>{t('a.resonancia.15')}</li>
            <li>{t('a.resonancia.16')}</li>
          </ul>
        </Key>
        <Sim name="resonance" label={t('a.resonancia.17')} />
      </Section>
    </>
  );
}
