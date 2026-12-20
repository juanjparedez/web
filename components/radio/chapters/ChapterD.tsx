import { useTranslations } from 'next-intl';
import { rich } from './rich';
import { Section } from '../ui/Prose';
import { Def, Defs, Key, Table } from '../ui/Teach';

const DISTRICTS: ReadonlyArray<readonly [string, string]> = [
  ['CABA', 'A · B · C'], ['Buenos Aires', 'D · E'], ['Santa Fe', 'F'], ['Chaco', 'GA–GO'], ['Formosa', 'GP–GZ'],
  ['Córdoba', 'H'], ['Misiones', 'I'], ['Entre Ríos', 'J'], ['Tucumán', 'K'], ['Corrientes', 'L'], ['Mendoza', 'M'],
  ['Sgo. del Estero', 'N'], ['Salta', 'O'], ['San Juan', 'P'], ['San Luis', 'Q'], ['Catamarca', 'R'], ['La Rioja', 'S'],
  ['Jujuy', 'T'], ['La Pampa', 'U'], ['Río Negro', 'V'], ['Chubut', 'W'], ['Santa Cruz', 'XA–XO'],
  ['Tierra del Fuego', 'XP–XZ'], ['Neuquén', 'Y'], ['Antártida e Islas', 'Z'],
];

/** Bloque D, primera parte: organismos, licencia, señales distintivas y estaciones. */
export function ChapterD() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="organismos" kicker="D.1" title={t('d.organismos.1')}>
        <Defs>
          <Def term="UIT" symbol="ITU">{t('d.organismos.2')}</Def>
          <Def term="IARU">{t.rich('d.organismos.3', rich)}</Def>
          <Def term="CITEL">{t('d.organismos.4')}</Def>
          <Def term="CEPT">{t('d.organismos.5')}</Def>
          <Def term="ENACOM">{t.rich('d.organismos.101', rich)}</Def>
          <Def term="CABFRA">{t('d.organismos.6')}</Def>
        </Defs>
        <Key>
          <ul>
            <li>{t('d.organismos.7')}</li>
            <li>{t.rich('d.organismos.102', rich)}</li>
            <li>{t.rich('d.organismos.8', rich)}</li>
          </ul>
        </Key>
      </Section>

      <Section id="licencia" kicker="D.2" title={t('d.licencia.1')}>
        <Table
          head={[t('d.licencia.101'), t('d.licencia.102'), t('d.licencia.103')]}
          rows={[
            [t('d.licencia.104'), t('d.licencia.2'), '200 W'],
            [t('d.licencia.105'), t('d.licencia.3'), '1000 W'],
            [t('d.licencia.106'), t('d.licencia.4'), '1500 W'],
            [t('d.licencia.107'), t('d.licencia.5'), '—'],
          ]}
          cite={t('d.licencia.6')}
        />
        <Key>
          <ul>
            <li>{t.rich('d.licencia.7', rich)}</li>
            <li>{t.rich('d.licencia.8', rich)}</li>
            <li>{t.rich('d.licencia.9', rich)}</li>
            <li>{t.rich('d.licencia.10', rich)}</li>
            <li>{t.rich('d.licencia.11', rich)}</li>
          </ul>
        </Key>
      </Section>

      <Section id="senales" kicker="D.3" title={t('d.senales.1')}>
        <Defs>
          <Def term={t('d.senales.101')}>{t.rich('d.senales.2', rich)}</Def>
          <Def term={t('d.senales.102')}>{t('d.senales.3')}</Def>
          <Def term={t('d.senales.103')}>{t.rich('d.senales.4', rich)}</Def>
        </Defs>
        <Table head={[t('d.senales.104'), t('d.senales.5')]} rows={DISTRICTS} cite={t('d.senales.105')} />
        <Key>
          <ul>
            <li>{t.rich('d.senales.6', rich)}</li>
            <li>{t.rich('d.senales.7', rich)}</li>
            <li>{t.rich('d.senales.8', rich)}</li>
            <li>{t.rich('d.senales.9', rich)}</li>
          </ul>
        </Key>
      </Section>

      <Section id="estaciones" kicker="D.4" title={t('d.estaciones.1')}>
        <Defs>
          <Def term={t('d.estaciones.2')}>{t.rich('d.estaciones.3', rich)}</Def>
          <Def term={t('d.estaciones.4')}>{t.rich('d.estaciones.5', rich)}</Def>
        </Defs>
        <Table
          head={[t('d.estaciones.6'), 'Valor']}
          rows={[
            [t('d.estaciones.7'), t('d.estaciones.8')],
            [t('d.estaciones.9'), t('d.estaciones.10')],
            [t('d.estaciones.11'), t('d.estaciones.12')],
            [t('d.estaciones.13'), t('d.estaciones.14')],
          ]}
          cite={t('d.estaciones.101')}
        />
        <Key>
          <ul>
            <li>{t.rich('d.estaciones.15', rich)}</li>
            <li>{t.rich('d.estaciones.16', rich)}</li>
            <li>{t.rich('d.estaciones.17', rich)}</li>
            <li>{t.rich('d.estaciones.18', rich)}</li>
          </ul>
        </Key>
      </Section>
    </>
  );
}
