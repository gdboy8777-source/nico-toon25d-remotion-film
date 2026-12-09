// node scripts/nico-mix.mjs -> out/nico_mix.wav : narration (1.0) + soft ambience beds + sparse motivated SFX, ducked under the voice.
// Mirror of the plan in src/nico/NicoEpisode.tsx (same frames, same ids); channel audio law: SFX/ambience <= 0.1 of the voice, x0.7 duck under narration.
import fs from 'node:fs';
const sb = JSON.parse(fs.readFileSync('episodes/nico.json', 'utf8'));
const ch = JSON.parse(fs.readFileSync(`channels/${sb.channel}.json`, 'utf8'));
const fps = sb.fps ?? 30;
const cap = 0.1 * ch.audio.narration;
const MIX = {narr: ch.audio.narration, sfx: Math.min(cap, ch.audio.sfx) * 0.7, amb: Math.min(cap, ch.audio.ambience) * 0.7};
const AMB = {aula: 'room', corridoio: 'hall', ingresso: 'street', cameraNico: 'room', bagnoNico: 'hum', bagnoMatteo: 'party', casaMatteo: 'party'};

function readWav(p) {
  const b = fs.readFileSync(p); let o = 12, fmt, data;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = {ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22)}; if (id === 'data') { data = b.subarray(o + 8, o + 8 + Math.min(sz, b.length - o - 8)); break; } o += 8 + sz + (sz & 1); }
  if (!fmt || fmt.bits !== 16) throw new Error(`${p}: need 16-bit PCM`);
  const n = Math.floor(data.length / 2 / fmt.ch), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = data.readInt16LE(i * fmt.ch * 2) / 32768;
  return {sr: fmt.sr, x};
}
const narr = readWav('public/audio/narration.wav');
const SR = narr.sr, total = narr.x.length;
const resample = (w) => { if (w.sr === SR) return w.x; const k = w.sr / SR, n = Math.floor(w.x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * k, a = Math.floor(p), f = p - a; y[i] = w.x[a] * (1 - f) + (w.x[a + 1] ?? w.x[a]) * f; } return y; };
const cache = {}; const load = (n) => (cache[n] ??= resample(readWav(`public/sfx/${n}.wav`)));

const t0 = sb.beats[0].start;
const from = sb.beats.map((b) => Math.round((b.start - t0) * fps));
const end = Math.round((sb.beats[sb.beats.length - 1].end - t0) * fps);
const fx = new Float32Array(total);
const place = (name, frame, vol, maxSec = 1.3) => { const s = load(name), a = Math.round((frame / fps) * SR); const len = Math.min(s.length, Math.round(maxSec * SR)); for (let i = 0; i < len && a + i < total; i++) { const fade = i > len - 0.05 * SR ? (len - i) / (0.05 * SR) : 1; if (a + i >= 0) fx[a + i] += s[i] * vol * fade; } };
const bed = (name, f0, dur) => { const s = load(`amb_${name}`), a = Math.round((f0 / fps) * SR), n = Math.round((dur / fps) * SR), fi = Math.round(0.4 * SR); for (let i = 0; i < n && a + i < total; i++) { const g = Math.min(1, i / fi, (n - i) / fi); fx[a + i] += s[i % s.length] * MIX.amb * Math.max(0, g); } };

const beds = [];
let events = 0;
sb.beats.forEach((b, i) => {
  const f0 = from[i], d = (i + 1 < from.length ? from[i + 1] : end) - f0;
  if (b.fr !== 'card') { const k = AMB[b.env] ?? 'room'; const last = beds[beds.length - 1]; if (last && last.k === k && sb.beats[i - 1]?.env === b.env) last.d = f0 + d - last.f; else beds.push({k, f: f0, d}); }
  const add = (fr, n, k = 1) => { place(n, fr, MIX.sfx * k); events++; };
  if (i > 0 && sb.beats[i - 1].env !== b.env && b.fr !== 'card') add(f0 - 3, 'whoosh', 0.9);
  if (b.fr === 'phone') add(f0 + 2, b.ph?.ui === 'lock' ? 'pop' : 'tick', b.ph?.ui === 'lock' ? 1.1 : 0.8);
  if (b.fr === 'phone' && b.ph?.ui === 'ask' && typeof b.ph.press === 'number') add(f0 + Math.round(b.ph.press * fps), 'pop', 1.2);
  if (b.fr === 'phone' && b.ph?.ui === 'black' && b.ph.text) add(f0 + Math.round((b.ph.at ?? 0.4) * fps), 'ding', 0.9);
  if (b.fr === 'phone' && b.ph?.ui === 'timer' && b.ph.warn) add(f0 + 3, 'tick', 1);
  if (b.fr === 'walk') for (let f = 4; f < d - 3; f += Math.round(fps * 0.34)) add(f0 + f, 'step', 0.5);
  if (b.fr === 'card' && b.card?.ring) add(f0 + 4, 'tension', 0.8);
  if (b.sfx) add(f0 + 4, b.sfx, 1);
});
beds.forEach((x) => bed(x.k, x.f, x.d));

// duck the effects under the voice (20 ms envelope, ~-4 dB, smoothed) so SFX never mask a consonant
const win = Math.round(0.02 * SR), env = new Float32Array(Math.ceil(total / win));
for (let k = 0; k < env.length; k++) { let s = 0; const a = k * win, b = Math.min(total, a + win); for (let i = a; i < b; i++) s += narr.x[i] * narr.x[i]; env[k] = Math.sqrt(s / Math.max(1, b - a)); }
let g = 1; const out = new Float32Array(total);
for (let k = 0; k < env.length; k++) { const target = env[k] > 0.02 ? 0.6 : 1; g += (target - g) * (target < g ? 0.35 : 0.04); for (let i = k * win; i < Math.min(total, (k + 1) * win); i++) out[i] = narr.x[i] * MIX.narr + fx[i] * g; }
let pk = 0; for (let i = 0; i < total; i++) pk = Math.max(pk, Math.abs(out[i]));
const scale = pk > 0.97 ? 0.97 / pk : 1;
const pcm = Buffer.alloc(total * 2); for (let i = 0; i < total; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * scale)) * 32767), i * 2);
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
fs.mkdirSync('out', {recursive: true}); fs.writeFileSync('out/nico_mix.wav', Buffer.concat([h, pcm]));
console.log(`mix: ${(total / SR).toFixed(2)} s @ ${SR} Hz | beds ${beds.length} | sfx ${events} | peak ${pk.toFixed(3)} (scale ${scale.toFixed(3)}) | sfx gain ${MIX.sfx.toFixed(3)} amb ${MIX.amb.toFixed(3)}`);
