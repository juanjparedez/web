import { useTranslations } from 'next-intl';
import { rich } from './rich';
import { Section, Prose } from '../ui/Prose';
import { Def, Defs, Key, Table, Sim } from '../ui/Teach';
import { BankList } from '../BankList';
import { BandPlanTable } from '../BandPlanTable';
import { OFFICIAL_FILES } from '@/lib/radio/sources';

/** Bloque D, segunda parte: plan de bandas, ética, códigos, infracciones, banco y fuentes. */
export function ChapterD2() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="bandas" kicker="D.5" title={t('d2.bandas.1')}>
        <Defs>
          <Def term={t('d2.bandas.2')}>{t('d2.bandas.3')}</Def>
          <Def term={t('d2.bandas.4')}>{t.rich('d2.bandas.5', rich)}</Def>
          <Def term={t('d2.bandas.6')}>{t('d2.bandas.7')}</Def>
        </Defs>
        <Table
          head={[t('d2.bandas.101'), 'Modo', 'Tipo']}
          rows={[
            ['A1A', 'CW', t('d2.bandas.8')], ['A3E', 'AM', t('d2.bandas.9')],
            ['J3E', 'SSB', t('d2.bandas.10')], ['F3E', 'FM', t('d2.bandas.11')],
            ['F1B', 'RTTY', t('d2.bandas.12')], ['F2D / J2D', 'PACKET, APRS', t('d2.bandas.13')],
            ['F3F', 'SSTV', t('d2.bandas.14')], ['A3F', 'ATV', t('d2.bandas.15')],
            ['A3C', 'FAX', t('d2.bandas.102')], ['F1E / G1E', 'DV', t('d2.bandas.16')],
          ]}
          cite={t('d2.bandas.17')}
        />
        <Key>
          <ul>
            <li>{t.rich('d2.bandas.18', rich)}</li>
            <li>{t.rich('d2.bandas.19', rich)}</li>
            <li>{t.rich('d2.bandas.20', rich)}</li>
            <li>{t.rich('d2.bandas.21', rich)}</li>
            <li>{t.rich('d2.bandas.22', rich)}</li>
            <li>{t.rich('d2.bandas.150', { ...rich, link: (c) => <a href="tutoriales">{c}</a> })}</li>
          </ul>
        </Key>
        <BandPlanTable />
        <Sim name="bands" label={t('d2.bandas.24')} />
      </Section>

      <Section id="etica" kicker="D.6" title={t('d2.etica.1')}>
        <Prose>
          <p>{t.rich('d2.etica.2', rich)}</p>
        </Prose>
        <Key>
          <ul>
            <li>{t('d2.etica.3')}</li>
            <li>{t.rich('d2.etica.4', rich)}</li>
            <li>{t.rich('d2.etica.5', rich)}</li>
            <li>{t.rich('d2.etica.6', rich)}</li>
            <li>{t.rich('d2.etica.7', rich)}</li>
          </ul>
        </Key>
      </Section>

      <Section id="lenguaje" kicker="D.7" title={t('d2.lenguaje.1')}>
        <Defs>
          <Def term={t('d2.lenguaje.2')}>{t('d2.lenguaje.3')}</Def>
          <Def term={t('d2.lenguaje.101')}>{t('d2.lenguaje.4')}</Def>
          <Def term="RST">{t('d2.lenguaje.5')}</Def>
          <Def term={t('d2.lenguaje.6')}>{t('d2.lenguaje.7')}</Def>
        </Defs>
        <Sim name="cards" label={t('d2.lenguaje.8')} />
      </Section>

      <Section id="infracciones" kicker="D.8" title={t('d2.infracciones.1')}>
        <Table
          head={['Tipo', t('d2.infracciones.101')]}
          rows={[
            [t('d2.infracciones.102'), t('d2.infracciones.2')],
            [t('d2.infracciones.3'), t('d2.infracciones.4')],
            [t('d2.infracciones.103'), t('d2.infracciones.5')],
            [t('d2.infracciones.104'), t('d2.infracciones.6')],
            [t('d2.infracciones.105'), t('d2.infracciones.7')],
          ]}
          cite={t('d2.infracciones.106')}
        />
        <Key><p>{t.rich('d2.infracciones.8', rich)}</p></Key>
      </Section>

      <Section id="banco" kicker={t('exam')} title={t('d2.banco.1')}>
        <BankList pool="D" />
      </Section>

      <Section id="fuentes" kicker="D.9" title={t('d2.fuentes.1')}>
        <Prose>
          <ul>
            {OFFICIAL_FILES.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.name}</a></li>)}
            <li>{t.rich('d2.fuentes.150', { ...rich, link: (c) => <a href="https://www.enacom.gob.ar/radioaficionados_p127" target="_blank" rel="noreferrer">{c}</a> })}</li>
          </ul>
        </Prose>
      </Section>
    </>
  );
}
