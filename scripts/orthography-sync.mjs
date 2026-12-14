// Copies src/lib/orthography/orthography.ts, the one converter, to the other projects that show siêw việt
// text. Each is a sibling checkout by default (override with SIEUVIET_CORE and MINH_WEBSITE); a missing
// one is skipped. With --check nothing is written and a copy that differs fails.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'src/lib/orthography/orthography.ts'), 'utf8');
const copies = [
  join(process.env.SIEUVIET_CORE ?? resolve(root, '../vietmoi'), 'Design/orthography.ts'),
  join(process.env.MINH_WEBSITE ?? join(homedir(), 'Projects/swe.web/legitminh.github.com'), 'src/lib/orthography.ts')
];
let stale = false;
for (const copy of copies) {
  if (!existsSync(dirname(copy))) { console.log(`skipped ${copy}`); continue; }
  if (existsSync(copy) && readFileSync(copy, 'utf8') === source) { console.log(`current ${copy}`); continue; }
  if (process.argv.includes('--check')) { console.error(`differs ${copy}`); stale = true; }
  else { writeFileSync(copy, source); console.log(`copied ${copy}`); }
}
if (stale) process.exit(1);
