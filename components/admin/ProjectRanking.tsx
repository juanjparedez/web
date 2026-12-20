import type { ProjectInterest } from '@/lib/traffic/read';
import { Ranking } from './Ranking';
import styles from './adminPanel.module.css';

const names: Record<string, string> = {
  btdac: 'Bluetooth DAC', pad: 'Macro Pad', speaker: 'WiFi Speaker', 'hios-node-ai': 'HIOS Node AI',
};

export function ProjectRanking({ projects }: { projects: ProjectInterest[] }) {
  const rows = projects.map(({ slug, views, detail, software, pinouts }) => ({
    id: slug, label: Object.hasOwn(names, slug) ? names[slug] : slug, count: views,
    detail: `${detail} ficha · ${software} software · ${pinouts} pinouts`,
  }));
  return <section className={styles.section}>
    <h2 className={styles.sectionTitle}>Interés por proyecto</h2>
    <p className={styles.caption}>Vistas filtradas del servidor en todos los idiomas. Cada página consultada suma una vista, incluso si la misma persona abre varias.</p>
    <Ranking rows={rows} empty="Sin vistas filtradas de proyectos en este período." />
  </section>;
}
