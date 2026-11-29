/**
 * Automated editorial tone and meta-copy validator for OpenHIOS technical lessons & hubs.
 * Flags AI clichés, meta-implementation leaks ("uno por página", "en la GPU"), legacy
 * Enfoque scaffolding, and checks that TeachLayers entries include all 3 layers + limit.
 *
 * Usage: node scripts/editorial-tone-check.mjs
 */
import { readFileSync } from 'node:fs';

const TEACH_LAYER_TARGETS = [
  'components/radio-basics/ConceptLesson.tsx',
  'components/radio-basics/PowerSection.tsx',
  'components/radio-basics/TheorySections.tsx',
  'components/radio-basics/ConnectionsSection.tsx',
  'components/radio-basics/SignalLesson.tsx',
];

const COPY_AUDIT_TARGETS = [
  ...TEACH_LAYER_TARGETS,
  'app/[locale]/espectro/page.tsx',
  'app/[locale]/medicion/page.tsx',
  'lib/spectrum/labs.ts',
  'components/landing/ExploreActivities.tsx',
  'components/radio-basics/AmateurBands.tsx',
  'components/radio/tutorials/RadioTutorials.tsx',
  'components/radio/tutorials/TutorialSections.tsx',
  'components/tools/composer/ComposerApp.tsx',
  'config/lab-catalog.ts',
  'config/guides-catalog.ts',
  'config/inventory.ts',
];

const BANNED_PATTERNS = [
  { re: /\(sin magia\)/i, reason: 'Latiguillo artificial "(Sin magia)"' },
  { re: /en el fascinante mundo/i, reason: 'Latiguillo IA ("en el fascinante mundo")' },
  { re: /desmitifi/i, reason: 'Latiguillo IA ("desmitificar")' },
  { re: /sumergir(se|nos)/i, reason: 'Latiguillo IA ("sumergirse")' },
  { re: /no solo .{1,60} sino tambi[eé]n/i, reason: 'Estructura repetitiva IA ("no solo... sino también")' },
  { re: /en conclusi[oó]n,/i, reason: 'Cierre de relleno IA ("En conclusión,")' },
  { re: /uno por p[aá]gina/i, reason: 'Meta-comentario de implementación ("uno por página")' },
  { re: /mientras lo ten[eé]s abierto/i, reason: 'Meta-comentario técnico ("mientras lo tenés abierto")' },
  { re: /en la gpu/i, reason: 'Jerga interna expuesta ("en la GPU")' },
  { re: /labs gpu/i, reason: 'Jerga interna expuesta ("labs GPU")' },
  { re: /sin instalar nada/i, reason: 'Frase hecha ("sin instalar nada")' },
  { re: /enfoque [12]/i, reason: 'Andamiaje heredado ("Enfoque 1/2")' },
  { re: /doble enfoque/i, reason: 'Andamiaje heredado ("Doble Enfoque")' },
  { re: /procura alterar/i, reason: 'Redacción robótica ("procura alterar")' },
];

let issues = 0;

for (const file of COPY_AUDIT_TARGETS) {
  const text = readFileSync(file, 'utf8');
  for (const { re, reason } of BANNED_PATTERNS) {
    if (re.test(text)) {
      console.error(`✗ ${file}: ${reason}`);
      issues++;
    }
  }
}

for (const file of TEACH_LAYER_TARGETS) {
  const text = readFileSync(file, 'utf8');
  for (const required of ['physics:', 'engineering:', 'analogy:', 'limit:']) {
    if (!text.includes(required)) {
      console.error(`✗ ${file}: falta bloque requerido "${required}"`);
      issues++;
    }
  }
}

if (issues > 0) {
  console.error(`\nEditorial check failed (${issues} issue(s)).`);
  process.exit(1);
}
console.log(`✓ Editorial tone & meta-copy check passed (${COPY_AUDIT_TARGETS.length} files checked).`);
