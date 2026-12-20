import { useTranslations } from 'next-intl';
import { Section } from '../ui/Prose';
import { Def, Defs, Eq, Example, Fig, Key, Sim } from '../ui/Teach';
import { BankList } from '../BankList';
import { LowPassResponse, BlockChain } from '../diagrams/more';

/** Bloque A, segunda parte: filtros, semiconductores, fuentes y circuitos activos. */
export function ChapterA2() {
  const t = useTranslations('RadioChapters');
  return (
    <>
      <Section id="filtros" kicker="A.5" title={t('a2.filtros.1')}>
        <Defs>
          <Def term={t('a2.filtros.2')}>{t('a2.filtros.3')}</Def>
          <Def term={t('a2.filtros.4')}>{t('a2.filtros.5')}</Def>
          <Def term={t('a2.filtros.6')}>{t('a2.filtros.7')}</Def>
          <Def term={t('a2.filtros.101')}>{t('a2.filtros.8')}</Def>
          <Def term={t('a2.filtros.9')}>{t('a2.filtros.10')}</Def>
        </Defs>
        <Fig caption={t('a2.filtros.11')}>
          <LowPassResponse />
        </Fig>
        <Example
          title={t('a2.filtros.12')}
          steps={['f₂ = 2 · 146 MHz = 292 MHz', 'f₃ = 3 · 146 MHz = 438 MHz']}
          result={t('a2.filtros.13')}
        />
        <Key>
          <ul>
            <li>{t('a2.filtros.14')}</li>
            <li>{t('a2.filtros.15')}</li>
          </ul>
        </Key>
        <Sim name="harmonics" label={t('a2.filtros.16')} />
      </Section>

      <Section id="semis" kicker="A.6" title={t('a2.semis.1')}>
        <Defs>
          <Def term={t('a2.semis.150')}>{t('a2.semis.2')}</Def>
          <Def term={t('a2.semis.101')}>{t('a2.semis.3')}</Def>
          <Def term={t('a2.semis.4')}>{t('a2.semis.5')}</Def>
          <Def term={t('a2.semis.102')}>{t('a2.semis.6')}</Def>
          <Def term={t('a2.semis.103')}>{t('a2.semis.7')}</Def>
        </Defs>
        <Fig caption={t('a2.semis.8')}>
          <BlockChain label={t('a2.semis.9')} blocks={[t('a2.semis.160'), t('a2.semis.161'), t('a2.semis.162'), t('a2.semis.163')]} />
        </Fig>
        <Key>
          <ul>
            <li>{t('a2.semis.10')}</li>
            <li>{t('a2.semis.11')}</li>
          </ul>
        </Key>
      </Section>

      <Section id="activos" kicker="A.7" title={t('a2.activos.1')}>
        <Defs>
          <Def term={t('a2.activos.101')} symbol="G" unit="dB">{t('a2.activos.2')}</Def>
          <Def term={t('a2.activos.102')}>{t('a2.activos.3')}</Def>
          <Def term={t('a2.activos.103')}>{t('a2.activos.4')}</Def>
          <Def term={t('a2.activos.5')}>{t('a2.activos.6')}</Def>
        </Defs>
        <Eq vars={[['G', t('a2.activos.7')], ['P₂', t('a2.activos.8')], ['P₁', t('a2.activos.9')]]}>{t('a2.activos.104')}</Eq>
        <Example
          title={t('a2.activos.10')}
          steps={[t('a2.activos.105')]}
          result="G = 10 dB."
        />
        <Key>
          <ul>
            <li>{t('a2.activos.11')}</li>
            <li>{t('a2.activos.12')}</li>
          </ul>
        </Key>
      </Section>

      <Section id="banco" kicker={t('exam')} title={t('a2.banco.1')}>
        <BankList pool="A" />
      </Section>
    </>
  );
}
