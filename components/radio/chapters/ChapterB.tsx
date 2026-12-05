import { useTranslations } from 'next-intl';
import { Section } from '../ui/Prose';
import { Def, Defs, Eq, Example, Fig, Key, Sim, Table } from '../ui/Teach';
import { SpectrumAmSsb, BlockChain } from '../diagrams/more';

/** Bloque B, primera parte: modulación, modos digitales y receptor. */
export function ChapterB() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="modulacion" kicker="B.1" title={t('b.modulacion.1')}>
        <Defs>
          <Def term={t('b.modulacion.101')}>{t('b.modulacion.2')}</Def>
          <Def term={t('b.modulacion.102')}>{t('b.modulacion.3')}</Def>
          <Def term={t('b.modulacion.4')}>{t('b.modulacion.5')}</Def>
          <Def term={t('b.modulacion.6')} symbol="BW" unit="Hz">{t('b.modulacion.7')}</Def>
        </Defs>
        <Table
          head={['Modo', t('b.modulacion.8'), t('b.modulacion.9')]}
          rows={[
            ['CW', t('b.modulacion.10'), '≈ 150 Hz'],
            ['AM', t('b.modulacion.11'), t('b.modulacion.12')],
            ['SSB (BLU)', t('b.modulacion.13'), t('b.modulacion.14')],
            ['FM', t('b.modulacion.15'), '≈ 2·(Δf + fm) ≈ 16 kHz'],
          ]}
        />
        <Fig caption={t('b.modulacion.16')}>
          <SpectrumAmSsb />
        </Fig>
        <Eq vars={[['BW', t('b.modulacion.17')], ['Δf', t('b.modulacion.18')], ['fm', t('b.modulacion.19')]]}>{t('b.modulacion.20')}</Eq>
        <Example title={t('b.modulacion.21')} steps={['BW ≈ 2 · (5 + 3) kHz']} result="BW ≈ 16 kHz." />
        <Key>
          <ul>
            <li>{t('b.modulacion.22')}</li>
            <li>{t('b.modulacion.23')}</li>
          </ul>
        </Key>
        <Sim name="modulation" label={t('b.modulacion.24')} />
      </Section>

      <Section id="digitales" kicker="B.2" title={t('b.digitales.1')}>
        <Defs>
          <Def term="FSK">{t('b.digitales.2')}</Def>
          <Def term="PSK / QAM">{t('b.digitales.3')}</Def>
          <Def term="DSP">{t('b.digitales.4')}</Def>
          <Def term={t('b.digitales.101')}>{t('b.digitales.5')}</Def>
          <Def term={t('b.digitales.6')}>{t('b.digitales.7')}</Def>
          <Def term={t('b.digitales.102')}>{t('b.digitales.8')}</Def>
          <Def term={t('b.digitales.150')}>{t('b.digitales.9')}</Def>
        </Defs>
        <Table
          head={[t('b.digitales.103'), 'Uso']}
          rows={[
            ['RTTY', t('b.digitales.10')], ['PACKET', t('b.digitales.11')],
            ['APRS', t('b.digitales.12')], ['SSTV', t('b.digitales.13')],
            ['FT8 / JT65', t('b.digitales.14')], ['DV', t('b.digitales.15')],
          ]}
          cite={t('b.digitales.104')}
        />
        <Eq vars={[['C', t('b.digitales.16')], ['B', t('b.digitales.17')], ['S/N', t('b.digitales.18')]]}>{t('b.digitales.105')}</Eq>
        <Key><p>{t('b.digitales.19')}</p></Key>
        <Sim name="sdr" label={t('b.digitales.20')} />
      </Section>

      <Section id="receptor" kicker="B.3" title={t('b.receptor.1')}>
        <Fig caption={t('b.receptor.2')}>
          <BlockChain label={t('b.receptor.3')} blocks={[t('b.receptor.160'), t('b.receptor.161'), t('b.receptor.162'), t('b.receptor.163'), t('b.receptor.164')]} />
        </Fig>
        <Defs>
          <Def term={t('b.receptor.101')}>{t('b.receptor.4')}</Def>
          <Def term={t('b.receptor.5')}>{t('b.receptor.6')}</Def>
          <Def term={t('b.receptor.7')}>{t('b.receptor.8')}</Def>
          <Def term={t('b.receptor.102')}>{t('b.receptor.9')}</Def>
          <Def term={t('b.receptor.103')}>{t('b.receptor.10')}</Def>
          <Def term={t('b.receptor.104')}>{t('b.receptor.11')}</Def>
        </Defs>
        <Example
          title={t('b.receptor.12')}
          steps={[t('b.receptor.13'), t('b.receptor.14')]}
          result={t('b.receptor.15')}
        />
        <Sim name="receiver" label={t('b.receptor.16')} />
      </Section>
    </>
  );
}
