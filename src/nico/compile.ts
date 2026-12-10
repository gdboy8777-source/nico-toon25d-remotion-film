/**
 * Nico compiler: NBeat (transcript-timed) -> ShotSpec for the existing Stage.
 * Cameras, eyelines and light direction are DERIVED from world positions so they stay consistent in every set:
 *   close  : lens in front of the subject, partner side -> gaze / body yaw
 *   ots    : lens behind the partner's shoulder, partner = true back-of-head foreground (dark), subject in focus
 *   two    : lens perpendicular to the A-B line, both bodies yawed toward each other
 *   wide   : authored in-room rigs (SETMETA.wide) + staggered conversation groups
 *   walk   : tracking move along the path (front-retreating or side)
 *   mirror : lens behind the shoulder, matched reflection sprite (same acting tracks, perspective-correct size/position)
 *   phone  : room as bokeh + phone overlay (see phone.tsx); video / photo screens use a nested Stage
 *   card   : black title card
 * Lip-sync law: ONLY the beat's speaker gets talk/mouth (window = measured speech onset/offset); everyone else — incl. extras — is mouth-silent.
 */
import type {ShotSpec} from '../style/Stage';
import type {ActorSpec} from '../style/Actor';
import {HEAD_TOP} from '../style/Actor';
import {ENVS} from '../style/envs';
import type {CamKey, CamSpec} from '../style/camera';
import type {Arms, Face, Prop} from '../style/characterCanvas';
import {LOOKS} from '../style/characterCanvas';
import type {Gaze, Reaction} from '../perform/acting';
import {act, speechEnvelope} from '../perform/acting';
import {K, clamp} from '../style/util';
import {groupsAt} from '../episode/recipes';
import {TEEN_POOL, registerNicoLooks} from './looks';
import {SETMETA} from './sets';
import type {SetMeta} from './sets';

registerNicoLooks();

type Pt = [number, number];
export type NFr = 'close' | 'ots' | 'two' | 'wide' | 'phone' | 'card' | 'walk' | 'mirror';
export interface NBeat {
  start: number; end: number; text: string;
  env: string; fr: NFr; who: string[];
  at?: Array<string | Pt>;
  e?: Face; f?: Face; s?: 0 | 1;
  g?: Arms; g2?: Arms; r?: Reaction; r2?: Reaction; z?: Gaze;
  az?: number; dist?: number; fov?: number;
  walk?: [string | Pt, string | Pt];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ph?: any; v?: Partial<NBeat>;
  bg?: number; tod?: 'day' | 'golden' | 'dusk' | 'night'; clk?: number;
  cam?: string; rack?: boolean; prop?: Prop; sit?: boolean[]; tone?: string;
  /** speech window [t0, t1] in beat-local seconds (measured on the narration) */
  m?: [number, number];
  seed?: number; sfx?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  card?: any;
  ex?: Array<{look: string; at: string | Pt; face?: Face; sit?: boolean; back?: boolean; prop?: Prop}>;
  hand?: 'one' | 'two' | 'none';
  wi?: number; skin?: string;
  tr?: 'fade' | 'whip';
}
export interface Compiled {
  kind: 'stage' | 'card' | 'phone';
  shot?: ShotSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  phone?: any;
  inner?: ShotSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  card?: any;
  camKind: string;
  hand?: 'one' | 'two' | 'none';
}
export interface NicoStoryboard {title: string; channel: string; fps?: number; audio?: string; beats: NBeat[]}

