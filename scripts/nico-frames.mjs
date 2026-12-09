// node scripts/nico-frames.mjs --every=5        -> frame numbers (mid-beat, where lip-sync is on screen) for QA stills
// node scripts/nico-frames.mjs --every=3 --sheet -> seconds (mid-beat) for contact sheets of the FINAL mp4
import fs from 'node:fs';
const sb = JSON.parse(fs.readFileSync('episodes/nico.json', 'utf8'));
const fps = sb.fps ?? 30;
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const every = Math.max(1, Number(arg('every', 5)));
const t0 = sb.beats[0].start;
const from = sb.beats.map((b) => Math.round((b.start - t0) * fps));
const end = Math.round((sb.beats[sb.beats.length - 1].end - t0) * fps);
const pick = [];
sb.beats.forEach((b, i) => {
  const dur = (i + 1 < from.length ? from[i + 1] : end) - from[i];
  // always include the "hero" beats: every speaker beat's 2nd half, mirror, reversal and ending
  const hero = b.fr === 'mirror' || b.s !== undefined || b.fr === 'card';
  if (i % every === 0 || (every > 1 && hero && i % 2 === 0 && every <= 5)) pick.push(from[i] + Math.floor(dur * 0.55));
});
const uniq = [...new Set(pick)].filter((f) => f < end).sort((a, b) => a - b);
console.log(process.argv.includes('--sheet') ? uniq.map((f) => (f / fps).toFixed(2)).join(' ') : uniq.join(' '));
