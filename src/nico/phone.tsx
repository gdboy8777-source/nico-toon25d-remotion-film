/**
 * Phone inserts for the fictional transformation app + a generic social interface (no real brand, no logo).
 * Text is real DOM (crisp at 1080p), the phone is a physical object (bezel, thickness shadow, glass specular, hand with ink outline),
 * video / photo screens host a nested <Stage/> (same rig, same characters) cropped to the portrait screen.
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../style/Stage';
import type {ShotSpec} from '../style/Stage';
import {FONT_DISPLAY} from '../style/fonts';
import {clamp} from '../style/util';

const W = 390, H = 800, PAD = 12;
const SW = W - PAD * 2, SH = H - PAD * 2; // screen 366 x 776
const INK = '#17141f';
const VI = '#7c5cff', VI2 = '#b79bff';
const BGS = 'linear-gradient(180deg,#1b1336 0%,#0d0a1f 100%)';
const ease = (x: number) => x * x * (3 - 2 * x);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Spec = any;

const Txt: React.FC<{children: React.ReactNode; size?: number; weight?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 20, weight = 700, color = '#fff', style}) => (
  <div style={{fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: weight, color, lineHeight: 1.18, letterSpacing: '-0.01em', ...style}}>{children}</div>
);
const Btn: React.FC<{label: string; primary?: boolean; glow?: number; style?: React.CSSProperties}> = ({label, primary, glow = 0, style}) => (
  <div style={{padding: '15px 18px', borderRadius: 16, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 18, letterSpacing: '0.02em',
    background: primary ? `linear-gradient(180deg,${VI2},${VI})` : 'rgba(255,255,255,0.08)', color: primary ? '#120a2e' : '#cfc8ee',
    boxShadow: primary ? `0 0 ${14 + glow * 22}px rgba(124,92,255,${0.35 + glow * 0.4})` : 'none', border: primary ? 'none' : '1px solid rgba(255,255,255,0.12)', ...style}}>{label}</div>
);
const StatusBar: React.FC = () => (
  <div style={{position: 'absolute', top: 10, left: 22, right: 22, display: 'flex', justifyContent: 'space-between', fontFamily: FONT_DISPLAY, fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.85)', zIndex: 5}}>
    <span>23:46</span><span>5G ▮▮▮</span>
  </div>
);
/** nested stage cropped to the portrait screen (object-fit: cover of a 1920x1080 render) */
const Nested: React.FC<{shot: ShotSpec; w?: number; h?: number; cx?: number}> = ({shot, w = SW, h = SH, cx = 960}) => {
  const k = h / 1080;
  const cropW = w / k;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', borderRadius: 2}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${-(cx - cropW / 2) * k}px, 0px) scale(${k})`}}>
        <Stage shot={{...shot, bar: 0}} />
      </div>
    </div>
  );
};

