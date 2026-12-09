// node scripts/nico-chunks.mjs 40   -> {"include":[{"c":0,"s":0,"e":515},...]}  (contiguous, non-overlapping, complete)
// node scripts/nico-chunks.mjs --total -> total frame count (same rounding as the composition)
import fs from 'node:fs';
const sb = JSON.parse(fs.readFileSync('episodes/nico.json', 'utf8'));
const fps = sb.fps ?? 30;
const total = Math.round((sb.beats[sb.beats.length - 1].end - sb.beats[0].start) * fps);
if (process.argv[2] === '--total') { console.log(total); process.exit(0); }
const n = Math.max(1, Number(process.argv[2] || 40));
const per = Math.ceil(total / n);
const include = [];
for (let c = 0; c < n; c++) { const s = c * per, e = Math.min(total - 1, s + per - 1); if (s <= e) include.push({c, s, e}); }
const cover = include.reduce((a, x) => a + (x.e - x.s + 1), 0);
if (cover !== total) { console.error(`chunks cover ${cover} of ${total} frames`); process.exit(1); }
console.log(JSON.stringify({include}));
