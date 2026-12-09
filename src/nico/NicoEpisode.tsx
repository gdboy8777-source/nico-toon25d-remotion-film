/**
 * <NicoEpisode sb/> — the full film: transcript-timed beats -> Sequences (Stage / phone insert / title card), narration track,
 * sparse motivated SFX + one soft ambience bed per set (all <= 0.1 of the voice, ducked: channel audio law).
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {Stage} from '../style/Stage';
import {channelOf} from '../channel';
import {audioMix} from '../episode/sfx';
import {compileAll} from './compile';
import type {NicoStoryboard} from './compile';
import {Card, PhoneOverlay} from './phone';
import {PartyClock} from './sets';
import './looks';

export const nicoFps = (sb: NicoStoryboard) => sb.fps ?? channelOf(sb.channel).fps ?? 30;

/** one rounding rule everywhere: frame = round((t - t0) * fps) on ABSOLUTE times, so cuts never drift off the narration */
export function nicoTimeline(sb: NicoStoryboard) {
  const fps = nicoFps(sb);
  const t0 = sb.beats[0]?.start ?? 0;
  const from = sb.beats.map((b) => Math.round((b.start - t0) * fps));
  const end = Math.round(((sb.beats[sb.beats.length - 1]?.end ?? 0) - t0) * fps);
  return {from, dur: from.map((f, i) => (i + 1 < from.length ? from[i + 1] : end) - f), total: end};
}

const AMB: Record<string, string> = {aula: 'room', corridoio: 'hall', ingresso: 'street', cameraNico: 'room', bagnoNico: 'hum', bagnoMatteo: 'party', casaMatteo: 'party'};

export const NicoEpisode: React.FC<{sb: NicoStoryboard}> = ({sb}) => {
  const ch = channelOf(sb.channel);
  const fps = nicoFps(sb);
  const tl = useMemo(() => nicoTimeline(sb), [sb]);
  const comp = useMemo(() => compileAll(sb.beats), [sb]);
  const mix = audioMix(ch, true);

  const plan = useMemo(() => {
    const events: Array<{frame: number; name: string; vol: number}> = [];
    const beds: Array<{from: number; dur: number; file: string}> = [];
    const add = (frame: number, name: string, k = 1) => events.push({frame: Math.max(0, Math.round(frame)), name, vol: mix.sfx * k});
    sb.beats.forEach((b, i) => {
      const f0 = tl.from[i];
      const d = tl.dur[i];
      if (b.fr !== 'card') {
        const bed = AMB[b.env] ?? 'room';
        const last = beds[beds.length - 1];
        if (last && last.file === bed && sb.beats[i - 1]?.env === b.env) last.dur = f0 + d - last.from;
        else beds.push({from: f0, dur: d, file: bed});
      }
      if (i > 0 && sb.beats[i - 1].env !== b.env && b.fr !== 'card') add(f0 - 3, 'whoosh', 0.9);
      if (b.fr === 'phone') add(f0 + 2, b.ph?.ui === 'lock' ? 'pop' : 'tick', b.ph?.ui === 'lock' ? 1.1 : 0.8);
      if (b.fr === 'phone' && b.ph?.ui === 'ask' && typeof b.ph.press === 'number') add(f0 + Math.round(b.ph.press * fps), 'pop', 1.2);
      if (b.fr === 'phone' && b.ph?.ui === 'black' && b.ph.text) add(f0 + Math.round((b.ph.at ?? 0.4) * fps), 'ding', 0.9);
      if (b.fr === 'phone' && b.ph?.ui === 'timer' && b.ph.warn) add(f0 + 3, 'tick', 1);
      if (b.fr === 'walk') for (let f = 4; f < d - 3; f += Math.round(fps * 0.34)) add(f0 + f, 'step', 0.5);
      if (b.fr === 'card' && b.card?.ring) add(f0 + 4, 'tension', 0.8);
      if (b.sfx) add(f0 + 4, b.sfx, 1);
    });
    return {events, beds};
  }, [sb, tl, mix.sfx, fps]);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {plan.beds.map((bd, i) => (
        <Sequence key={`b${i}`} from={bd.from} durationInFrames={Math.max(1, bd.dur)} layout="none">
          <Audio
            src={staticFile(`sfx/amb_${bd.file}.wav`)}
            loop
            volume={(f) => mix.ambience * interpolate(f, [0, 12, Math.max(13, bd.dur - 12), Math.max(14, bd.dur)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          />
        </Sequence>
      ))}
      {plan.events.map((e, i) => (
        <Sequence key={`e${i}`} from={e.frame} durationInFrames={Math.ceil(fps * 1.3)} layout="none">
          <Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} />
        </Sequence>
      ))}
      {sb.audio ? <Audio src={staticFile(sb.audio)} volume={mix.narration} /> : null}
      {sb.beats.map((b, i) => {
        const c = comp[i];
        const d = Math.max(1, tl.dur[i]);
        const durS = d / fps;
        const clk = b.clk ?? 25;
        return (
          <Sequence key={i} from={tl.from[i]} durationInFrames={d}>
            {c.kind === 'card' ? (
              <Card card={c.card} dur={durS} bar={ch.letterbox} />
            ) : (
              <Stage
                shot={{
                  ...c.shot!, dur: durS, bar: ch.letterbox, numerals: 'latin',
                  fadeOut: sb.beats[i + 1]?.tr === 'fade' ? 8 : undefined,
                  extras: b.env === 'casaMatteo' ? <PartyClock hour={(22 + Math.floor(clk / 60)) % 24} minute={clk % 60} /> : undefined,
                  overlay: c.kind === 'phone' ? <PhoneOverlay spec={c.phone} inner={c.inner} hand={c.hand} skin={b.skin} dur={durS} /> : undefined,
                }}
              />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
