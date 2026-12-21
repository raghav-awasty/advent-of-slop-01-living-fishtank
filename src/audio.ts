// Sound, all synthesized with Web Audio: the filter's hum, bubbles, the TV through the glass, and small effects.
import type { Tank } from './sim';

let ac: AudioContext | undefined;
let master: GainNode;
let underwater: BiquadFilterNode; // everything heard "through the glass" goes through this
let humGain: GainNode;
let rattle: GainNode;
let tvGain: GainNode | undefined;
let enabled = false;
let video: HTMLVideoElement | undefined;

function noiseBuffer(ctx: AudioContext, seconds: number, brown: boolean): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const white = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * white) / 1.02; d[i] = last * 3.5; } else d[i] = white;
  }
  return buf;
}

function setup(): void {
  ac = new AudioContext();
  master = ac.createGain();
  master.gain.value = 0.8;
  master.connect(ac.destination);
  underwater = ac.createBiquadFilter();
  underwater.type = 'lowpass';
  underwater.frequency.value = 900;
  underwater.Q.value = 0.7;
  underwater.connect(master);

  // The filter: a low motor hum plus rushing water.
  humGain = ac.createGain();
  humGain.gain.value = 0;
  humGain.connect(master);
  const motor = ac.createOscillator();
  motor.type = 'sine';
  motor.frequency.value = 58;
  const motorGain = ac.createGain();
  motorGain.gain.value = 0.25;
  motor.connect(motorGain).connect(humGain);
  motor.start();
  const water = ac.createBufferSource();
  water.buffer = noiseBuffer(ac, 4, true);
  water.loop = true;
  const waterLp = ac.createBiquadFilter();
  waterLp.type = 'lowpass';
  waterLp.frequency.value = 420;
  water.connect(waterLp).connect(humGain);
  water.start();
  // A clogged filter rattles: a wobble on top of the hum.
  rattle = ac.createGain();
  rattle.gain.value = 0;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 7;
  const rattleSrc = ac.createOscillator();
  rattleSrc.type = 'square';
  rattleSrc.frequency.value = 116;
  const rattleAmp = ac.createGain();
  rattleAmp.gain.value = 0;
  lfo.connect(rattleAmp.gain);
  rattleSrc.connect(rattleAmp).connect(rattle).connect(underwater);
  lfo.start();
  rattleSrc.start();

  // The TV, muffled by the water and the glass.
  if (video) {
    try {
      const src = ac.createMediaElementSource(video);
      const tvLp = ac.createBiquadFilter();
      tvLp.type = 'lowpass';
      tvLp.frequency.value = 520;
      tvGain = ac.createGain();
      tvGain.gain.value = 0.9;
      src.connect(tvLp).connect(tvGain).connect(master);
    } catch { /* already routed, or not allowed: the TV stays silent */ }
  }
}

export function attachTv(v: HTMLVideoElement): void { video = v; }
export function soundOn(): boolean { return enabled; }

export function toggleSound(): boolean {
  enabled = !enabled;
  if (enabled) {
    if (!ac) setup();
    void ac!.resume();
    if (video) { video.muted = false; void video.play().catch(() => {}); }
  } else {
    void ac?.suspend();
    if (video) video.muted = true;
  }
  return enabled;
}

/** A louder TV when you open the big screen; quieter "through the glass" in the tank. */
export function tvUpClose(close: boolean): void {
  if (tvGain && ac) tvGain.gain.setTargetAtTime(close ? 2.2 : 0.9, ac.currentTime, 0.2);
}

let bubbleClock = 0;
export function ambience(tank: Tank, dt: number): void {
  if (!enabled || !ac) return;
  const t = ac.currentTime;
  humGain.gain.setTargetAtTime(0.025 + tank.filter * 0.035, t, 0.5);
  rattle.gain.setTargetAtTime(tank.filter < 0.25 ? (0.25 - tank.filter) * 0.12 : 0, t, 0.5);
  // Bubbles from the filter outlet, fewer as it clogs.
  bubbleClock -= dt;
  if (bubbleClock <= 0) {
    bubbleClock = 0.12 + Math.random() * (1.8 - tank.filter * 1.4);
    if (Math.random() < 0.3 + tank.filter * 0.6) bubble(0.5 + Math.random() * 0.6);
  }
}

function env(g: GainNode, peak: number, attack: number, decay: number): void {
  const t = ac!.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function tone(type: OscillatorType, from: number, to: number, peak: number, dur: number, out: AudioNode = underwater, delay = 0): void {
  const ctx = ac!;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  const t = ctx.currentTime + delay;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function bubble(size: number): void {
  tone('sine', 300 / size, 900 / size, 0.06 * size, 0.07 + size * 0.04);
}

function noiseHit(freq: number, peak: number, dur: number, out: AudioNode = master): void {
  const ctx = ac!;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, dur + 0.05, false);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 2;
  const g = ctx.createGain();
  src.connect(bp).connect(g).connect(out);
  env(g, peak, 0.003, dur);
  src.start();
}

/** Play the sounds the simulation queued. */
export function play(names: string[]): void {
  if (!enabled || !ac) { names.length = 0; return; }
  const seen = new Set<string>();
  for (const n of names.splice(0)) {
    if (seen.has(n)) continue; // one of each per frame is plenty
    seen.add(n);
    switch (n) {
      case 'tap': noiseHit(1800, 0.5, 0.05); tone('sine', 180, 90, 0.25, 0.08, master); break;
      case 'feed': for (let i = 0; i < 4; i++) tone('sine', 500 + Math.random() * 300, 160, 0.08, 0.09, underwater, i * 0.07 + Math.random() * 0.05); break;
      case 'pour': noiseHit(500, 0.35, 1.2, underwater); break;
      case 'scrub': for (let i = 0; i < 5; i++) setTimeout(() => noiseHit(3000, 0.12, 0.08), i * 90); break;
      case 'filter': tone('square', 90, 60, 0.05, 0.3, master); break;
      case 'hatch': tone('triangle', 900, 1500, 0.05, 0.12); tone('triangle', 1100, 1800, 0.05, 0.12, underwater, 0.1); break;
      case 'death': tone('sine', 440, 220, 0.08, 0.9); tone('sine', 330, 165, 0.06, 1.2, underwater, 0.25); break;
      case 'splash': noiseHit(900, 0.5, 0.5); break;
      case 'box': tone('square', 140, 70, 0.05, 0.25, underwater); break;
      case 'ding': tone('sine', 1320, 1320, 0.07, 0.5, master); tone('sine', 1760, 1760, 0.05, 0.6, master, 0.08); break;
      case 'thud': tone('sine', 120, 60, 0.12, 0.25, master); break;
      case 'memo': tone('sine', 880, 880, 0.04, 0.25, master); break;
      case 'party': {
        // A little party fanfare, then a few honks.
        const notes = [523, 659, 784, 1047, 784, 1047];
        notes.forEach((f, i) => tone('square', f, f, 0.04, 0.16, master, i * 0.12));
        for (let i = 0; i < 3; i++) tone('sawtooth', 300, 280, 0.03, 0.2, master, 0.9 + i * 0.25);
        break;
      }
    }
  }
}
