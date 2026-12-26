import { DrumPatternMatrix, DrumVoice } from '../data/drumGrooves';
import { guitarEngine } from './guitarAudioEngine';

/**
 * Web Audio API Studio Drum Synthesizer.
 * Routed directly into guitarEngine's master output bus so global volume and mute apply cleanly.
 * 100% offline, zero external audio assets required.
 */
class DrumAudioEngine {
  private noiseBuffer: AudioBuffer | null = null;
  private tomCounter = 0;

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public playHit(
    voice: DrumVoice,
    velocity = 0.85,
    opts?: { time?: number; volume?: number; humanize?: number; tomPitch?: number }
  ): void {
    const { ctx, outNode } = guitarEngine.getOutputBus();
    const vol = opts?.volume ?? 0.85;
    if (vol <= 0 || velocity <= 0) return;

    const humanize = opts?.humanize ?? 0.35;
    const timingJitter = humanize > 0 ? (Math.random() - 0.5) * 0.008 * humanize : 0;
    const velJitter = humanize > 0 ? 1 + (Math.random() - 0.5) * 0.14 * humanize : 1;
    const v = Math.max(0.08, Math.min(1.0, velocity * velJitter)) * vol;
    const t = Math.max(ctx.currentTime, (opts?.time ?? ctx.currentTime) + timingJitter);

    switch (voice) {
      case 'kick':
        this.playKick(ctx, outNode, t, v);
        break;
      case 'snare':
        this.playSnare(ctx, outNode, t, v, velocity < 0.45);
        break;
      case 'hihat':
        this.playHiHat(ctx, outNode, t, v, velocity >= 0.9);
        break;
      case 'ride':
        this.playRide(ctx, outNode, t, v);
        break;
      case 'tom':
        this.playTom(ctx, outNode, t, v, opts?.tomPitch);
        break;
      case 'crash':
        this.playCrash(ctx, outNode, t, v);
        break;
    }
  }

  public playStep(
    matrix: DrumPatternMatrix,
    step: number,
    opts?: { time?: number; volume?: number; humanize?: number }
  ): void {
    const s = ((step % 16) + 16) % 16;
    if (s === 0) this.tomCounter = 0;

    const voices: DrumVoice[] = ['kick', 'snare', 'hihat', 'ride', 'tom', 'crash'];
    const tomFreqs = [196, 152, 118, 92];

    for (const voice of voices) {
      const vel = matrix[voice][s];
      if (!vel || vel <= 0) continue;
      if (voice === 'tom') {
        const pitch = tomFreqs[this.tomCounter % tomFreqs.length];
        this.tomCounter++;
        this.playHit(voice, vel, { ...opts, tomPitch: pitch });
      } else {
        this.playHit(voice, vel, opts);
      }
    }
  }

  private playKick(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    // Low punch body
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.055);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.24);
    g.gain.setValueAtTime(Math.min(1, v * 0.95), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.29);
    osc.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + 0.31);

    // Beater click transient
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(1100, t);
    click.frequency.exponentialRampToValueAtTime(160, t + 0.018);
    cg.gain.setValueAtTime(v * 0.28, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
    click.connect(cg);
    cg.connect(out);
    click.start(t);
    click.stop(t + 0.025);
  }

  private playSnare(ctx: AudioContext, out: AudioNode, t: number, v: number, isGhost: boolean): void {
    const dur = isGhost ? 0.09 : 0.19;

    // Snare wires noise
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isGhost ? 2400 : 1950, t);
    bp.Q.value = isGhost ? 1.5 : 0.85;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(950, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(v * (isGhost ? 0.38 : 0.56), t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + dur);
    noise.connect(bp);
    bp.connect(hp);
    hp.connect(ng);
    ng.connect(out);
    noise.start(t);
    noise.stop(t + dur + 0.02);

    // Shell resonance body
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(isGhost ? 215 : 190, t);
    body.frequency.exponentialRampToValueAtTime(128, t + 0.075);
    bg.gain.setValueAtTime(v * (isGhost ? 0.26 : 0.44), t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + (isGhost ? 0.07 : 0.11));
    body.connect(bg);
    bg.connect(out);
    body.start(t);
    body.stop(t + 0.12);
  }

  private playHiHat(ctx: AudioContext, out: AudioNode, t: number, v: number, isOpen: boolean): void {
    const dur = isOpen ? 0.26 : 0.058;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(isOpen ? 6400 : 7600, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(9800, t);
    bp.Q.value = 0.7;

    const g = ctx.createGain();
    g.gain.setValueAtTime(v * (isOpen ? 0.28 : 0.24), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    g.connect(out);
    noise.start(t);
    noise.stop(t + dur + 0.02);
  }

  private playRide(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    // Crisp bell ping
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(3420, t);
    pg.gain.setValueAtTime(v * 0.08, t);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    ping.connect(pg);
    pg.connect(out);
    ping.start(t);
    ping.stop(t + 0.2);

    // Metallic wash
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(7800, t);
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(v * 0.18, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    noise.start(t);
    noise.stop(t + 0.36);
  }

  private playTom(ctx: AudioContext, out: AudioNode, t: number, v: number, baseFreq = 148): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 1.45, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, t + 0.06);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, t + 0.22);
    g.gain.setValueAtTime(v * 0.65, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + 0.27);

    // Subtle stick attack
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(v * 0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    noise.start(t);
    noise.stop(t + 0.035);
  }

  private playCrash(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4200, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(v * 0.36, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 1.05);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(out);
    noise.start(t);
    noise.stop(t + 1.1);
  }
}

export const drumEngine = new DrumAudioEngine();
