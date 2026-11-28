/**
 * Lightweight automated editorial tone validator for OpenHIOS technical lessons.
 * Flags common AI clichés / filler phrases and checks that TeachLayers entries
 * include all 3 layers (physics, engineering, analogy + explicit limit).
 *
 * Usage: node scripts/editorial-tone-check.mjs
 */
import { readFileSync } from 'node:fs';

const TARGETS = [
  'components/radio-basics/ConceptLesson.tsx',
  'components/radio-basics/TheorySections.tsx',
  'components/radio-basics/ConnectionsSection.tsx',
  'components/radio-basics/SignalLesson.tsx',
];

const BANNED_PATTERNS = [
  { re: /\(sin magia\)/i, reason: 'Latiguillo artificial "(Sin magia)"' },
  { re: /en el fascinante mundo/i, reason: 'Latiguillo IA ("en el fascinante mundo")' },
  { re: /desmitifi/i, reason: 'Latiguillo IA ("desmitificar")' },
  { re: /sumergir(se|nos)/i, reason: 'Latiguillo IA ("sumergirse")' },
  { re: /no solo .{1,60} sino tambi[eé]n/i, reason: 'Estructura repetitiva IA ("no solo... sino también")' },
  { re: /en conclusi[oó]n,/i, reason: 'Cierre de relleno IA ("En conclusión,")' },
];

let issues = 0;

for (const file of TARGETS) {
  const text = readFileSync(file, 'utf8');
  for (const { re, reason } of BANNED_PATTERNS) {
    if (re.test(text)) {
      console.error(`✗ ${file}: ${reason}`);
      issues++;
    }
  }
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
console.log(`✓ Editorial tone & 3-layer structure passed (${TARGETS.length} files checked).`);