const Screen: React.FC<{spec: Spec; inner?: ShotSpec; t: number; dur: number}> = ({spec, inner, t, dur}) => {
  const a = (t0: number, d = 0.35) => ease(clamp((t - t0) / d));
  const ui: string = spec.ui;
  const frame = (children: React.ReactNode, bg = BGS) => <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}><StatusBar />{children}</div>;
  switch (ui) {
    case 'lock':
      return frame(
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
          <Txt size={74} weight={800} style={{opacity: 0.92}}>{spec.time ?? '23:46'}</Txt>
          <Txt size={16} weight={600} color="#b8b2d8" style={{marginTop: 4}}>venerdì 14 marzo</Txt>
          <div style={{margin: '260px 18px 0', padding: 16, borderRadius: 22, background: 'rgba(255,255,255,0.14)', textAlign: 'left', opacity: a(0.3), transform: `translateY(${(1 - a(0.3)) * -24}px)`}}>
            <Txt size={13} weight={700} color="#b8b2d8">MESSAGGI · ora</Txt>
            <Txt size={20} weight={800} style={{marginTop: 6}}>{spec.title}</Txt>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 8}}>
              <div style={{width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#6a4a8a,#c0704a)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 0, height: 0, borderLeft: '14px solid #fff', borderTop: '9px solid transparent', borderBottom: '9px solid transparent', marginLeft: 4}} /></div>
              <Txt size={17} weight={600} color="#e5e0f7">{spec.body}</Txt>
            </div>
          </div>
        </div>);
    case 'timer': {
      const warn = !!spec.warn;
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '84px 26px 0', textAlign: 'center'}}>
          <Txt size={15} weight={800} color={warn ? '#ff9a8a' : VI2} style={{letterSpacing: '0.12em', opacity: a(0.1)}}>{spec.label}</Txt>
          <div style={{margin: '70px auto 0', width: 250, height: 250, borderRadius: '50%', border: `10px solid ${warn ? 'rgba(255,120,100,0.9)' : VI}`, boxShadow: `0 0 ${24 + pulse * 26}px ${warn ? 'rgba(255,100,80,0.45)' : 'rgba(124,92,255,0.5)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a(0.2), transform: `scale(${0.92 + 0.08 * a(0.2)})`}}>
            <div><Txt size={spec.big && spec.big.length > 6 ? 46 : 62} weight={900}>{spec.big}</Txt>{spec.small ? <Txt size={15} weight={700} color="#b8b2d8" style={{marginTop: 6}}>{spec.small}</Txt> : null}</div>
          </div>
          {spec.sub ? <Txt size={17} weight={600} color="#cfc8ee" style={{marginTop: 46, opacity: a(0.7)}}>{spec.sub}</Txt> : null}
        </div>);
    }
    case 'video':
      return frame(
        <>
          <div style={{position: 'absolute', inset: 0}}>{inner ? <Nested shot={inner} /> : null}</div>
          <div style={{position: 'absolute', left: 16, top: 42, display: 'flex', alignItems: 'center', gap: 8}}><div style={{width: 10, height: 10, borderRadius: 5, background: '#ff4a4a', opacity: 0.6 + 0.4 * Math.sin(t * 6)}} /><Txt size={13} weight={800}>0:{String(Math.min(59, 6 + Math.floor(t))).padStart(2, '0')}</Txt></div>
          <div style={{position: 'absolute', left: 14, right: 14, bottom: 22, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.25)'}}><div style={{width: `${clamp(t / Math.max(1, dur)) * 100}%`, height: '100%', background: '#fff', borderRadius: 2}} /></div>
        </>, '#000');
    case 'ad':
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '96px 28px 0', textAlign: 'center'}}>
          <div style={{margin: '0 auto', width: 92, height: 92, borderRadius: 26, border: `3px solid ${VI2}`, position: 'relative', opacity: a(0.05), boxShadow: '0 0 30px rgba(124,92,255,0.5)'}}>
            <div style={{position: 'absolute', left: 24, top: 22, width: 44, height: 48, borderRadius: '50%', border: `3px solid ${VI2}`}} />
            <div style={{position: 'absolute', left: 8, right: 8, top: 18 + 40 * ((t * 0.7) % 1), height: 3, background: VI2, opacity: 0.8}} />
          </div>
          <Txt size={spec.small ? 28 : 33} weight={900} style={{marginTop: 54, opacity: spec.hl === 'cta' ? 0.45 : a(0.15), transform: `translateY(${(1 - a(0.15)) * 14}px)`}}>{spec.q}</Txt>
          {spec.cta ? <div style={{position: 'absolute', left: 28, right: 28, bottom: 120, opacity: a(spec.ctaAt ?? 0.6)}}><Btn primary label={spec.cta} glow={spec.hl === 'cta' ? 1 : 0.2} /></div> : null}
          {spec.tag ? <Txt size={14} weight={600} color="#8f88b8" style={{position: 'absolute', bottom: 70, left: 0, right: 0, opacity: a(1.0)}}>{spec.tag}</Txt> : null}
        </div>);
    case 'scan': {
      const p = clamp((t + (spec.off ?? 0)) / Math.max(0.5, spec.span ?? dur * 0.8));
      const sy = 120 + p * 330;
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '70px 24px 0'}}>
          <Txt size={16} weight={800} color={VI2} style={{letterSpacing: '0.1em', textAlign: 'center'}}>ANALISI DEL VISO</Txt>
          <div style={{position: 'relative', margin: '18px auto 0', width: 300, height: 420, borderRadius: 18, overflow: 'hidden', border: `2px solid ${VI}`}}>
            {inner ? <Nested shot={inner} w={300} h={420} cx={960} /> : null}
            <div style={{position: 'absolute', left: 0, right: 0, top: sy - 120, height: 3, background: VI2, boxShadow: `0 0 18px ${VI2}`, opacity: p < 1 ? 1 : 0}} />
            {[[80, 130], [220, 130], [150, 200], [105, 280], [195, 280]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 8, height: 8, borderRadius: 4, background: VI2, opacity: y - 120 < sy - 120 ? 1 : 0}} />)}
          </div>
          <div style={{margin: '26px 6px 0', height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}><div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg,${VI},${VI2})`}} /></div>
          <Txt size={22} weight={800} style={{textAlign: 'right', marginTop: 8}}>{Math.round(p * 100)}%</Txt>
        </div>);
    }
    case 'ask': {
      const press = spec.press ?? 99;
      const yes = t >= press ? 1 : 0;
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '130px 28px 0', textAlign: 'center'}}>
          <Txt size={31} weight={900} style={{opacity: a(0.1)}}>{spec.q}</Txt>
          <Txt size={15} weight={600} color="#9a93c0" style={{marginTop: 18, opacity: a(0.5)}}>{spec.sub ?? 'Durata prova: 7 giorni'}</Txt>
          <div style={{position: 'absolute', left: 28, right: 28, top: 440, display: 'flex', flexDirection: 'column', gap: 14, opacity: a(0.4)}}>
            <Btn primary label={spec.yes ?? 'SÌ'} glow={yes ? 1 : 0.15} style={{transform: `scale(${yes ? 0.96 : 1})`}} />
            <Btn label={spec.no ?? 'NO'} />
          </div>
        </div>);
    }
    case 'sched':
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '120px 30px 0', textAlign: 'center'}}>
          <div style={{margin: '0 auto', width: 84, height: 84, borderRadius: 42, border: `4px solid ${VI2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a(0.1)}}><div style={{width: 24, height: 40, borderRight: `6px solid ${VI2}`, borderBottom: `6px solid ${VI2}`, transform: 'rotate(40deg) translate(-3px,-6px)'}} /></div>
          <Txt size={30} weight={900} style={{marginTop: 46, opacity: a(0.2)}}>{spec.l1}</Txt>
          <div style={{margin: '36px 0 0', padding: 18, borderRadius: 18, background: 'rgba(255,255,255,0.08)', textAlign: 'left'}}>
            <Txt size={13} weight={700} color="#9a93c0" style={{opacity: a(0.6)}}>ATTIVAZIONE</Txt><Txt size={26} weight={800} style={{opacity: a(0.7)}}>{spec.l2}</Txt>
            <Txt size={13} weight={700} color="#9a93c0" style={{marginTop: 16, opacity: a(1.0)}}>DURATA</Txt><Txt size={26} weight={800} style={{opacity: a(1.1)}}>{spec.l3}</Txt>
          </div>
        </div>);
    case 'black':
      return frame(
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30, textAlign: 'center'}}>
          {spec.text ? <Txt size={spec.size ?? 24} weight={900} color={spec.color ?? VI2} style={{letterSpacing: '0.1em', opacity: a(spec.at ?? 0.4, 0.5)}}>{spec.text}</Txt> : null}
        </div>, '#000');
    case 'feed': {
      const items: Array<[string, string]> = spec.items;
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '70px 18px 0'}}>
          <Txt size={22} weight={900} style={{marginBottom: 14}}>Richieste</Txt>
          {items.map(([n, s], i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 12px', marginBottom: 10, borderRadius: 16, background: 'rgba(255,255,255,0.08)', opacity: a(0.2 + i * 0.5), transform: `translateX(${(1 - a(0.2 + i * 0.5)) * 40}px)`}}>
              <div style={{width: 48, height: 48, borderRadius: 24, background: ['#a85a8a', '#4a8aa8', '#c8905a', '#6a8a52'][i % 4], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 20}}>{n[0]}</div>
              <div style={{flex: 1}}><Txt size={17} weight={800}>{n}</Txt><Txt size={14} weight={600} color="#b8b2d8">{s}</Txt></div>
              <div style={{padding: '8px 12px', borderRadius: 12, background: VI, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 13}}>Segui</div>
            </div>
          ))}
        </div>);
    }
    case 'followers': {
      const from = spec.from ?? 312, to = spec.to ?? 4800;
      const p = ease(clamp((t - 0.3) / Math.max(0.6, spec.span ?? dur * 0.7)));
      const steps = spec.steps ? Math.round(p * spec.steps) / spec.steps : p; // 2-3 controlled updates
      const val = Math.round(from + (to - from) * steps);
      const fmt = (n: number) => n.toLocaleString('it-IT');
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '70px 22px 0', textAlign: 'center'}}>
          <div style={{margin: '0 auto', width: 96, height: 96, borderRadius: 48, background: 'linear-gradient(135deg,#4a5d73,#7a6aa8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 40}}>N</div>
          <Txt size={22} weight={900} style={{marginTop: 12}}>nico.rossi</Txt>
          <div style={{display: 'flex', justifyContent: 'space-around', marginTop: 28}}>
            {[['Post', '24'], ['Follower', fmt(val)], ['Seguiti', '180']].map(([l, v]) => <div key={l}><Txt size={l === 'Follower' ? 34 : 24} weight={900} color={l === 'Follower' ? '#fff' : '#cfc8ee'}>{v}</Txt><Txt size={13} weight={700} color="#9a93c0">{l}</Txt></div>)}
          </div>
          {spec.views ? <div style={{margin: '44px 10px 0', padding: 16, borderRadius: 18, background: 'rgba(255,255,255,0.08)', textAlign: 'left'}}><Txt size={13} weight={700} color="#9a93c0">VIDEO DI SOFIA</Txt><Txt size={30} weight={900}>{fmt(Math.round(spec.views * ease(clamp((t - 0.5) / 2))))}</Txt><Txt size={14} weight={600} color="#b8b2d8">visualizzazioni</Txt></div> : null}
        </div>);
    }
    case 'chat': {
      const msgs: Array<[string, string, number]> = spec.msgs;
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '64px 16px 0'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
            <div style={{width: 38, height: 38, borderRadius: 19, background: spec.color ?? '#8a3f5c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900}}>{String(spec.name)[0]}</div>
            <Txt size={19} weight={800}>{spec.name}</Txt>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22}}>
            {msgs.map(([side, text, at], i) => side === 'seen' ? (<div key={i} style={{alignSelf: 'flex-end', fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 13, color: '#9a93c0', opacity: a(at <= 0 ? -1 : at)}}>{text}</div>) : (
              <div key={i} style={{alignSelf: side === 'out' ? 'flex-end' : 'flex-start', maxWidth: '82%', padding: '12px 15px', borderRadius: 20, background: side === 'out' ? `linear-gradient(180deg,${VI2},${VI})` : 'rgba(255,255,255,0.13)', color: side === 'out' ? '#120a2e' : '#fff', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, lineHeight: 1.2, opacity: a(at <= 0 ? -1 : at), transform: `translateY(${(1 - a(at <= 0 ? -1 : at)) * 16}px)`}}>{text}</div>
            ))}
          </div>
        </div>);
    }
    case 'story':
      return frame(
        <>
          <div style={{position: 'absolute', inset: 0}}>{inner ? <Nested shot={inner} /> : null}</div>
          <div style={{position: 'absolute', left: 18, right: 18, bottom: 150, textAlign: 'center', opacity: a(0.6), transform: `translateY(${(1 - a(0.6)) * 20}px)`}}>
            <span style={{display: spec.text ? 'inline-block' : 'none', padding: '10px 14px', borderRadius: 12, background: 'rgba(0,0,0,0.55)', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 22, lineHeight: 1.2}}>{spec.text}</span>
          </div>
          <div style={{position: 'absolute', left: 16, top: 44, display: 'flex', alignItems: 'center', gap: 8}}><div style={{width: 32, height: 32, borderRadius: 16, background: '#8a3f5c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 14}}>S</div><Txt size={14} weight={800}>sofia · ora</Txt></div>
          {spec.react ? <div style={{position: 'absolute', right: 14, bottom: 60, padding: '8px 12px', borderRadius: 14, background: 'rgba(0,0,0,0.5)'}}><Txt size={16} weight={800}>{Math.round(spec.react * ease(clamp((t - 0.8) / 2.5)))} reazioni</Txt></div> : null}
        </>, '#000');
    case 'meme':
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '58px 14px 0'}}>
          <div style={{position: 'relative', width: '100%', height: 360, borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)'}}>
            {inner ? <Nested shot={inner} w={338} h={360} cx={960} /> : null}
            <div style={{position: 'absolute', left: 8, top: 8, padding: '4px 8px', borderRadius: 8, background: 'rgba(0,0,0,0.6)', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 12}}>PRIMA</div>
            <div style={{position: 'absolute', right: 8, top: 8, padding: '4px 8px', borderRadius: 8, background: 'rgba(0,0,0,0.6)', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 12}}>DOPO</div>
          </div>
          <Txt size={21} weight={900} style={{marginTop: 18, opacity: a(0.7)}}>{spec.caption}</Txt>
          <div style={{marginTop: 16, display: 'flex', gap: 18, opacity: a(1.2)}}><Txt size={14} weight={700} color="#9a93c0">2,4 mila condivisioni</Txt><Txt size={14} weight={700} color="#9a93c0">311 commenti</Txt></div>
        </div>);
    case 'comments': {
      const cs: Array<[string, string]> = spec.items;
      return frame(
        <div style={{position: 'absolute', inset: 0, padding: '64px 16px 0'}}>
          <Txt size={20} weight={900} style={{marginBottom: 14}}>Commenti</Txt>
          {cs.map(([n, c], i) => (
            <div key={i} style={{display: 'flex', gap: 11, marginBottom: 16, opacity: a(i < (spec.pre ?? 0) ? -1 : 0.2 + (i - (spec.pre ?? 0)) * (spec.gap ?? 0.8)), transform: `translateY(${(1 - a(i < (spec.pre ?? 0) ? -1 : 0.2 + (i - (spec.pre ?? 0)) * (spec.gap ?? 0.8))) * 18}px)`}}>
              <div style={{width: 36, height: 36, borderRadius: 18, background: ['#a85a8a', '#4a8aa8', '#c8905a', '#6a8a52'][i % 4], flexShrink: 0}} />
              <div style={{padding: '10px 14px', borderRadius: 16, background: 'rgba(255,255,255,0.1)'}}><Txt size={13} weight={800} color={VI2}>{n}</Txt><Txt size={18} weight={700}>{c}</Txt></div>
            </div>
          ))}
        </div>);
    }
    default:
      return frame(<div />);
  }
};

/** thumb tip target on the BODY (390x800) as a function of time + ui */
function thumbAt(spec: Spec, t: number): {x: number; y: number; down: number} {
  if (spec.away) return {x: 318, y: 742, down: 0};
  const idle = {x: 262 + Math.sin(t * 1.3) * 5, y: 650 + Math.cos(t * 1.7) * 5, down: 0};
  switch (spec.ui) {
    case 'ask': {
      const press = spec.press ?? 99;
      const tx = PAD + 30 + SW / 2 - 30, ty = PAD + 440 + 28;
      const u = ease(clamp((t - (press - 0.9)) / 0.75));
      return {x: idle.x + (tx - idle.x) * u, y: idle.y + (ty - idle.y) * u, down: t >= press && t < press + 0.25 ? 1 : 0};
    }
    case 'feed': case 'comments': case 'chat': { const sw = (t * 0.55) % 1; return {x: 232, y: 640 - ease(sw) * 190, down: sw < 0.6 ? 1 : 0}; }
    case 'assign': return {x: 318, y: 742, down: 0};
    default: return idle;
  }
}

const SkinHand: React.FC<{skin: string; hand: 'one' | 'two'; tip: {x: number; y: number; down: number}}> = ({skin, hand, tip}) => {
  const fingers = [0, 1, 2, 3].map((i) => (
    <rect key={i} x={-4} y={0} width={44} height={74} rx={22} fill={skin} stroke={INK} strokeWidth={4} transform={`translate(${W - 14},${330 + i * 80}) rotate(${4 - i * 2})`} />
  ));
  const fingersL = [0, 1, 2, 3].map((i) => (
    <rect key={i} x={-40} y={0} width={44} height={74} rx={22} fill={skin} stroke={INK} strokeWidth={4} transform={`translate(${14},${360 + i * 80}) rotate(${-4 + i * 2})`} />
  ));
  const thumb = (x: number, y: number, mirror: boolean, down: number) => (
    <g transform={`translate(${x},${y}) scale(${mirror ? -1 : 1},1) rotate(-30) scale(${1 - down * 0.04})`}>
      <path d="M -23 22 Q -23 -8 0 -8 Q 23 -8 23 22 L 33 150 Q 36 196 0 196 Q -36 196 -33 150 Z" fill={skin} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -12 4 Q -12 -3 0 -3 Q 12 -3 12 4 L 11 30 Q 0 34 -11 30 Z" fill="rgba(255,236,222,0.7)" stroke={INK} strokeWidth={2.5} />
      <path d="M -21 120 Q 0 132 21 120" stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
    </g>
  );
  return (
    <>
      <svg width={W + 80} height={H} style={{position: 'absolute', left: -40, top: 0, overflow: 'visible'}} viewBox={`-40 0 ${W + 80} ${H}`}>
        <ellipse cx={W + 4} cy={560} rx={44} ry={190} fill={skin} stroke={INK} strokeWidth={4} />
        {fingers}
        {hand === 'two' ? (<><ellipse cx={-4} cy={600} rx={44} ry={170} fill={skin} stroke={INK} strokeWidth={4} />{fingersL}</>) : null}
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 20, pointerEvents: 'none'}} viewBox={`0 0 ${W} ${H}`}>
        <ellipse cx={tip.x + 6} cy={tip.y + 12} rx={34} ry={20} fill="rgba(0,0,0,0.28)" opacity={tip.down ? 0.9 : 0.45} transform={`translate(${tip.down ? 0 : 6},${tip.down ? 0 : 10})`} />
        {thumb(tip.x, tip.y, false, tip.down)}
        {hand === 'two' ? thumb(W - tip.x - 4, tip.y + 54, true, 0) : null}
      </svg>
    </>
  );
};

export const PhoneOverlay: React.FC<{spec: Spec; inner?: ShotSpec; hand?: 'one' | 'two' | 'none'; skin?: string; dur: number}> = ({spec, inner, hand = 'one', skin = '#e0b08c', dur}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const t = frame / fps;
  const u = clamp(t / Math.max(0.5, dur));
  const s = (height * 0.8) / H;
  const tip = thumbAt(spec, t);
  const rotY = -9 + 5 * u, rotX = 3 - 1.2 * u, rotZ = -2.4 + Math.sin(t * 0.8) * 0.5;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: W, height: H, transform: `translate(-50%,-50%) perspective(1700px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${s * (1 + 0.045 * u)})`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', left: 30, top: 40, width: W, height: H, borderRadius: 56, background: 'rgba(0,0,0,0.55)', filter: 'blur(34px)'}} />
        {hand !== 'none' ? <SkinHand skin={skin} hand={hand} tip={tip} /> : null}
        {/* side thickness */}
        <div style={{position: 'absolute', left: 5, top: 7, width: W, height: H, borderRadius: 52, background: '#07070c'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 52, background: 'linear-gradient(145deg,#272733 0%,#0b0b12 55%,#17171f 100%)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.10), inset 2px 2px 0 rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: PAD, top: PAD, width: SW, height: SH, borderRadius: 40, overflow: 'hidden', background: '#05050a'}}>
          <Screen spec={spec} inner={inner} t={t} dur={dur} />
          {/* glass: narrow specular + soft sheen (never a flood) */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(112deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 22%, rgba(255,255,255,0) 40%)'}} />
          <div style={{position: 'absolute', left: 10, top: 10, width: 120, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.28)', transform: 'rotate(-3deg)'}} />
          {tip.down && spec.ui === 'ask' ? <div style={{position: 'absolute', left: tip.x - PAD - 30, top: tip.y - PAD - 30, width: 60, height: 60, borderRadius: 30, border: '3px solid rgba(255,255,255,0.7)'}} /> : null}
        </div>
        <div style={{position: 'absolute', left: W / 2 - 46, top: PAD + 9, width: 92, height: 24, borderRadius: 12, background: '#000', zIndex: 8}} />
        <div style={{position: 'absolute', right: -4, top: 170, width: 5, height: 90, borderRadius: 3, background: '#1b1b24'}} />
      </div>
      {/* light spill of the screen on the lower frame (restrained) */}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(60% 50% at 50% 55%, rgba(110,90,255,${interpolate(Math.sin(t * 2), [-1, 1], [0.05, 0.09])}), rgba(0,0,0,0) 70%)`}} />
    </AbsoluteFill>
  );
};

