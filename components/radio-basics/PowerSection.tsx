'use client';

import { Alert } from 'antd';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { TeachLayers, type TeachLayersContent } from '@/components/learning/TeachLayers';
import { MeterDiagram } from './MeterDiagram';
import styles from './radioBasics.module.css';

const MEASUREMENT_LAYERS: TeachLayersContent = {
  physics: {
    title: 'Perturbación introducida por el instrumento al conectar las puntas',
    body: 'Medir siempre interactúa con el circuito. Un voltímetro se conecta en paralelo y presenta una impedancia muy alta (≈ 10 MΩ en un multímetro digital) para derivar una corriente mínima. Un amperímetro se intercala en serie y presenta una resistencia shunt muy baja (R_A → 0 Ω); apoyarlo en paralelo sobre una fuente de tensión crea un cortocircuito directo.',
  },
  engineering: {
    title: 'Medición en radiofrecuencia: ROE, carga de 50 Ω y NanoVNA',
    body: 'Un multímetro estándar solo responde en continua y en alterna de baja frecuencia (50–400 Hz). En megahertz y gigahertz, la capacidad e inductancia parásitas de las puntas alteran la impedancia del punto medido; en RF se trabaja con acopladores direccionales de 50 Ω (medidor de ROE y potencia directa/reflejada), sondas detectoras Schottky, puntas ×10 compensadas y analizadores vectoriales (VNA).',
    equation: 'ROE = (1 + √(P_ref / P_dir)) / (1 − √(P_ref / P_dir))   |   P_neta = P_dir − P_ref',
  },
  analogy: {
    title: 'Presión de una cubierta y caudal de un caño',
    items: [
      'Medir tensión con el voltímetro equivale a apoyar un manómetro en la válvula de una rueda: toma una muestra mínima de presión sin vaciar la cubierta.',
      'Medir corriente equivale a intercalar un caudalímetro en un caño: hay que abrir el tramo para que toda el agua atraviese el medidor.',
    ],
    limit: 'En baja frecuencia basta cuidar paralelo contra serie; en radiofrecuencia los propios cables de prueba funcionan como inductores o antenas y cambian lo que estás midiendo.',
  },
};

export function MeasurementSection() {
  const t = useTranslations('RadioBasics.power');
  const locale = useLocale();
  return (
    <section id="measurement" aria-label={t('measurementTitle')}>
      <div className={styles.connections}>
        <figure className={styles.measurement}>
          <h2>{t('voltmeterTitle')}</h2>
          <MeterDiagram kind="voltage" />
          <figcaption>{t('voltmeter')}</figcaption>
        </figure>
        <figure className={styles.measurement}>
          <h2>{t('ammeterTitle')}</h2>
          <MeterDiagram kind="current" />
          <figcaption>{t('ammeter')}</figcaption>
        </figure>
      </div>
      <p>{t('ohmmeter')}</p>
      <Alert type="warning" showIcon message={t('meterWarning')} />
      <Link className={styles.practiceLink} href={`/${locale}/medicion/instrumentos/multimetro`} data-testid="multimeter-practice-link">
        <span>Practicar</span>
        <strong>Entrenador de multímetro: selector, bornes y puntas →</strong>
      </Link>
      <TeachLayers content={MEASUREMENT_LAYERS} testId="dual-approach-measurement" />
    </section>
  );
}
