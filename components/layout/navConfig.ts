import { useLocale, useTranslations } from 'next-intl';

export const sectionLinks = [
  { key: 'maker', href: '/prints' },
  { key: 'devlog', href: '/blog' },
  { key: 'pinouts', href: '/pinouts' },
  { key: 'calculators', href: '/calculators' },
  { key: 'composer', href: '/composer' },
  { key: 'radio', href: '/radio' },
  { key: 'software', href: '/tools' },
  { key: 'stats', href: '/stats' },
  { key: 'guestbook', href: '/guestbook' },
  { key: 'about', href: '/colophon' },
] as const;

export interface NavEntry {
  href: string;
  label: string;
  badge: string;
  also?: string[];
}

export interface NavGroupConfig {
  id: 'hardware' | 'tools' | 'lab' | 'guides';
  kicker: string;
  label: string;
  items: NavEntry[];
  secondaryKicker?: string;
  secondaryItems?: NavEntry[];
}

export function isRouteActive(pathname: string | null, href: string, locale: string): boolean {
  if (!pathname) return false;
  if (href === `/${locale}/workbench` && pathname.startsWith(`${href}/spaces`)) return false;
  if (href === `/${locale}/radio`) {
    if (pathname.startsWith(`/${locale}/radio/morse`)) return false;
    if (pathname.startsWith(`/${locale}/radio/lecciones/laboratory`)) return false;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isEntryActive(pathname: string | null, entry: NavEntry, locale: string): boolean {
  return (
    isRouteActive(pathname, entry.href, locale) ||
    (entry.also ?? []).some((href) => isRouteActive(pathname, href, locale))
  );
}

export function isGroupActive(pathname: string | null, group: NavGroupConfig, locale: string): boolean {
  return [...group.items, ...(group.secondaryItems ?? [])].some((item) => isEntryActive(pathname, item, locale));
}

export function useNavGroups(): NavGroupConfig[] {
  const locale = useLocale();
  const t = useTranslations('Header');
  const sec = useTranslations('Header.sections');
  const ws = useTranslations('Workspace');

  return [
    {
      id: 'hardware',
      kicker: '01 / HARDWARE',
      label: sec('pillarHardware'),
      items: [
        { href: `/${locale}/projects`, label: t('projects'), badge: 'PCB' },
        { href: `/${locale}/pinouts`, label: sec('pinouts'), badge: 'GPIO' },
        { href: `/${locale}/prints`, label: sec('maker'), badge: '3D' },
        { href: `/${locale}/tools`, label: sec('software'), badge: 'STACK' },
      ],
    },
    {
      id: 'tools',
      kicker: '02 / WORKBENCH',
      label: sec('pillarTools'),
      items: [
        { href: `/${locale}/workbench`, label: t('workbench'), badge: 'APPS' },
        { href: `/${locale}/calculators`, label: sec('calculators'), badge: 'RCL' },
        { href: `/${locale}/composer`, label: sec('composer'), badge: '8-BIT' },
        { href: `/${locale}/workbench/spaces`, label: ws('mySpaces'), badge: 'SYNC' },
        { href: `/${locale}/explore`, label: ws('explore'), badge: 'ALL' },
      ],
    },
    {
      id: 'lab',
      kicker: '03 / LAB',
      label: sec('pillarLab'),
      items: [
        { href: `/${locale}/laboratorio`, label: sec('labHub'), badge: '33' },
        { href: `/${locale}/espectro`, label: sec('spectrum'), badge: 'GPU' },
        { href: `/${locale}/medicion`, label: sec('measurement'), badge: 'INST' },
        { href: `/${locale}/radio/morse`, label: sec('morseConsole'), badge: 'CW' },
        { href: `/${locale}/radio/lecciones/laboratory`, label: sec('dcLab'), badge: 'DC' },
      ],
    },
    {
      id: 'guides',
      kicker: '04 / GUÍAS',
      label: sec('pillarGuides'),
      items: [
        { href: `/${locale}/guias`, label: sec('guidesHub'), badge: 'HUB' },
        { href: `/${locale}/radio`, label: sec('radio'), badge: 'CURSO' },
        { href: `/${locale}/radio/programa`, label: sec('enacom'), badge: 'LU' },
        { href: `/${locale}/radio/tutoriales`, label: sec('radioTutorials'), badge: 'CHIRP' },
        { href: `/${locale}/blog`, label: sec('devlog'), badge: 'BLOG' },
      ],
      secondaryKicker: 'HIOS',
      secondaryItems: [
        { href: `/${locale}/stats`, label: sec('stats'), badge: 'DATA' },
        { href: `/${locale}/guestbook`, label: sec('guestbook'), badge: 'LOG' },
        { href: `/${locale}/colophon`, label: sec('about'), badge: 'INFO' },
      ],
    },
  ];
}
