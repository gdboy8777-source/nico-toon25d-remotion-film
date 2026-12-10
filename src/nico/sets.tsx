/**
 * Sets for the Nico episode — authentic Italian liceo + a private flat.  Same rules as italy2..8:
 * metres, floor y = 0, CLOSED rooms (the compiler may put the lens anywhere inside SETMETA[env].bounds).
 *   aula          classroom: dado paint, ardesia board, double desks, windows w/ lamelle on the right, radiators, wired-glass door, map of Italy
 *   corridoio     liceo corridor: two-tone plaster, graniglia floor, doors with wired glass, bacheca, radiator, exit sign, vending machines
 *   ingresso      school entrance: ochre stucco facade, iron gate + fence, steps, plane trees
 *   cameraNico    teen bedroom at night: bed, desk lamp, curtains with street glow, hall spill through the door
 *   bagnoNico     home bathroom: tiles, vanity, big mirror (the compiler adds a matched reflection sprite), bidet, towel
 *   bagnoMatteo   the party-flat bathroom (same geometry, warmer + muted bass through the wall)
 *   casaMatteo    living room + kitchen opening, balcony door, pendant + lamp practicals, violet/cyan party spots, wall clock
 */
import React from 'react';
import * as THREE from 'three';
import {Dust, Shaft, GlowPlane} from '../style/fx';
import {canvasTex, radialTex, chalkTex} from '../style/textures';
import {useStage} from '../style/stageCtx';
import {Bx, Pl, Cy, Sp, Gl, Bulb} from '../style/envs/italy2';
import type {CamKey} from '../style/camera';

type V = [number, number, number];
const FLOOR: V = [-Math.PI / 2, 0, 0];
const CEIL: V = [Math.PI / 2, 0, 0];
const WN: V = [0, 0, 0];
const WS: V = [0, Math.PI, 0];
const WW: V = [0, Math.PI / 2, 0];
const WE: V = [0, -Math.PI / 2, 0];
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export interface SetMeta {
  /** camera-legal box [xmin, xmax, zmin, zmax] (margin to the walls already included) */
  bounds: [number, number, number, number];
  /** horizontal direction TOWARD the key light (x, z) — the compiler derives Stage `light.lightDir` from it so cast shadows agree with the lens side */
  key: [number, number];
  /** named floor spots [x, z] */
  spots: Record<string, [number, number]>;
  /** seated-extras chairs */
  seats: Array<[number, number]>;
  /** conversation-group centres (staggered in depth) */
  groups: Array<[number, number]>;
  wide: CamKey[];
  seatedDefault?: boolean;
}

const tex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, rep?: [number, number]) => {
  const t = canvasTex(key, w, h, draw, {srgb: true});
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
};
/** two-tone Italian school wall: light plaster above, darker painted "zoccolo" below, painted dividing line, grime speckle */
const dado = (key: string, top: string, bottom: string, split = 0.4) =>
  tex(key, 64, 256, (c, w, h) => {
    c.fillStyle = top; c.fillRect(0, 0, w, h);
    c.fillStyle = bottom; c.fillRect(0, h * (1 - split), w, h * split);
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, h * (1 - split) - 2, w, 3);
    for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(0,0,0,${0.025 + hash(i) * 0.05})`; c.fillRect(hash(i + 3) * w, hash(i + 9) * h, 2, 2 + hash(i + 4) * 6); }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, h - 6, w, 6); // skirting
  });
/** graniglia / terrazzo floor */
const terrazzo = (key: string, base: string, rep: [number, number]) =>
  tex(key, 256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 620; i++) {
      const g = 90 + hash(i) * 120;
      c.fillStyle = `rgba(${g},${g * 0.96},${g * 0.9},${0.22 + hash(i + 7) * 0.4})`;
      c.beginPath(); c.arc(hash(i + 1) * w, hash(i + 2) * h, 1 + hash(i + 3) * 3.2, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h);
  }, rep);
const parquet = (key: string, a: string, b: string, rep: [number, number]) =>
  tex(key, 256, 256, (c, w, h) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 32, j * 32, 32, 32);
      c.fillStyle = 'rgba(0,0,0,0.22)';
      if ((i + j) % 2) { for (let k = 0; k < 32; k += 8) c.fillRect(i * 32, j * 32 + k, 32, 1.5); } else { for (let k = 0; k < 32; k += 8) c.fillRect(i * 32 + k, j * 32, 1.5, 32); }
    }
  }, rep);
const winTex = (key: string, cols: number, rows: number, night = false) =>
  tex(key, 512, 384, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    if (night) { g.addColorStop(0, '#171d3a'); g.addColorStop(1, '#2a2f55'); } else { g.addColorStop(0, '#bdd2ee'); g.addColorStop(1, '#e8eef6'); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = night ? '#101428' : '#8a97ad';
    for (let i = 0; i < 9; i++) c.fillRect(i * 58, h - (60 + hash(i + 5) * 120), 40 + hash(i) * 60, 200);
    if (night) { for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,${190 + hash(i) * 50},${110 + hash(i + 3) * 60},${0.5 + hash(i + 8) * 0.5})`; c.fillRect(hash(i + 1) * w, h * 0.45 + hash(i + 2) * h * 0.5, 3, 4); } }
    else { c.fillStyle = '#6f8470'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + i * 75, h - 36 - hash(i + 2) * 30, 38 + hash(i) * 22, 0, 7); c.fill(); } }
    if (!night) for (let y = 0; y < h * 0.32; y += 9) { c.fillStyle = 'rgba(236,236,226,0.92)'; c.fillRect(0, y, w, 6); c.fillStyle = 'rgba(120,120,110,0.5)'; c.fillRect(0, y + 6, w, 3); }
    c.strokeStyle = night ? '#2a2f48' : '#e9e9e4'; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.lineWidth = 8;
    for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo((i * w) / cols, 0); c.lineTo((i * w) / cols, h); c.stroke(); }
    for (let j = 1; j < rows; j++) { c.beginPath(); c.moveTo(0, (j * h) / rows); c.lineTo(w, (j * h) / rows); c.stroke(); }
  });

/** soft contact shadow under furniture legs / objects */
const Blob: React.FC<{p: [number, number]; s: [number, number]; a?: number}> = ({p, s, a = 0.5}) => (
  <mesh position={[p[0], 0.012, p[1]]} rotation={FLOOR} scale={[s[0], s[1], 1]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={radialTex(`nb-${Math.round(a * 100)}`, [[0, `rgba(6,4,18,${a})`], [0.6, `rgba(6,4,18,${a * 0.45})`], [1, 'rgba(6,4,18,0)']])} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);
const Banco: React.FC<{p: V; w?: number}> = ({p, w = 1.25}) => (
  <group position={p}>
    <Blob p={[0, 0.05]} s={[w + 0.5, 1.0]} a={0.5} />
    <Bx p={[0, 0.74, 0]} s={[w, 0.035, 0.55]} c="#b58f62" />
    <Bx p={[0, 0.6, 0.03]} s={[w - 0.08, 0.2, 0.46]} c="#8b6c48" />
    <Bx p={[0, 0.32, -0.24]} s={[w - 0.12, 0.5, 0.02]} c="#3a3c44" />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Cy key={`${sx}${sz}`} p={[sx * (w / 2 - 0.05), 0.37, sz * 0.22]} r={[0.017, 0.017]} h={0.74} c="#2b2d33" seg={6} />))}
  </group>
);
const Sedia: React.FC<{p: V; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Blob p={[0, 0]} s={[0.7, 0.7]} a={0.55} />
    <Bx p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} c="#4d6a8a" />
    <Bx p={[0, 0.72, 0.2]} s={[0.4, 0.34, 0.03]} c="#4d6a8a" />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Cy key={`${sx}${sz}`} p={[sx * 0.18, 0.22, sz * 0.18]} r={[0.014, 0.014]} h={0.45} c="#2b2d33" seg={5} />))}
  </group>
);
const Neon: React.FC<{p: V; s?: [number, number]; mul?: number}> = ({p, s = [1.3, 0.22], mul = 1.9}) => <Pl p={p} s={s} rot={CEIL} c="#eef3ff" unlit mul={mul} />;
const Box3: React.FC<{p: V; s: V; c: string}> = ({p, s, c}) => <Bx p={p} s={s} c={c} />;