const D2R = Math.PI / 180;
const fwdOf = (az: number): Pt => [Math.sin(az * D2R), -Math.cos(az * D2R)];
const rightOf = (f: Pt): Pt => [-f[1], f[0]];
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const norm = (a: Pt): Pt => { const n = Math.hypot(a[0], a[1]) || 1; return [a[0] / n, a[1] / n]; };
const hashN = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
const inB = (p: Pt, m: SetMeta) => p[0] >= m.bounds[0] && p[0] <= m.bounds[1] && p[1] >= m.bounds[2] && p[1] <= m.bounds[3];
const clampB = (p: Pt, m: SetMeta): Pt => [clamp(p[0], m.bounds[0], m.bounds[1]), clamp(p[1], m.bounds[2], m.bounds[3])];
const DEFAULT_AZ: Record<string, number> = {aula: 180, corridoio: 0, ingresso: 0, cameraNico: 0, bagnoNico: 0, bagnoMatteo: 0, casaMatteo: 0};
const TONES: Record<string, {sat?: number; contrast?: number; vignette?: number}> = {
  cool: {sat: 1.0}, rich: {sat: 1.12, contrast: 1.12}, tense: {sat: 0.9, contrast: 1.2, vignette: 0.8},
  final: {sat: 0.8, contrast: 1.16, vignette: 0.8}, dark: {sat: 0.85, vignette: 0.82},
};
/** story-phase tone = multiplier on the set's own saturation (never an absolute override that would leave the measured palette band) */
const gradeOf = (env: string, t?: {sat?: number; contrast?: number; vignette?: number}) => {
  if (!t) return undefined;
  const base = (ENVS as unknown as Record<string, {grade: {saturation?: number}}>)[env]?.grade?.saturation ?? 1;
  return {saturation: base * (t.sat ?? 1), ...(t.contrast ? {contrast: t.contrast} : {}), ...(t.vignette ? {vignette: t.vignette} : {})};
};

function spotOf(env: string, ref: string | Pt | undefined, fb?: Pt): Pt {
  if (Array.isArray(ref)) return ref;
  if (typeof ref === 'string') {
    const p = SETMETA[env]?.spots[ref];
    if (!p) throw new Error(`spot "${ref}" does not exist in set ${env} (have: ${Object.keys(SETMETA[env]?.spots ?? {}).join(', ')})`);
    return p;
  }
  if (fb) return fb;
  throw new Error(`no position for actor in ${env}`);
}
const isSeatedSpot = (env: string, ref: string | Pt | undefined) => typeof ref === 'string' && ((env === 'aula' && (ref === 'nico' || ref === 'leo' || ref === 'primo' || ref === 'desk')) || (env === 'cameraNico' && (ref === 'nico' || ref === 'bed')));

const dialogText = (t: string) => t.replace(/[«»]/g, '').replace(/\s+/g, ' ').trim();

/** camera motion catalogue — deterministic, never the same twice in a row */
const MOVES = ['push', 'truckR', 'pull', 'arc', 'truckL', 'rise', 'hand'];
function pickMove(i: number, seed: number, prev: string | undefined, want?: string): string {
  if (want) return want;
  let k = MOVES[Math.floor(hashN(seed + i * 13) * MOVES.length)];
  if (k === prev) k = MOVES[(MOVES.indexOf(k) + 3) % MOVES.length];
  return k;
}
function moveCam(a: CamKey, kind: string, dur: number, m: SetMeta): {b: CamKey; handheld: number} {
  const f: Pt = norm([a.look[0] - a.pos[0], a.look[2] - a.pos[2]]);
  const r = rightOf(f);
  const amt = Math.min(1.2, dur / 4);
  const mv = (dx: number, dy: number, dz: number, lk = 0): CamKey => {
    const p = clampB([a.pos[0] + dx, a.pos[2] + dz], m);
    return {...a, pos: [p[0], a.pos[1] + dy, p[1]], look: [a.look[0] + lk * r[0], a.look[1] - dy * 0.15, a.look[2] + lk * r[1]]};
  };
  switch (kind) {
    case 'push': return {b: mv(f[0] * 0.42 * amt, 0, f[1] * 0.42 * amt), handheld: 0.35};
    case 'pull': return {b: mv(-f[0] * 0.5 * amt, 0.02, -f[1] * 0.5 * amt), handheld: 0.3};
    case 'truckR': return {b: mv(r[0] * 0.55 * amt, 0, r[1] * 0.55 * amt, 0.22 * amt), handheld: 0.3};
    case 'truckL': return {b: mv(-r[0] * 0.55 * amt, 0, -r[1] * 0.55 * amt, -0.22 * amt), handheld: 0.3};
    case 'rise': return {b: mv(f[0] * 0.15, 0.24 * amt, f[1] * 0.15), handheld: 0.28};
    case 'arc': { const d = Math.hypot(a.look[0] - a.pos[0], a.look[2] - a.pos[2]); const ang = 0.16 * amt; const c0: Pt = [a.look[0], a.look[2]]; const v: Pt = [a.pos[0] - c0[0], a.pos[2] - c0[1]]; const nv: Pt = [v[0] * Math.cos(ang) - v[1] * Math.sin(ang), v[0] * Math.sin(ang) + v[1] * Math.cos(ang)]; const p = clampB([c0[0] + nv[0], c0[1] + nv[1]], m); return {b: {...a, pos: [p[0], a.pos[1], p[1]]}, handheld: d > 0 ? 0.3 : 0.3}; }
    case 'hand': return {b: mv(f[0] * 0.2, 0, f[1] * 0.2), handheld: 0.95};
    default: return {b: a, handheld: 0.35};
  }
}

