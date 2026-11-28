import { workbenchSections, workbenchTools } from '@/config/workbench';
import { LAB_ENTRIES } from '@/config/lab-catalog';
import { GUIDE_ENTRIES } from '@/config/guides-catalog';
import { activityFor } from '@/lib/workbench/discovery';
import { toolAliases } from '@/lib/workbench/toolProfiles';
import type { UsageState } from '@/lib/workbench/usage';

export interface CommandEntry {
  id?: string;
  keywords?: string;
  href: string;
  label: string;
  hint: string;
  group: string;
}

const STATIC_PAGES = [
  { key: 'home', href: '' },
  { key: 'projects', href: '/projects' },
  { key: 'tools', href: '/tools' },
  { key: 'maker', href: '/prints' },
  { key: 'devlog', href: '/blog' },
  { key: 'stats', href: '/stats' },
  { key: 'guestbook', href: '/guestbook' },
  { key: 'about', href: '/colophon' },
  { key: 'workbench', href: '/workbench' },
  { key: 'calculators', href: '/calculators' },
  { key: 'composer', href: '/composer' },
  { key: 'radio', href: '/radio' },
  { key: 'pinouts', href: '/pinouts' },
  { key: 'padWiring', href: '/pinouts/pad' },
  { key: 'btdacWiring', href: '/pinouts/btdac' },
  { key: 'speakerWiring', href: '/pinouts/speaker' },
  { key: 'snippets', href: '/workbench/snippets' },
  { key: 'settings', href: '/workbench/settings' },
  { key: 'feedback', href: '/workbench/feedback' },
  { key: 'random', href: '/workbench?tool=random' },
];

type TranslateFn = (key: string) => string;

export function buildCommandEntries({
  locale,
  usage,
  t,
  packs,
  workbench,
  workspace,
  sec,
}: {
  locale: string;
  usage: UsageState;
  t: TranslateFn;
  packs: TranslateFn;
  workbench: TranslateFn;
  workspace: TranslateFn;
  sec: TranslateFn;
}): CommandEntry[] {
  const rank = (id: string) => {
    const p = usage.pinned.indexOf(id);
    if (p !== -1) return p;
    const r = usage.recent.indexOf(id);
    if (r !== -1) return 100 + r;
    return 1000;
  };

  const tools: CommandEntry[] = workbenchTools
    .slice()
    .sort((a, b) => rank(a.id) - rank(b.id))
    .map((tool) => ({
      id: tool.id,
      keywords: `${workspace(`activities.${activityFor(tool)}`)} ${toolAliases[tool.id] ?? ''}`,
      href: `/${locale}${tool.href}`,
      label: packs(`${tool.id}.title`),
      hint: packs(`${tool.id}.description`),
      group: t('toolsGroup'),
    }));

  const pages: CommandEntry[] = [
    { href: `/${locale}/laboratorio`, label: sec('pillarLab'), hint: sec('labHub'), keywords: 'laboratorio simuladores gpu espectro medicion morse rf', group: t('pagesGroup') },
    { href: `/${locale}/guias`, label: sec('pillarGuides'), hint: sec('guidesHub'), keywords: 'guias cursos radio enacom devlog aprender', group: t('pagesGroup') },
    { href: `/${locale}/espectro`, label: sec('spectrum'), hint: '6 GPU labs', keywords: 'espectro ondas gpu fisica chladni cubeta fibra', group: t('pagesGroup') },
    { href: `/${locale}/medicion`, label: sec('measurement'), hint: 'DMM · DSO · ROE · NanoVNA', keywords: 'medicion instrumentos multimetro osciloscopio roe nanovna', group: t('pagesGroup') },
    { href: `/${locale}/radio/morse`, label: sec('morseConsole'), hint: 'CW · 6 trainers', keywords: 'morse cw telegrafia koch arbol traductor', group: t('pagesGroup') },
    { href: `/${locale}/workbench/spaces`, label: workspace('title'), hint: '', group: t('pagesGroup') },
    { href: `/${locale}/explore`, label: workspace('explore'), hint: '', group: t('pagesGroup') },
    ...STATIC_PAGES.map((p) => ({
      href: `/${locale}${p.href}`,
      label: t(`pages.${p.key}`),
      hint: p.key === 'maker' ? 'STL · 3D' : '',
      group: t('pagesGroup'),
    })),
  ];

  const labs: CommandEntry[] = LAB_ENTRIES.map((item) => ({
    id: item.id,
    href: `/${locale}${item.href}`,
    label: item.title,
    hint: item.summary,
    keywords: `${item.badge} ${item.keywords}`,
    group: sec('pillarLab'),
  }));

  const guides: CommandEntry[] = GUIDE_ENTRIES.map((item) => ({
    id: item.id,
    href: `/${locale}${item.href}`,
    label: item.title,
    hint: item.summary,
    keywords: `${item.badge} ${item.keywords}`,
    group: sec('pillarGuides'),
  }));

  const sections: CommandEntry[] = workbenchSections.map((section) => ({
    href: `/${locale}${section.href}`,
    label: workbench(`sections.${section.id}.title`),
    hint: workbench(`sections.${section.id}.description`),
    group: t('sectionsGroup'),
  }));

  const seen = new Set<string>();
  return [...pages, ...labs, ...tools, ...guides, ...sections].filter((entry) => {
    if (seen.has(entry.href)) return false;
    seen.add(entry.href);
    return true;
  });
}
