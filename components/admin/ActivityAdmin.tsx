'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Segmented } from 'antd';
import { useLocale, useTranslations } from 'next-intl';
import { LAB_ENTRIES } from '@/config/lab-catalog';
import { workbenchTools } from '@/config/workbench';
import { simulationPaths } from '@/lib/analytics/simulations';
import type { UsageSummary } from '@/lib/analytics/model';
import { Ranking, type RankingItem } from './Ranking';
import styles from './adminPanel.module.css';

const radio: Record<string, string> = {
  ohm: 'Ley de Ohm', wave: 'Longitud de onda', reactance: 'Reactancia', resonance: 'Resonancia LC',
  harmonics: 'Armónicas', modulation: 'Modulación', sdr: 'Relación señal/ruido SDR', receiver: 'Receptor',
  coax: 'Línea coaxial', swr: 'Ondas estacionarias', antenna: 'Antenas', ionosphere: 'Ionosfera',
  link: 'Presupuesto de enlace', dc: 'Circuitos DC',
};

type Metric = 'uses' | 'runs' | 'exports' | 'opens';
const labels: Record<Metric, string> = {
  uses: 'Usos', runs: 'Simulaciones', exports: 'Exportaciones', opens: 'Aperturas',
};
const hints: Record<Metric, string> = {
  uses: 'Una vez por herramienta y visita al editar una entrada, iniciar una reproducción instrumentada o preparar una exportación. No acredita una tarea terminada.',
  runs: 'Una activación por simulador y visita al cambiar el modelo o iniciar la simulación. Incluye radio, instrumentos, espectro, circuitos DC y QPSK. Se omite la animación inicial.',
  exports: 'Archivos preparados con el exportador compartido. Una visita puede generar varios archivos.',
  opens: 'Aperturas registradas, incluso sin interacción. Los simuladores integrados en un capítulo no tienen apertura individual.',
};

function useActivityRows(activity: UsageSummary['activity'], metric: Metric): RankingItem[] {
  const locale = useLocale();
  const t = useTranslations('Workbench.packs');
  return activity.filter(row => row[metric] > 0).sort((a, b) => b[metric] - a[metric] || a.id.localeCompare(b.id))
    .map(row => {
      const { id, opens, uses, runs, exports } = row;
      const path = simulationPaths.get(id) ?? workbenchTools.find(tool => tool.id === id)?.href;
      const name = radio[id.replace(/^radio-/, '')] ?? LAB_ENTRIES.find(lab => lab.href === path)?.title
        ?? (t.has(id + '.title') ? t(id + '.title') : id);
      const detail = simulationPaths.has(id) ? `${runs} activaciones` : `${uses} usos · ${exports} exportaciones`;
      return {
        id, count: row[metric],
        label: path ? <Link href={`/${locale}${path}`} prefetch={false}>{name}</Link> : name,
        detail: id.startsWith('radio-') ? 'Integrado en la lección' : `${opens} aperturas · ${detail}`,
      };
    });
}

export function ActivityAdmin({ activity }: { activity: UsageSummary['activity'] }) {
  const [metric, setMetric] = useState<Metric>('uses');
  const rows = useActivityRows(activity, metric);
  return <section className={styles.section}>
    <h2 className={styles.sectionTitle}>Actividad voluntaria</h2>
    <p className={styles.caption}>Solo incluye navegadores que aceptaron compartir actividad. Los usos y simulaciones se miden desde la actualización.</p>
    <div className={styles.metrics}>
      <Segmented<Metric> value={metric} onChange={setMetric} options={(Object.keys(labels) as Metric[]).map(key => ({
        value: key, label: <span>{labels[key]} <strong>{activity.reduce((sum, row) => sum + row[key], 0)}</strong></span>,
      }))} />
    </div>
    <p className={styles.caption}>{hints[metric]}</p>
    <Ranking key={metric} rows={rows} empty="Sin eventos de este tipo en la muestra. Puede haber actividad sin registrar." />
  </section>;
}
