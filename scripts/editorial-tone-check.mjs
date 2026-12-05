/**
 * Automated editorial tone and meta-copy validator for the Spanish source copy.
 *
 * Scans every Spanish text in the repo (components, lib, app, config, messages/es.json and
 * the Spanish blog posts) for:
 *   - AI clichés and filler ("en el fascinante mundo", "no solo… sino también", "desmitificar")
 *   - meta-implementation leaks ("uno por página", "en la GPU")
 *   - legacy scaffolding ("Enfoque 1")
 *   - tuteo: the site writes in voseo ("Hacé", "podés"), so "Haz clic" or "puedes" is a slip.
 *     Third-person descriptions that look like an imperative ("Guarda las pistas…") are not
 *     flagged; only unambiguous tuteo forms are.
 * and checks that TeachLayers entries include all 3 layers + limit.
 *
 * Usage: node scripts/editorial-tone-check.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';

const TEACH_LAYER_TARGETS = ['components/radio-basics/PowerSection.tsx'];

/** Roots scanned for Spanish copy. Other-language blog posts live in content/blog/<lang>/. */
const ROOTS = ['components', 'lib', 'app', 'config', 'content/blog', 'messages/es.json'];
const SCANNED = /\.(tsx?|mjs|md|json)$/;
const SKIPPED = [/node_modules/, /\.d\.ts$/, /blogManifest|blogLocalizedManifest/, /content[\\/]blog[\\/](en|de|it)[\\/]/];

/** Wording that reads as filler or as the repo talking about itself. */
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
  { re: /\b(fascinante|impresionante|asombros[oa]|maravillos[oa]|espectacular)\b/i, reason: 'Adjetivo de relleno ("fascinante", "impresionante"…)' },
  { re: /\b(poderos[oa]s?|potente|revolucionari[oa]s?|de vanguardia|de última generación)\b/i, reason: 'Adjetivo de marketing ("poderoso", "revolucionario"…)' },
  { re: /\bsin (complicaciones|esfuerzo|fisuras)\b|\bal instante\b|de (forma|manera) (sencilla|fácil|intuitiva|fluida)/i, reason: 'Promesa de relleno ("sin complicaciones", "al instante"…)' },
  { re: /es importante (destacar|notar|recordar|señalar)|cabe (destacar|mencionar|señalar)|vale la pena (destacar|mencionar)/i, reason: 'Muletilla de relleno ("es importante destacar", "cabe mencionar")' },
  { re: /\b(todo lo que necesit[aá]s|lleva[rá]? .{1,30} al siguiente nivel|siguiente nivel)\b/i, reason: 'Frase de folleto ("todo lo que necesitás", "siguiente nivel")' },
  { re: /\ben el mundo de(l| la| los| las)?\b/i, reason: 'Apertura de relleno ("en el mundo de…")' },
  { re: /(^|["'`>.]\s*)(En resumen|En definitiva|De este modo|De esta manera|De esta forma),/, reason: 'Cierre o transición de relleno ("En resumen,", "De este modo,")' },
  { re: /\bpermitiendo (que )?(los |las |al |a )?(usuari|que)/i, reason: 'Gerundio de relleno ("permitiendo a los usuarios…")' },
];

/** The site writes in voseo. These are the tuteo forms that have no voseo twin in the same spelling. */
const TUTEO_PATTERNS = [
  { re: /\b(puedes|tienes|quieres|necesitas|debes|sabes|haces|ahora puedes)\b/i, reason: 'Tuteo ("puedes"…): usar voseo ("podés", "tenés", "querés")' },
  { re: /(^|["'`>.:;¿!(]\s*)(Haz|Elige|Pulsa|Introduce|Fíjate|Recuerda|Piensa|Imagina|Ten en cuenta|No olvides)\b/, reason: 'Imperativo en tuteo: usar voseo ("Hacé", "Elegí", "Pulsá", "Recordá")' },
];

function walk(path) {
  if (SKIPPED.some((re) => re.test(path))) return [];
  const stat = statSync(path);
  if (stat.isDirectory()) return readdirSync(path).flatMap((name) => walk(join(path, name)));
  return SCANNED.test(path) ? [path] : [];
}

const isComment = (line) => /^\s*(\/\/|\*|\/\*|<!--)/.test(line);

let issues = 0;
let scanned = 0;
for (const file of ROOTS.flatMap(walk)) {
  scanned++;
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    if (isComment(line)) return;
    for (const { re, reason } of [...BANNED_PATTERNS, ...TUTEO_PATTERNS]) {
      if (!re.test(line)) continue;
      console.error(`✗ ${file.split(sep).join('/')}:${index + 1}: ${reason}\n    ${line.trim().slice(0, 140)}`);
      issues++;
    }
  });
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
console.log(`✓ Editorial tone & meta-copy check passed (${scanned} files checked).`);
