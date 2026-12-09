// node scripts/build-nico-storyboard.mjs  ->  episodes/nico.json
// Joins the hand-art-directed shot table (storyboard/nico-shots.mjs) with the MEASURED narration timing (timing/nico-phrases.json,
// produced by scripts/align_narration.py from the real Narration.wav).  No timecode is invented: every cut is a phrase boundary
// (or a documented split inside a line longer than the 5 s channel limit).
import fs from 'node:fs';
import shots from '../storyboard/nico-shots.mjs';

const ph = JSON.parse(fs.readFileSync('timing/nico-phrases.json', 'utf8'));
const L = ph.lines, N = L.length;
const r3 = (x) => Math.round(x * 1000) / 1000;
const T = (p) => { if (p >= N) return L[N - 1].end; const i = Math.floor(p + 1e-9); return L[i].start + (p - i) * (L[i].end - L[i].start); };
const errors = [];
const beats = [];
let prev = 0;
shots.forEach((s, k) => {
  if (Math.abs(s.a - prev) > 1e-9) errors.push(`shot #${k}: starts at ${s.a} but previous ended at ${prev}`);
  prev = s.b;
  const t0 = T(s.a), t1 = T(s.b);
  // covered lines (with the fraction that is inside the beat) -> text + speech window
  const parts = [], dlg = [];
  for (let i = Math.floor(s.a + 1e-9); i < Math.ceil(s.b - 1e-9); i++) {
    const f0 = Math.max(s.a, i) - i, f1 = Math.min(s.b, i + 1) - i;
    const words = L[i].text.split(/\s+/);
    const w0 = Math.round(f0 * words.length), w1 = f1 >= 0.999 ? words.length : Math.round(f1 * words.length);
    parts.push(words.slice(w0, Math.max(w1, w0 + 1)).join(' '));
    if (L[i].dialogue) dlg.push(i);
  }
  const {a, b, ...o} = s;
  const spk = o.s !== undefined ? o.s : o.v && o.v.s !== undefined ? o.v.s : undefined;
  let m;
  if (spk !== undefined) {
    if (dlg.length === 0 || dlg.length !== parts.length) errors.push(`shot #${k} (${s.a}-${s.b}): has a speaker but covers narration lines (lip-sync only for dialogue lines)`);
    else {
      const lo = Math.min(...dlg.map((i) => Math.max(L[i].s0, t0))) - t0;
      const hi = Math.max(...dlg.map((i) => Math.min(L[i].s1, t1))) - t0;
      m = [r3(Math.max(0, lo)), r3(Math.min(t1 - t0, hi))];
    }
  } else if (dlg.length && o.fr !== 'phone' && o.fr !== 'card') {
    // a dialogue line with no visible speaker is allowed only as reaction / phone text; nothing to do
  }
  if (m && o.s !== undefined) o.m = m;
  if (m && o.v && o.v.s !== undefined) o.v = {...o.v, m};
  beats.push({start: r3(t0), end: r3(t1), text: parts.join(' '), ...o});
});
if (Math.abs(prev - N) > 1e-9) errors.push(`table ends at ${prev}, narration has ${N} lines — the tail would be cut`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
beats[0].start = 0;
beats[beats.length - 1].end = r3(ph.duration);
const sb = {title: 'E se diventassi il ragazzo più attraente della scuola… per 7 giorni?', channel: 'italiano', fps: 30, audio: 'audio/narration.wav', beats};
fs.writeFileSync('episodes/nico.json', JSON.stringify(sb, null, 1));
const durs = beats.map((b) => b.end - b.start).sort((x, y) => x - y);
console.log(`episodes/nico.json: ${beats.length} beats, total ${ph.duration}s, median shot ${durs[Math.floor(durs.length / 2)].toFixed(2)}s, max ${durs[durs.length - 1].toFixed(2)}s, min ${durs[0].toFixed(2)}s`);
