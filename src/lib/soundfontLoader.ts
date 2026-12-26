import { getAudioBlob, saveAudioBlob } from './storage';

export type SoundfontInstrument =
  | 'electric_guitar_clean'
  | 'electric_guitar_jazz'
  | 'overdriven_guitar'
  | 'distortion_guitar'
  | 'electric_guitar_muted'
  | 'acoustic_guitar_steel';

export type SoundfontBank = 'FluidR3_GM' | 'FatBoy' | 'MusyngKite';

export const SOUNDFONT_BANKS: Array<{
  id: SoundfontBank;
  name: string;
  subtitle: string;
}> = [
  { id: 'FluidR3_GM', name: 'FluidR3_GM', subtitle: 'Equilibrado · Leve e rápido' },
  { id: 'FatBoy', name: 'FatBoy', subtitle: 'Encorpado · Quente para rock/blues' },
  { id: 'MusyngKite', name: 'MusyngKite', subtitle: 'Alta Definição · Brilhante e aberto' },
];

const BANK_STORAGE_KEY = 'lgs_sf_bank_v1';

export const SOUNDFONT_LABELS: Record<SoundfontInstrument, string> = {
  electric_guitar_clean: 'Strat / Clean Cristal',
  electric_guitar_jazz: 'Semi-Acústica / Jazz',
  overdriven_guitar: 'Rock Overdrive',
  distortion_guitar: 'Metal Distorção',
  electric_guitar_muted: 'Palm Mute Elétrica',
  acoustic_guitar_steel: 'Violão Aço',
};

const MIRROR_ROOTS = [
  'https://gleitz.github.io/midi-js-soundfonts',
  'https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@gh-pages',
];

