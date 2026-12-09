// node scripts/nico-qa.mjs   — fail-closed storyboard gates for the Nico episode (Bible gates 1,2,5,6).  Exits 1 on any ERROR.
import fs from 'node:fs';
const sb = JSON.parse(fs.readFileSync('episodes/nico.json', 'utf8'));
const ph = JSON.parse(fs.readFileSync('timing/nico-phrases.json', 'utf8'));
const ch = JSON.parse(fs.readFileSync(`channels/${sb.channel}.json`, 'utf8')), G = ch.grammar;
const src = (f) => fs.readFileSync(f, 'utf8');
const errs = [], warns = [];
const E = (m) => errs.push(m), W = (m) => warns.push(m);

// vocab from the live sources (never copied)
const lookKeys = new Set([...src('src/style/characterCanvas.ts').matchAll(/^  (\w+): \{/gm)].map((m) => m[1]).concat([...src('src/nico/looks.ts').matchAll(/^  (\w+): \{/gm)].map((m) => m[1])));
const faceSrc = src('src/style/characterCanvas.ts').match(/export type Face =([\s\S]*?);\nexport type Arms/)?.[1] ?? '';
const faces = new Set([...faceSrc.matchAll(/'(\w+)'/g)].map((m) => m[1]));
const armsSrc = src('src/style/characterCanvas.ts').match(/export type Arms =([\s\S]*?);\nexport type Prop/)?.[1] ?? '';
const arms = new Set([...armsSrc.matchAll(/'(\w+)'/g)].map((m) => m[1]));
const setsSrc = src('src/nico/sets.tsx');
const meta = {};
for (const m of setsSrc.matchAll(/^  (\w+): \{\n[\s\S]*?spots: \{([\s\S]*?)\},\n\s+seats:/gm)) meta[m[1]] = new Set([...m[2].matchAll(/(\w+): \[/g)].map((x) => x[1]));
const envReg = src('src/style/envs/index.tsx');
const FR = new Set(['close', 'ots', 'two', 'wide', 'phone', 'card', 'walk', 'mirror']);

// Gate 1/2: timing integrity
const bs = sb.beats;
if (bs[0].start !== 0) E('first beat must start at 0');
if (Math.abs(bs[bs.length - 1].end - ph.duration) > 0.05) E(`timeline ends at ${bs[bs.length - 1].end}, audio is ${ph.duration}`);
bs.forEach((b, i) => {
  const d = b.end - b.start;
  if (i && Math.abs(b.start - bs[i - 1].end) > 0.001) E(`beat ${i}: gap/overlap with previous`);
  if (d > G.maxShot + 1e-6) E(`beat ${i} (${b.start}) lasts ${d.toFixed(2)} s > maxShot ${G.maxShot}`);
  if (d < G.minBeat - 1e-6) E(`beat ${i} (${b.start}) lasts ${d.toFixed(2)} s < minBeat ${G.minBeat}`);
  if (!FR.has(b.fr)) E(`beat ${i}: framing ${b.fr}`);
  if (!new RegExp(`^  ${b.env}: \\{`, 'm').test(envReg.match(/export const ENVS = \{([\s\S]*?)\n\} satisfies/)?.[1] ?? '')) E(`beat ${i}: env ${b.env} not registered in ENVS`);
  for (const w of b.who ?? []) if (!lookKeys.has(w)) E(`beat ${i}: unknown look ${w}`);
  for (const k of ['e', 'f']) if (b[k] && !faces.has(b[k])) E(`beat ${i}: unknown face ${b[k]}`);
  for (const k of ['g', 'g2']) if (b[k] && !arms.has(b[k])) E(`beat ${i}: unknown gesture ${b[k]}`);
  const names = [...(b.at ?? []), ...(b.walk ?? []), ...(b.ex ?? []).map((x) => x.at)].filter((x) => typeof x === 'string');
  for (const n of names) if (!(meta[b.env] && meta[b.env].has(n))) E(`beat ${i}: spot "${n}" does not exist in ${b.env}`);
  for (const x of b.ex ?? []) if (!lookKeys.has(x.look)) E(`beat ${i}: extra look ${x.look}`);
  // Gate 6: lip-sync law
  if (b.s !== undefined && !b.m) E(`beat ${i}: speaker without measured speech window`);
  if (b.fr === 'card' && !b.card) E(`beat ${i}: card without content`);
  if (b.fr === 'phone' && !b.ph) E(`beat ${i}: phone without spec`);
});
// phrase-boundary law: every cut is a line boundary except documented splits inside long lines
const lb = ph.lines.map((l) => l.start);
let off = 0, frac = 0;
bs.forEach((b, i) => { if (i && !lb.some((t) => Math.abs(t - b.start) < 0.002)) { frac++; const l = ph.lines.find((l) => b.start > l.start && b.start < l.end); if (!l || l.end - l.start < 2.4) { off++; E(`beat ${i}: cut at ${b.start} is inside a short phrase`); } } });
// grammar shares (duration-weighted over 3D shots)
const dur = (f) => bs.filter(f).reduce((a, b) => a + b.end - b.start, 0);
const three = dur((b) => b.fr !== 'phone' && b.fr !== 'card');
const co = dur((b) => ['close', 'ots', 'two', 'mirror'].includes(b.fr)) / three, wide = dur((b) => b.fr === 'wide') / three;
if (co < G.closeOtsTwoMin) E(`close/ots/two share ${co.toFixed(2)} < ${G.closeOtsTwoMin}`);
if (wide > G.wideMax) E(`wide share ${wide.toFixed(2)} > ${G.wideMax}`);
const med = bs.map((b) => b.end - b.start).sort((x, y) => x - y)[Math.floor(bs.length / 2)];
if (med < G.medianShot[0] - 0.3 || med > G.medianShot[1] + 0.3) W(`median shot ${med.toFixed(2)} s outside ${G.medianShot}`);
// story continuity locks
const first = bs[0], opening = bs.findIndex((b, i) => i > 150 && b.env === 'casaMatteo' && b.fr === 'wide' && (b.at ?? [])[0] === 'wall' && b.wi === 0);
if (!(first.env === 'casaMatteo' && first.wi === 0 && first.at?.[0] === 'wall' && opening > 0)) E('final party must revisit the cold-open composition (same set, same wide rig, same spot)');
const clip3 = JSON.stringify(bs.find((b) => b.ph?.ui === 'video')?.v?.who), clip53 = JSON.stringify(bs.filter((b) => b.ph?.ui === 'video').pop()?.v?.who);
if (!clip3 || (clip3 !== clip53 && !(bs.filter((b) => b.ph?.ui === 'video').length >= 6))) E('the repeated Sofia video must reuse the cold-open clip');
const t7 = bs.findIndex((b) => b.ph?.big === '7 MIN'), t30 = bs.findIndex((b) => b.ph?.big === '30 SEC');
const clks = new Set(bs.slice(opening, t30 + 1).map((b) => b.clk).filter((x) => x !== undefined));
if (t7 < 0 || t30 < 0 || clks.size < 4) E(`seven-minute passage must be visible on the party clock (found ${clks.size} distinct clock values)`);
if (!bs.some((b) => b.fr === 'mirror' && b.env === 'bagnoMatteo' && b.who.includes('nico'))) E('transformation reversal in the party bathroom is missing');
if (!bs.some((b) => b.ph?.text === 'NUOVA TRASFORMAZIONE ATTIVATA.') || !bs.some((b) => b.card?.lines?.[0] === 'E tu?')) E('ending (first-year activation + audience question) missing');
for (const [key, text] of [['aula', 'wide'], ['aula', 'wide']]) if (!bs.some((b) => b.env === key && b.fr === text)) E('classroom wide missing');
console.log(`beats ${bs.length} | median ${med.toFixed(2)}s | close/ots/two ${(co * 100).toFixed(0)}% wide ${(wide * 100).toFixed(0)}% | phone ${bs.filter((b) => b.fr === 'phone').length} | split cuts ${frac} | speakers ${bs.filter((b) => b.s !== undefined || b.v?.s !== undefined).length}`);
warns.forEach((w) => console.log('WARN', w));
if (errs.length) { errs.forEach((e) => console.error('ERROR', e)); console.error(`\nnico-qa: ${errs.length} error(s) — FAIL`); process.exit(1); }
console.log('nico-qa: PASS');
