import { rich } from './rich';
import { useTranslations } from 'next-intl';
import { Section, Callout } from '../ui/Prose';
import { Def, Defs, Fig, Key, Table } from '../ui/Teach';
import { BankList } from '../BankList';
import { BlockChain } from '../diagrams/more';

/** Bloque B, segunda parte: transmisor y mediciones. */
export function ChapterB2() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="transmisor" kicker="B.4" title={t('b2.transmisor.1')}>
        <Fig caption={t('b2.transmisor.2')}>
          <BlockChain label={t('b2.transmisor.3')} blocks={[t('b2.transmisor.160'), t('b2.transmisor.161'), t('b2.transmisor.162'), t('b2.transmisor.163'), t('b2.transmisor.164')]} />
        </Fig>
        <Defs>
          <Def term={t('b2.transmisor.4')}>{t('b2.transmisor.5')}</Def>
          <Def term={t('b2.transmisor.6')}>{t('b2.transmisor.7')}</Def>
          <Def term={t('b2.transmisor.8')}>{t('b2.transmisor.9')}</Def>
          <Def term={t('b2.transmisor.101')}>{t('b2.transmisor.10')}</Def>
          <Def term={t('b2.transmisor.102')}>{t('b2.transmisor.11')}</Def>
        </Defs>
        <Key>
          <ul>
            <li>{t('b2.transmisor.12')}</li>
            <li>{t('b2.transmisor.13')}</li>
          </ul>
        </Key>
      </Section>

      <Section id="instrumentos" kicker="B.5" title={t('b2.instrumentos.1')}>
        <Table
          head={[t('b2.instrumentos.101'), 'Mide', t('b2.instrumentos.2')]}
          rows={[
            [t('b2.instrumentos.102'), t('b2.instrumentos.103'), t('b2.instrumentos.3')],
            [t('b2.instrumentos.104'), t('b2.instrumentos.105'), t('b2.instrumentos.4')],
            [t('b2.instrumentos.106'), t('b2.instrumentos.5'), t('b2.instrumentos.6')],
            [t('b2.instrumentos.107'), t('b2.instrumentos.7'), t('b2.instrumentos.8')],
            [t('b2.instrumentos.9'), t('b2.instrumentos.10'), t('b2.instrumentos.11')],
            [t('b2.instrumentos.12'), t('b2.instrumentos.13'), t('b2.instrumentos.14')],
            [t('b2.instrumentos.15'), t('b2.instrumentos.16'), t('b2.instrumentos.17')],
            [t('b2.instrumentos.18'), t('b2.instrumentos.19'), t('b2.instrumentos.20')],
          ]}
          cite={t('b2.instrumentos.108')}
        />
        <Callout tone="info"><p>{t('b2.instrumentos.21')}</p></Callout>
        <Callout tone="info"><p>{t.rich('b2.instrumentos.150', { ...rich, link: (c) => <a href="../medicion">{c}</a> })}</p></Callout>
      </Section>

      <Section id="banco" kicker={t('exam')} title={t('b2.banco.1')}>
        <BankList pool="B" />
      </Section>
    </>
  );
}