function readSavedBank(): SoundfontBank {
  try {
    const raw = window.localStorage.getItem(BANK_STORAGE_KEY);
    if (raw === 'FluidR3_GM' || raw === 'FatBoy' || raw === 'MusyngKite') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'FatBoy';
}

const NOTE_TO_SEMITONE: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

function noteNameToMidi(noteName: string): number | null {
  const m = noteName.match(/^([A-G][b#]?)(-?\d)$/);
  if (!m) return null;
  const semi = NOTE_TO_SEMITONE[m[1]];
  if (semi === undefined) return null;
  const octave = parseInt(m[2], 10);
  return (octave + 1) * 12 + semi;
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Safely parse gleitz/midi-js-soundfonts JS bundles without eval().
 */
function parseSoundfontBundle(jsText: string): Array<{ midi: number; b64: string }> {
  const entries: Array<{ midi: number; b64: string }> = [];
  const regex = /"([A-G][b#]?-?\d)"\s*:\s*"data:audio\/(?:mp3|mpeg);base64,([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(jsText)) !== null) {
    const midi = noteNameToMidi(match[1]);
    if (midi !== null && midi >= 35 && midi <= 96) {
      entries.push({ midi, b64: match[2] });
    }
  }
  return entries;
}

type StatusListener = (status: SoundfontStatusMap) => void;
export type InstrumentStatus = 'idle' | 'loading' | 'ready' | 'error';
export type SoundfontStatusMap = Record<SoundfontInstrument, InstrumentStatus>;

type BankListener = (bank: SoundfontBank) => void;

class SoundfontManager {
  private bank: SoundfontBank = typeof window !== 'undefined' ? readSavedBank() : 'FatBoy';
  private buffers = new Map<SoundfontInstrument, Map<number, AudioBuffer>>();
  private instrumentGains = new Map<SoundfontInstrument, number>();
  private loadingPromises = new Map<SoundfontInstrument, Promise<boolean>>();
  private bankGeneration = 0;
  private status: SoundfontStatusMap = {
    electric_guitar_clean: 'idle',
    electric_guitar_jazz: 'idle',
    overdriven_guitar: 'idle',
    distortion_guitar: 'idle',
    electric_guitar_muted: 'idle',
    acoustic_guitar_steel: 'idle',
  };
  private listeners = new Set<StatusListener>();
  private bankListeners = new Set<BankListener>();

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.status });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public subscribeBank(listener: BankListener): () => void {
    this.bankListeners.add(listener);
    listener(this.bank);
    return () => {
      this.bankListeners.delete(listener);
    };
  }

  public getBank(): SoundfontBank {
    return this.bank;
  }

  public setBank(next: SoundfontBank): void {
    if (this.bank === next) return;
    this.bank = next;
    this.bankGeneration++;
    try {
      window.localStorage.setItem(BANK_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    this.buffers.clear();
    this.instrumentGains.clear();
    this.loadingPromises.clear();
    this.status = {
      electric_guitar_clean: 'idle',
      electric_guitar_jazz: 'idle',
      overdriven_guitar: 'idle',
      distortion_guitar: 'idle',
      electric_guitar_muted: 'idle',
      acoustic_guitar_steel: 'idle',
    };
    const snap = { ...this.status };
    this.listeners.forEach((fn) => fn(snap));
    this.bankListeners.forEach((fn) => fn(next));
  }

  public getStatus(): SoundfontStatusMap {
    return { ...this.status };
  }

  private setStatus(inst: SoundfontInstrument, next: InstrumentStatus): void {
    this.status[inst] = next;
    const snap = { ...this.status };
    this.listeners.forEach((fn) => fn(snap));
  }

  public isLoaded(inst: SoundfontInstrument): boolean {
    const map = this.buffers.get(inst);
    return !!map && map.size > 0;
  }

  public getInstrumentGain(inst: SoundfontInstrument): number {
    return this.instrumentGains.get(inst) ?? 1.45;
  }

  /**
   * Returns the exact or nearest decoded AudioBuffer and playbackRate pitch shift ratio.
   */
  public getNoteBuffer(
    inst: SoundfontInstrument,
    targetMidi: number
  ): { buffer: AudioBuffer; playbackRate: number } | null {
    const map = this.buffers.get(inst);
    if (!map || map.size === 0) return null;

    const exact = map.get(targetMidi);
    if (exact) return { buffer: exact, playbackRate: 1 };

    let nearestMidi = -1;
    let bestDiff = Infinity;
    for (const m of map.keys()) {
      const diff = Math.abs(m - targetMidi);
      if (diff < bestDiff) {
        bestDiff = diff;
        nearestMidi = m;
      }
    }
    if (nearestMidi === -1) return null;
    const buf = map.get(nearestMidi)!;
    return {
      buffer: buf,
      playbackRate: Math.pow(2, (targetMidi - nearestMidi) / 12),
    };
  }

  private async fetchBundleText(bank: SoundfontBank, inst: SoundfontInstrument): Promise<string> {
    const cacheKey = bank === 'FluidR3_GM' ? `sf_bundle_v1_${inst}` : `sf_bundle_v2_${bank}_${inst}`;

    // 1) Try IndexedDB offline cache first
    try {
      const cachedBlob = await getAudioBlob(cacheKey);
      if (cachedBlob) {
        return await cachedBlob.text();
      }
    } catch {
      // continue to network
    }

    // 2) Try reliable GitHub Pages / jsDelivr mirrors for gleitz/midi-js-soundfonts
    let lastErr: unknown;
    for (const root of MIRROR_ROOTS) {
      try {
        const res = await fetch(`${root}/${bank}/${inst}-mp3.js`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (text.length > 5000) {
          // Persist offline in IndexedDB for future sessions
          void saveAudioBlob(cacheKey, new Blob([text], { type: 'text/javascript' })).catch(() => {});
          return text;
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr ?? new Error('Falha ao baixar SoundFont.');
  }

  public async loadInstrument(ctx: AudioContext, inst: SoundfontInstrument): Promise<boolean> {
    if (this.isLoaded(inst)) return true;
    const pending = this.loadingPromises.get(inst);
    if (pending) return pending;

    const targetBank = this.bank;
    const gen = this.bankGeneration;
    this.setStatus(inst, 'loading');

    const task = (async () => {
      try {
        const text = await this.fetchBundleText(targetBank, inst);
        if (gen !== this.bankGeneration) return false;

        const entries = parseSoundfontBundle(text);
        if (entries.length === 0) throw new Error('Nenhum sample encontrado.');

        const noteMap = new Map<number, AudioBuffer>();
        // Decode every guitar-range note cleanly (batched to avoid blocking UI)
        const guitarEntries = entries.filter((e) => e.midi >= 35 && e.midi <= 88);
        const batchSize = 8;
        for (let i = 0; i < guitarEntries.length; i += batchSize) {
          if (gen !== this.bankGeneration) return false;
          const slice = guitarEntries.slice(i, i + batchSize);
          await Promise.all(
            slice.map(async (item) => {
              try {
                const ab = base64ToArrayBuffer(item.b64);
                const decoded = await ctx.decodeAudioData(ab.slice(0));
                // Trim MP3 encoder leading silence so every note hits with instant pick attack
                const ch0 = decoded.getChannelData(0);
                const maxScan = Math.min(ch0.length, Math.floor(decoded.sampleRate * 0.14));
                let firstActive = 0;
                for (let s = 0; s < maxScan; s++) {
                  if (Math.abs(ch0[s]) > 0.004) {
                    firstActive = s;
                    break;
                  }
                }
                const trimStart = Math.max(0, firstActive - Math.floor(decoded.sampleRate * 0.002));
                if (trimStart > 64 && trimStart < decoded.length - 1024) {
                  const trimmedLen = decoded.length - trimStart;
                  const trimmed = ctx.createBuffer(decoded.numberOfChannels, trimmedLen, decoded.sampleRate);
                  for (let c = 0; c < decoded.numberOfChannels; c++) {
                    trimmed.getChannelData(c).set(decoded.getChannelData(c).subarray(trimStart));
                  }
                  noteMap.set(item.midi, trimmed);
                } else {
                  noteMap.set(item.midi, decoded);
                }
              } catch {
                // skip corrupted single sample
              }
            })
          );
        }

        if (gen !== this.bankGeneration) return false;
        if (noteMap.size === 0) throw new Error('Falha ao decodificar samples.');

        // Compute active RMS matching real studio DI WAV recordings (~0.045-0.055 RMS)
        // so feeding SoundFonts into neural amp captures (.nam) yields warm, dynamic tube tone
        let rmsSum = 0;
        let rmsCount = 0;
        for (const buf of noteMap.values()) {
          const data = buf.getChannelData(0);
          const scanLen = Math.min(data.length, Math.floor(buf.sampleRate * 1.4));
          const step = Math.max(1, Math.floor(scanLen / 2048));
          for (let j = 0; j < scanLen; j += step) {
            const v = data[j];
            if (Math.abs(v) > 0.004) {
              rmsSum += v * v;
              rmsCount++;
            }
          }
        }
        const avgRms = rmsCount > 0 ? Math.sqrt(rmsSum / rmsCount) : 0.025;
        const targetRms = 0.052;
        const compGain = Math.max(0.65, Math.min(4.2, targetRms / Math.max(0.01, avgRms)));
        this.instrumentGains.set(inst, compGain);

        this.buffers.set(inst, noteMap);
        this.setStatus(inst, 'ready');
        return true;
      } catch {
        if (gen === this.bankGeneration) {
          this.setStatus(inst, 'error');
        }
        return false;
      } finally {
        if (gen === this.bankGeneration) {
          this.loadingPromises.delete(inst);
        }
      }
    })();

    this.loadingPromises.set(inst, task);
    return task;
  }

  public async preloadAll(ctx: AudioContext, priority?: SoundfontInstrument): Promise<void> {
    const base: SoundfontInstrument[] = [
      'electric_guitar_clean',
      'electric_guitar_jazz',
      'overdriven_guitar',
      'distortion_guitar',
      'electric_guitar_muted',
      'acoustic_guitar_steel',
    ];
    const ordered = priority
      ? [priority, ...base.filter((i) => i !== priority)]
      : base;
    // Load the priority instrument first so playback starts immediately with the right timbre
    if (ordered.length > 0) {
      await this.loadInstrument(ctx, ordered[0]);
    }
    // Stream the remaining instruments two at a time in the background
    const rest = ordered.slice(1);
    for (let i = 0; i < rest.length; i += 2) {
      await Promise.all(rest.slice(i, i + 2).map((inst) => this.loadInstrument(ctx, inst)));
    }
  }
}

export const soundfontManager = new SoundfontManager();
