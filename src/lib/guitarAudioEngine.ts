import { IrNode } from 'neural-amp-modeler-wasm';
import { AmpModelId, AmpRigSettings, NoteTechnique } from '../types/studio';
import { SoundfontBank, SoundfontInstrument, soundfontManager } from './soundfontLoader';
import { physicalGuitarWorklet } from './physicalGuitarWorklet';
import { TONE3000_DI_PREVIEWS, TONE3000_NAM_MODELS, namManager } from './namManager';
import { DEFAULT_AMP_RIG } from './defaultAmpRig';

export { DEFAULT_AMP_RIG };

export function mapAmpToSoundfont(ampModel: AmpModelId, technique?: NoteTechnique): SoundfontInstrument {
  if (technique === 'palm' && ampModel !== 'acoustic-natural') {
    return 'electric_guitar_muted';
  }
  switch (ampModel) {
    case 'clean-fender':
      return 'electric_guitar_clean';
    case 'crunch-blues':
      return 'electric_guitar_jazz';
    case 'british-classic':
      return 'overdriven_guitar';
    case 'high-gain-modern':
    case 'fuzz-vintage':
      return 'distortion_guitar';
    case 'acoustic-natural':
      return 'acoustic_guitar_steel';
  }
}

/**
 * Automatically pairs each amp preset with its closest real TONE3000 .nam neural capture
 * so the most realistic hybrid timbre (MIDI SoundFont + pickup physics + NAM + real .wav IR)
 * is active by default on startup.
 */
export function mapAmpToNamPreset(ampModel: AmpModelId): string | null {
  switch (ampModel) {
    case 'clean-fender':
      return 'deluxe';
    case 'crunch-blues':
      return 'dumble';
    case 'british-classic':
      return 'jcm800';
    case 'high-gain-modern':
      return 'evh5153';
    case 'fuzz-vintage':
      return 'ac10';
    case 'acoustic-natural':
      return null;
  }
}

export const AMP_PRESETS: Array<{
  id: AmpModelId;
  name: string;
  subtitle: string;
  settings: Partial<AmpRigSettings>;
}> = [
  {
    id: 'clean-fender',
    name: 'Clean Cristal',
    subtitle: 'Estilo Twin Reverb · Limpo & Quente',
    settings: {
      ampModel: 'clean-fender',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 22,
      drivePedal: false,
      driveAmount: 0,
      bass: 50,
      mid: 48,
      treble: 60,
      presence: 52,
      chorusOn: true,
      chorusMix: 20,
      delayOn: false,
      reverbMix: 28,
    },
  },
  {
    id: 'crunch-blues',
    name: 'Blues Valvulado',
    subtitle: 'Estilo Tweed · Saturação Suave',
    settings: {
      ampModel: 'crunch-blues',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 42,
      drivePedal: false,
      driveAmount: 22,
      bass: 52,
      mid: 62,
      treble: 54,
      presence: 46,
      chorusOn: false,
      delayOn: false,
      reverbMix: 24,
    },
  },
  {
    id: 'british-classic',
    name: 'Rock Britânico',
    subtitle: 'Estilo Plexi / JCM800 · Médio Definido',
    settings: {
      ampModel: 'british-classic',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 55,
      drivePedal: true,
      driveAmount: 26,
      bass: 52,
      mid: 66,
      treble: 56,
      presence: 50,
      chorusOn: false,
      delayOn: true,
      delayTimeMs: 310,
      delayFeedback: 20,
      delayMix: 14,
      reverbMix: 18,
    },
  },
  {
    id: 'high-gain-modern',
    name: 'Metal High Gain',
    subtitle: 'Estilo 5150 / Rectifier · Denso & Controlado',
    settings: {
      ampModel: 'high-gain-modern',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 68,
      drivePedal: true,
      driveAmount: 38,
      bass: 58,
      mid: 46,
      treble: 60,
      presence: 56,
      chorusOn: false,
      delayOn: false,
      reverbMix: 12,
    },
  },
  {
    id: 'fuzz-vintage',
    name: 'Fuzz Garage',
    subtitle: 'Estilo Big Muff · Aveludado & Cheio',
    settings: {
      ampModel: 'fuzz-vintage',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 62,
      drivePedal: true,
      driveAmount: 42,
      bass: 60,
      mid: 54,
      treble: 48,
      presence: 40,
      chorusOn: false,
      delayOn: true,
      delayTimeMs: 260,
      delayFeedback: 24,
      delayMix: 16,
      reverbMix: 22,
    },
  },
  {
    id: 'acoustic-natural',
    name: 'Violão Acústico',
    subtitle: 'Corpo Natural · Cordas de Aço',
    settings: {
      ampModel: 'acoustic-natural',
      pickup: 'acoustic',
      cab: 'direct-acoustic',
      gain: 18,
      drivePedal: false,
      driveAmount: 0,
      bass: 52,
      mid: 50,
      treble: 58,
      presence: 48,
      chorusOn: false,
      delayOn: false,
      reverbMix: 26,
    },
  },
];

/**
 * Smooth, normalized tube saturation curves (no harsh square-wave digital clipping).
 * Output is normalized so unity input stays balanced across clean and overdrive modes.
 */