export interface Ctx {prevCam?: string; last?: [Arms | undefined, Arms | undefined]; index: number}

/** the main per-beat compile */
export function compileBeat(b: NBeat, ctx: Ctx): Compiled {
  const i = ctx.index;
  const dur = Math.max(0.5, b.end - b.start);
  const seed = b.seed ?? 100 + i * 7;
  if (b.fr === 'card') return {kind: 'card', card: b.card, camKind: 'card'};
  const m = SETMETA[b.env];
  if (!m) throw new Error(`beat ${i}: unknown set ${b.env}`);
  for (const w of b.who) if (!LOOKS[w]) throw new Error(`beat ${i}: unknown look ${w}`);
  const who0 = b.who[0], who1 = b.who[1];

  /* ---- video / photo inside the phone: compile the inner mini-shot with the SAME machinery (own seed, no letterbox) ---- */
  let inner: ShotSpec | undefined;
  if (b.fr === 'phone' && b.v) {
    const vb: NBeat = {start: b.start, end: b.end, text: b.text, env: 'casaMatteo', fr: 'close', who: ['sofia', 'amica1'], ...b.v} as NBeat;
    inner = compileBeat(vb, {index: i + 500, prevCam: undefined, last: undefined}).shot;
  }

  const p0Ref = b.at?.[0] ?? who0;
  const p1Ref = b.at?.[1] ?? who1;
  const P0: Pt = b.at?.[0] !== undefined ? spotOf(b.env, b.at[0]) : (m.spots[who0] ?? m.spots.nico ?? (Object.values(m.spots)[0] as Pt));
  const P1: Pt | undefined = who1 ? (b.at?.[1] !== undefined ? spotOf(b.env, b.at[1]) : (m.spots[who1] ?? [P0[0] + 1.0, P0[1]])) : undefined;
  const sit0 = b.sit?.[0] ?? isSeatedSpot(b.env, p0Ref);
  const sit1 = b.sit?.[1] ?? isSeatedSpot(b.env, p1Ref);
  const az0 = b.az ?? DEFAULT_AZ[b.env] ?? 0;
  const keyV = norm(m.key);

  /* ---- camera ---- */
  const eye = (sit0 ? 1.3 : 1.42) + (b.fr === 'wide' ? 0 : 0);
  let a: CamKey;
  let f: Pt = fwdOf(az0);
  let dof = 28, hand = 0.4, fov = b.fov ?? 28;
  let reflect: ActorSpec | undefined;
  const walkEnds: [Pt, Pt] | undefined = b.walk ? [spotOf(b.env, b.walk[0]), spotOf(b.env, b.walk[1])] : undefined;
  let camSpec: CamSpec;
  let kind = b.fr;

  const finish = (A: CamKey, want?: string, dofV = dof, focusP?: [number, number, number][]) => {
    const mv = pickMove(i, seed, ctx.prevCam, b.cam ?? want);
    const {b: B, handheld} = moveCam(A, mv, dur, m);
    kind = mv as typeof kind;
    const cs: CamSpec = {a: A, b: B, handheld: Math.max(handheld, hand * 0.7), dof: dofV, seed, focus: (focusP ?? []).map((p, k) => ({t: k === 0 ? 0 : dur * 0.55, p}))};
    return cs;
  };
  const head = (P: Pt, seated: boolean): [number, number, number] => [P[0], HEAD_TOP * 0.9 - (seated ? 0.13 : 0), P[1]];

  const placeBehind = (target: Pt, dir: Pt, d: number): Pt => [target[0] - dir[0] * d, target[1] - dir[1] * d];

  if (b.fr === 'wide') {
    const w = m.wide[(b.wi ?? Math.floor(hashN(seed) * m.wide.length)) % m.wide.length];
    a = {...w, pos: [...w.pos] as [number, number, number], look: [...w.look] as [number, number, number]};
    if (b.az !== undefined) { const c = placeBehind(P0, fwdOf(b.az), 5.0); const cc = clampB(c, m); a = {pos: [cc[0], 2.0, cc[1]], look: [P0[0], 1.25, P0[1]], fov: 42}; }
    dof = 11; hand = 0.55;
    const ff: Pt = norm([a.look[0] - a.pos[0], a.look[2] - a.pos[2]]); f = ff;
    camSpec = finish(a, undefined, dof, [head(P0, sit0)]);
  } else if (b.fr === 'two' && P1) {
    const mid: Pt = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
    const sep = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
    const d = Math.max(2.9, sep * 1.8 + 1.5);
    const ab = norm([P1[0] - P0[0], P1[1] - P0[1]]);
    const cands: Pt[] = b.az !== undefined ? [fwdOf(b.az)] : [norm([-ab[1], ab[0]]), norm([ab[1], -ab[0]]), fwdOf(az0)];
    f = cands.find((c) => inB(placeBehind(mid, c, d), m)) ?? cands[0];
    const c = clampB(placeBehind(mid, f, d), m);
    fov = b.fov ?? 31; dof = 22;
    a = {pos: [c[0], 1.4, c[1]], look: [mid[0], 1.36, mid[1]], fov};
    camSpec = finish(a, undefined, dof, [head(P0, sit0)]);
  } else if (b.fr === 'ots' && P1) {
    // lens behind the partner (back-of-head foreground), subject in focus
    const u = norm([P0[0] - P1[0], P0[1] - P1[1]]);
    const sg = hashN(seed + 3) < 0.5 ? 1 : -1;
    const r = rightOf(u);
    const tryCam = (s: number): Pt => [P1[0] - u[0] * 1.25 + r[0] * 0.5 * s, P1[1] - u[1] * 1.25 + r[1] * 0.5 * s];
    let c = tryCam(sg);
    if (!inB(c, m)) c = tryCam(-sg);
    const cc = clampB(c, m);
    f = norm([P0[0] - cc[0], P0[1] - cc[1]]);
    fov = b.fov ?? 28; dof = 24;
    a = {pos: [cc[0], eye + 0.08, cc[1]], look: [P0[0] + r[0] * 0.08 * sg, sit0 ? 1.36 : 1.5, P0[1] + r[1] * 0.08 * sg], fov};
    camSpec = finish(a, undefined, dof, [head(P0, sit0)]);
  } else if (b.fr === 'walk' && walkEnds) {
    const [A0, B0] = walkEnds;
    const dir = norm([B0[0] - A0[0], B0[1] - A0[1]]);
    if (b.cam === 'side') {
      const r = rightOf(dir);
      const off = 3.3;
      const sA = clampB([A0[0] + r[0] * off, A0[1] + r[1] * off], m), sB = clampB([B0[0] + r[0] * off, B0[1] + r[1] * off], m);
      f = norm([-r[0], -r[1]]);
      a = {pos: [sA[0], 1.35, sA[1]], look: [A0[0], 1.4, A0[1]], fov: 32};
      camSpec = {a, b: {pos: [sB[0], 1.35, sB[1]], look: [B0[0], 1.4, B0[1]], fov: 32}, handheld: 0.7, bob: 0.5, dof: 18, seed, focus: [{t: 0, p: head(A0, false)}], ease: 'inOut'};
      kind = 'walk';
    } else {
      // camera AHEAD of the walker, retreating (we see the face; billboards are never seen from behind)
      const d = 3.0;
      const cA = clampB([A0[0] + dir[0] * d, A0[1] + dir[1] * d], m), cB = clampB([B0[0] + dir[0] * d, B0[1] + dir[1] * d], m);
      f = norm([-dir[0], -dir[1]]);
      a = {pos: [cA[0], 1.3, cA[1]], look: [A0[0], 1.45, A0[1]], fov: 33};
      camSpec = {a, b: {pos: [cB[0], 1.3, cB[1]], look: [B0[0], 1.45, B0[1]], fov: 33}, handheld: 0.6, bob: 0.6, dof: 20, seed, focus: [{t: 0, p: head(A0, false)}]};
      kind = 'walk';
    }
  } else if (b.fr === 'mirror') {
    const x0 = P0[0];
    const camX = x0 + 0.8;
    const zc = 1.5;
    const mz = -2.37, z0 = P0[1];
    const zv = mz - (z0 - mz); // depth of the virtual image
    const tt = (zc - (mz + 0.07)) / (zc - zv);
    const xr = camX + (x0 - camX) * tt;
    const yr = 1.46 + (1.55 - 1.46) * tt;
    const sc = tt;
    f = [-0.2, -1];
    fov = b.fov ?? 33; dof = 18;
    a = {pos: [camX, 1.46, zc], look: [xr - 0.05, 1.5, mz], fov};
    const mv = pickMove(i, seed, ctx.prevCam, b.cam ?? 'push');
    const {b: B, handheld} = moveCam(a, mv, dur, m);
    kind = mv as typeof kind;
    camSpec = {a, b: B, handheld: Math.max(0.3, handheld), dof, seed, focus: [{t: 0, p: [xr, yr, mz + 0.07]}]};
    reflect = {look: who1 ?? who0, at: [xr, mz + 0.07], y: yr - 1.55 * sc, scale: sc, focus: true, legs: false, seed: seed + 9};
  } else if (b.fr === 'phone') {
    const c = clampB(placeBehind(P0, f, 2.2), m);
    a = {pos: [c[0], 1.3, c[1]], look: [P0[0], 1.25, P0[1]], fov: 34};
    camSpec = {a, b: {...a, pos: [c[0] + 0.1, 1.3, c[1] - 0.05]}, handheld: 0.5, dof: 80, seed, focus: [{t: 0, p: 0.35}]};
    kind = 'phone';
  } else {
    // close (default)
    const d = b.dist ?? 2.4;
    let ff = fwdOf(az0);
    // prefer a lens position that is inside the room without clamping
    for (const delta of [0, 25, -25, 50, -50]) { const g = fwdOf(az0 + delta); if (inB(placeBehind(P0, g, d), m)) { ff = g; break; } }
    f = ff;
    const c = clampB(placeBehind(P0, f, d), m);
    fov = b.fov ?? 27;
    a = {pos: [c[0], eye, c[1]], look: [P0[0], sit0 ? 1.36 : 1.46, P0[1]], fov};
    camSpec = finish(a, undefined, 30, [head(P0, sit0)]);
  }

  const r = rightOf(f);
  const partnerSide = (P: Pt | undefined, o: Pt): 1 | -1 => (P && dot([P[0] - o[0], P[1] - o[1]], r) < 0 ? -1 : 1);
  const side = partnerSide(P1, P0);

  /* ---- acting ---- */
  const speaker = b.s;
  const quote = dialogText(b.text);
  const mk = (look: string, role: 0 | 1, face: Face | undefined, speaking: boolean, react: Reaction | undefined, gaze: Gaze | undefined, gesture: Arms | undefined, sd: number) => {
    const A = act(look, {text: speaking ? quote : undefined, face, speaking, react, gaze, gesture}, dur, sd, role, side, {lastGesture: ctx.last?.[role], boost: 1.6});
    if (speaking && b.m) { A.mouth = speechEnvelope(quote, b.m[0], b.m[1], sd); A.talk = [[b.m[0], b.m[1]]]; }
    if (!speaking) { A.talk = undefined; A.mouth = undefined; }
    return A;
  };
  const A0 = mk(who0, 0, b.e, speaker === 0, b.r, b.z, b.g, seed);
  const A1 = who1 ? mk(who1, 1, b.f, speaker === 1, b.r2, undefined, b.g2, seed + 1) : undefined;
  ctx.last = [A0.gestureUsed, A1?.gestureUsed];

  const light = {lightDir: clamp(dot(keyV, r) * 1.4, -1, 1)};
  const tone = b.tone ? TONES[b.tone] : undefined;
  const phoneArms: {arms?: Arms; prop?: Prop} = b.prop === 'phone' ? {arms: 'propUp' as Arms, prop: 'phone' as Prop} : {};

  const actors: ActorSpec[] = [];
  const principal = (look: string, P: Pt, A: typeof A0, role: 0 | 1, sit: boolean, extra: Partial<ActorSpec>): ActorSpec => ({
    look, at: P, legs: true, sit, ...A, seed: seed + role, ...extra,
  });
  const facing0 = P1 ? 0.5 * side : 0.3 * side;
  const ap = A0.arms; // keep acting arms unless a phone is held

  if (b.fr === 'mirror') {
    // the real actor seen from behind + the matched reflection (same face/arm/blink tracks => synchronised)
    actors.push(principal(who0, P0, A0, 0, false, {back: true, tint: '#8f88aa', focus: false, face: undefined, lookX: undefined, ...phoneArms, arms: phoneArms.arms ?? ap}));
    if (reflect) actors.push({...reflect, ...A0, ...phoneArms, arms: phoneArms.arms ?? ap, look: reflect.look, at: reflect.at, y: reflect.y, scale: reflect.scale, focus: true, legs: false, tint: '#e9edff', seed: seed + 9} as ActorSpec);
  } else if (b.fr === 'phone') {
    actors.push(principal(who0, P0, A0, 0, sit0, {facing: 0, ...phoneArms}));
  } else {
    const wk = walkEnds ? {at: walkEnds[0], walk: {to: walkEnds[1], t0: 0, t1: dur}} : {};
    actors.push(principal(who0, P0, A0, 0, sit0 && !walkEnds, {focus: true, facing: K([[0, facing0]]), ...phoneArms, arms: phoneArms.arms ?? ap, ...wk}));
    if (who1 && P1 && (b.fr === 'ots' || b.fr === 'two' || b.fr === 'wide')) {
      const back = b.fr === 'ots';
      actors.push(principal(who1, P1, A1 as typeof A0, 1, sit1, {
        facing: K([[0, -0.5 * side]]), back, ...(back ? {tint: '#8f88aa', lookX: undefined, face: undefined} : {}),
      }));
    }
  }
  // the partner of a plain close-up is off-screen / must not be drawn behind the lens; (opacity 0 keeps the acting channel intact)
  const principals = new Set(b.who);

  /* ---- background: seated classmates / conversation groups, never on a principal ---- */
  const bgN = b.bg ?? 0;
  const pool = TEEN_POOL.filter((k) => !principals.has(k));
  const far = (p: Pt, d: number) => [P0, P1, ...(walkEnds ?? [])].every((q) => !q || Math.hypot(q[0] - p[0], q[1] - p[1]) > d);
  if (bgN > 0 && b.fr !== 'phone' && b.fr !== 'mirror') {
    if (m.seats.length) {
      m.seats.filter((s) => far(s, 1.1)).slice(0, bgN + 1).forEach((s, k) => {
        const lk = pool[(k * 3 + i) % pool.length];
        actors.push({look: lk, at: s, sit: true, legs: true, res: 0.4, seed: seed + 40 + k, scale: 0.96 + hashN(seed + k) * 0.08,
          face: K([[0, k % 3 === 0 ? 'attentive' : k % 3 === 1 ? 'bored' : 'amused']]), lookX: K([[0, 0.1 * (k % 2 ? 1 : -1)]]), blinks: [0.6 + hashN(seed + k) * 2, 3.1 + hashN(seed + k + 5) * 2]});
      });
    }
    const centers = m.groups.filter((g) => far(g, 1.9)).slice(0, Math.min(bgN, m.groups.length));
    if (centers.length) {
      const gs = groupsAt(seed, centers, pool.length ? pool : TEEN_POOL, dur, {legs: true});
      gs.forEach((g, k) => actors.push({...g, talk: undefined, mouth: undefined, ...(b.env === 'casaMatteo' && k % 3 === 0 ? {prop: 'phone' as Prop, arms: K([[0, 'propUp' as Arms]])} : {})}));
    }
  }
  (b.ex ?? []).forEach((x, k) => {
    const P = spotOf(b.env, x.at);
    actors.push({look: x.look, at: P, legs: true, sit: x.sit, back: x.back, res: 0.5, seed: seed + 70 + k, face: K([[0, x.face ?? 'attentive']]), lookX: K([[0, 0.15]]), prop: x.prop, ...(x.prop ? {arms: K([[0, 'propUp' as Arms]])} : {}), blinks: [0.8 + k * 0.7, 3.5 + k]});
  });

  const shot: ShotSpec = {
    env: b.env as ShotSpec['env'], dur, cam: camSpec, actors, light,
    tod: b.tod, grade: gradeOf(b.env, tone),
    fadeIn: b.tr === 'fade' ? 10 : undefined, whipIn: b.tr === 'whip' ? 6 : undefined,
  };
  return {kind: b.fr === 'phone' ? 'phone' : 'stage', shot, inner, phone: b.ph, hand: b.hand ?? 'one', camKind: String(kind)};
}

export function compileAll(beats: NBeat[]): Compiled[] {
  const out: Compiled[] = [];
  const ctx: Ctx = {index: 0};
  beats.forEach((b, i) => {
    ctx.index = i;
    const c = compileBeat(b, ctx);
    if (c.kind !== 'card') ctx.prevCam = c.camKind;
    out.push(c);
  });
  return out;
}
