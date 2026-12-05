// Sound synthesis for the Beatmaker kit voices.
// Voices are built per hit on whatever BaseAudioContext they are given, so the
// same code schedules live playback on the AudioContext clock and renders the
// WAV export inside an OfflineAudioContext.

import { RoleId, SoundParams } from "./kits";

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = noiseCache.get(ctx);
  if (!buf) {
    const sr = ctx.sampleRate;
    buf = ctx.createBuffer(1, sr, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, buf);
  }
  return buf;
}

interface NoiseOpts {
  level: number;
  center: number;
  q: number;
  decay: number;
  at: number;
  type?: BiquadFilterType;
}

function noiseVoice(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  opts: NoiseOpts,
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type ?? "bandpass";
  filter.frequency.value = opts.center;
  filter.Q.value = opts.q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.0001, opts.level), t);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + opts.decay);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  // A random start offset keeps consecutive hits from sounding identical.
  src.start(t, Math.random() * 0.4);
  src.stop(t + opts.decay + 0.03);
}

interface ToneOpts {
  level: number;
  freq: number;
  freqEnd: number;
  drop: number;
  decay: number;
  type: OscillatorType;
}

function toneVoice(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  opts: ToneOpts,
): void {
  const osc = ctx.createOscillator();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(Math.max(1, opts.freq), t);
  if (opts.freqEnd > 0 && opts.drop > 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.freqEnd), t + opts.drop);
  }
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.0001, opts.level), t);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + opts.decay);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(t);
  osc.stop(t + opts.decay + 0.05);
}

/**
 * Fire one hit of one voice at time `t` (seconds on the context's clock).
 * `velocity` is 1 (accent) / 0.72 (normal) / 0.5 (soft).
 */
export function playHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  role: RoleId,
  p: SoundParams,
  velocity: number,
): void {
  const g = p.gain * velocity;

  if (p.click > 0 && p.nf > 0) {
    noiseVoice(ctx, dest, t, {
      level: g * p.click,
      center: 6000,
      q: 0.7,
      decay: 0.014,
      at: t,
      type: "highpass",
    });
  }

  switch (role) {
    case "kick": {
      toneVoice(ctx, dest, t, {
        level: g, freq: p.f0, freqEnd: p.f1, drop: p.drop,
        decay: p.dur, type: p.ttype,
      });
      break;
    }
    case "snare": {
      if (p.tf > 0) {
        toneVoice(ctx, dest, t, {
          level: g * 0.55, freq: p.tf, freqEnd: 0, drop: 0,
          decay: p.tdur, type: p.ttype,
        });
      }
      noiseVoice(ctx, dest, t, {
        level: g * 0.7, center: p.nf, q: p.nq, decay: p.ndur, at: t,
      });
      break;
    }
    case "clap": {
      const bursts = Math.max(1, Math.round(p.bursts));
      const spacing = 0.011;
      for (let i = 0; i < bursts - 1; i++) {
        noiseVoice(ctx, dest, t + i * spacing, {
          level: g * 0.4, center: p.nf, q: p.nq, decay: 0.022, at: t,
        });
      }
      noiseVoice(ctx, dest, t + (bursts - 1) * spacing, {
        level: g * 0.75, center: p.nf, q: p.nq, decay: p.ndur, at: t,
      });
      break;
    }
    case "hatClosed":
    case "hatOpen": {
      noiseVoice(ctx, dest, t, {
        level: g, center: p.nf, q: p.nq, decay: p.ndur, at: t,
      });
      break;
    }
    case "tom": {
      toneVoice(ctx, dest, t, {
        level: g * 0.85, freq: p.f0, freqEnd: p.f1, drop: p.drop,
        decay: p.dur, type: p.ttype,
      });
      noiseVoice(ctx, dest, t, {
        level: g * 0.18, center: p.nf, q: p.nq, decay: p.ndur, at: t,
      });
      break;
    }
    case "rim": {
      noiseVoice(ctx, dest, t, {
        level: g * 0.8, center: p.nf, q: p.nq, decay: p.ndur, at: t,
      });
      if (p.tf > 0) {
        toneVoice(ctx, dest, t, {
          level: g * 0.4, freq: p.tf, freqEnd: 0, drop: 0,
          decay: p.tdur, type: p.ttype,
        });
      }
      break;
    }
    case "cowbell": {
      const level = g * 0.5;
      toneVoice(ctx, dest, t, {
        level, freq: p.tf, freqEnd: 0, drop: 0,
        decay: p.tdur, type: p.ttype,
      });
      if (p.tf2 > 0) {
        toneVoice(ctx, dest, t, {
          level, freq: p.tf2, freqEnd: 0, drop: 0,
          decay: p.tdur, type: p.ttype,
        });
      }
      break;
    }
  }
}

/** The shared output chain: a little glue compression into the destination. */
export function masterChain(ctx: BaseAudioContext): AudioNode {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 24;
  comp.ratio.value = 3;
  comp.attack.value = 0.004;
  comp.release.value = 0.18;
  comp.connect(ctx.destination);
  return comp;
}