function makeTubeCurve(driveRatio: number, type: AmpModelId): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const buf = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buf);

  if (type === 'clean-fender' || type === 'acoustic-natural') {
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Nearly linear with ultra-gentle warmth at peaks
      curve[i] = Math.tanh(x * 1.08) / Math.tanh(1.08) * 0.92;
    }
    return curve;
  }

  const k = Math.max(0.2, Math.min(3.5, driveRatio));

  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    let y = 0;

    if (type === 'fuzz-vintage') {
      const shaped = Math.tanh(x * (1.6 + k * 0.95));
      const norm = Math.tanh(1.6 + k * 0.95);
      // Warm soft-clipped octave grit without harsh fizz
      y = (shaped / norm) * 0.85;
    } else if (type === 'high-gain-modern') {
      const s1 = Math.tanh(x * (1.7 + k * 1.15));
      const n1 = Math.tanh(1.7 + k * 1.15);
      const asym = s1 / n1 + (x > 0 ? 0.03 * s1 * s1 : -0.015 * s1 * s1);
      y = Math.tanh(asym * 1.18) * 0.84;
    } else if (type === 'british-classic') {
      // EL34 warm asymmetric breakup
      const mult = x >= 0 ? 1.25 + k * 0.78 : 1.12 + k * 0.65;
      y = (Math.tanh(x * mult) / Math.tanh(mult)) * 0.88;
    } else {
      // Soft tweed crunch
      const mult = 1.15 + k * 0.45;
      y = (Math.tanh(x * mult) / Math.tanh(mult)) * 0.9;
    }

    curve[i] = Math.max(-0.92, Math.min(0.92, y));
  }
  return curve;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private inputBus: GainNode | null = null;
  private inputHp: BiquadFilterNode | null = null;
  private driveShaper: WaveShaperNode | null = null;
  private drivePreGain: GainNode | null = null;
  private driveTone: BiquadFilterNode | null = null;
  private ampShaper: WaveShaperNode | null = null;
  private ampPreGain: GainNode | null = null;
  private ampPostGain: GainNode | null = null;
  private eqBass: BiquadFilterNode | null = null;
  private eqMid: BiquadFilterNode | null = null;
  private eqTreble: BiquadFilterNode | null = null;
  private eqPresence: BiquadFilterNode | null = null;
  private cabHp: BiquadFilterNode | null = null;
  private cabRes: BiquadFilterNode | null = null;
  private cabLp: BiquadFilterNode | null = null;
  private cabConvolver: ConvolverNode | null = null;
  private cabIrWet: GainNode | null = null;
  private cabIrDry: GainNode | null = null;
  private cabIrCache = new Map<string, AudioBuffer>();
  private activeCabIr: string = '';
  private customCabIrBuffer: AudioBuffer | null = null;
  private realIrNode: IrNode | null = null;
  private namDryGain: GainNode | null = null;
  private namWetGain: GainNode | null = null;
  private namPreDrive: GainNode | null = null;
  private namInBus: GainNode | null = null;
  private namOutBus: GainNode | null = null;
  private namEqBass: BiquadFilterNode | null = null;
  private namEqMid: BiquadFilterNode | null = null;
  private namEqTreble: BiquadFilterNode | null = null;
  private namEqPresence: BiquadFilterNode | null = null;
  private namCabSum: GainNode | null = null;
  private gateGain: GainNode | null = null;
  private gateAnalyser: AnalyserNode | null = null;
  private gateTimerId: number | null = null;
  private gateOpen = true;
  private gateBuf = new Float32Array(256);
  private liveInputStream: MediaStream | null = null;
  private liveInputSource: MediaStreamAudioSourceNode | null = null;
  private liveInputGain: GainNode | null = null;
  private pickDirToggle: 1 | -1 = 1;
  private namConnected = false;
  private autoRealisticNam = true;
  private userNamLock = false;
  private namAutoFailed = new Set<string>();
  private namAutoRequestId = 0;
  private diSource: AudioBufferSourceNode | null = null;
  private diBufferCache = new Map<string, AudioBuffer>();
  private diStopListeners = new Set<(playingId: string | null) => void>();
  private activeDiId: string | null = null;
  private activeNoteSources = new Set<{
    src: AudioBufferSourceNode;
    env: GainNode;
    lfo?: OscillatorNode;
  }>();
  private antiFizzLp: BiquadFilterNode | null = null;
  private sfPickupLow: BiquadFilterNode | null = null;
  private sfPickupPeak: BiquadFilterNode | null = null;
  private sfPickupLp: BiquadFilterNode | null = null;
  private sfToNamGain: GainNode | null = null;
  private sfToWarmthGain: GainNode | null = null;
  private physOutBus: GainNode | null = null;
  private physToNamGain: GainNode | null = null;
  private physToAmpGain: GainNode | null = null;
  private sfWarmthPre: GainNode | null = null;
  private sfWarmthShaper: WaveShaperNode | null = null;
  private sfWarmthPost: GainNode | null = null;
  private chorusWet: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayNodeR: DelayNode | null = null;
  private delayFb: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private reverbWet: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private makeupGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private globalGain: GainNode | null = null;
  private safetyLimiter: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private waveformBuf: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(256));
  private globalVolume = 100; // 0..150
  private globalMuted = false;
  private settings: AmpRigSettings = DEFAULT_AMP_RIG;
  private ksBufferCache = new Map<string, AudioBuffer>();
  private useRealSoundfonts = true;
  private sevenString = false;
  private preloadStarted = false;

  /**
   * Returns normalized time-domain waveform samples (0..255, centered at 128) for live UI scopes.
   */
  public getWaveformData(): Uint8Array | null {
    if (!this.analyser) return null;
    if (this.waveformBuf.length !== this.analyser.frequencyBinCount) {
      this.waveformBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }
    this.analyser.getByteTimeDomainData(this.waveformBuf);
    return this.waveformBuf;
  }

  public setSevenString(enabled: boolean): void {
    this.sevenString = enabled;
  }

  public isSevenString(): boolean {
    return this.sevenString;
  }

  public setGlobalVolume(volume: number, muted?: boolean): void {
    this.globalVolume = Math.max(0, Math.min(150, Number.isFinite(volume) ? volume : 100));
    if (muted !== undefined) {
      this.globalMuted = muted;
    }
    if (this.ctx && this.globalGain) {
      const scale = this.getGlobalScale();
      this.globalGain.gain.setTargetAtTime(scale, this.ctx.currentTime, 0.02);
    }
  }

  public getGlobalScale(): number {
    return this.globalMuted ? 0 : this.globalVolume / 100;
  }

  public getGlobalVolume(): number {
    return this.globalVolume;
  }

  public isGlobalMuted(): boolean {
    return this.globalMuted;
  }

  public setUseRealSoundfonts(enabled: boolean): void {
    this.useRealSoundfonts = enabled;
    if (enabled && this.ctx && !this.preloadStarted) {
      this.kickoffBackgroundPreload(this.ctx);
    }
  }

  public getUseRealSoundfonts(): boolean {
    return this.useRealSoundfonts;
  }

  public isAutoRealisticNam(): boolean {
    return this.autoRealisticNam;
  }

  public setAutoRealisticNam(enabled: boolean): void {
    this.autoRealisticNam = enabled;
  }

  private kickoffBackgroundPreload(ctx: AudioContext): void {
    if (this.preloadStarted || !this.useRealSoundfonts) return;
    this.preloadStarted = true;
    const priority = mapAmpToSoundfont(this.settings.ampModel);
    void soundfontManager.preloadAll(ctx, priority);
    if (this.autoRealisticNam && !this.userNamLock && namManager.getState().activeModelId === null) {
      const targetNam = mapAmpToNamPreset(this.settings.ampModel);
      if (targetNam) {
        void this.setNamPreset(targetNam, { auto: true });
      }
    }
  }

  public isRigSoundfontReady(ampModel?: AmpModelId, includeMuted = false): boolean {
    if (!this.useRealSoundfonts) return physicalGuitarWorklet.isReady();
    const model = ampModel ?? this.settings.ampModel;
    const primary = mapAmpToSoundfont(model);
    if (!soundfontManager.isLoaded(primary)) return false;
    if (includeMuted && model !== 'acoustic-natural' && !soundfontManager.isLoaded('electric_guitar_muted')) {
      return false;
    }
    return true;
  }

  public async loadActiveSoundfont(): Promise<boolean> {
    const ctx = this.ensureContext();
    const inst = mapAmpToSoundfont(this.settings.ampModel);
    return soundfontManager.loadInstrument(ctx, inst);
  }

  public async preloadAllSoundfonts(): Promise<void> {
    const ctx = this.ensureContext();
    this.preloadStarted = true;
    await soundfontManager.preloadAll(ctx, mapAmpToSoundfont(this.settings.ampModel));
  }

  public async setSoundfontBank(bank: SoundfontBank): Promise<boolean> {
    soundfontManager.setBank(bank);
    const ctx = this.ensureContext();
    this.preloadStarted = true;
    const inst = mapAmpToSoundfont(this.settings.ampModel);
    const ok = await soundfontManager.loadInstrument(ctx, inst);
    // Stream the remaining instruments in the selected bank in background
    void soundfontManager.preloadAll(ctx, inst);
    return ok;
  }

  private ensureNamWired(): void {
    const node = namManager.getNode();
    if (!node || !this.namInBus || !this.namOutBus || this.namConnected) return;
    try {
      this.namInBus.connect(node);
      node.connect(this.namOutBus);
      this.namConnected = true;
    } catch {
      // node may already be connected
    }
  }

  private syncNamMix(immediate = true): void {
    if (!this.ctx || !this.namDryGain || !this.namWetGain) return;
    const bypassForAcoustic = !this.userNamLock && this.settings.ampModel === 'acoustic-natural';
    const active = namManager.isNamActive() && this.namConnected && !bypassForAcoustic;
    const isClean = this.settings.ampModel === 'clean-fender' || this.settings.ampModel === 'acoustic-natural';
    const now = this.ctx.currentTime;
    const dryTarget = active ? 0 : 1;
    // Pure linear post-amp boost brings normalized -18 dBFS NAM models up to loud, open studio volume
    // without crushing the safety limiter (preserving real pick dynamics & tube sag).
    const wetTarget = active ? (isClean ? 2.85 : 2.35) : 0;
    if (immediate) {
      this.namDryGain.gain.cancelScheduledValues(now);
      this.namWetGain.gain.cancelScheduledValues(now);
      this.namDryGain.gain.setValueAtTime(dryTarget, now);
      this.namWetGain.gain.setValueAtTime(wetTarget, now);
      if (this.sfToNamGain && this.sfToWarmthGain) {
        this.sfToNamGain.gain.cancelScheduledValues(now);
        this.sfToWarmthGain.gain.cancelScheduledValues(now);
        this.sfToNamGain.gain.setValueAtTime(active ? 1 : 0, now);
        this.sfToWarmthGain.gain.setValueAtTime(active ? 0 : 1, now);
      }
      if (this.physToNamGain && this.physToAmpGain) {
        this.physToNamGain.gain.cancelScheduledValues(now);
        this.physToAmpGain.gain.cancelScheduledValues(now);
        this.physToNamGain.gain.setValueAtTime(active ? 0.92 : 0, now);
        this.physToAmpGain.gain.setValueAtTime(active ? 0 : 1.15, now);
      }
    } else {
      this.namDryGain.gain.setTargetAtTime(dryTarget, now, 0.02);
      this.namWetGain.gain.setTargetAtTime(wetTarget, now, 0.02);
      if (this.sfToNamGain && this.sfToWarmthGain) {
        this.sfToNamGain.gain.setTargetAtTime(active ? 1 : 0, now, 0.02);
        this.sfToWarmthGain.gain.setTargetAtTime(active ? 0 : 1, now, 0.02);
      }
      if (this.physToNamGain && this.physToAmpGain) {
        this.physToNamGain.gain.setTargetAtTime(active ? 0.92 : 0, now, 0.02);
        this.physToAmpGain.gain.setTargetAtTime(active ? 0 : 1.15, now, 0.02);
      }
    }
    this.applyRigSettings(this.settings, immediate);
  }

  public async setNamPreset(id: string | null, opts?: { auto?: boolean }): Promise<boolean> {
    const reqId = ++this.namAutoRequestId;
    if (!opts?.auto) {
      // Explicit user choice in AmpRigPanel locks their exact chosen .nam (or Off) across the entire studio
      this.userNamLock = true;
      this.autoRealisticNam = id !== null;
    }
    const ctx = this.ensureContext();
    const ok = await namManager.loadPresetModel(ctx, id);
    // Ignore stale async auto-NAM loads if the user already switched amps/guitars (e.g. to Violão)
    if (opts?.auto && reqId !== this.namAutoRequestId) {
      this.syncNamMix(true);
      return false;
    }
    this.ensureNamWired();

    // Auto-pair the matching real speaker cabinet IR so the .nam head always sounds full and studio-mic'd
    if (ok && id) {
      const preset = TONE3000_NAM_MODELS.find((m) => m.id === id);
      if (preset?.defaultCabId) {
        const curIr = namManager.getState().activeIrId;
        if (!this.customCabIrBuffer || (opts?.auto && curIr !== 'custom' && curIr !== preset.defaultCabId)) {
          await this.setRealCabIrPreset(preset.defaultCabId);
        }
      }
      if (opts?.auto && reqId !== this.namAutoRequestId) {
        this.syncNamMix(true);
        return false;
      }
      // Make sure clean DI SoundFont is ready for live riffs/tabs through NAM
      if (this.useRealSoundfonts && !soundfontManager.isLoaded('electric_guitar_clean')) {
        void soundfontManager.loadInstrument(ctx, 'electric_guitar_clean');
      }
    }

    this.syncNamMix(true);
    return ok;
  }

  public unlockAutoNamForPreset(): void {
    this.userNamLock = false;
    this.autoRealisticNam = true;
  }

  public captureToneSnapshot(): {
    rig: AmpRigSettings;
    namModelId: string | null;
    irId: string | null;
    userNamLock: boolean;
    autoRealisticNam: boolean;
  } {
    const nam = namManager.getState();
    return {
      rig: { ...this.settings },
      namModelId: nam.activeModelId,
      irId: nam.activeIrId,
      userNamLock: this.userNamLock,
      autoRealisticNam: this.autoRealisticNam,
    };
  }

  public async restoreToneSnapshot(snap: {
    rig: AmpRigSettings;
    namModelId: string | null;
    irId: string | null;
    userNamLock: boolean;
    autoRealisticNam: boolean;
  }): Promise<void> {
    this.userNamLock = snap.userNamLock;
    this.autoRealisticNam = snap.autoRealisticNam;
    this.applyRigSettings(snap.rig, true);
    const cur = namManager.getState();
    if (snap.namModelId !== 'custom' && cur.activeModelId !== snap.namModelId) {
      await this.setNamPreset(snap.namModelId, { auto: true });
    }
    if (snap.irId !== 'custom' && namManager.getState().activeIrId !== snap.irId) {
      await this.setRealCabIrPreset(snap.irId);
    }
    this.syncNamMix(true);
  }

  public async syncAutoNamForAmp(ampModel: AmpModelId): Promise<void> {
    if (!this.useRealSoundfonts || !this.autoRealisticNam || this.userNamLock) return;
    const targetNam = mapAmpToNamPreset(ampModel);
    if (namManager.getState().activeModelId === targetNam) return;
    await this.setNamPreset(targetNam, { auto: true });
  }

  public async loadCustomNamFile(file: File): Promise<boolean> {
    this.userNamLock = true;
    const ctx = this.ensureContext();
    const ok = await namManager.loadCustomNamFile(ctx, file);
    this.ensureNamWired();
    if (ok && !this.customCabIrBuffer) {
      await this.setRealCabIrPreset('celestion');
    }
    this.syncNamMix(true);
    return ok;
  }

  public async setRealCabIrPreset(id: string | null): Promise<boolean> {
    const ctx = this.ensureContext();
    const buf = await namManager.loadPresetIr(ctx, id);
    this.customCabIrBuffer = buf;
    if (this.realIrNode) {
      this.realIrNode.load(buf, { mix: 1, normalize: true });
    }
    this.applyRigSettings(this.settings, true);
    return buf !== null || id === null;
  }

  public async loadCustomIrFile(file: File): Promise<boolean> {
    const ctx = this.ensureContext();
    const buf = await namManager.loadCustomIrFile(ctx, file);
    if (!buf) return false;
    this.customCabIrBuffer = buf;
    if (this.realIrNode) {
      this.realIrNode.load(buf, { mix: 1, normalize: true });
    }
    this.applyRigSettings(this.settings, true);
    return true;
  }

  public subscribeDiDemo(listener: (playingId: string | null) => void): () => void {
    this.diStopListeners.add(listener);
    listener(this.activeDiId);
    return () => {
      this.diStopListeners.delete(listener);
    };
  }

  private setActiveDiId(id: string | null): void {
    this.activeDiId = id;
    this.diStopListeners.forEach((fn) => fn(id));
  }

  public stopAllNotes(): void {
    const ctx = this.ctx;
    const now = ctx ? ctx.currentTime : 0;
    this.activeNoteSources.forEach((entry) => {
      try {
        entry.src.onended = null;
        if (ctx) {
          entry.env.gain.cancelScheduledValues(now);
          entry.env.gain.setTargetAtTime(0.0001, now, 0.008);
          entry.src.stop(now + 0.03);
        } else {
          entry.src.stop();
        }
      } catch {
        // node may not have started or already stopped
      }
      if (entry.lfo) {
        try {
          entry.lfo.stop(now + 0.03);
        } catch {
          // ignore
        }
      }
    });
    this.activeNoteSources.clear();
    physicalGuitarWorklet.stopAll();
  }

  public selectDiDemoForStyle(ampModel: AmpModelId, hint = ''): string {
    const h = hint.toLowerCase();
    if (/shred|virtuos|neocl|speed|sweep|tapping|vai|satriani|malmsteen|kiko|gilbert|buckethead/.test(h)) {
      return 'hammer';
    }
    if (/metal|thrash|djent|death|black|heavy|doom|sludge|core|hetfield|dimebag|kisser|carpenter/.test(h)) {
      return 'thrash';
    }
    if (/jazz|neo-soul|bossa|mpb|samba|clean|semi-?ac|asato|henson|holdsworth/.test(h)) {
      return 'jazz';
    }
    if (/fusion|prog|santana|gilmour|govan|petrucci|blues-rock/.test(h)) {
      return 'smooth';
    }
    if (/blues|funk|strat|mayer|clapton|srv|vaughan|bb ?king|frusciante|knopfler|hendrix/.test(h)) {
      return 'mayer';
    }
    switch (ampModel) {
      case 'high-gain-modern':
        return 'thrash';
      case 'clean-fender':
        return 'mayer';
      case 'crunch-blues':
        return 'smooth';
      case 'acoustic-natural':
        return 'jazz';
      default:
        return 'brit';
    }
  }

  public stopNamDiDemo(): void {
    if (this.diSource) {
      try {
        this.diSource.onended = null;
        this.diSource.stop();
        this.diSource.disconnect();
      } catch {
        // already stopped
      }
      this.diSource = null;
    }
    this.setActiveDiId(null);
  }

  /**
   * Plays a real studio-recorded DI guitar track through the exact TONE3000 chain:
   * DI -> NamNode -> IrNode (unity-normalized cabinet IR) -> stereo room FX -> output.
   */
  public async playNamDiDemo(trackId: string): Promise<boolean> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    this.stopNamDiDemo();

    const track = TONE3000_DI_PREVIEWS.find((t) => t.id === trackId);
    if (!track || !this.namInBus || !this.namDryGain) return false;

    // Auto-ensure a real speaker cabinet IR is loaded if a NAM amp is active
    if (namManager.isNamActive() && !this.customCabIrBuffer) {
      await this.setRealCabIrPreset('celestion');
    }

    let buffer = this.diBufferCache.get(trackId);
    if (!buffer) {
      try {
        const res = await fetch(track.url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ab = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(ab.slice(0));
        this.diBufferCache.set(trackId, buffer);
      } catch (err) {
        console.warn('Failed to load DI demo track:', err);
        return false;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const diGain = ctx.createGain();
    // Calibrated studio DI level matching real guitar interface input
    diGain.gain.value = 1.08;
    src.connect(diGain);

    if (namManager.isNamActive() && this.namConnected) {
      diGain.connect(this.namInBus);
    } else if (this.inputBus) {
      diGain.connect(this.inputBus);
    }

    this.diSource = src;
    this.setActiveDiId(trackId);
    src.onended = () => {
      if (this.diSource === src) {
        this.diSource = null;
        this.setActiveDiId(null);
      }
    };
    src.start(ctx.currentTime + 0.01);
    return true;
  }

  /**
   * Ensures AudioContext is resumed, applies the target amp rig immediately (no ramp lag),
   * boots the paired real TONE3000 .nam amp + .wav cab IR by default, and waits for the
   * corresponding real SoundFont so playback starts with the most realistic hybrid timbre.
   */
  public async prepareRigAndSoundfont(
    nextRig?: AmpRigSettings,
    opts?: { includeMuted?: boolean; timeoutMs?: number; isPreview?: boolean }
  ): Promise<boolean> {
    // Apply target rig BEFORE ensureContext() so the initial preload prioritizes the
    // clicked instrument (e.g. Violão / acoustic_guitar_steel) instead of booting JCM800 first.
    if (nextRig) {
      this.settings = nextRig;
    }
    const ctx = this.ensureContext();
    const targetRig = nextRig ?? this.settings;
    if (nextRig) {
      this.applyRigSettings(nextRig, true);
    }

    if (ctx.state === 'suspended') {
      await Promise.race([
        ctx.resume().catch(() => {}),
        new Promise<void>((resolve) => window.setTimeout(resolve, 180)),
      ]);
    }

    if (!this.useRealSoundfonts) {
      const target = this.physOutBus ?? this.inputBus;
      if (target) {
        return physicalGuitarWorklet.ensureInitialized(ctx, target);
      }
      return false;
    }

    const targets: SoundfontInstrument[] = [];
    const preferWarmJazz =
      targetRig.ampModel === 'crunch-blues' ||
      (targetRig.ampModel === 'clean-fender' && targetRig.pickup === 'humbucker');
    const primarySf: SoundfontInstrument =
      targetRig.ampModel === 'acoustic-natural'
        ? 'acoustic_guitar_steel'
        : this.autoRealisticNam || namManager.isNamActive()
          ? preferWarmJazz
            ? 'electric_guitar_jazz'
            : 'electric_guitar_clean'
          : mapAmpToSoundfont(targetRig.ampModel);
    targets.push(primarySf);

    const mappedSf = mapAmpToSoundfont(targetRig.ampModel);
    if (!targets.includes(mappedSf)) {
      targets.push(mappedSf);
    }
    if (opts?.includeMuted && targetRig.ampModel !== 'acoustic-natural') {
      targets.push('electric_guitar_muted');
    }

    const missing = targets.filter((inst) => !soundfontManager.isLoaded(inst));
    const tasks: Array<Promise<boolean>> = missing.map((inst) =>
      soundfontManager.loadInstrument(ctx, inst)
    );

    // Respect user's manually chosen .nam amp everywhere in the studio!
    // Only auto-switch when NOT locked by the user, OR inside an isolated showcase preview (Guitarras/Guitarristas/Gêneros).
    const allowAutoNam = opts?.isPreview ? true : (this.autoRealisticNam && !this.userNamLock);
    if (allowAutoNam) {
      const targetNam = mapAmpToNamPreset(targetRig.ampModel);
      const curNam = namManager.getState();
      const needsNam =
        targetNam !== null &&
        curNam.activeModelId !== targetNam &&
        !this.namAutoFailed.has(targetNam);
      if (needsNam) {
        const loadTask = this.setNamPreset(targetNam, { auto: true }).then((ok) => {
          if (!ok) this.namAutoFailed.add(targetNam);
          return ok;
        });
        tasks.push(loadTask);
      } else if (targetNam === null) {
        // Cancel any in-flight auto-NAM download immediately and bypass electric amp for Violão
        this.namAutoRequestId++;
        if (curNam.activeModelId !== null && curNam.activeModelId !== 'custom') {
          await this.setNamPreset(null, { auto: true });
        } else {
          this.syncNamMix(true);
        }
      }
    }

    if (tasks.length === 0) {
      return true;
    }

    const timeoutMs = opts?.timeoutMs ?? 15000;
    const loadPromise = Promise.all(tasks).then((results) => results.every(Boolean));

    const ready = await Promise.race([
      loadPromise,
      new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), timeoutMs)),
    ]);

    return ready;
  }

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.buildRigGraph();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.useRealSoundfonts && !this.preloadStarted) {
      this.kickoffBackgroundPreload(this.ctx);
    }
    return this.ctx;
  }

  /**
   * Pre-delayed stereo studio room/plate reverb IR (keeps pick attack upfront and clear).
   */
  private createImpulseResponse(ctx: AudioContext, duration = 1.65, decay = 2.75): AudioBuffer {
    const sr = ctx.sampleRate;
    const preDelaySamples = Math.floor(sr * 0.018);
    const length = Math.floor(sr * duration);
    const impulse = ctx.createBuffer(2, length, sr);
    const earlyTaps = [0.008, 0.013, 0.019, 0.027, 0.036];

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      // Discrete stereo early reflections for real studio room width
      earlyTaps.forEach((tapSec, idx) => {
        const offset = Math.floor((tapSec + ch * 0.0023) * sr);
        if (offset < length) {
          data[offset] += (idx % 2 === 0 ? 1 : -1) * (0.28 / (idx + 1));
        }
      });

      let lp = 0;
      let prev = 0;
      for (let i = preDelaySamples; i < length; i++) {
        const t = (i - preDelaySamples) / (length - preDelaySamples);
        const fadeIn = Math.min(1, t * 28);
        const env = Math.pow(1 - t, decay) * fadeIn;
        const white = (Math.random() * 2 - 1) * env;
        // Two-pole damped plate tail (silky, zero metallic fizz)
        lp = lp * 0.62 + white * 0.38;
        prev = prev * 0.25 + lp * 0.75;
        data[i] += prev * 0.44;
      }
    }
    return impulse;
  }

  /**
   * Short synthetic mic'd speaker cabinet impulse responses (Celestion V30 / Open Jensen / Acoustic body).
   */
  private getCabinetIR(ctx: AudioContext, cab: AmpRigSettings['cab']): AudioBuffer {
    const cached = this.cabIrCache.get(cab);
    if (cached) return cached;

    const sr = ctx.sampleRate;
    const length = Math.floor(sr * 0.028); // 28ms speaker/room early transient
    const buf = ctx.createBuffer(2, length, sr);

    const configs = {
      '4x12-closed': {
        f1: 118, g1: 0.42, d1: 240,
        f2: 2450, g2: 0.22, d2: 520,
        f3: 4100, g3: 0.09, d3: 880,
      },
      '1x12-open': {
        f1: 162, g1: 0.32, d1: 280,
        f2: 2850, g2: 0.24, d2: 560,
        f3: 4800, g3: 0.1, d3: 920,
      },
      'direct-acoustic': {
        f1: 196, g1: 0.26, d1: 200,
        f2: 3350, g2: 0.18, d2: 600,
        f3: 6800, g3: 0.11, d3: 980,
      },
    } as const;

    const cfg = configs[cab] ?? configs['4x12-closed'];

    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      const stereoDetune = ch === 0 ? 1 : 1.008;
      let peak = 0.0001;
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const click = i === 0 ? 0.55 : i === 1 ? 0.25 : 0;
        const r1 = Math.sin(2 * Math.PI * cfg.f1 * stereoDetune * t) * Math.exp(-t * cfg.d1) * cfg.g1;
        const r2 = Math.sin(2 * Math.PI * cfg.f2 * stereoDetune * t) * Math.exp(-t * cfg.d2) * cfg.g2;
        const r3 = Math.sin(2 * Math.PI * cfg.f3 * t) * Math.exp(-t * cfg.d3) * cfg.g3;
        const body = click + r1 + r2 + r3;
        data[i] = body;
        const a = Math.abs(body);
        if (a > peak) peak = a;
      }
      // Normalize conservatively so convolver stays at unity energy
      const scale = 0.62 / peak;
      for (let i = 0; i < length; i++) {
        data[i] *= scale;
      }
    }

    this.cabIrCache.set(cab, buf);
    return buf;
  }

  private makeTubeWarmthCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const ab = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(ab);
    const drive = 1.0 + Math.max(0, Math.min(1.6, amount));
    const norm = Math.tanh(drive);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Subtle asymmetric even-harmonic tube glow without fizzy clipping
      const shaped = Math.tanh((x + 0.04 * x * x * amount) * drive) / norm;
      curve[i] = Math.max(-0.96, Math.min(0.96, shaped));
    }
    return curve;
  }

  private buildRigGraph(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Strong clean headroom for Karplus-Strong input into saturation stages
    this.inputBus = ctx.createGain();
    this.inputBus.gain.value = 1.25;

    // Remove sub-bass rumble before overdrive
    this.inputHp = ctx.createBiquadFilter();
    this.inputHp.type = 'highpass';
    this.inputHp.frequency.value = 88;
    this.inputHp.Q.value = 0.6;

    // Overdrive pedal stage
    this.drivePreGain = ctx.createGain();
    this.driveShaper = ctx.createWaveShaper();
    this.driveShaper.oversample = '4x';
    this.driveTone = ctx.createBiquadFilter();
    this.driveTone.type = 'lowpass';
    this.driveTone.frequency.value = 3400;
    this.driveTone.Q.value = 0.55;

    // Tube Amp Preamp stage
    this.ampPreGain = ctx.createGain();
    this.ampShaper = ctx.createWaveShaper();
    this.ampShaper.oversample = '4x';
    this.ampPostGain = ctx.createGain();
    this.ampPostGain.gain.value = 0.72;

    // Musical 3-Band EQ + Presence
    this.eqBass = ctx.createBiquadFilter();
    this.eqBass.type = 'lowshelf';
    this.eqBass.frequency.value = 140;

    this.eqMid = ctx.createBiquadFilter();
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 680;
    this.eqMid.Q.value = 0.9;

    this.eqTreble = ctx.createBiquadFilter();
    this.eqTreble.type = 'highshelf';
    this.eqTreble.frequency.value = 2200;

    this.eqPresence = ctx.createBiquadFilter();
    this.eqPresence.type = 'peaking';
    this.eqPresence.frequency.value = 3200;
    this.eqPresence.Q.value = 0.85;

    // Physical magnetic pickup voicing shared by real MIDI SoundFonts (fuses samples + pickup physics!)
    this.sfPickupLow = ctx.createBiquadFilter();
    this.sfPickupLow.type = 'lowshelf';
    this.sfPickupLow.frequency.value = 185;
    this.sfPickupLow.gain.value = 1.6;

    this.sfPickupPeak = ctx.createBiquadFilter();
    this.sfPickupPeak.type = 'peaking';
    this.sfPickupPeak.frequency.value = 1450;
    this.sfPickupPeak.Q.value = 1.1;
    this.sfPickupPeak.gain.value = 0.8;

    this.sfPickupLp = ctx.createBiquadFilter();
    this.sfPickupLp.type = 'lowpass';
    this.sfPickupLp.frequency.value = 6200;
    this.sfPickupLp.Q.value = 0.5;

    // Subtle tube re-amp warmth bus for real SoundFont samples when NAM is off
    this.sfWarmthPre = ctx.createGain();
    this.sfWarmthPre.gain.value = 1.0;
    this.sfWarmthShaper = ctx.createWaveShaper();
    this.sfWarmthShaper.oversample = '2x';
    this.sfWarmthShaper.curve = this.makeTubeWarmthCurve(0.35);
    this.sfWarmthPost = ctx.createGain();
    this.sfWarmthPost.gain.value = 1.0;

    // Dual-stage Cabinet Simulation (smooth speaker roll-off + mic'd cabinet IR convolution)
    this.cabHp = ctx.createBiquadFilter();
    this.cabHp.type = 'highpass';
    this.cabHp.frequency.value = 92;

    this.cabRes = ctx.createBiquadFilter();
    this.cabRes.type = 'peaking';
    this.cabRes.frequency.value = 128;
    this.cabRes.Q.value = 1.1;
    this.cabRes.gain.value = 1.6;

    this.cabLp = ctx.createBiquadFilter();
    this.cabLp.type = 'lowpass';
    this.cabLp.frequency.value = 3500;
    this.cabLp.Q.value = 0.55;

    this.antiFizzLp = ctx.createBiquadFilter();
    this.antiFizzLp.type = 'lowpass';
    this.antiFizzLp.frequency.value = 3900;
    this.antiFizzLp.Q.value = 0.5;

    this.cabConvolver = ctx.createConvolver();
    this.cabConvolver.normalize = true;
    this.cabConvolver.buffer = this.getCabinetIR(ctx, this.settings.cab);
    this.activeCabIr = this.settings.cab;
    this.cabIrWet = ctx.createGain();
    this.cabIrWet.gain.value = 0.34;
    this.cabIrDry = ctx.createGain();
    this.cabIrDry.gain.value = 0.78;
    const cabOutSum = ctx.createGain();
    cabOutSum.gain.value = 1.0;

    // Stereo Chorus modulation (dual L/R out-of-phase shimmer)
    const chorusDelayL = ctx.createDelay(0.05);
    chorusDelayL.delayTime.value = 0.015;
    const chorusDelayR = ctx.createDelay(0.05);
    chorusDelayR.delayTime.value = 0.019;
    const chorusLfo = ctx.createOscillator();
    chorusLfo.type = 'sine';
    chorusLfo.frequency.value = 0.68;
    const chorusDepthL = ctx.createGain();
    chorusDepthL.gain.value = 0.0026;
    const chorusDepthR = ctx.createGain();
    chorusDepthR.gain.value = -0.0026;
    const chorusPanL = ctx.createStereoPanner();
    chorusPanL.pan.value = -0.58;
    const chorusPanR = ctx.createStereoPanner();
    chorusPanR.pan.value = 0.58;
    this.chorusWet = ctx.createGain();
    chorusLfo.connect(chorusDepthL);
    chorusLfo.connect(chorusDepthR);
    chorusDepthL.connect(chorusDelayL.delayTime);
    chorusDepthR.connect(chorusDelayR.delayTime);
    chorusLfo.start();

    // Stereo Echoplex-style Tape Delay (subtle wow/flutter + L/R ping-pong spread + warm roll-off)
    this.delayNode = ctx.createDelay(1.3);
    this.delayNodeR = ctx.createDelay(1.3);
    this.delayFb = ctx.createGain();
    this.delayWet = ctx.createGain();
    const tapeWowLfo = ctx.createOscillator();
    tapeWowLfo.type = 'sine';
    tapeWowLfo.frequency.value = 0.55;
    const tapeWowDepth = ctx.createGain();
    tapeWowDepth.gain.value = 0.0011;
    tapeWowLfo.connect(tapeWowDepth);
    tapeWowDepth.connect(this.delayNode.delayTime);
    tapeWowDepth.connect(this.delayNodeR.delayTime);
    tapeWowLfo.start();

    const delayFilterL = ctx.createBiquadFilter();
    delayFilterL.type = 'lowpass';
    delayFilterL.frequency.value = 1850;
    const delayFilterR = ctx.createBiquadFilter();
    delayFilterR.type = 'lowpass';
    delayFilterR.frequency.value = 1620;
    const delayPanL = ctx.createStereoPanner();
    delayPanL.pan.value = -0.45;
    const delayPanR = ctx.createStereoPanner();
    delayPanR.pan.value = 0.45;

    // Pre-delayed stereo studio room/plate reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = this.createImpulseResponse(ctx);
    this.reverbWet = ctx.createGain();

    // Punchy, transparent studio bus leveler (keeps pick attack crisp & preserves real tube dynamics)
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 2.2;
    this.compressor.attack.value = 0.018;
    this.compressor.release.value = 0.14;

    // Balanced linear studio makeup gain delivers loud, vibrant commercial volume without brickwall crushing
    this.makeupGain = ctx.createGain();
    this.makeupGain.gain.value = 1.65;

    this.masterGain = ctx.createGain();

    // Global app master volume (0%..150%) applied to guitar, metronome, tuner & ear trainer
    this.globalGain = ctx.createGain();
    this.globalGain.gain.value = this.getGlobalScale();

    // Transparent brickwall safety limiter prevents digital clipping while allowing full loudness
    this.safetyLimiter = ctx.createDynamicsCompressor();
    this.safetyLimiter.threshold.value = -0.3;
    this.safetyLimiter.knee.value = 0.8;
    this.safetyLimiter.ratio.value = 20;
    this.safetyLimiter.attack.value = 0.0015;
    this.safetyLimiter.release.value = 0.055;

    // Real-time oscilloscope analyser
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.8;

    // Main physical/Karplus-Strong chain
    this.physOutBus = ctx.createGain();
    this.physOutBus.gain.value = 1.0;
    this.physToNamGain = ctx.createGain();
    this.physToNamGain.gain.value = 0;
    this.physToAmpGain = ctx.createGain();
    this.physToAmpGain.gain.value = 1.0;
    this.physOutBus.connect(this.physToAmpGain);
    this.physToAmpGain.connect(this.inputBus);
    this.inputBus.connect(this.inputHp);
    void physicalGuitarWorklet.ensureInitialized(ctx, this.physOutBus);
    this.inputHp.connect(this.drivePreGain);
    this.drivePreGain.connect(this.driveShaper);
    this.driveShaper.connect(this.driveTone);
    this.driveTone.connect(this.ampPreGain);
    this.ampPreGain.connect(this.ampShaper);
    this.ampShaper.connect(this.ampPostGain);
    this.ampPostGain.connect(this.eqBass);

    // Physical pickup voicing chain for real MIDI SoundFonts -> Tube Warmth bus -> EQ
    this.sfPickupLow.connect(this.sfPickupPeak);
    this.sfPickupPeak.connect(this.sfPickupLp);
    this.sfWarmthPre.connect(this.sfWarmthShaper);
    this.sfWarmthShaper.connect(this.sfWarmthPost);
    this.sfWarmthPost.connect(this.eqBass);

    // Dedicated clean TONE3000 NAM chain: namPreDrive -> namInBus -> NamNode -> namOutBus -> realIrNode (cab) -> cabOutSum
    this.namPreDrive = ctx.createGain();
    this.namPreDrive.gain.value = 1.0;
    this.namInBus = ctx.createGain();
    this.namOutBus = ctx.createGain();
    this.namPreDrive.connect(this.namInBus);
    this.namDryGain = ctx.createGain();
    this.namDryGain.gain.value = 1;
    this.namWetGain = ctx.createGain();
    this.namWetGain.gain.value = 0;
    this.namCabSum = ctx.createGain();
    this.namCabSum.gain.value = 1.0;

    // Shared zero-allocation switch from physical pickup voicing bus into either NAM or Tube Warmth
    this.sfToNamGain = ctx.createGain();
    this.sfToNamGain.gain.value = 0;
    this.sfToWarmthGain = ctx.createGain();
    this.sfToWarmthGain.gain.value = 1;
    this.sfPickupLp.connect(this.sfToNamGain);
    this.sfToNamGain.connect(this.namPreDrive);
    if (this.physOutBus && this.physToNamGain) {
      this.physOutBus.connect(this.physToNamGain);
      this.physToNamGain.connect(this.namPreDrive);
    }
    this.sfPickupLp.connect(this.sfToWarmthGain);
    this.sfToWarmthGain.connect(this.sfWarmthPre);

    // Unity pink-weighted real Cabinet IR processor (from neural-amp-modeler-wasm)
    this.realIrNode = new IrNode(ctx);

    // Shared Tone Stack -> Synthetic Cab Filters (bypassed cleanly when NAM or Real IR is active!)
    this.eqBass.connect(this.eqMid);
    this.eqMid.connect(this.eqTreble);
    this.eqTreble.connect(this.eqPresence);

    // Classic path (EQ -> synthetic cab filter -> cabConvolver -> cabOutSum)
    this.eqPresence.connect(this.namDryGain);
    this.namDryGain.connect(this.cabHp);

    // Clean NAM path with active post-NAM Tone Stack EQ (Bass/Mid/Treble/Presence stay active with .nam!)
    this.namEqBass = ctx.createBiquadFilter();
    this.namEqBass.type = 'lowshelf';
    this.namEqBass.frequency.value = 180;
    this.namEqMid = ctx.createBiquadFilter();
    this.namEqMid.type = 'peaking';
    this.namEqMid.frequency.value = 780;
    this.namEqMid.Q.value = 0.85;
    this.namEqTreble = ctx.createBiquadFilter();
    this.namEqTreble.type = 'highshelf';
    this.namEqTreble.frequency.value = 2600;
    this.namEqPresence = ctx.createBiquadFilter();
    this.namEqPresence.type = 'peaking';
    this.namEqPresence.frequency.value = 4600;
    this.namEqPresence.Q.value = 0.9;

    this.namOutBus.connect(this.namEqBass);
    this.namEqBass.connect(this.namEqMid);
    this.namEqMid.connect(this.namEqTreble);
    this.namEqTreble.connect(this.namEqPresence);
    this.namEqPresence.connect(this.namWetGain);
    this.namWetGain.connect(this.namCabSum);

    this.cabHp.connect(this.cabRes);
    this.cabRes.connect(this.cabLp);
    this.cabLp.connect(this.antiFizzLp);

    this.antiFizzLp.connect(this.cabIrDry);
    this.cabIrDry.connect(this.namCabSum);
    this.antiFizzLp.connect(this.cabConvolver);
    this.cabConvolver.connect(this.cabIrWet);
    this.cabIrWet.connect(this.namCabSum);

    // Both classic & NAM signals pass cleanly through realIrNode + optional Noise Gate
    this.gateAnalyser = ctx.createAnalyser();
    this.gateAnalyser.fftSize = 256;
    this.gateGain = ctx.createGain();
    this.gateGain.gain.value = 1.0;

    this.namCabSum.connect(this.realIrNode.input);
    this.realIrNode.output.connect(this.gateAnalyser);
    this.gateAnalyser.connect(this.gateGain);
    this.gateGain.connect(cabOutSum);

    // Parallel FX sends from mic'd cabinet output
    cabOutSum.connect(this.compressor);

    cabOutSum.connect(chorusDelayL);
    chorusDelayL.connect(chorusPanL);
    chorusPanL.connect(this.chorusWet);
    cabOutSum.connect(chorusDelayR);
    chorusDelayR.connect(chorusPanR);
    chorusPanR.connect(this.chorusWet);
    this.chorusWet.connect(this.compressor);

    // Stereo Echoplex tape ping-pong network
    cabOutSum.connect(this.delayNode);
    this.delayNode.connect(delayFilterL);
    delayFilterL.connect(delayPanL);
    delayPanL.connect(this.delayWet);
    delayFilterL.connect(this.delayNodeR);
    this.delayNodeR.connect(delayFilterR);
    delayFilterR.connect(delayPanR);
    delayPanR.connect(this.delayWet);
    delayFilterR.connect(this.delayFb);
    this.delayFb.connect(this.delayNode);
    this.delayWet.connect(this.compressor);

    cabOutSum.connect(convolver);
    convolver.connect(this.reverbWet);
    this.reverbWet.connect(this.compressor);

    this.compressor.connect(this.makeupGain);
    this.makeupGain.connect(this.masterGain);
    this.masterGain.connect(this.globalGain);
    this.globalGain.connect(this.safetyLimiter);
    this.safetyLimiter.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.applyRigSettings(this.settings);
  }

  public applyRigSettings(next: AmpRigSettings, immediate = false): void {
    this.settings = { ...next };
    if (
      !this.ctx ||
      !this.drivePreGain ||
      !this.driveShaper ||
      !this.ampPreGain ||
      !this.ampShaper ||
      !this.ampPostGain
    ) {
      return;
    }
    const now = this.ctx.currentTime;
    const isClean = next.ampModel === 'clean-fender' || next.ampModel === 'acoustic-natural';

    const setParam = (param: AudioParam, value: number, tc: number) => {
      if (immediate) {
        param.cancelScheduledValues(now);
        param.setValueAtTime(value, now);
      } else {
        param.setTargetAtTime(value, now, tc);
      }
    };

    // Gentle overdrive pedal (never explodes preamp)
    if (next.drivePedal && !isClean) {
      const driveBoost = 1.0 + (next.driveAmount / 100) * 1.1; // max 2.1x
      setParam(this.drivePreGain.gain, driveBoost, 0.025);
      this.driveShaper.curve = makeTubeCurve((next.driveAmount / 100) * 1.4, next.ampModel);
      setParam(this.driveTone!.frequency, 2400 + next.treble * 14, 0.025);
    } else {
      setParam(this.drivePreGain.gain, 1.0, 0.025);
      this.driveShaper.curve = makeTubeCurve(0.2, 'clean-fender');
      setParam(this.driveTone!.frequency, 7500, 0.025);
    }

    // Balanced preamp gain + loudness compensation
    let ampGain = 1.0;
    let curveDrive = 0.5;
    let postLevel = 0.85;

    switch (next.ampModel) {
      case 'clean-fender':
        ampGain = 0.9 + (next.gain / 100) * 0.35;
        curveDrive = 0.3;
        postLevel = 1.2;
        break;
      case 'acoustic-natural':
        ampGain = 0.96;
        curveDrive = 0.1;
        postLevel = 1.25;
        break;
      case 'crunch-blues':
        ampGain = 1.05 + (next.gain / 100) * 0.72;
        curveDrive = 0.35 + (next.gain / 100) * 0.9;
        postLevel = 1.08;
        break;
      case 'british-classic':
        ampGain = 1.18 + (next.gain / 100) * 0.92;
        curveDrive = 0.55 + (next.gain / 100) * 1.25;
        postLevel = 0.96;
        break;
      case 'high-gain-modern':
        ampGain = 1.28 + (next.gain / 100) * 1.2;
        curveDrive = 0.8 + (next.gain / 100) * 1.55;
        postLevel = 0.88;
        break;
      case 'fuzz-vintage':
        ampGain = 1.25 + (next.gain / 100) * 1.0;
        curveDrive = 0.9 + (next.gain / 100) * 1.45;
        postLevel = 0.85;
        break;
    }

    setParam(this.ampPreGain.gain, ampGain, 0.025);
    this.ampShaper.curve = makeTubeCurve(curveDrive, next.ampModel);
    setParam(this.ampPostGain.gain, postLevel, 0.025);

    // Musical EQ range (-6 dB to +6 dB) active on BOTH Tube Amp and NAM captures!
    const bassDb = (next.bass - 50) * 0.12;
    const midDb = (next.mid - 50) * 0.14;
    const trebleDb = (next.treble - 50) * 0.12;
    const presenceDb = (next.presence - 50) * 0.1;
    setParam(this.eqBass!.gain, bassDb, 0.025);
    setParam(this.eqMid!.gain, midDb, 0.025);
    setParam(this.eqTreble!.gain, trebleDb, 0.025);
    setParam(this.eqPresence!.gain, presenceDb, 0.025);
    if (this.namEqBass && this.namEqMid && this.namEqTreble && this.namEqPresence) {
      setParam(this.namEqBass.gain, bassDb, 0.025);
      setParam(this.namEqMid.gain, midDb, 0.025);
      setParam(this.namEqTreble.gain, trebleDb, 0.025);
      setParam(this.namEqPresence.gain, presenceDb, 0.025);
    }

    // Update browser-native Noise Gate monitor loop
    this.syncNoiseGate(Boolean(next.noiseGateOn), next.noiseGateThreshold ?? 25);

    // Cabinet simulation (real TONE3000 .wav IR when loaded, otherwise synthetic mic'd IR)
    const usingRealIr = this.customCabIrBuffer !== null;
    if (!usingRealIr && this.cabConvolver && this.activeCabIr !== next.cab) {
      this.cabConvolver.buffer = this.getCabinetIR(this.ctx, next.cab);
      this.activeCabIr = next.cab;
    }

    if (usingRealIr) {
      // Bypass synthetic speaker coloring when a real TONE3000 .wav IR is loaded in IrNode
      setParam(this.cabHp!.frequency, 28, 0.03);
      setParam(this.cabRes!.gain, 0, 0.03);
      setParam(this.cabLp!.frequency, 18000, 0.03);
      setParam(this.antiFizzLp!.frequency, 19000, 0.03);
      if (this.cabIrWet && this.cabIrDry) {
        setParam(this.cabIrDry.gain, 1.0, 0.03);
        setParam(this.cabIrWet.gain, 0, 0.03);
      }
    } else if (next.cab === '4x12-closed') {
      setParam(this.cabHp!.frequency, 80, 0.03);
      setParam(this.cabRes!.frequency, 125, 0.03);
      setParam(this.cabRes!.gain, 1.6, 0.03);
      setParam(this.cabLp!.frequency, 5600, 0.03);
      setParam(this.antiFizzLp!.frequency, 7200, 0.03);
      if (this.cabIrWet && this.cabIrDry) {
        setParam(this.cabIrDry.gain, 0.78, 0.03);
        setParam(this.cabIrWet.gain, 0.3, 0.03);
      }
    } else if (next.cab === '1x12-open') {
      setParam(this.cabHp!.frequency, 88, 0.03);
      setParam(this.cabRes!.frequency, 155, 0.03);
      setParam(this.cabRes!.gain, 1.2, 0.03);
      setParam(this.cabLp!.frequency, 6800, 0.03);
      setParam(this.antiFizzLp!.frequency, 8400, 0.03);
      if (this.cabIrWet && this.cabIrDry) {
        setParam(this.cabIrDry.gain, 0.82, 0.03);
        setParam(this.cabIrWet.gain, 0.25, 0.03);
      }
    } else {
      setParam(this.cabHp!.frequency, 55, 0.03);
      setParam(this.cabRes!.frequency, 180, 0.03);
      setParam(this.cabRes!.gain, 0.8, 0.03);
      setParam(this.cabLp!.frequency, 12000, 0.03);
      setParam(this.antiFizzLp!.frequency, 15000, 0.03);
      if (this.cabIrWet && this.cabIrDry) {
        setParam(this.cabIrDry.gain, 0.94, 0.03);
        setParam(this.cabIrWet.gain, 0.12, 0.03);
      }
    }

    // Warm, natural magnetic pickup voicing applied to real SoundFont samples before NAM/Tube Warmth
    // Removes harsh GM MP3 upper-mid glare so virtual notes behave like a real recorded guitar DI
    if (this.sfPickupLow && this.sfPickupPeak && this.sfPickupLp) {
      if (next.pickup === 'humbucker') {
        setParam(this.sfPickupLow.frequency, 175, 0.025);
        setParam(this.sfPickupLow.gain, 2.2, 0.025);
        setParam(this.sfPickupPeak.frequency, 780, 0.025);
        setParam(this.sfPickupPeak.Q, 0.8, 0.025);
        setParam(this.sfPickupPeak.gain, 0.9, 0.025);
        setParam(this.sfPickupLp.frequency, 3800, 0.025);
      } else if (next.pickup === 'single-coil') {
        setParam(this.sfPickupLow.frequency, 155, 0.025);
        setParam(this.sfPickupLow.gain, 0.4, 0.025);
        setParam(this.sfPickupPeak.frequency, 1950, 0.025);
        setParam(this.sfPickupPeak.Q, 0.85, 0.025);
        setParam(this.sfPickupPeak.gain, 0.6, 0.025);
        setParam(this.sfPickupLp.frequency, 4800, 0.025);
      } else {
        setParam(this.sfPickupLow.frequency, 200, 0.025);
        setParam(this.sfPickupLow.gain, 1.8, 0.025);
        setParam(this.sfPickupPeak.frequency, 2800, 0.025);
        setParam(this.sfPickupPeak.Q, 0.75, 0.025);
        setParam(this.sfPickupPeak.gain, 0.8, 0.025);
        setParam(this.sfPickupLp.frequency, 11000, 0.025);
      }
    }

    // Calibrated DI input scaling + user Input Trim (-12..+12 dB) matching TONE3000 real guitar DI level
    const trimDb = Math.max(-12, Math.min(12, next.inputTrimDb ?? 0));
    const trimLinear = Math.pow(10, trimDb / 20);
    if (this.namPreDrive) {
      let preBoost = 1.0;
      if (isClean) {
        preBoost = 0.78 + (next.gain / 100) * 0.24;
      } else if (next.ampModel === 'crunch-blues') {
        preBoost = 0.88 + (next.gain / 100) * 0.34 + (next.drivePedal ? (next.driveAmount / 100) * 0.26 : 0);
      } else {
        preBoost = 0.95 + (next.gain / 100) * 0.4 + (next.drivePedal ? (next.driveAmount / 100) * 0.32 : 0);
      }
      setParam(this.namPreDrive.gain, preBoost * trimLinear, 0.025);
    }

    // Gentle, ultra-clean tube warmth for real SoundFont samples (zero fizz or mud)
    if (this.sfWarmthPre && this.sfWarmthShaper && this.sfWarmthPost) {
      const warmthFactor = isClean
        ? 0.02 + (next.gain / 100) * 0.08
        : 0.08 + (next.gain / 100) * 0.24 + (next.drivePedal ? (next.driveAmount / 100) * 0.18 : 0);
      this.sfWarmthShaper.curve = this.makeTubeWarmthCurve(warmthFactor);
      setParam(this.sfWarmthPre.gain, 1.0 + warmthFactor * 0.1, 0.025);
      setParam(this.sfWarmthPost.gain, 1.0 / (1.0 + warmthFactor * 0.08), 0.025);
    }

    // Balanced parallel stereo FX sends
    setParam(this.chorusWet!.gain, next.chorusOn ? (next.chorusMix / 100) * 0.24 : 0, 0.03);
    const delaySec = Math.max(0.06, Math.min(1.1, next.delayTimeMs / 1000));
    setParam(this.delayNode!.delayTime, delaySec, 0.04);
    if (this.delayNodeR) {
      setParam(this.delayNodeR.delayTime, Math.min(1.2, delaySec * 0.75), 0.04);
    }
    setParam(this.delayFb!.gain, Math.min(0.55, next.delayFeedback / 100), 0.03);
    setParam(this.delayWet!.gain, next.delayOn ? (next.delayMix / 100) * 0.28 : 0, 0.03);
    setParam(this.reverbWet!.gain, (next.reverbMix / 100) * 0.34, 0.03);

    // Full, loud, open master output level (protected by brickwall safetyLimiter)
    const vol = Math.min(1.5, Math.max(0, next.masterVolume / 100)) * 1.18;
    setParam(this.masterGain!.gain, vol, 0.025);
  }

  /**
   * Peak-normalized Karplus-Strong physical string pluck with woody warmth.
   */
  private getPluckedBuffer(freq: number, durationSec: number, palmMute: boolean, pickup: string): AudioBuffer {
    const ctx = this.ensureContext();
    const key = `${Math.round(freq * 2)}_${palmMute ? 1 : 0}_${pickup}_${Math.round(durationSec * 4)}`;
    const cached = this.ksBufferCache.get(key);
    if (cached) return cached;

    const sampleRate = ctx.sampleRate;
    const totalSamples = Math.min(Math.floor(sampleRate * durationSec), sampleRate * 4);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const out = buffer.getChannelData(0);

    const period = Math.max(8, Math.round(sampleRate / freq));
    const line = new Float32Array(period);

    // Smooth blended excitation (warm triangle + gently filtered noise)
    const pickPos = pickup === 'humbucker' ? 0.28 : pickup === 'single-coil' ? 0.19 : 0.31;
    const noiseAmt = palmMute ? 0.22 : pickup === 'humbucker' ? 0.32 : 0.42;
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const phase = i / period;
      const tri = phase < pickPos ? phase / pickPos : 1 - (phase - pickPos) / (1 - pickPos);
      const sineBody = Math.sin(2 * Math.PI * phase);
      const rawNoise = Math.random() * 2 - 1;
      const sample = sineBody * 0.48 + (tri - 0.5) * 0.55 + rawNoise * noiseAmt;
      // Lowpass smooth excitation so initial pluck is organic, never spiky
      line[i] = prev * 0.45 + sample * 0.55;
      prev = line[i];
    }

    const baseDecay = palmMute
      ? 0.935
      : freq > 520
        ? 0.991
        : freq > 260
          ? 0.9942
          : 0.996;

    let ptr = 0;
    let lpState = 0;
    const lowpassMix = palmMute ? 0.68 : pickup === 'humbucker' ? 0.44 : 0.34;
    let maxPeak = 0.0001;

    for (let i = 0; i < totalSamples; i++) {
      const current = line[ptr];
      const next = line[(ptr + 1) % period];
      const avg = 0.5 * (current + next) * baseDecay;
      lpState = lpState * lowpassMix + avg * (1 - lowpassMix);
      line[ptr] = lpState;

      const tail = i > totalSamples - 1800 ? (totalSamples - i) / 1800 : 1;
      const v = current * tail;
      out[i] = v;
      const av = Math.abs(v);
      if (av > maxPeak) maxPeak = av;
      ptr = (ptr + 1) % period;
    }

    // Normalize every string note to strong, consistent peak level (0.85)
    const normGain = 0.85 / maxPeak;
    for (let i = 0; i < totalSamples; i++) {
      out[i] *= normGain;
    }

    if (this.ksBufferCache.size > 160) {
      const firstKey = this.ksBufferCache.keys().next().value;
      if (firstKey) this.ksBufferCache.delete(firstKey);
    }
    this.ksBufferCache.set(key, buffer);
    return buffer;
  }

  public playGuitarNote(
    midi: number,
    options?: {
      durationSec?: number;
      velocity?: number;
      technique?: NoteTechnique;
      targetMidi?: number;
      startTimeOffset?: number;
      volumeScale?: number;
    }
  ): void {
    const ctx = this.ensureContext();
    if (!this.inputBus) return;

    // Alternating pick direction & GuitarFlow-inspired browser DI humanization
    const pickDir = this.pickDirToggle;
    this.pickDirToggle = pickDir > 0 ? -1 : 1;
    const humNorm = Math.max(0, Math.min(100, this.settings.humanizeAmount ?? 35)) / 100;
    const timingJitter = humNorm > 0 && (options?.startTimeOffset ?? 0) >= 0
      ? Math.random() * 0.0085 * humNorm
      : 0;
    const velJitter = 1 + (Math.random() - 0.5) * 0.14 * humNorm;
    const dirVel = pickDir > 0 ? 1.0 : 0.94;

    const now = ctx.currentTime + (options?.startTimeOffset ?? 0) + timingJitter;
    const dur = options?.durationSec ?? 1.45;
    const velocity = Math.max(0.1, Math.min(1, (options?.velocity ?? 0.85) * velJitter * dirVel));
    const tech = options?.technique ?? 'normal';
    const palm = tech === 'palm' || tech === 'mute';
    const volScale = Math.max(0, Math.min(1.5, options?.volumeScale ?? 1));
    if (volScale <= 0.001) return;

    if (tech === 'mute') {
      const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.014));
      }
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      bp.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.value = 0.42 * velocity * volScale;
      nSrc.connect(bp);
      bp.connect(ng);
      ng.connect(this.inputBus);
      nSrc.start(now);
      return;
    }

    // When a real TONE3000 NAM amp is active, feed warm, clean DI guitar samples (never pre-distorted GM!)
    // calibrated to the exact RMS of real studio DI WAVs into NamNode -> IrNode (real cab).
    const bypassNamForAcoustic = !this.userNamLock && this.settings.ampModel === 'acoustic-natural';
    const namActive = namManager.isNamActive() && this.namConnected && !!this.namInBus && !bypassNamForAcoustic;
    const preferWarmJazz =
      this.settings.ampModel === 'crunch-blues' ||
      (this.settings.ampModel === 'clean-fender' && this.settings.pickup === 'humbucker');
    const preferredSf: SoundfontInstrument = namActive
      ? tech === 'palm'
        ? 'electric_guitar_muted'
        : this.settings.ampModel === 'acoustic-natural'
          ? 'acoustic_guitar_steel'
          : preferWarmJazz
            ? 'electric_guitar_jazz'
            : 'electric_guitar_clean'
      : mapAmpToSoundfont(this.settings.ampModel, tech);
    const primarySf: SoundfontInstrument = namActive
      ? preferWarmJazz
        ? 'electric_guitar_jazz'
        : 'electric_guitar_clean'
      : mapAmpToSoundfont(this.settings.ampModel);

    if (this.useRealSoundfonts && this.eqBass) {
      let activeSf: SoundfontInstrument | null = null;
      let emulatedPalm = false;

      if (soundfontManager.isLoaded(preferredSf)) {
        activeSf = preferredSf;
      } else {
        void soundfontManager.loadInstrument(ctx, preferredSf);
        // Never substitute an electric guitar SoundFont while acoustic steel guitar is loading
        if (preferredSf !== 'acoustic_guitar_steel') {
          if (preferredSf !== primarySf && soundfontManager.isLoaded(primarySf)) {
            activeSf = primarySf;
            emulatedPalm = tech === 'palm';
          } else if (soundfontManager.isLoaded('electric_guitar_clean')) {
            activeSf = 'electric_guitar_clean';
            emulatedPalm = tech === 'palm';
          } else if (soundfontManager.isLoaded('electric_guitar_jazz')) {
            activeSf = 'electric_guitar_jazz';
            emulatedPalm = tech === 'palm';
          }
        }
      }

      if (activeSf) {
        const sample = soundfontManager.getNoteBuffer(activeSf, Math.round(midi));
        if (sample) {
          const src = ctx.createBufferSource();
          src.buffer = sample.buffer;
          const baseRate = sample.playbackRate;
          let vibratoLfo: OscillatorNode | undefined;

          if (tech === 'bend') {
            const semitones = options?.targetMidi ? options.targetMidi - midi : 2;
            const targetRate = baseRate * Math.pow(2, semitones / 12);
            const anchor = now + Math.min(0.032, dur * 0.14);
            src.playbackRate.setValueAtTime(baseRate, now);
            src.playbackRate.setValueAtTime(baseRate, anchor);
            // Natural curved finger-push bend instead of robotic linear siren sweep
            src.playbackRate.setTargetAtTime(targetRate, anchor, Math.min(0.11, Math.max(0.04, dur * 0.22)));
          } else if (tech === 'slide' && options?.targetMidi) {
            const targetRate = baseRate * Math.pow(2, (options.targetMidi - midi) / 12);
            const anchor = now + Math.min(0.022, dur * 0.12);
            src.playbackRate.setValueAtTime(baseRate, now);
            src.playbackRate.setValueAtTime(baseRate, anchor);
            src.playbackRate.exponentialRampToValueAtTime(targetRate, now + Math.min(0.17, dur * 0.36));
          } else {
            src.playbackRate.setValueAtTime(baseRate, now);
            if (tech === 'vibrato' && dur >= 0.22) {
              const lfo = ctx.createOscillator();
              const lfoGain = ctx.createGain();
              const vibDelay = Math.min(0.14, dur * 0.25);
              const vibStart = now + vibDelay;
              const vibDepth = 0.0046 * baseRate; // subtle, human ~8 cents depth
              lfo.frequency.value = 5.1;
              lfoGain.gain.setValueAtTime(0.00001, now);
              lfoGain.gain.setValueAtTime(0.00001, vibStart);
              lfoGain.gain.linearRampToValueAtTime(vibDepth, vibStart + Math.min(0.16, dur * 0.35));
              lfo.connect(lfoGain);
              lfoGain.connect(src.playbackRate);
              lfo.start(vibStart);
              lfo.stop(now + dur + 0.08);
              vibratoLfo = lfo;
            }
          }

          const env = ctx.createGain();
          const compBoost = soundfontManager.getInstrumentGain(activeSf);
          const palmFactor = emulatedPalm ? 0.85 : 1;
          const isCleanAmp =
            this.settings.ampModel === 'clean-fender' ||
            this.settings.ampModel === 'acoustic-natural' ||
            (this.settings.ampModel === 'crunch-blues' && !this.settings.drivePedal && this.settings.gain <= 32);
          // Match real TONE3000 DI WAV level (~0.045 RMS / 0.22-0.42 peak) when NAM is active!
          // When NAM is off, bring SoundFont samples up cleanly to full loud studio volume.
          const targetPeak = namActive
            ? (isCleanAmp ? 0.85 : 1.05) * compBoost
            : 2.85 * compBoost;
          const peak = Math.min(
            namActive ? 2.4 : 4.5,
            targetPeak * velocity * volScale * palmFactor
          );
          const isLegato = tech === 'hammer' || tech === 'pull';
          const playDur = emulatedPalm ? Math.max(0.18, dur * 0.55) : Math.max(0.48, dur + 0.08);
          const fadeOut = emulatedPalm ? Math.min(0.12, playDur * 0.45) : Math.min(0.24, playDur * 0.32);
          const attackEnd = now + (isLegato ? 0.014 : 0.005);
          const holdUntil = Math.max(attackEnd + 0.03, now + playDur - fadeOut);

          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(peak, attackEnd);
          env.gain.setValueAtTime(peak, holdUntil);
          env.gain.linearRampToValueAtTime(0.0001, now + playDur);

          // Shared physical pickup voicing bus -> Drive boost -> NamNode -> Real .wav IR (when NAM active)
          //                                   or -> Tube Warmth -> EQ -> Cab IR (when NAM is off)
          const sfBusEntry: AudioNode = this.sfPickupLow ?? (namActive
            ? (this.namPreDrive ?? this.namInBus!)
            : (this.sfWarmthPre ?? this.eqBass));

          src.connect(env);
          if (emulatedPalm) {
            const palmLp = ctx.createBiquadFilter();
            palmLp.type = 'lowpass';
            palmLp.frequency.value = 1280;
            env.connect(palmLp);
            palmLp.connect(sfBusEntry);
          } else {
            env.connect(sfBusEntry);
          }

          const tracked = { src, env, lfo: vibratoLfo };
          this.activeNoteSources.add(tracked);
          src.onended = () => {
            this.activeNoteSources.delete(tracked);
          };

          src.start(now);
          src.stop(now + playDur + 0.08);
          return;
        }
      }
    }

    // Real-time Physical Modeling AudioWorklet (GitHub Pages compatible, zero external files)
    // Uses sample-accurate AudioWorklet `currentTime` scheduling (zero timer jitter!)
    if (physicalGuitarWorklet.isReady()) {
      const effectiveMaterial =
        this.settings.stringMaterial ??
        (this.settings.ampModel === 'acoustic-natural' ? 'bronze' : 'nickel');
      physicalGuitarWorklet.triggerNote({
        midi,
        targetMidi: options?.targetMidi,
        durationSec: Math.max(0.22, dur),
        velocity,
        volumeScale: volScale,
        technique: tech,
        pickup: this.settings.pickup,
        ampModel: this.settings.ampModel,
        stringMaterial: effectiveMaterial,
        stringAge: this.settings.stringAge ?? 20,
        pickPosition: this.settings.pickPosition ?? (this.settings.ampModel === 'acoustic-natural' ? 48 : 35),
        pickDir,
        startTimeSec: now,
      });
      return;
    }

    const freq = midiToFreq(midi);
    const buf = this.getPluckedBuffer(freq, Math.max(0.45, dur + 0.3), palm, this.settings.pickup);

    const src = ctx.createBufferSource();
    src.buffer = buf;

    if (tech === 'bend') {
      const semitones = options?.targetMidi ? options.targetMidi - midi : 2;
      const ratio = Math.pow(2, semitones / 12);
      src.playbackRate.setValueAtTime(1, now);
      src.playbackRate.linearRampToValueAtTime(ratio, now + Math.min(0.28, dur * 0.45));
    } else if (tech === 'slide' && options?.targetMidi) {
      const ratio = Math.pow(2, (options.targetMidi - midi) / 12);
      src.playbackRate.setValueAtTime(1, now);
      src.playbackRate.linearRampToValueAtTime(ratio, now + Math.min(0.18, dur * 0.35));
    } else if (tech === 'vibrato') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 5.4;
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain);
      lfoGain.connect(src.playbackRate);
      lfo.start(now + 0.06);
      lfo.stop(now + dur);
    }

    const env = ctx.createGain();
    const isLegato = tech === 'hammer' || tech === 'pull';
    const peak = (palm ? 1.05 : isLegato ? 0.85 : 1.1) * velocity * volScale;
    const playDur = Math.max(0.28, dur);
    const attackEnd = now + (isLegato ? 0.012 : 0.004);
    const fadeOut = Math.min(0.16, playDur * 0.25);
    const holdUntil = Math.max(attackEnd + 0.03, now + playDur - fadeOut);

    // Hold full string body (Karplus-Strong already decays naturally) and fade out cleanly at the end
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, attackEnd);
    env.gain.setValueAtTime(peak, holdUntil);
    env.gain.linearRampToValueAtTime(0.0001, now + playDur);

    // Subtle organic pick attack (kept very quiet so it never clips distortion)
    if (!isLegato && !palm && this.settings.ampModel !== 'acoustic-natural') {
      const click = ctx.createOscillator();
      const cGain = ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(Math.min(1800, freq * 3.8), now);
      click.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.4), now + 0.014);
      cGain.gain.setValueAtTime(0.032 * velocity * volScale, now);
      cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.016);
      click.connect(cGain);
      cGain.connect(this.inputBus);
      click.start(now);
      click.stop(now + 0.022);
    }

    src.connect(env);
    env.connect(this.inputBus);
    src.start(now);
    src.stop(now + dur + 0.06);
  }

  public playChord(midis: number[], strum = true, durationSec = 1.9, volumeScale = 0.92): void {
    this.ensureContext();
    const valid = midis.filter((m) => m > 0);
    // Gentle polyphonic headroom scaling so chords sound huge & full without clipping
    const polyScale = volumeScale / Math.max(1, Math.pow(valid.length, 0.24));
    valid.forEach((midi, idx) => {
      this.playGuitarNote(midi, {
        durationSec,
        velocity: 0.88 + (idx === 0 ? 0.08 : 0),
        startTimeOffset: strum ? idx * 0.026 : 0,
        volumeScale: polyScale,
      });
    });
  }

  public playMetronomeClick(
    accent: boolean,
    subBeat: boolean,
    sound: 'wood' | 'digital' | 'rimshot' | 'cowbell' = 'wood',
    time?: number
  ): void {
    const ctx = this.ensureContext();
    const outNode: AudioNode = this.globalGain ?? ctx.destination;
    const t = time ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (sound === 'digital') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 1400 : subBeat ? 740 : 960, t);
      gain.gain.setValueAtTime(accent ? 0.5 : subBeat ? 0.16 : 0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(outNode);
      osc.start(t);
      osc.stop(t + 0.06);
      return;
    }

    if (sound === 'cowbell') {
      const osc2 = ctx.createOscillator();
      osc.type = 'square';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(accent ? 800 : 540, t);
      osc2.frequency.setValueAtTime(accent ? 560 : 390, t);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = accent ? 950 : 720;
      bp.Q.value = 3.2;
      gain.gain.setValueAtTime(accent ? 0.42 : subBeat ? 0.13 : 0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(bp);
      osc2.connect(bp);
      bp.connect(gain);
      gain.connect(outNode);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + 0.095);
      osc2.stop(t + 0.095);
      return;
    }

    if (sound === 'rimshot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(accent ? 1700 : subBeat ? 860 : 1120, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.03);
      gain.gain.setValueAtTime(accent ? 0.55 : subBeat ? 0.18 : 0.36, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(outNode);
      osc.start(t);
      osc.stop(t + 0.045);
      return;
    }

    // Default warm woodblock
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1040 : subBeat ? 600 : 780, t);
    osc.frequency.exponentialRampToValueAtTime(accent ? 480 : 380, t + 0.035);
    gain.gain.setValueAtTime(accent ? 0.58 : subBeat ? 0.18 : 0.38, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(gain);
    gain.connect(outNode);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  public getOutputBus(): { ctx: AudioContext; outNode: AudioNode } {
    const ctx = this.ensureContext();
    return { ctx, outNode: this.globalGain ?? ctx.destination };
  }

  public playReferenceTone(freq: number, durationSec = 2.0): void {
    this.ensureContext();
    const midi = 69 + 12 * Math.log2(freq / 440);
    this.playGuitarNote(midi, { durationSec, velocity: 0.85, volumeScale: 0.9 });
  }

  private syncNoiseGate(enabled: boolean, thresholdPct: number): void {
    if (!this.ctx || !this.gateGain || !this.gateAnalyser) return;
    if (!enabled) {
      if (this.gateTimerId !== null) {
        window.clearInterval(this.gateTimerId);
        this.gateTimerId = null;
      }
      this.gateOpen = true;
      this.gateGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.015);
      return;
    }
    const openThresh = 0.002 + Math.pow(Math.max(0, Math.min(100, thresholdPct)) / 100, 1.8) * 0.095;
    const closeThresh = openThresh * 0.62;
    if (this.gateTimerId !== null) {
      window.clearInterval(this.gateTimerId);
    }
    this.gateTimerId = window.setInterval(() => {
      if (!this.ctx || !this.gateGain || !this.gateAnalyser) return;
      this.gateAnalyser.getFloatTimeDomainData(this.gateBuf);
      let sumSq = 0;
      for (let i = 0; i < this.gateBuf.length; i++) {
        const s = this.gateBuf[i];
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / this.gateBuf.length);
      if (!this.gateOpen && rms >= openThresh) {
        this.gateOpen = true;
        this.gateGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.004);
      } else if (this.gateOpen && rms < closeThresh) {
        this.gateOpen = false;
        this.gateGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.045);
      }
    }, 14);
  }

  public isLiveInputActive(): boolean {
    return this.liveInputStream !== null;
  }

  public async startLiveInput(): Promise<{ ok: boolean; error?: string }> {
    if (this.liveInputStream) return { ok: true };
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { ok: false, error: 'Navegador sem suporte a entrada de áudio ao vivo.' };
    }
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const source = ctx.createMediaStreamSource(stream);
      const gain = ctx.createGain();
      gain.gain.value = 1.0;
      source.connect(gain);

      const bypassNamForAcoustic = !this.userNamLock && this.settings.ampModel === 'acoustic-natural';
      const namActive = namManager.isNamActive() && this.namConnected && !!this.namPreDrive && !bypassNamForAcoustic;
      if (namActive && this.namPreDrive) {
        gain.connect(this.namPreDrive);
      } else if (this.inputBus) {
        gain.connect(this.inputBus);
      }

      this.liveInputStream = stream;
      this.liveInputSource = source;
      this.liveInputGain = gain;
      return { ok: true };
    } catch {
      return { ok: false, error: 'Permissão de microfone/interface negada.' };
    }
  }

  public stopLiveInput(): void {
    try {
      this.liveInputSource?.disconnect();
      this.liveInputGain?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    if (this.liveInputStream) {
      this.liveInputStream.getTracks().forEach((t) => t.stop());
    }
    this.liveInputStream = null;
    this.liveInputSource = null;
    this.liveInputGain = null;
  }
}

export const guitarEngine = new GuitarAudioEngine();
