#!/usr/bin/env python3
"""Phrase-level forced alignment of the Italian narration (stdlib only).
usage: align_narration.py Narration.wav script.txt out.json
1. 10 ms RMS envelope  2. silence runs  3. DP choosing N-1 cut points (one per line boundary) so every line span
matches a character-proportional duration prediction, rewarding long silences (sentence pauses) over short ones (commas).
Output: [{i, text, start, end, dialogue}] — contiguous, start[0]=0, end[-1]=audio length."""
import sys, wave, array, json, math

wav, script, out = sys.argv[1:4]
w = wave.open(wav)
sr, n = w.getframerate(), w.getnframes()
samples = array.array('h'); samples.frombytes(w.readframes(n))
HOP = sr // 100
env = []
for k in range(0, len(samples) - HOP, HOP):
    seg = samples[k:k + HOP]
    env.append(sum(abs(x) for x in seg) / HOP)
total = n / sr
srt = sorted(env)
floor = srt[int(len(srt) * 0.08)]
peak = srt[int(len(srt) * 0.9)]
thr = max(floor * 2.2, peak * 0.035)
print(f'audio {total:.2f}s  floor {floor:.1f} peak90 {peak:.1f} thr {thr:.1f}', file=sys.stderr)

# silence runs >= 0.10 s
runs, k = [], 0
while k < len(env):
    if env[k] < thr:
        j = k
        while j < len(env) and env[j] < thr: j += 1
        if (j - k) >= 10: runs.append((k / 100, j / 100))
        k = j
    else: k += 1
# first speech / last speech
first = next(i for i, e in enumerate(env) if e >= thr) / 100
last = max(i for i, e in enumerate(env) if e >= thr) / 100
cands = [(a, b) for a, b in runs if a > first + 0.3 and b < last - 0.2]
print(f'{len(cands)} candidate pauses; speech {first:.2f}..{last:.2f}', file=sys.stderr)

lines = [l.strip().lstrip('\ufeff') for l in open(script, encoding='utf-8').read().split('\n')]
lines = [l for l in lines if l]
N = len(lines)
chars = [max(8, len(l)) for l in lines]
sumc = sum(chars)
PAUSE = 0.5
a = (last - first - PAUSE * N) / sumc
pred = [a * c + PAUSE for c in chars]
cum = [0.0]
for p in pred: cum.append(cum[-1] + p)
mid = [(x + y) / 2 for x, y in cands]
sil = [y - x for x, y in cands]

WIN = 22.0
INF = 1e18
# state: after choosing cut i (0..N-2) at candidate c ; cost(span from cut_{i-1} to cut_i for line i)
opts = []
for i in range(N - 1):
    expect = first + cum[i + 1]
    opts.append([c for c in range(len(cands)) if abs(mid[c] - expect) < WIN])
best = [dict() for _ in range(N - 1)]
back = [dict() for _ in range(N - 1)]
def span_cost(t0, t1, i):
    d = t1 - t0
    if d < 0.35: return INF
    return ((d - pred[i]) ** 2) / pred[i]
for c in opts[0]:
    best[0][c] = span_cost(first, mid[c], 0) - 6 * min(sil[c], 0.9)
for i in range(1, N - 1):
    for c in opts[i]:
        bc, bp = INF, None
        for p, pv in best[i - 1].items():
            if mid[p] >= mid[c]: continue
            v = pv + span_cost(mid[p], mid[c], i)
            if v < bc: bc, bp = v, p
        if bp is not None:
            best[i][c] = bc - 6 * min(sil[c], 0.9)
            back[i][c] = bp
# last line
fin_c, fin_v = None, INF
for p, pv in best[N - 2].items():
    v = pv + span_cost(mid[p], last, N - 1)
    if v < fin_v: fin_v, fin_c = v, p
cuts = [fin_c]
for i in range(N - 2, 0, -1): cuts.append(back[i][cuts[-1]])
cuts.reverse()
bounds = [0.0] + [round(mid[c], 3) for c in cuts] + [round(total, 3)]
res = []
def speech(a0, b0):
    ia, ib = int(a0 * 100), min(len(env) - 1, int(b0 * 100))
    s0 = next((k for k in range(ia, ib) if env[k] >= thr), ia)
    s1 = next((k for k in range(ib, ia, -1) if env[k] >= thr), ib)
    return round(s0 / 100, 3), round((s1 + 1) / 100, 3)
for i, t in enumerate(lines):
    s0, s1 = speech(bounds[i], bounds[i + 1])
    res.append({'i': i, 'text': t, 'start': bounds[i], 'end': bounds[i + 1], 's0': s0, 's1': s1, 'dialogue': t.startswith('«')})
json.dump({'duration': round(total, 3), 'speechStart': first, 'speechEnd': last, 'lines': res}, open(out, 'w'), ensure_ascii=False, indent=0)
ds = [r['end'] - r['start'] for r in res]
print(f'{N} lines; min {min(ds):.2f}s max {max(ds):.2f}s; sec/char err (mean |d-pred|) = {sum(abs(d-p) for d,p in zip(ds,pred))/N:.2f}s', file=sys.stderr)