/** black title card (final question / sting) */
export const Card: React.FC<{card: Spec; dur: number; bar: number}> = ({card, dur, bar}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lines: string[] = card?.lines ?? [];
  const fin = ease(clamp(t / 0.6));
  const fout = 1 - ease(clamp((t - (dur - 0.35)) / 0.35)) * (card?.fadeOut ? 1 : 0);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(70% 60% at 50% 50%, #151128 0%, #05040b 80%)', alignItems: 'center', justifyContent: 'center', opacity: fout}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: `${bar * 100}%`, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${bar * 100}%`, background: '#000'}} />
      {card?.ring ? <div style={{position: 'absolute', width: 280 + Math.sin(t * 2) * 12, height: 280 + Math.sin(t * 2) * 12, borderRadius: '50%', border: `4px solid ${card.accent ?? VI2}`, boxShadow: `0 0 60px ${card.accent ?? VI}`, opacity: 0.55 * fin}} /> : null}
      <div style={{textAlign: 'center', maxWidth: 1380, padding: '0 40px'}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONT_DISPLAY, fontWeight: card.weights?.[i] ?? 800, fontSize: card.sizes?.[i] ?? 58, color: i === 0 && card.accent ? card.accent : '#f2eeff', lineHeight: 1.2, marginTop: i ? 24 : 0, opacity: fin * ease(clamp((t - i * 0.35) / 0.5)), transform: `translateY(${(1 - fin) * 14}px)`, letterSpacing: '-0.01em'}}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
