// Every tutorial typing demo must type its word on every Vietnamese keyboard setup.
// Runs the committed core (static/core/sieuviet.wasm) under Node: node tests/tutorial-scripts.test.mjs
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
// Node strips types but needs explicit extensions: stage copies with .ts imports.
const stage = mkdtempSync(join(tmpdir(), 'sv-tutorial-'));
mkdirSync(join(stage, 'core'));
const copy = (from, to, fix = (s) => s) => writeFileSync(join(stage, to), fix(readFileSync(join(root, from), 'utf8')));
copy('src/lib/sv/core/bridge.ts', 'core/bridge.ts');
copy('src/lib/sv/tutorials/demo-core.ts', 'demo-core.ts', (s) => s.replace("'../core/bridge'", "'./core/bridge.ts'"));
copy('src/lib/sv/tutorials/scripts.ts', 'scripts.ts', (s) => s.replace("'./demo-core'", "'./demo-core.ts'"));
const { DemoSession } = await import(pathToFileURL(join(stage, 'demo-core.ts')).href);
const { greeting, quoc, tired } = await import(pathToFileURL(join(stage, 'scripts.ts')).href);
const bytes = readFileSync(join(root, 'static/core/sieuviet.wasm'));

const quocNgu = 'quốc ngữ';
const setups = [];
for (const arrangement of ['ortholinear', 'staggered']) for (const inputMode of ['sieuviet', 'telex', 'VNI']) for (const outputType of ['sieuviet', quocNgu])
  setups.push({ inputType: 'ascii+', inputMode, outputType, arrangement });

let failures = 0;
async function expect(keyboard, script, wanted, name) {
  const session = await DemoSession.create(bytes, keyboard);
  for (const [index, step] of script.entries()) {
    if (!session.press(step)) { failures++; console.error(`✗ ${name} ${JSON.stringify(keyboard)}: no key for step ${index} ${JSON.stringify(step)}`); return; }
  }
  const got = session.text + session.marked;
  if (got !== wanted) { failures++; console.error(`✗ ${name} ${JSON.stringify(keyboard)}: typed ${JSON.stringify(got)}, wanted ${JSON.stringify(wanted)}`); }
  else console.log(`✓ ${name} ${keyboard.inputType} ${keyboard.arrangement} ${keyboard.inputMode} → ${keyboard.outputType}${keyboard.adaptivePunctuation === false ? ' (no adaptive punctuation)' : ''}: ${JSON.stringify(got)}`);
}
for (const keyboard of setups) {
  const qn = keyboard.outputType === quocNgu;
  // siêw việt writes the /w/ offglide as w: chàw.
  await expect(keyboard, greeting(keyboard.inputMode), qn ? 'xin chào việt nam ' : 'xin chàw việt nam ', 'greeting');
  await expect(keyboard, quoc(keyboard.inputMode, keyboard.outputType), qn ? 'quốc ' : 'cuốc ', 'quoc');
  // Telex and VNI end the syllable at the mark itself (no automatic space to adapt), so both settings type "quá!".
  const typedMode = ['telex', 'VNI'].includes(keyboard.inputMode);
  const tiredWord = qn ? 'mệt quá' : 'mệt cwá';
  await expect(keyboard, tired(keyboard.inputMode), typedMode ? `${tiredWord}!` : `${tiredWord}! `, 'tired');
  await expect({ ...keyboard, adaptivePunctuation: false }, tired(keyboard.inputMode), typedMode ? `${tiredWord}!` : `${tiredWord} !`, 'tired');
}
if (failures) { console.error(`${failures} failed`); process.exit(1); }
