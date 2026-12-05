/**
 * Radio widgets translate Spanish source strings through `tr(text)`, which looks up
 * `RadioUi.<uiKey(text)>` (lib/radio/uiHash.ts). Editing a Spanish string changes its
 * hash and silently drops the translation, so this test checks every component that
 * uses `useRadioText`:
 *  1. each literal passed to `tr()` (or rendered through Instrument/Chips/RangeField/Readouts)
 *     has a key in all four locales;
 *  2. any other Spanish-looking literal in those files has a key too (module constants
 *     that reach the screen through `tr(x)` at runtime);
 *  3. no visible JSX text is left unwrapped;
 *  4. every `tr.msg('dyn.x')` key exists in all locales.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { uiKey } from '../lib/radio/uiHash.ts';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const LOCALES = ['es', 'en', 'de', 'it'] as const;
type Dict = Record<string, unknown>;
const dicts = Object.fromEntries(LOCALES.map((l) => {
  const all = JSON.parse(readFileSync(join(ROOT, 'messages', `${l}.json`), 'utf8')) as Dict;
  return [l, (all.RadioUi ?? {}) as Dict];
})) as Record<(typeof LOCALES)[number], Dict>;

/** Attributes that Instrument, Chips, RangeField and Readouts pass through tr(). */
const AUTO_ATTRS = new Set(['title', 'hint', 'label', 'display']);
/** Object properties that reach the screen through Chips options / Readouts items. */
const AUTO_PROPS = new Set(['label', 'value']);
/** Attributes and properties that never hold visible text. */
const CODE_ATTRS = new Set(['className', 'key', 'style', 'href', 'id', 'd', 'fill', 'stroke', 'type', 'role', 'textAnchor', 'value', 'name', 'badge', 'data-radio-instrument']);
/** Units and symbols that read the same in every language. */
const UNITS = /\b([kMG]?Hz|dB[mc]?|ppm|km|cm|pp|RMS|fs|kbps)\b/g;
/** Text with no lowercase word once units are removed: symbols, formulas, call signs. */
const isPlain = (text: string) => !/[a-záéíóúñ]{2,}/.test(text.replace(UNITS, ''));
/** Spanish-looking prose: an accented letter, ¿/¡, or two lowercase words. */
const SPANISH = /[áéíóúñ¿¡]|[A-Za-z]{2,}\s+[a-z]{2,}|^[A-ZÁÉÍÓÚ][a-záéíóúñ]{3,}$/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.tsx?$/.test(name) ? [full] : [];
  });
}

/** Folders whose data modules feed tr() indirectly (e.g. treeLevels.ts labels). */
const TR_FOLDERS = /[\\/]components[\\/]radio[\\/](widgets|morse|ui)[\\/]/;
const files = walk(join(ROOT, 'components', 'radio'))
  .filter((f) => !f.endsWith('useRadioText.ts') && !f.endsWith('format.ts'))
  .filter((f) => TR_FOLDERS.test(f) || readFileSync(f, 'utf8').includes('useRadioText'));

const problems: string[] = [];
const checked = new Set<string>();

function hasKey(text: string): boolean {
  const key = uiKey(text);
  return LOCALES.every((l) => typeof dicts[l][key] === 'string');
}
function hasDyn(path: string): boolean {
  return LOCALES.every((l) => {
    let node: unknown = dicts[l];
    for (const part of path.split('.')) node = (node as Dict | undefined)?.[part];
    return typeof node === 'string';
  });
}

function literalsIn(node: ts.Node): ts.StringLiteralLike[] {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node];
  if (ts.isConditionalExpression(node)) return [...literalsIn(node.whenTrue), ...literalsIn(node.whenFalse)];
  if (ts.isParenthesizedExpression(node)) return literalsIn(node.expression);
  if (ts.isBinaryExpression(node) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) {
    return [...literalsIn(node.left), ...literalsIn(node.right)];
  }
  return [];
}

for (const file of files) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const where = (n: ts.Node) => `${rel}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
  const need = (n: ts.StringLiteralLike) => {
    const text = n.text;
    if (!text.trim() || isPlain(text) || checked.has(`${rel}\u0000${text}`)) return;
    checked.add(`${rel}\u0000${text}`);
    if (!hasKey(text)) problems.push(`${where(n)} missing translation: ${JSON.stringify(text)}`);
  };
  const isCodeContext = (n: ts.Node): boolean => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isTypeNode(p) || ts.isCaseClause(p)) return true;
      if (ts.isExpressionStatement(p) && p.expression === n) return true; // 'use client'
      if (ts.isJsxElement(p) && p.openingElement.tagName.getText(sf) === 'style') return true;
      if (ts.isJsxAttribute(p)) return CODE_ATTRS.has(p.name.getText(sf));
      if (ts.isPropertyAssignment(p) && p.name === n) return true;
      if (ts.isElementAccessExpression(p) && p.argumentExpression === n) return true;
      if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) return true;
      if (ts.isCallExpression(p)) {
        const callee = p.expression.getText(sf);
        if (/^(console\.\w+|useTranslations|t|t\.rich|t\.raw|t\.has|load)$/.test(callee) || callee.endsWith('.includes')) return true;
        if (/^(tr|tr\.msg)$/.test(callee)) return false;
      }
      if (ts.isBlock(p) || ts.isSourceFile(p)) return false;
    }
    return false;
  };

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sf);
      const [arg] = node.arguments;
      if (callee === 'tr' && arg) literalsIn(arg).forEach(need);
      if (callee === 'tr.msg' && arg && ts.isStringLiteral(arg) && !hasDyn(arg.text)) {
        problems.push(`${where(arg)} missing RadioUi.${arg.text}`);
      }
    }
    if (ts.isJsxAttribute(node) && AUTO_ATTRS.has(node.name.getText(sf)) && node.initializer) {
      const init = node.initializer;
      if (ts.isStringLiteral(init)) need(init);
      else if (ts.isJsxExpression(init) && init.expression) literalsIn(init.expression).forEach(need);
    }
    if (ts.isPropertyAssignment(node) && AUTO_PROPS.has(node.name.getText(sf))) {
      literalsIn(node.initializer).filter((l) => SPANISH.test(l.text) || /^[A-ZÁÉÍÓÚ]/.test(l.text) && /[a-z]/.test(l.text)).forEach(need);
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && SPANISH.test(node.text) && !isCodeContext(node)) {
      need(node);
    }
    if (ts.isJsxText(node)) {
      const text = node.text.trim();
      if (text && /[A-Za-zÁÉÍÓÚáéíóúñ]{2,}/.test(text) && !isPlain(text)) {
        problems.push(`${where(node)} unwrapped JSX text: ${JSON.stringify(text.slice(0, 80))}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\nradio-ui selftest: ${problems.length} problem(s) in ${files.length} files`);
  process.exit(1);
}
console.log(`radio-ui selftest passed: ${files.length} files, ${checked.size} strings, ${LOCALES.length} locales`);
