// node scripts/make-party-bed.mjs -> public/sfx/amb_party.wav
// A MUFFLED party bed (the music heard through a wall + room murmur): soft kick, bass pulse, detuned pad, low-passed noise.  10 s loop, mono 24 kHz.
import fs from 'node:fs';
const SR = 24000, DUR = 10, N = SR * DUR, bpm = 96, beat = 60 / bpm;
const buf = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
let lp = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const bt = t % beat;
  const kick = Math.sin(2 * Math.PI * (44 * bt + 8 * (1 - Math.exp(-bt * 38)))) * Math.exp(-bt * 14) * 0.9;
  const off = (t + beat / 2) % beat;
  const bass = Math.sin(2 * Math.PI * 55 * t) * Math.exp(-off * 7) * 0.35 * (Math.floor(t / beat) % 4 === 3 ? 1.2 : 0.8);
  const pad = (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * 277.2 * t + 1) + Math.sin(2 * Math.PI * 329.6 * t + 2)) * 0.035 * (0.7 + 0.3 * Math.sin(t * 0.8));
  lp += (rnd() - lp) * 0.06;
  const murmur = lp * 0.38 * (0.6 + 0.4 * Math.sin(t * 1.3 + Math.sin(t * 0.4) * 2));
  buf[i] = kick + bass + pad + murmur;
}
// wall: one-pole low-pass ~600 Hz, then loop crossfade and normalise
let y = 0; const a = 1 - Math.exp((-2 * Math.PI * 600) / SR);
for (let i = 0; i < N; i++) { y += (buf[i] - y) * a; buf[i] = y; }
const X = Math.floor(0.08 * SR);
for (let i = 0; i < X; i++) { const k = i / X; buf[i] = buf[i] * k + buf[N - X + i] * (1 - k); }
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(buf[i]));
const pcm = Buffer.alloc((N - X) * 2);
for (let i = 0; i < N - X; i++) pcm.writeInt16LE(Math.round((buf[i] / pk) * 0.8 * 32767), i * 2);
const h = Buffer.alloc(44);
h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
fs.writeFileSync('public/sfx/amb_party.wav', Buffer.concat([h, pcm]));
console.log('public/sfx/amb_party.wav', ((N - X) / SR).toFixed(2) + 's');
