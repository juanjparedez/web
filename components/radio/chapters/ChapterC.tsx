import { useTranslations } from 'next-intl';
import { Section } from '../ui/Prose';
import { Def, Defs, Eq, Example, Fig, Key, Sim } from '../ui/Teach';
import { Reflection, DipolePattern } from '../diagrams/more';

/** Bloque C, primera parte: ondas, líneas de transmisión, ROE, adaptación y antenas. */
export function ChapterC() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="ondas" kicker="C.1" title={t('c.ondas.1')}>
        <Defs>
          <Def term={t('c.ondas.2')} symbol="E" unit="V/m">{t('c.ondas.3')}</Def>
          <Def term={t('c.ondas.4')} symbol="H" unit="A/m">{t('c.ondas.5')}</Def>
          <Def term={t('c.ondas.6')}>{t('c.ondas.7')}</Def>
          <Def term={t('c.ondas.101')}>{t('c.ondas.8')}</Def>
        </Defs>
      </Section>

      <Section id="coaxil" kicker="C.2" title={t('c.coaxil.1')}>
        <Defs>
          <Def term={t('c.coaxil.2')} symbol="Z₀" unit="Ω">{t('c.coaxil.3')}</Def>
          <Def term={t('c.coaxil.4')}>{t('c.coaxil.5')}</Def>
          <Def term={t('c.coaxil.6')}>{t('c.coaxil.7')}</Def>
          <Def term={t('c.coaxil.8')}>{t('c.coaxil.9')}</Def>
          <Def term={t('c.coaxil.101')} unit="dB">{t('c.coaxil.10')}</Def>
        </Defs>
        <Key>
          <ul>
            <li>{t('c.coaxil.11')}</li>
            <li>{t('c.coaxil.102')}</li>
          </ul>
        </Key>
        <Sim name="coax" label={t('c.coaxil.12')} />
      </Section>

      <Section id="roe" kicker="C.3" title={t('c.roe.1')}>
        <Fig caption={t('c.roe.2')}>
          <Reflection />
        </Fig>
        <Defs>
          <Def term={t('c.roe.3')} symbol="Γ">{t('c.roe.4')}</Def>
          <Def term="ROE (SWR)">{t('c.roe.5')}</Def>
        </Defs>
        <Eq vars={[['Γ', t('c.roe.6')], ['Z', t('c.roe.7')], ['Z₀', t('c.roe.8')]]}
          lines={['Γ = (Z − Z₀) / (Z + Z₀)', 'ROE = (1 + |Γ|) / (1 − |Γ|)']} />
        <Example
          title={t('c.roe.9')}
          steps={[t('c.roe.10'), t('c.roe.11')]}
          result={t('c.roe.12')}
        />
        <Sim name="swr" label={t('c.roe.13')} />
      </Section>

      <Section id="adaptacion" kicker="C.4" title={t('c.adaptacion.1')}>
        <Defs>
          <Def term="Balun">{t('c.adaptacion.2')}</Def>
          <Def term={t('c.adaptacion.3')}>{t('c.adaptacion.4')}</Def>
        </Defs>
      </Section>

      <Section id="antenas" kicker="C.5" title={t('c.antenas.101')}>
        <Fig caption={t('c.antenas.1')}>
          <DipolePattern />
        </Fig>
        <Defs>
          <Def term={t('c.antenas.102')} unit="dBi / dBd">{t('c.antenas.2')}</Def>
          <Def term={t('c.antenas.103')}>{t('c.antenas.3')}</Def>
          <Def term={t('c.antenas.4')}>{t('c.antenas.5')}</Def>
          <Def term={t('c.antenas.104')}>{t('c.antenas.6')}</Def>
          <Def term={t('c.antenas.150')} unit="W">{t('c.antenas.7')}</Def>
        </Defs>
        <Eq vars={[['L', t('c.antenas.8')], ['f', t('c.antenas.9')], ['0,95', t('c.antenas.10')]]}
          lines={[t('c.antenas.11'), t('c.antenas.12')]} />
        <Example title={t('c.antenas.13')} steps={[t('c.antenas.14'), t('c.antenas.15')]} result={t('c.antenas.16')} />
        <Key>
          <ul>
            <li>{t('c.antenas.17')}</li>
            <li>{t('c.antenas.18')}</li>
          </ul>
        </Key>
        <Sim name="antenna" label={t('c.antenas.19')} />
      </Section>
    </>
  );
}
