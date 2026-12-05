import { useTranslations } from 'next-intl';
import { Section } from '../ui/Prose';
import { Def, Defs, Eq, Example, Fig, Key, Sim, Table } from '../ui/Teach';
import { BankList } from '../BankList';
import { Skywave, Horizon } from '../diagrams/more';

/** Bloque C, segunda parte: propagación, enlaces, seguridad e interferencias. */
export function ChapterC2() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="ionosfera" kicker="C.6" title={t('c2.ionosfera.1')}>
        <Defs>
          <Def term={t('c2.ionosfera.2')}>{t('c2.ionosfera.3')}</Def>
          <Def term={t('c2.ionosfera.4')}>{t('c2.ionosfera.5')}</Def>
          <Def term="MUF">{t('c2.ionosfera.6')}</Def>
          <Def term={t('c2.ionosfera.7')}>{t('c2.ionosfera.8')}</Def>
          <Def term={t('c2.ionosfera.9')}>{t('c2.ionosfera.10')}</Def>
        </Defs>
        <Fig caption={t('c2.ionosfera.11')}>
          <Skywave />
        </Fig>
        <Table
          head={['Capa', t('c2.ionosfera.101'), t('c2.ionosfera.102')]}
          rows={[
            ['D', '60–90 km', t('c2.ionosfera.12')],
            ['E', '90–130 km', t('c2.ionosfera.13')],
            ['F1 / F2', '150–400 km', t('c2.ionosfera.14')],
          ]}
        />
        <Key><p>{t('c2.ionosfera.15')}</p></Key>
        <Sim name="ionosphere" label={t('c2.ionosfera.16')} />
      </Section>

      <Section id="alcance" kicker="C.7" title={t('c2.alcance.1')}>
        <Defs>
          <Def term={t('c2.alcance.2')}>{t('c2.alcance.3')}</Def>
          <Def term={t('c2.alcance.4')}>{t('c2.alcance.5')}</Def>
          <Def term={t('c2.alcance.101')}>{t('c2.alcance.6')}</Def>
          <Def term={t('c2.alcance.102')}>{t('c2.alcance.7')}</Def>
        </Defs>
        <Fig caption={t('c2.alcance.8')}>
          <Horizon />
        </Fig>
        <Eq vars={[['FSPL', t('c2.alcance.9')], ['d', t('c2.alcance.10')], ['f', t('c2.alcance.11')]]}>{t('c2.alcance.12')}</Eq>
        <Example
          title={t('c2.alcance.13')}
          steps={[t('c2.alcance.14'), t('c2.alcance.15'), t('c2.alcance.16')]}
          result={t('c2.alcance.17')}
        />
        <Key><p>{t('c2.alcance.18')}</p></Key>
        <Sim name="link" label={t('c2.alcance.19')} />
      </Section>

      <Section id="seguridad" kicker="C.8" title={t('c2.seguridad.101')}>
        <Defs>
          <Def term={t('c2.seguridad.1')}>{t('c2.seguridad.2')}</Def>
          <Def term={t('c2.seguridad.102')}>{t('c2.seguridad.3')}</Def>
          <Def term={t('c2.seguridad.103')}>{t('c2.seguridad.4')}</Def>
          <Def term={t('c2.seguridad.5')}>{t('c2.seguridad.6')}</Def>
        </Defs>
        <Key>
          <ul>
            <li>{t('c2.seguridad.7')}</li>
            <li>{t('c2.seguridad.8')}</li>
          </ul>
        </Key>
      </Section>

      <Section id="interferencias" kicker="C.9" title={t('c2.interferencias.1')}>
        <Defs>
          <Def term={t('c2.interferencias.2')}>{t('c2.interferencias.3')}</Def>
          <Def term={t('c2.interferencias.101')}>{t('c2.interferencias.4')}</Def>
          <Def term={t('c2.interferencias.5')}>{t('c2.interferencias.6')}</Def>
        </Defs>
        <Table
          head={[t('c2.interferencias.102'), t('c2.interferencias.7')]}
          rows={[
            [t('c2.interferencias.103'), t('c2.interferencias.8')],
            [t('c2.interferencias.104'), t('c2.interferencias.9')],
            [t('c2.interferencias.105'), t('c2.interferencias.10')],
          ]}
          cite={t('c2.interferencias.106')}
        />
      </Section>

      <Section id="banco" kicker={t('exam')} title={t('c2.banco.1')}>
        <BankList pool="C" />
      </Section>
    </>
  );
}