/* ============================================================== AULA ============================================================== */
const boardTex = () => chalkTex('nico-board', ['Verifica di matematica', 'x² − 5x + 6 = 0', '(x − 2)(x − 3) = 0'], 'bold 40px "Trebuchet MS", sans-serif');
const clockTex = (key: string, minute: number, hour: number, night = false) =>
  tex(key, 128, 128, (c, w, h) => {
    c.fillStyle = night ? '#1b1b26' : '#f1efe6'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
    c.strokeStyle = night ? '#d8d6e6' : '#1d1d26'; c.lineWidth = 5; c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.lineWidth = 3; c.beginPath(); c.moveTo(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52); c.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); c.stroke(); }
    const hand = (ang: number, len: number, wd: number) => { c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(ang) * len, 64 - Math.cos(ang) * len); c.stroke(); };
    hand(((hour % 12) + minute / 60) * (Math.PI / 6), 30, 6); hand(minute * (Math.PI / 30), 46, 4);
  });
const italyMap = () => tex('nico-italymap', 128, 192, (c, w, h) => {
  c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a5a3a'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
  c.fillStyle = '#8fb08a'; c.strokeStyle = '#3b4a3a'; c.lineWidth = 2; c.beginPath();
  const pts: Array<[number, number]> = [[30, 20], [60, 14], [86, 30], [78, 58], [92, 80], [110, 104], [98, 118], [82, 98], [70, 112], [78, 140], [64, 170], [52, 150], [58, 118], [44, 92], [36, 64], [22, 46]];
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8fb08a'; c.beginPath(); c.arc(30, 168, 10, 0, 7); c.fill();
});
export const Aula: React.FC = () => {
  const wall = dado('aula-wall', '#e8dbb4', '#4f8d80');
  const floor = terrazzo('aula-floor', '#b09a78', [5, 5]);
  const win = winTex('aula-win', 2, 2);
  const board = boardTex();
  const clock = clockTex('aula-clock', 40, 8);
  const rows = [-2.7, -1.3, 0.1, 1.5];
  const cols = [-2.9, -0.3, 2.9];
  return (
    <group>
      <hemisphereLight args={['#efe8f6', '#6d6478', 1.5]} />
      <directionalLight position={[7, 5, 1.5]} intensity={1.15} color="#fff1dc" />
      <pointLight position={[0, 2.9, -1.6]} color="#f1f4ff" intensity={12} distance={9} decay={2} />
      <pointLight position={[0, 2.9, 2.8]} color="#f1f4ff" intensity={10} distance={9} decay={2} />
      <Pl p={[0, 0, 0]} s={[9.6, 10.4]} rot={FLOOR} map={floor} />
      <Pl p={[0, 3.4, 0]} s={[9.6, 10.4]} rot={CEIL} c="#d9dbe4" />
      <Pl p={[0, 1.7, -5.2]} s={[9.6, 3.4]} rot={WN} map={wall} />
      <Pl p={[0, 1.7, 5.2]} s={[9.6, 3.4]} rot={WS} map={wall} />
      <Pl p={[-4.8, 1.7, 0]} s={[10.4, 3.4]} rot={WW} map={wall} />
      <Pl p={[4.8, 1.7, 0]} s={[10.4, 3.4]} rot={WE} map={wall} />
      {/* right wall: three windows with radiators + a cool window pool */}
      {[-3.2, -0.2, 2.8].map((z) => (
        <group key={z}>
          <Pl p={[4.77, 1.95, z]} s={[1.9, 1.5]} rot={WE} map={win} unlit mul={1.22} />
          <Bx p={[4.68, 1.17, z]} s={[0.22, 0.05, 2.0]} c="#e9e8e2" />
          <Bx p={[4.7, 0.55, z]} s={[0.14, 0.62, 1.3]} c="#e4e2da" />
          <GlowPlane pos={[3.4, 0.02, z - 0.6]} size={[2.6, 1.4]} color="#dce8ff" opacity={0.2} />
        </group>
      ))}
      <Shaft from={[4.6, 2.5, 1.2]} to={[2.6, 0.02, 0.2]} r0={0.5} r1={1.3} opacity={0.07} color="#dfe9ff" />
      <Dust box={[1.5, 4.5, 0.4, 2.8, -3.8, 3.8]} count={50} size={0.022} vel={[-0.006, 0.004, 0.003]} seed={7} color="#eef3ff" opacity={0.6} />
      {/* front wall: ardesia board, tray, cattedra, clock, map of Italy */}
      <Bx p={[0, 1.58, -5.16]} s={[4.4, 1.2, 0.05]} c="#e6e6e6" map={board} />
      <Bx p={[0, 0.96, -5.1]} s={[4.4, 0.05, 0.12]} c="#6b6f76" />
      <Bx p={[-2.3, 0.62, -4.3]} s={[1.5, 0.05, 0.75]} c="#8a6a48" />
      <Bx p={[-2.3, 0.32, -4.3]} s={[1.4, 0.6, 0.65]} c="#6e5438" />
      <Blob p={[-2.3, -4.3]} s={[2.2, 1.4]} a={0.5} />
      <Pl p={[3.3, 2.75, -5.15]} s={[0.46, 0.46]} rot={WN} map={clock} unlit mul={0.95} />
      <Pl p={[-3.6, 1.85, -5.15]} s={[1.0, 1.5]} rot={WN} map={italyMap()} />
      {/* left wall: wired-glass door + coat hooks with jackets + cork board */}
      <Bx p={[-4.76, 1.05, -3.4]} s={[0.06, 2.1, 0.95]} c="#7a5a3e" />
      <Pl p={[-4.72, 1.6, -3.4]} s={[0.3, 0.9]} rot={WW} c="#c8d6dc" unlit mul={0.85} />
      <Bx p={[-4.74, 1.55, 3.0]} s={[0.05, 0.05, 2.2]} c="#4a3a2a" />
      {[[2.2, '#3f4f6a'], [2.6, '#8a4a4a'], [3.0, '#4a6a52'], [3.4, '#6a5a7a']].map(([z, c]) => <Bx key={String(z)} p={[-4.6, 1.2, Number(z)]} s={[0.16, 0.7, 0.34]} c={String(c)} />)}
      <Bx p={[-4.76, 1.9, -1.3]} s={[0.04, 0.7, 1.3]} c="#b08a5a" />
      {/* back wall: cabinet + orario */}
      <Bx p={[-3.2, 0.9, 5.0]} s={[1.6, 1.8, 0.4]} c="#8b7a64" />
      <Bx p={[1.0, 1.7, 5.15]} s={[1.0, 0.7, 0.04]} c="#c9b48a" />
      {/* desks + chairs */}
      {rows.flatMap((z) => cols.map((x) => <Banco key={`${x}${z}`} p={[x, 0, z]} />))}
      {rows.flatMap((z) => cols.flatMap((x) => [-0.32, 0.32].map((dx) => <Sedia key={`${x}${z}${dx}`} p={[x + dx, 0, z + 0.56]} />)))}
      {/* scattered backpacks (never aligned) */}
      <Bx p={[1.9, 0.22, 2.2]} s={[0.34, 0.44, 0.2]} c="#3a4a6a" rot={[0, 0.4, 0]} />
      <Bx p={[-0.8, 0.18, 0.9]} s={[0.3, 0.36, 0.18]} c="#6a3a3a" rot={[0, -0.3, 0.1]} />
      <Bx p={[3.9, 0.2, 2.5]} s={[0.3, 0.4, 0.2]} c="#2f3a52" rot={[0, 0.2, 0]} />
      {[[-4.4, 4.9]].map(([x, z]) => <Bulb key="b" p={[x, 3.2, z]} s={0.03} glow={0.3} />)}
      <Neon p={[0, 3.38, -1.6]} />
      <Neon p={[0, 3.38, 2.8]} />
      <Neon p={[-2.6, 3.38, 0.6]} s={[1.0, 0.2]} mul={1.6} />
    </group>
  );
};

