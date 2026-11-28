'use client';

import { useLocale, useTranslations } from 'next-intl';
import { MathLine } from '@/components/common/MathLine';
import { TeachLayers, type TeachLayersContent } from '@/components/learning/TeachLayers';
import { ConceptCircuit } from './ConceptCircuit';
import styles from './radioBasics.module.css';

const CONNECTION_LAYERS: Record<'series' | 'parallel', TeachLayersContent> = {
  series: {
    physics: {
      title: 'Segunda ley de Kirchhoff y conservación de la energía en un lazo',
      body: 'En un circuito cerrado sin bifurcaciones, cada coulomb de carga atraviesa todos los componentes en fila, por lo que la corriente es idéntica en cualquier punto del lazo. Por conservación de la energía, el potencial que entrega la fuente se reparte exactamente entre las caídas de tensión de cada elemento: al dar una vuelta completa a la malla, la suma algebraica de tensiones es cero.',
    },
    engineering: {
      title: 'Caída de tensión en cables de 13,8 V y divisores resistivos',
      body: 'Un equipo móvil de HF de 100 W toma alrededor de 20 A en picos de transmisión a 13,8 V. Si el cableado, los fusibles y los conectores suman apenas 0,1 Ω en serie, al apretar el PTT se pierden ΔV = 20 A · 0,1 Ω = 2,0 V en el camino y el equipo recibe solo 11,8 V, recortando picos de voz en SSB. En el lado útil, dos resistores en serie forman un divisor de tensión para adaptar señales de 12 V a la entrada ADC de 3,3 V de un ESP32.',
      equation: '∑ V_malla = 0   |   Vn = V_total · (Rn / Req)   |   ΔV_cable = I_TX · R_línea',
    },
    analogy: {
      title: 'Peajes consecutivos en una ruta de un solo carril',
      items: [
        'Si una ruta no tiene desvíos, pasan los mismos autos por el primer peaje que por el segundo (corriente igual en toda la serie), pero el tiempo total de demora es la suma de todos los peajes (resistencias sumadas).',
        'Si se corta la ruta en un solo tramo (circuito abierto), se detiene toda la fila de punta a punta.',
      ],
      limit: 'En alta frecuencia los tramos largos de cable no se comportan como una resistencia simple sino como una línea de transmisión donde importan la impedancia característica y la fase de la onda.',
    },
  },
  parallel: {
    physics: {
      title: 'Primera ley de Kirchhoff y suma de conductancias',
      body: 'Un nodo eléctrico no puede acumular carga de forma indefinida: la suma de corrientes que llegan siempre iguala a la suma de las que salen. Al conectar varias ramas entre los mismos dos puntos equipotenciales, todas ven exactamente la misma tensión y cada camino suma su conductancia G = 1/R. Por eso la resistencia equivalente en paralelo siempre resulta menor que la resistencia más chica del grupo.',
    },
    engineering: {
      title: 'Cargas fantasma (Dummy Loads) de 50 Ω para probar transmisores',
      body: 'Para ajustar un transmisor sin salir al aire se necesita una carga no inductiva de 50 Ω capaz de aguantar decenas de vatios. Conectando 20 resistores de película metálica de 1000 Ω y 2 W en paralelo se obtiene Req = 1000 / 20 = 50 Ω con 40 W de disipación total, y al mismo tiempo la inductancia parásita de los terminales queda dividida por veinte.',
      equation: '∑ I_nodo = 0   |   1 / Req = ∑ (1 / Rk)   |   Req(N iguales) = R / N',
    },
    analogy: {
      title: 'Varias cajas abiertas en un supermercado',
      items: [
        'Cada caja nueva que se habilita en paralelo ofrece otro camino independiente: aunque la caja nueva sea más lenta que la primera, el flujo total siempre mejora y la resistencia al paso baja.',
        'En una casa todos los tomacorrientes están en paralelo: cada aparato recibe 220 V y si desenchufás uno, los demás siguen funcionando.',
      ],
      limit: 'En fuentes reales con resistencia interna, agregar demasiadas ramas en paralelo hace caer la tensión común del nodo y puede disparar la protección o quemar el cable principal.',
    },
  },
};

function useWorkedExamples() {
  const locale = useLocale();
  const f = (value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  return {
    series: ['Rₑq = 100 + 200 = 300 Ω', `I = 12 / 300 = ${f(0.04)} A = 40 mA`, `V₁ = ${f(0.04)} × 100 = 4 V`, `V₂ = ${f(0.04)} × 200 = 8 V`],
    parallel: [
      `Rₑq = (100 × 200) / (100 + 200) ≈ ${f(200 / 3)} Ω`,
      'I₁ = 12 V / 100 Ω', `= ${f(0.12)} A = 120 mA`,
      'I₂ = 12 V / 200 Ω', `= ${f(0.06)} A = 60 mA`,
      'I = 120 + 60 = 180 mA',
    ],
  };
}

function ConnectionExplanation({ mode }: { mode: 'series' | 'parallel' }) {
  const t = useTranslations('RadioBasics.connections');
  const examples = useWorkedExamples();
  return (
    <section className={styles.connection}>
      <h3>{t(`${mode}Title`)}</h3>
      <p>{t(`${mode}Body`)}</p>
      <div className={styles.formula}>
        <MathLine>{mode === 'series' ? 'I = I₁ = I₂' : 'V = V₁ = V₂'}</MathLine>
        <MathLine>{mode === 'series' ? 'V = V₁ + V₂' : 'I = I₁ + I₂'}</MathLine>
      </div>
      <p>{t(`${mode}Derivation`)}</p>
      <div className={styles.calculation}>
        {examples[mode].map((line) => <MathLine key={line}>{line}</MathLine>)}
      </div>
      <p className={styles.takeaway}>{t(`${mode}Check`)}</p>
    </section>
  );
}

export function ConnectionLesson({ mode }: { mode: 'series' | 'parallel' }) {
  const t = useTranslations('RadioBasics.connections');
  return (
    <section id={mode} aria-label={t(`${mode}Title`)}>
      <p>{t('intro')}</p>
      <p>{t('equivalent')}</p>
      <p className={styles.exampleLabel}>{t('exampleLabel')}</p>
      <ConceptCircuit mode={mode} />
      <ConnectionExplanation mode={mode} />
      <p className={styles.takeaway}>{t('remember')}</p>
      <p>{t('open')}</p>
      <TeachLayers content={CONNECTION_LAYERS[mode]} testId={`dual-approach-${mode}`} />
    </section>
  );
}
