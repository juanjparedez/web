'use client';

import { useTranslations } from 'next-intl';
import { MathLine } from '@/components/common/MathLine';
import { TeachLayers, type TeachLayersContent } from '@/components/learning/TeachLayers';
import { OhmGraph } from './OhmGraph';
import styles from './radioBasics.module.css';

const OHM_LAYERS: TeachLayersContent = {
  physics: {
    title: 'Linealidad óhmica frente a componentes no lineales',
    body: 'La ley de Ohm no es una ley universal de la naturaleza sino la relación lineal que cumplen los conductores metálicos cuando su temperatura permanece constante: duplicar el campo eléctrico duplica la corriente (pendiente fija G = 1/R). Los diodos, transistores y lámparas incandescentes no siguen una recta: en un transistor esa curva no lineal es justamente lo que permite mezclar frecuencias o detectar AM, pero si se sobreexcita un amplificador de RF aparecen armónicas y distorsión por intermodulación.',
  },
  engineering: {
    title: 'Ley de Ohm generalizada en corriente alterna e impedancia compleja Z',
    body: 'En corriente alterna a frecuencia f (pulsación ω = 2πf), las bobinas y los capacitores almacenan energía en campos magnéticos y eléctricos, adelantando o atrasando la corriente respecto de la tensión. La resistencia R pasa a ser la impedancia compleja Z = R + jX, donde la reactancia neta es X = ωL − 1/(ωC). Cuando ωL iguala a 1/(ωC), la parte imaginaria se cancela y el circuito resuena comportándose como una resistencia pura.',
    equation: 'Z = R + j(ωL − 1/(ωC))   |   |Z| = √(R² + X²) [Ω]   |   φ = arctan(X / R)',
  },
  analogy: {
    title: 'Una canilla lineal y un camino con pendiente',
    items: [
      'Con un caño de diámetro fijo, si duplicás la presión de agua a la entrada, sale exactamente el doble de litros por minuto: esa relación proporcional directa es un resistor óhmico.',
      'Si el caño se deforma o tiene una válvula que solo abre a partir de cierta presión (como un diodo a 0,7 V), la curva deja de ser recta: ya es un dispositivo no lineal.',
    ],
    limit: 'En corriente alterna con bobinas y capacitores no alcanza con pensar en «estrechamiento»: la oposición depende de la frecuencia y desfasaje temporal entre tensión y corriente.',
  },
};

function OhmWorkedExample() {
  const t = useTranslations('RadioBasics.ohm');
  return (
    <div className={styles.worked}>
      <h3>{t('workedTitle')}</h3>
      <ol>
        <li>{t('stepOne')}</li>
        <li>{t('stepTwo')}</li>
        <li>{t('stepThree')}</li>
      </ol>
      <p className={styles.takeaway}>{t('units')}</p>
    </div>
  );
}

export function OhmSection({ showTitle = true }: { showTitle?: boolean }) {
  const t = useTranslations('RadioBasics.ohm');
  return (
    <section id="ohm" aria-label={t('title')}>
      {showTitle ? <h2>{t('title')}</h2> : null}
      <p>{t('intro')}</p>
      <div className={styles.formulas}>
        {([
          ['currentLabel', 'I = V / R'],
          ['voltageLabel', 'V = I · R'],
          ['resistanceLabel', 'R = V / I'],
        ] as const).map(([label, formula]) => (
          <div key={label}><span>{t(label)}</span><strong><MathLine>{formula}</MathLine></strong></div>
        ))}
      </div>
      <OhmWorkedExample />
      <p>{t('prediction')}</p>
      <figure className={styles.graph}>
        <h3>{t('graphTitle')}</h3>
        <OhmGraph />
        <figcaption>{t('graphText')}</figcaption>
      </figure>
      <TeachLayers content={OHM_LAYERS} testId="dual-approach-ohm" />
    </section>
  );
}