/* ============================================================== CORRIDOIO ============================================================== */
const woodDoor = () => tex('nico-door', 64, 128, (c, w, h) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.14)'; for (let i = 0; i < 12; i++) c.fillRect(0, i * 11, w, 1); });
const wiredGlass = () => tex('nico-wired', 32, 96, (c, w, h) => { c.fillStyle = '#b9ccd2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,100,100,0.7)'; c.lineWidth = 1; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let j = 0; j < h; j += 8) { c.beginPath(); c.moveTo(0, j); c.lineTo(w, j); c.stroke(); } });
const bacheca = () => tex('nico-bacheca', 128, 96, (c, w, h) => {
  c.fillStyle = '#b08a5a'; c.fillRect(0, 0, w, h);
  const cols = ['#e8e4d6', '#d6e2c8', '#e8d6a8', '#cfd6ea', '#eecfcf'];
  for (let i = 0; i < 9; i++) { c.fillStyle = cols[i % 5]; c.fillRect(8 + hash(i) * (w - 40), 8 + hash(i + 4) * (h - 40), 22 + hash(i + 2) * 12, 28 + hash(i + 6) * 10); c.fillStyle = '#c0392b'; c.fillRect(8 + hash(i) * (w - 40) + 10, 8 + hash(i + 4) * (h - 40) - 2, 3, 3); }
  c.strokeStyle = '#4a3a2a'; c.lineWidth = 5; c.strokeRect(0, 0, w, h);
});
const exitSign = () => tex('nico-exit', 128, 48, (c, w, h) => { c.fillStyle = '#1f8a4c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 15px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.fillText('USCITA DI SICUREZZA', w / 2 + 10, 29); c.beginPath(); c.moveTo(14, 12); c.lineTo(32, 24); c.lineTo(14, 36); c.fill(); });
export const Corridoio: React.FC = () => {
  const {t} = useStage();
  const wall = dado('cor-wall', '#e6d6a6', '#4a8678', 0.42);
  const floor = terrazzo('cor-floor', '#b3a07c', [2, 14]);
  const win = winTex('cor-win', 2, 2);
  const door = woodDoor();
  const glass = wiredGlass();
  const flicker = 1 + Math.sin(t * 31) * 0.01;
  const zs = [4, 0.6, -2.8, -6.2, -11];
  return (
    <group>
      <hemisphereLight args={['#eee8f4', '#6a6278', 1.6]} />
      <directionalLight position={[-6, 4, 1]} intensity={0.85} color="#fff0d8" />
      {[2, -2, -6, -10].map((z) => <pointLight key={z} position={[0, 2.8, z]} color="#f0f4ff" intensity={8 * flicker} distance={7} decay={2} />)}
      <Pl p={[0, 0, -4]} s={[4.4, 20]} rot={FLOOR} map={floor} />
      <Pl p={[0, 3.2, -4]} s={[4.4, 20]} rot={CEIL} c="#d8dae2" />
      <Pl p={[-2.2, 1.6, -4]} s={[20, 3.2]} rot={WW} map={wall} />
      <Pl p={[2.2, 1.6, -4]} s={[20, 3.2]} rot={WE} map={wall} />
      <Pl p={[0, 1.6, -14]} s={[4.4, 3.2]} rot={WN} map={wall} />
      <Pl p={[0, 1.6, 6]} s={[4.4, 3.2]} rot={WS} map={wall} />
      {/* left wall: tall windows (daylight key from the left) with radiators */}
      {[1.6, -4.6, -9.4].map((z) => (
        <group key={z}>
          <Pl p={[-2.17, 1.9, z]} s={[1.8, 1.5]} rot={WW} map={win} unlit mul={1.2} />
          <Bx p={[-2.1, 0.5, z]} s={[0.14, 0.6, 1.2]} c="#e4e2da" />
          <GlowPlane pos={[-1.0, 0.02, z]} size={[2.0, 1.6]} color="#dce8ff" opacity={0.17} />
        </group>
      ))}
      {/* right wall: classroom doors with wired-glass strips + plates, bacheca, extinguisher, vending machines */}
      {zs.slice(0, 4).map((z, i) => (
        <group key={z}>
          <Bx p={[2.17, 1.05, z]} s={[0.07, 2.1, 1.0]} c="#8a6a48" map={door} />
          <Bx p={[2.13, 1.55, z + 0.28]} s={[0.04, 0.9, 0.2]} c="#c0d0d4" map={glass} />
          <Bx p={[2.12, 2.3, z]} s={[0.03, 0.12, 0.3]} c={i % 2 ? '#c9c2a8' : '#b8c4cc'} />
        </group>
      ))}
      <Bx p={[2.18, 1.7, -4.5]} s={[0.04, 0.9, 1.3]} c="#e6e6e6" map={bacheca()} />
      <Cy p={[2.06, 0.55, 2.4]} r={[0.07, 0.07]} h={0.5} c="#b02a2a" seg={10} />
      <Bx p={[2.15, 1.0, 2.4]} s={[0.03, 0.14, 0.14]} c="#d8d0b0" />
      <Pl p={[2.15, 2.65, -12.2]} s={[0.9, 0.34]} rot={WE} map={exitSign()} unlit mul={1.0} />
      <Bx p={[2.17, 0.5, 3.4]} s={[0.1, 0.55, 1.4]} c="#e6e4dc" />
      {/* vending machines at z -8.6 (right wall): lit fronts */}
      <Bx p={[1.85, 0.95, -8.6]} s={[0.62, 1.9, 0.9]} c="#2b3a5a" />
      <Pl p={[1.53, 1.15, -8.6]} s={[0.04, 1.2]} rot={WW} c="#ffd9a0" unlit mul={1.1} />
      <Pl p={[1.53, 1.35, -8.6]} s={[0.8, 1.1]} rot={WW} c="#ffe2b4" unlit mul={0.95} />
      <Bx p={[1.85, 0.95, -9.7]} s={[0.62, 1.9, 0.8]} c="#7a2a2a" />
      <Pl p={[1.53, 1.35, -9.7]} s={[0.7, 1.1]} rot={WW} c="#bfe6ff" unlit mul={0.9} />
      <pointLight position={[1.0, 1.4, -9.1]} color="#ffd9a0" intensity={3.5} distance={3.5} decay={2} />
      <Blob p={[1.85, -8.6]} s={[1.3, 1.6]} a={0.5} />
      <Blob p={[1.85, -9.7]} s={[1.2, 1.5]} a={0.5} />
      {/* bench + scattered backpacks (not a locker wall) */}
      <Bx p={[-1.85, 0.25, 3.6]} s={[0.4, 0.05, 1.8]} c="#a07a52" />
      <Bx p={[-1.85, 0.12, 2.9]} s={[0.3, 0.24, 0.05]} c="#2b2d33" />
      <Bx p={[-1.85, 0.12, 4.3]} s={[0.3, 0.24, 0.05]} c="#2b2d33" />
      <Bx p={[-1.7, 0.2, 0.4]} s={[0.3, 0.4, 0.18]} c="#3a4a6a" rot={[0, 0.5, 0.1]} />
      <Bx p={[1.7, 0.18, -2.0]} s={[0.28, 0.36, 0.18]} c="#6a3a3a" rot={[0, -0.4, 0]} />
      {/* ceiling LED panels */}
      {[3.2, -0.8, -4.8, -8.8, -12.8].map((z) => <Neon key={z} p={[0, 3.18, z]} s={[1.4, 0.3]} mul={1.8} />)}
      {/* far stairwell window */}
      <Pl p={[0, 1.9, -13.95]} s={[2.2, 1.7]} rot={WN} map={win} unlit mul={1.25} />
      <Dust box={[-1.8, 1.8, 0.4, 2.8, -12, 4]} count={40} size={0.02} vel={[0.004, 0.003, 0]} seed={21} color="#eef3ff" opacity={0.5} />
    </group>
  );
};

/* ============================================================== INGRESSO ============================================================== */
export const Ingresso: React.FC = () => {
  const facade = tex('nico-facade', 512, 256, (c, w, h) => {
    c.fillStyle = '#d3b98f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(90,60,30,${0.03 + hash(i) * 0.05})`; c.fillRect(hash(i + 2) * w, hash(i + 5) * h, 3 + hash(i) * 8, 2); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const x = 28 + i * 82, y = 30 + r * 110;
      c.fillStyle = '#9fb3cf'; c.fillRect(x, y, 46, 70); c.strokeStyle = '#f0ead8'; c.lineWidth = 5; c.strokeRect(x, y, 46, 70); c.beginPath(); c.moveTo(x + 23, y); c.lineTo(x + 23, y + 70); c.stroke();
      c.fillStyle = '#4f6a58'; c.fillRect(x - 12, y, 10, 70); c.fillRect(x + 48, y, 10, 70);
    }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, h - 26, w, 26);
  });
  const sky = tex('nico-sky', 8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9db8d8'); g.addColorStop(1, '#dbe4ee'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const ground = terrazzo('nico-ground', '#8e8a84', [10, 6]);
  const sign = chalkTex('nico-liceo-sign', ['LICEO', 'STATALE'], 'bold 56px "Trebuchet MS", sans-serif');
  const bars = Array.from({length: 54}, (_, i) => -6.6 + i * 0.25).filter((x) => Math.abs(x) > 1.35);
  const tree = (x: number, z: number, k: number) => (
    <group key={`${x}${z}`} position={[x, 0, z]}>
      <Cy p={[0, 1.4, 0]} r={[0.14, 0.2]} h={2.8} c="#6a5440" seg={8} />
      <Sp p={[0, 3.6, 0]} s={[1.7 * k, 1.3 * k, 1.7 * k]} c="#5f7f56" />
      <Sp p={[0.9 * k, 3.2, 0.3]} s={[1.1 * k, 0.9 * k, 1.1 * k]} c="#6b8a5c" />
      <Sp p={[-0.9 * k, 3.3, -0.2]} s={[1.2 * k, 1.0 * k, 1.2 * k]} c="#54724d" />
      <Blob p={[0, 0]} s={[3.2, 2.2]} a={0.4} />
    </group>
  );
  return (
    <group>
      <hemisphereLight args={['#cfe0f5', '#6a665c', 1.7]} />
      <directionalLight position={[-6, 8, 5]} intensity={1.35} color="#fff1dc" />
      <Pl p={[0, 12, -22]} s={[90, 40]} rot={WN} map={sky} unlit mul={1.1} />
      <Pl p={[0, 0, -2]} s={[40, 30]} rot={FLOOR} map={ground} />
      <Pl p={[0, 4.5, -7]} s={[26, 9]} rot={WN} map={facade} />
      <Bx p={[0, 1.4, -6.9]} s={[2.4, 2.8, 0.2]} c="#4a3a2c" />
      <Pl p={[-0.55, 1.5, -6.78]} s={[0.9, 2.2]} rot={WN} c="#9fb3cf" unlit mul={0.7} />
      <Pl p={[0.55, 1.5, -6.78]} s={[0.9, 2.2]} rot={WN} c="#9fb3cf" unlit mul={0.7} />
      {[0, 1, 2].map((i) => <Bx key={i} p={[0, 0.09 + i * 0.01, -6.1 + i * -0.25 + 0.5]} s={[3.2 - i * 0.2, 0.18, 0.5]} c="#b4ada0" />)}
      <Pl p={[0, 3.35, -6.88]} s={[2.2, 0.8]} rot={WN} map={sign} />
      {/* gate + iron fence at z 1.2 */}
      <Bx p={[-1.45, 1.05, 1.2]} s={[0.22, 2.1, 0.22]} c="#c8c0a8" />
      <Bx p={[1.45, 1.05, 1.2]} s={[0.22, 2.1, 0.22]} c="#c8c0a8" />
      {bars.map((x) => <Cy key={x} p={[x, 0.85, 1.2]} r={[0.014, 0.014]} h={1.7} c="#23252c" seg={4} />)}
      <Bx p={[-4, 1.6, 1.2]} s={[5.4, 0.04, 0.04]} c="#23252c" />
      <Bx p={[4, 1.6, 1.2]} s={[5.4, 0.04, 0.04]} c="#23252c" />
      <Bx p={[-4, 0.2, 1.2]} s={[5.4, 0.04, 0.04]} c="#23252c" />
      <Bx p={[4, 0.2, 1.2]} s={[5.4, 0.04, 0.04]} c="#23252c" />
      {tree(-5.5, -2.2, 1)}
      {tree(5.2, -2.6, 1.1)}
      {tree(-6.8, 5.5, 0.9)}
      {/* bike rack + bikes against the wall */}
      <Bx p={[-4, 0.5, -5.9]} s={[1.6, 0.04, 0.04]} c="#555a66" />
      <Bx p={[-4, 0.5, -5.5]} s={[0.04, 0.04, 0.8]} c="#555a66" />
      <Blob p={[2.2, 0.2]} s={[1.8, 1.2]} a={0.35} />
      <Dust box={[-6, 6, 0.4, 3, -3, 6]} count={30} size={0.02} vel={[0.01, 0.006, 0]} seed={4} color="#fff6e0" opacity={0.5} />
    </group>
  );
};

/* ============================================================== CAMERA DI NICO (night) ============================================================== */
export const CameraNico: React.FC = () => {
  const {t} = useStage();
  const floor = parquet('cam-floor', '#6b5642', '#5f4d3b', [3, 3]);
  const wall = dado('cam-wall', '#6b6f8c', '#5d6283', 0.0);
  const win = winTex('cam-win', 2, 2, true);
  const poster = tex('cam-poster', 96, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a3a6a'); g.addColorStop(1, '#c0704a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#1a2038'; c.beginPath(); c.moveTo(0, h); c.lineTo(30, 70); c.lineTo(52, 100); c.lineTo(76, 56); c.lineTo(96, h); c.fill(); c.fillStyle = '#f0c080'; c.beginPath(); c.arc(70, 36, 9, 0, 7); c.fill(); });
  const glowK = 1 + Math.sin(t * 1.3) * 0.03;
  return (
    <group>
      <hemisphereLight args={['#4a5488', '#1c1c34', 1.15]} />
      <directionalLight position={[1.2, 2.5, -4]} intensity={0.55} color="#8aa6e8" />
      <pointLight position={[1.6, 1.25, -2.5]} color="#ffb870" intensity={5.2 * glowK} distance={5} decay={2} />
      <pointLight position={[-1.2, 1.1, 0.6]} color="#7fbfff" intensity={2.4} distance={3.4} decay={2} />
      <pointLight position={[2.0, 0.3, 1.6]} color="#ffc890" intensity={2.0} distance={3.2} decay={2} />
      <Pl p={[0, 0, 0.1]} s={[5.2, 6.6]} rot={FLOOR} map={floor} />
      <Pl p={[0, 2.7, 0.1]} s={[5.2, 6.6]} rot={CEIL} c="#555a7a" />
      <Pl p={[0, 1.35, -3.2]} s={[5.2, 2.7]} rot={WN} map={wall} />
      <Pl p={[0, 1.35, 3.4]} s={[5.2, 2.7]} rot={WS} map={wall} />
      <Pl p={[-2.6, 1.35, 0.1]} s={[6.6, 2.7]} rot={WW} map={wall} />
      <Pl p={[2.6, 1.35, 0.1]} s={[6.6, 2.7]} rot={WE} map={wall} />
      {/* window + curtains with street glow */}
      <Pl p={[0.95, 1.6, -3.17]} s={[1.3, 1.3]} rot={WN} map={win} unlit mul={0.95} />
      <Bx p={[0.2, 1.5, -3.1]} s={[0.4, 2.0, 0.06]} c="#3a4474" />
      <Bx p={[1.7, 1.5, -3.1]} s={[0.4, 2.0, 0.06]} c="#3a4474" />
      <Gl p={[0.95, 1.9, -3.0]} s={2.4} c={[255, 160, 90]} />
      {/* bed (head to the back wall), duvet, pillow, headboard */}
      <Blob p={[-1.65, -1.0]} s={[1.9, 3.0]} a={0.55} />
      <Bx p={[-1.65, 0.26, -1.0]} s={[1.0, 0.3, 2.0]} c="#4a3a30" />
      <Bx p={[-1.65, 0.46, -0.85]} s={[0.96, 0.18, 1.7]} c="#44587a" />
      <Bx p={[-1.65, 0.62, -1.75]} s={[0.7, 0.16, 0.36]} c="#d8d6e4" rot={[0.12, 0, 0]} />
      <Bx p={[-1.65, 0.75, -2.05]} s={[1.04, 0.9, 0.07]} c="#4a3a30" />
      <Pl p={[-1.65, 1.9, -3.16]} s={[0.8, 1.05]} rot={WN} map={poster} />
      {/* shelf above the bed on the left wall + books */}
      <Bx p={[-2.45, 1.7, -0.3]} s={[0.26, 0.05, 1.6]} c="#8a6a48" />
      {[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} p={[-2.45, 1.86, -0.9 + i * 0.22]} s={[0.2, 0.28 + hash(i) * 0.08, 0.14]} c={['#8a4a4a', '#4a6a8a', '#6a8a52', '#a08a4a', '#5a4a7a', '#8a6a52'][i]} />)}
      {/* desk (right of the window), lamp, mug, chair with clothes, backpack on the floor */}
      <Blob p={[1.55, -2.65]} s={[2.0, 1.2]} a={0.55} />
      <Bx p={[1.55, 0.74, -2.85]} s={[1.5, 0.04, 0.62]} c="#a07a52" />
      <Bx p={[0.86, 0.37, -2.85]} s={[0.05, 0.74, 0.58]} c="#8a6a48" />
      <Bx p={[2.24, 0.37, -2.85]} s={[0.05, 0.74, 0.58]} c="#8a6a48" />
      <Cy p={[1.9, 0.78, -2.95]} r={[0.07, 0.09]} h={0.04} c="#2b2d33" seg={10} />
      <Cy p={[1.9, 1.0, -2.95]} r={[0.012, 0.012]} h={0.44} c="#2b2d33" seg={5} />
      <Bx p={[1.84, 1.24, -2.86]} s={[0.26, 0.07, 0.14]} c="#2b2d33" rot={[0, 0, 0.2]} />
      <Bulb p={[1.78, 1.2, -2.86]} s={0.03} glow={0.5} />
      <Cy p={[1.2, 0.82, -2.7]} r={[0.04, 0.035]} h={0.09} c="#d8d6e4" seg={8} />
      <Bx p={[1.1, 0.5, -2.1]} s={[0.4, 0.04, 0.4]} c="#3a3c44" />
      <Bx p={[1.1, 0.75, -1.92]} s={[0.4, 0.34, 0.03]} c="#3a3c44" />
      <Bx p={[1.12, 0.58, -2.08]} s={[0.34, 0.1, 0.34]} c="#6a4a5a" rot={[0, 0.4, 0]} />
      <Bx p={[0.5, 0.22, -1.1]} s={[0.34, 0.44, 0.2]} c="#2f3a52" rot={[0, 0.5, 0.15]} />
      <Bx p={[-0.4, 0.05, -0.2]} s={[0.26, 0.1, 0.1]} c="#d6d2c8" rot={[0, 0.6, 0]} />
      <Bx p={[-0.1, 0.05, -0.1]} s={[0.26, 0.1, 0.1]} c="#d6d2c8" rot={[0, 0.3, 0]} />
      {/* comodino with charger */}
      <Bx p={[-0.75, 0.3, -2.8]} s={[0.4, 0.6, 0.4]} c="#7a5a3e" />
      {/* door (right wall) ajar: warm hall spill on the floor */}
      <Bx p={[2.56, 1.0, 1.7]} s={[0.05, 2.0, 0.85]} c="#6a4a34" rot={[0, -0.7, 0]} />
      <Pl p={[2.5, 1.0, 1.0]} s={[0.4, 2.0]} rot={WE} c="#ffd0a0" unlit mul={0.9} />
      <GlowPlane pos={[1.9, 0.02, 1.2]} size={[1.8, 1.1]} color="#ffc890" opacity={0.28} />
      <Dust box={[-2, 2, 0.4, 2.4, -3, 3]} count={24} size={0.016} vel={[0.003, 0.003, 0]} seed={9} color="#ffd9a8" opacity={0.4} />
    </group>
  );
};

/* ============================================================== BAGNO ============================================================== */
const tiles = (key: string, a: string, b: string, rows = 3) => tex(key, 128, 128, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.strokeStyle = b; c.lineWidth = 1.5; for (let i = 0; i <= rows * 2; i++) { c.beginPath(); c.moveTo((i * w) / (rows * 2), 0); c.lineTo((i * w) / (rows * 2), h); c.stroke(); c.beginPath(); c.moveTo(0, (i * h) / (rows * 2)); c.lineTo(w, (i * h) / (rows * 2)); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + hash(i) * 0.06})`; c.fillRect(hash(i + 1) * w, hash(i + 2) * h, 10, 10); } });
const mirrorTex = (key: string, warm: boolean) => tex(key, 128, 128, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, warm ? '#b5a79c' : '#aebdd2'); g.addColorStop(1, warm ? '#8f8076' : '#8396b2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(w * 0.12, 4, w * 0.76, 5); // reflected strip light
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(w * 0.1, h); c.lineTo(w * 0.32, 0); c.lineTo(w * 0.42, 0); c.lineTo(w * 0.2, h); c.fill();
});
const BagnoC: React.FC<{warm: boolean}> = ({warm}) => {
  const {t} = useStage();
  const wallT = tiles(warm ? 'bag-w-tile' : 'bag-tile', warm ? '#cfc2b0' : '#dfe6ee', warm ? '#a89a86' : '#aebccb');
  const up = dado(warm ? 'bag-w-up' : 'bag-up', warm ? '#b9a898' : '#c9d0dc', warm ? '#b9a898' : '#c9d0dc', 0);
  const floor = tiles(warm ? 'bag-w-floor' : 'bag-floor', warm ? '#8a7a6a' : '#8e98a8', warm ? '#6a5a4c' : '#6f7a8c', 2);
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(3, 3);
  const mir = mirrorTex(warm ? 'bag-w-mirror' : 'bag-mirror', warm);
  const flick = 1 + (warm ? Math.sin(t * 4.1) * 0.02 : Math.sin(t * 29) * 0.008);
  const light = warm ? '#ffe2c0' : '#e2ecff';
  return (
    <group>
      <hemisphereLight args={[warm ? '#e0cfc0' : '#cfdcf2', warm ? '#4a3c48' : '#4a5a74', 1.3]} />
      <pointLight position={[0, 2.25, -1.6]} color={light} intensity={16 * flick} distance={6.5} decay={2} />
      <pointLight position={[0, 2.3, 0.8]} color={light} intensity={8} distance={6} decay={2} />
      <directionalLight position={[0, 3, 5]} intensity={0.5} color="#f2f6ff" />
      <Pl p={[0, 0, 0]} s={[3.0, 4.6]} rot={FLOOR} map={floor} />
      <Pl p={[0, 2.6, 0]} s={[3.0, 4.6]} rot={CEIL} c="#dfe2ea" />
      {/* tiled lower walls (1.7 m) + plaster above */}
      {([[0, -2.4, WN, 3.0], [0, 2.2, WS, 3.0]] as Array<[number, number, V, number]>).map(([x, z, r, w], i) => (
        <group key={i}>
          <Pl p={[x, 0.85, z]} s={[w, 1.7]} rot={r} map={wallT} />
          <Pl p={[x, 2.15, z]} s={[w, 0.9]} rot={r} map={up} />
        </group>
      ))}
      {([[-1.5, WW], [1.5, WE]] as Array<[number, V]>).map(([x, r]) => (
        <group key={x}>
          <Pl p={[x, 0.85, -0.1]} s={[4.6, 1.7]} rot={r} map={wallT} />
          <Pl p={[x, 2.15, -0.1]} s={[4.6, 0.9]} rot={r} map={up} />
        </group>
      ))}
      {/* vanity, basin, tap, big mirror with frame, strip light above */}
      <Bx p={[0, 0.43, -2.1]} s={[0.9, 0.86, 0.46]} c={warm ? '#8a6a52' : '#c9ced8'} />
      <Bx p={[0, 0.88, -2.1]} s={[0.96, 0.05, 0.5]} c="#f2f2f2" />
      <Cy p={[0, 0.9, -2.1]} r={[0.2, 0.15]} h={0.05} c="#e4e6ec" seg={18} />
      <Cy p={[0, 1.02, -2.28]} r={[0.017, 0.017]} h={0.26} c="#c4c8d2" seg={6} />
      <Bx p={[0, 1.14, -2.2]} s={[0.04, 0.04, 0.2]} c="#c4c8d2" />
      <Pl p={[0, 1.62, -2.368]} s={[1.3, 1.25]} rot={WN} map={mir} unlit mul={warm ? 0.85 : 1.0} />
      <Bx p={[0, 1.62, -2.395]} s={[1.38, 1.33, 0.02]} c="#2b2d33" />
      <Bx p={[0, 2.38, -2.3]} s={[0.9, 0.05, 0.1]} c="#f4f6ff" unlit mul={1.9} />
      <Bx p={[-0.95, 1.3, -2.3]} s={[0.35, 0.8, 0.15]} c={warm ? '#7a6048' : '#e8eaf0'} />
      {/* towel rail + towel, bidet + toilet (right), bin */}
      <Bx p={[-1.46, 1.3, -0.6]} s={[0.04, 0.04, 0.7]} c="#b8bcc6" />
      <Bx p={[-1.43, 1.0, -0.6]} s={[0.04, 0.6, 0.5]} c={warm ? '#7a4a58' : '#c0605a'} />
      <Bx p={[1.2, 0.2, 0.3]} s={[0.4, 0.4, 0.5]} c="#f0f0f0" />
      <Bx p={[1.38, 0.55, 0.3]} s={[0.2, 0.4, 0.4]} c="#f0f0f0" />
      <Bx p={[1.2, 0.2, 1.2]} s={[0.4, 0.4, 0.5]} c="#f0f0f0" />
      <Cy p={[-1.1, 0.15, 1.5]} r={[0.12, 0.1]} h={0.3} c="#7a7e8a" seg={10} />
      <Blob p={[0, -2.0]} s={[1.6, 1.0]} a={0.55} />
      <Blob p={[1.2, 0.3]} s={[0.9, 1.0]} a={0.4} />
      {/* door seam of light (south wall) */}
      <Bx p={[-0.7, 1.0, 2.17]} s={[0.9, 2.0, 0.04]} c={warm ? '#6a4a34' : '#9a8a78'} />
      {warm ? <Pl p={[0.9, 1.9, 2.16]} s={[0.5, 0.4]} rot={WS} c="#1c2448" unlit mul={0.6} /> : null}
    </group>
  );
};
export const BagnoNico: React.FC = () => <BagnoC warm={false} />;
export const BagnoMatteo: React.FC = () => <BagnoC warm />;

/* ============================================================== CASA DI MATTEO (party flat) ============================================================== */
export const PartyClock: React.FC<{minute: number; hour?: number}> = ({minute, hour = 23}) => {
  const clock = clockTex(`party-clock-${hour}-${minute}`, minute, hour, true);
  return <Pl p={[-2.4, 2.25, -6.12]} s={[0.5, 0.5]} rot={WN} map={clock} unlit mul={0.9} />;
};
export const CasaMatteo: React.FC = () => {
  const {t} = useStage();
  const floor = parquet('casa-floor', '#6a4a36', '#5c3f2e', [6, 6]);
  const wall = dado('casa-wall', '#8a7ea2', '#7a6e94', 0);
  const winN = winTex('casa-night', 2, 2, true);
  const painting = tex('casa-painting', 128, 96, (c, w, h) => { c.fillStyle = '#2a2448'; c.fillRect(0, 0, w, h); const cs = ['#c8605a', '#e8b04a', '#4a8aa8', '#a85a8a']; for (let i = 0; i < 6; i++) { c.fillStyle = cs[i % 4]; c.globalAlpha = 0.8; c.beginPath(); c.arc(hash(i) * w, hash(i + 3) * h, 16 + hash(i + 2) * 22, 0, 7); c.fill(); } c.globalAlpha = 1; });
  const pulse = 0.82 + 0.18 * Math.sin(t * 2.4);
  const pulse2 = 0.82 + 0.18 * Math.sin(t * 1.7 + 2);
  const cups: Array<[number, number, number]> = [[-2.3, 0.5, -0.4], [-1.9, 0.5, -0.7], [3.2, 0.96, -4.8], [3.9, 0.96, -5.1], [-4.9, 0.64, -3.3], [-2.1, 0.5, -0.2]];
  return (
    <group>
      <hemisphereLight args={['#8f86c4', '#2f2744', 1.05]} />
      <directionalLight position={[-4, 3, 5]} intensity={0.35} color="#b8a8ff" />
      {/* motivated amber practicals: pendant over the coffee table + table lamp by the sofa + kitchen under-cabinet strip */}
      <pointLight position={[-1.6, 2.35, -1.2]} color="#ffc47a" intensity={26} distance={8.5} decay={2} />
      <pointLight position={[-4.9, 1.0, -3.3]} color="#ffb060" intensity={9} distance={5} decay={2} />
      <pointLight position={[3.6, 1.9, -5.0]} color="#ffd9a0" intensity={7} distance={5} decay={2} />
      {/* party spots: violet + cyan, slowly pulsing */}
      <pointLight position={[3.2, 2.7, 1.2]} color="#8a5cff" intensity={9 * pulse} distance={8} decay={2} />
      <pointLight position={[-4.2, 2.7, -4.6]} color="#4ab8ff" intensity={6 * pulse2} distance={7} decay={2} />
      <Pl p={[0, 0, -0.2]} s={[12, 12]} rot={FLOOR} map={floor} />
      <Pl p={[0, 3.0, -0.2]} s={[12, 12]} rot={CEIL} c="#6a6288" />
      <Pl p={[0, 1.5, -6.2]} s={[12, 3]} rot={WN} map={wall} />
      <Pl p={[0, 1.5, 5.8]} s={[12, 3]} rot={WS} map={wall} />
      <Pl p={[-6, 1.5, -0.2]} s={[12, 3]} rot={WW} map={wall} />
      <Pl p={[6, 1.5, -0.2]} s={[12, 3]} rot={WE} map={wall} />
      {/* balcony door (right wall): night city */}
      <Pl p={[5.97, 1.4, 0.8]} s={[2.6, 2.4]} rot={WE} map={winN} unlit mul={1.0} />
      <Bx p={[5.9, 0.04, 0.8]} s={[0.2, 0.08, 2.7]} c="#4a4258" />
      <Gl p={[5.6, 1.6, 0.8]} s={3.0} c={[120, 100, 255]} />
      {/* living area: rug, sofa (left wall), coffee table, drinks, side table + lamp, painting */}
      <Pl p={[-2.2, 0.01, -0.5]} s={[3.6, 2.6]} rot={FLOOR} c="#4a3a5a" />
      <Blob p={[-4.8, -1.2]} s={[2.0, 3.8]} a={0.55} />
      <Bx p={[-5.3, 0.3, -1.2]} s={[0.9, 0.6, 3.2]} c="#59506e" />
      <Bx p={[-5.62, 0.75, -1.2]} s={[0.26, 0.6, 3.2]} c="#4d4562" />
      {[-2.4, -1.2, 0.0].map((z) => <Bx key={z} p={[-5.15, 0.66, z]} s={[0.55, 0.14, 0.9]} c="#665c7e" />)}
      <Blob p={[-2.2, -0.5]} s={[1.9, 1.1]} a={0.5} />
      <Bx p={[-2.2, 0.4, -0.5]} s={[1.2, 0.05, 0.6]} c="#2b2833" />
      {[[-2.9, -0.8], [-1.5, -0.8], [-2.9, -0.2], [-1.5, -0.2]].map(([x, z]) => <Cy key={`${x}${z}`} p={[x === undefined ? 0 : (x + 2.2) * 0.4 - 2.2, 0.2, (z + 0.5) * 0.8 - 0.5]} r={[0.025, 0.025]} h={0.4} c="#2b2833" seg={5} />)}
      {cups.map(([x, y, z], i) => <Cy key={i} p={[x, y + 0.05, z]} r={[0.04, 0.032]} h={0.1} c={i % 3 === 0 ? '#e8e4f0' : '#c0392b'} seg={8} />)}
      <Bx p={[-4.9, 0.55, -3.3]} s={[0.4, 0.05, 0.4]} c="#3a3444" />
      <Cy p={[-4.9, 0.3, -3.3]} r={[0.03, 0.03]} h={0.55} c="#2b2833" seg={5} />
      <Cy p={[-4.9, 0.78, -3.3]} r={[0.05, 0.12]} h={0.2} c="#ffd9a0" seg={10} />
      <Bulb p={[-4.9, 0.8, -3.3]} s={0.03} glow={0.7} />
      <Pl p={[-5.97, 1.7, -1.4]} s={[1.6, 1.2]} rot={WW} map={painting} />
      {/* pendant lamp */}
      <Cy p={[-1.6, 2.75, -1.2]} r={[0.01, 0.01]} h={0.5} c="#2b2833" seg={4} />
      <Cy p={[-1.6, 2.45, -1.2]} r={[0.1, 0.3]} h={0.22} c="#2b2833" seg={16} />
      <Bulb p={[-1.6, 2.33, -1.2]} s={0.07} glow={1.0} />
      {/* back wall: shelf unit with speaker + plant + violet LED strip, kitchen counter with stools + cabinets + fridge */}
      <Bx p={[-3.6, 0.5, -6.0]} s={[3.2, 1.0, 0.4]} c="#3a3448" />
      <Bx p={[-3.6, 1.3, -6.0]} s={[3.2, 0.05, 0.36]} c="#4a4258" />
      <Bx p={[-4.6, 1.7, -6.0]} s={[0.5, 0.7, 0.4]} c="#17151e" />
      <Cy p={[-4.6, 1.8, -5.78]} r={[0.17, 0.17]} h={0.04} c="#2b2833" seg={16} rot={[Math.PI / 2, 0, 0]} />
      <Cy p={[-2.3, 1.62, -6.0]} r={[0.1, 0.07]} h={0.2} c="#c2754a" seg={8} />
      <Sp p={[-2.3, 1.95, -6.0]} s={[0.22, 0.26, 0.22]} c="#4f7a52" />
      <Bx p={[-3.6, 1.34, -5.82]} s={[3.1, 0.025, 0.02]} c="#a58bff" unlit mul={1.6} />
      <Bx p={[3.7, 0.45, -5.9]} s={[3.4, 0.9, 0.62]} c="#5a5468" />
      <Bx p={[3.7, 0.92, -5.88]} s={[3.5, 0.05, 0.66]} c="#cfcbd8" />
      <Bx p={[3.7, 2.0, -6.0]} s={[3.4, 0.8, 0.36]} c="#4d4760" />
      <Bx p={[5.5, 1.0, -5.7]} s={[0.8, 2.0, 0.7]} c="#d8d8e0" />
      <Bx p={[3.5, 0.5, -4.7]} s={[2.6, 1.0, 0.55]} c="#6a6480" />
      <Bx p={[3.5, 1.02, -4.7]} s={[2.7, 0.05, 0.6]} c="#d8d4e0" />
      {[2.6, 3.5, 4.4].map((x) => <Cy key={x} p={[x, 0.36, -4.1]} r={[0.17, 0.17]} h={0.04} c="#2b2833" seg={12} />)}
      {[2.6, 3.5, 4.4].map((x) => <Cy key={`l${x}`} p={[x, 0.18, -4.1]} r={[0.02, 0.02]} h={0.36} c="#2b2833" seg={5} />)}
      <Blob p={[3.5, -4.7]} s={[3.2, 1.3]} a={0.5} />
      <Blob p={[-3.6, -6.0]} s={[3.6, 0.9]} a={0.45} />
      {/* front wall: entrance with warm hallway light + coat stand; bathroom door */}
      <Bx p={[-3.4, 1.05, 5.76]} s={[1.0, 2.1, 0.06]} c="#3a2a22" />
      <Pl p={[-3.4, 1.05, 5.72]} s={[0.9, 2.0]} rot={WS} c="#ffd0a0" unlit mul={0.55} />
      <GlowPlane pos={[-3.4, 0.02, 5.0]} size={[2.0, 1.4]} color="#ffc890" opacity={0.25} />
      <Cy p={[-4.5, 0.9, 5.4]} r={[0.02, 0.02]} h={1.8} c="#2b2833" seg={5} />
      {[0, 1, 2].map((i) => <Bx key={i} p={[-4.5 + (i - 1) * 0.13, 1.5 - i * 0.1, 5.4]} s={[0.22, 0.6, 0.12]} c={['#3f4f6a', '#8a4a4a', '#4a6a52'][i]} />)}
      <Bx p={[2.8, 1.0, 5.76]} s={[0.9, 2.0, 0.06]} c="#6a5a52" />
      <Bx p={[2.8, 0.02, 5.7]} s={[0.8, 0.02, 0.05]} c="#ffe2b4" unlit mul={1.3} />
      <Dust box={[-5, 5, 0.6, 2.8, -5, 5]} count={46} size={0.02} vel={[0.004, 0.004, 0.002]} seed={13} color="#ffe2c0" opacity={0.45} />
    </group>
  );
};

/* ============================================================== meta for the compiler ============================================================== */
export const SETMETA: Record<string, SetMeta> = {
  aula: {
    bounds: [-4.3, 4.3, -4.6, 4.7], key: [1, 0.15], seatedDefault: true,
    spots: {nico: [3.25, 2.05], leo: [2.55, 2.05], sofia: [1.55, 1.2], primo: [0.05, -0.7], board: [0, -3.9], door: [-4.0, -3.4], desk: [3.25, 2.05], aisle: [1.5, 3.6], lorenzo: [-1.2, 3.8]},
    seats: [[-2.6, 2.06], [-3.2, 2.06], [-0.0, 2.06], [-0.6, 2.06], [-2.6, 0.66], [-3.2, 0.66], [-0.0, 0.66], [-2.6, -0.74], [2.6, -0.74], [3.2, -0.74], [2.6, 0.66]],
    groups: [[-1.5, 3.9], [1.5, -2.9], [-3.5, 0.0]],
    wide: [{pos: [-3.9, 2.3, 4.4], look: [1.2, 1.1, -1.6], fov: 42}, {pos: [-3.7, 2.1, -4.0], look: [1.8, 1.0, 2.4], fov: 42}, {pos: [0.4, 2.3, 4.6], look: [0.8, 1.2, -3], fov: 40}],
  },
  corridoio: {
    bounds: [-1.7, 1.7, -12.4, 5.2], key: [-1, 0.1],
    spots: {nico: [0.3, 3.4], nicoA: [0.3, 3.0], nicoB: [0.1, -2.0], nicoC: [0.1, -7.0], sofia: [0.9, -9.3], amica1: [0.1, -9.5], amica2: [1.2, -8.6], ragazza1: [1.1, -1.2], ragazza2: [1.3, -0.4], nicoFar: [-1.1, -10.8], lorenzo: [-0.5, -3.0], leo: [-0.4, 3.0], vend: [1.0, -9.0], door: [1.6, -2.8]},
    seats: [], groups: [[-1.0, -4.8], [1.1, -6.2], [-0.9, -11.0], [0.8, -1.6]],
    wide: [{pos: [0.2, 1.6, 4.9], look: [0, 1.4, -10], fov: 36}, {pos: [-0.4, 2.0, -11.8], look: [0.1, 1.2, 3], fov: 36}],
  },
  ingresso: {
    bounds: [-6.2, 6.2, 1.9, 8.0], key: [-1, 0.6],
    spots: {nico: [0.2, 6.2], gate: [0.0, 2.2], leo: [-1.4, 3.2], nicoA: [0.2, 7.2], nicoB: [0.0, 1.4], ragazza1: [-2.2, 4.0], ragazza2: [-1.6, 4.4]},
    seats: [], groups: [[-3.8, 3.4], [3.6, 4.6], [4.8, 2.9]],
    wide: [{pos: [-3.0, 1.9, 7.6], look: [0, 1.5, -3], fov: 40}, {pos: [3.6, 1.8, 7.4], look: [-0.5, 1.5, 0], fov: 40}],
  },
  cameraNico: {
    bounds: [-2.2, 2.2, -2.2, 3.0], key: [0.2, -1],
    spots: {nico: [-1.65, -1.2], bed: [-1.65, -1.2], desk: [1.1, -1.9]},
    seats: [], groups: [], wide: [{pos: [1.6, 1.7, 2.8], look: [-1.4, 0.9, -1.8], fov: 44}, {pos: [-0.2, 1.9, 2.9], look: [0, 1.0, -2], fov: 46}],
  },
  bagnoNico: {
    bounds: [-1.1, 1.1, -1.9, 1.7], key: [0, -0.2],
    spots: {nico: [0.0, -0.9], mirror: [0.0, -0.9]},
    seats: [], groups: [], wide: [{pos: [0.9, 1.7, 1.6], look: [-0.2, 1.2, -2], fov: 50}],
  },
  bagnoMatteo: {
    bounds: [-1.1, 1.1, -1.9, 1.7], key: [0, -0.2],
    spots: {nico: [0.0, -0.9], mirror: [0.0, -0.9], door: [-0.7, 1.7]},
    seats: [], groups: [], wide: [{pos: [0.9, 1.7, 1.6], look: [-0.2, 1.2, -2], fov: 50}],
  },
  casaMatteo: {
    bounds: [-5.5, 5.5, -5.3, 5.3], key: [-0.5, -0.3],
    spots: {
      wall: [-5.1, 2.6], nico: [-0.6, 3.6], door: [-3.4, 4.9], entry: [-3.4, 4.2], sofa: [-4.4, -1.2], center: [-1.0, 1.2], kitchen: [3.4, -3.2],
      sofia: [-0.2, 2.4], lorenzo: [3.4, -2.4], matteo: [-3.0, 3.0], amica1: [-4.0, -0.4], amica2: [-4.1, -2.2], bagno: [2.8, 4.9], balcony: [4.8, 1.6], tableA: [-2.6, 0.9], tableB: [-1.5, 1.4],
    },
    seats: [], groups: [[-2.6, -2.8], [1.4, -1.4], [4.3, 0.9], [-0.4, 2.2], [3.6, -3.8]],
    wide: [{pos: [-4.3, 1.9, 4.8], look: [0.6, 1.2, -2.2], fov: 46}, {pos: [3.9, 2.0, 4.6], look: [-1.0, 1.2, -2.6], fov: 46}, {pos: [-0.6, 2.2, 5.0], look: [0, 1.3, -4], fov: 44}],
  },
};
