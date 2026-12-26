import { NamEngine, NamNode, fetchIr, fetchModel } from 'neural-amp-modeler-wasm';
import { getAudioBlob, saveAudioBlob } from './storage';

const NAM_LIBRARY_BASE =
  'https://raw.githubusercontent.com/tone-3000/neural-amp-modeler-wasm/main/library';

export interface NamModelPreset {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  defaultCabId: string | null;
  defaultDiId: string;
}

export interface DiPreviewTrack {
  id: string;
  name: string;
  style: string;
  url: string;
}

export interface RealCabIrPreset {
  id: string;
  name: string;
  subtitle: string;
  url: string;
}

export const TONE3000_NAM_MODELS: NamModelPreset[] = [
  {
    id: 'jcm800',
    name: 'Marshall JCM800',
    subtitle: 'Rock clássico britânico (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/jcm.nam`,
    defaultCabId: 'celestion',
    defaultDiId: 'brit',
  },
  {
    id: 'deluxe',
    name: 'Fender Deluxe Reverb',
    subtitle: 'Clean quente valvulado (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/deluxe-a2.nam`,
    defaultCabId: 'eminence',
    defaultDiId: 'mayer',
  },
  {
    id: 'ac10',
    name: 'Vox AC10',
    subtitle: 'Crunch brilhante Class A (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/ac10.nam`,
    defaultCabId: 'celestion',
    defaultDiId: 'brit',
  },
  {
    id: 'dumble',
    name: 'Dumble ODS',
    subtitle: 'Lead cremoso fusion/blues (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/dumble.nam`,
    defaultCabId: 'eminence',
    defaultDiId: 'smooth',
  },
  {
    id: 'evh5153',
    name: 'Boosted EVH 5153',
    subtitle: 'High-gain metal moderno (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/5153.nam`,
    defaultCabId: 'mesa412',
    defaultDiId: 'thrash',
  },
  {
    id: 'jc120',
    name: 'Roland JC-120',
    subtitle: 'Clean cristal estúdio (.nam)',
    url: `${NAM_LIBRARY_BASE}/models/jc.nam`,
    defaultCabId: 'eminence',
    defaultDiId: 'jazz',
  },
];

export const TONE3000_DI_PREVIEWS: DiPreviewTrack[] = [
  {
    id: 'brit',
    name: 'Brit Rock Riff',
    style: 'Crunch / Rock Clássico',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Brit - Guitar.wav')}`,
  },
  {
    id: 'mayer',
    name: 'Blues / Clean Groove',
    style: 'Clean Quente / Strat',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Mayer - Guitar.wav')}`,
  },
  {
    id: 'smooth',
    name: 'Smooth Lead Solo',
    style: 'Blues / Fusion',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Smooth - Guitar.wav')}`,
  },
  {
    id: 'thrash',
    name: 'Fast Thrash Riff',
    style: 'High-Gain / Metal',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Fast Thrash - Guitar.wav')}`,
  },
  {
    id: 'jazz',
    name: 'Jazz / Clean Chords',
    style: 'Clean Cristal',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Jazz Trot - Guitar.wav')}`,
  },
  {
    id: 'hammer',
    name: 'Hammer Lead',
    style: 'Solo Melódico',
    url: `${NAM_LIBRARY_BASE}/inputs/${encodeURIComponent('Hammer Lead - Guitar.wav')}`,
  },
];

export const TONE3000_CAB_IRS: RealCabIrPreset[] = [
  {
    id: 'mesa412',
    name: 'Mesa 4x12 OS',
    subtitle: 'Gabinete fechado encorpado (.wav)',
    url: `${NAM_LIBRARY_BASE}/irs/mesa.wav`,
  },
  {
    id: 'celestion',
    name: 'Celestion G12 Vintage',
    subtitle: 'Médios clássicos de rock (.wav)',
    url: `${NAM_LIBRARY_BASE}/irs/celestion.wav`,
  },
  {
    id: 'eminence',
    name: 'Eminence Governor',
    subtitle: 'Ataque firme e definido (.wav)',
    url: `${NAM_LIBRARY_BASE}/irs/eminence.wav`,
  },
  {
    id: 'ampeg810',
    name: 'Ampeg 8x10',
    subtitle: 'Graves profundos vintage (.wav)',
    url: `${NAM_LIBRARY_BASE}/irs/ampeg.wav`,
  },
];

export interface NamManagerState {
  activeModelId: string | null; // null = desligado, 'custom' = arquivo local
  activeModelName: string | null;
  modelStatus: 'idle' | 'loading' | 'ready' | 'error';
  activeIrId: string | null; // null = IR sintética integrada, 'custom' = arquivo local
  activeIrName: string | null;
  irStatus: 'idle' | 'loading' | 'ready' | 'error';
  errorMsg: string | null;
}

type StateListener = (state: NamManagerState) => void;

function resolveNamAssetBaseUrl(): string {
  // Works on localhost, AI Studio preview, AND GitHub Pages subpath deployments
  const base = import.meta.env.BASE_URL || '/';
  const absBase = base.startsWith('http')
    ? base
    : new URL(base.endsWith('/') ? base : `${base}/`, window.location.origin).href;
  return new URL('nam/', absBase).href;
}

class NamManager {
  private engine: NamEngine | null = null;
  private node: NamNode | null = null;
  private initPromise: Promise<NamNode | null> | null = null;
  private decodedIrCache = new Map<string, AudioBuffer>();
  private listeners = new Set<StateListener>();
  private state: NamManagerState = {
    activeModelId: null,
    activeModelName: null,
    modelStatus: 'idle',
    activeIrId: null,
    activeIrName: null,
    irStatus: 'idle',
    errorMsg: null,
  };

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): NamManagerState {
    return { ...this.state };
  }

  private updateState(patch: Partial<NamManagerState>): void {
    this.state = { ...this.state, ...patch };
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  public getNode(): NamNode | null {
    return this.node;
  }

  public isNamActive(): boolean {
    return !!this.node && this.state.modelStatus === 'ready' && this.state.activeModelId !== null;
  }

  public async ensureNamNode(ctx: AudioContext): Promise<NamNode | null> {
    if (this.node) return this.node;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        const assetBaseUrl = resolveNamAssetBaseUrl();
        this.engine = await NamEngine.attach(ctx, { assetBaseUrl });
        const node = await this.engine.createNode();
        await node.setNormalize(true);
        this.node = node;
        return node;
      } catch (err) {
        console.warn('NAM WASM unavailable:', err);
        this.updateState({
          modelStatus: 'error',
          errorMsg: 'Motor NAM indisponível neste navegador.',
        });
        return null;
      } finally {
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  private async fetchModelJsonCached(id: string, url: string): Promise<string> {
    const cacheKey = `nam_model_v1_${id}`;
    try {
      const cached = await getAudioBlob(cacheKey);
      if (cached) {
        return await cached.text();
      }
    } catch {
      // continue to network
    }
    const json = await fetchModel(url);
    void saveAudioBlob(cacheKey, new Blob([json], { type: 'application/json' })).catch(() => {});
    return json;
  }

  private async fetchIrBufferCached(ctx: AudioContext, id: string, url: string): Promise<AudioBuffer> {
    const mem = this.decodedIrCache.get(id);
    if (mem) return mem;

    const cacheKey = `nam_ir_v1_${id}`;
    try {
      const cached = await getAudioBlob(cacheKey);
      if (cached) {
        const ab = await cached.arrayBuffer();
        const decoded = await ctx.decodeAudioData(ab.slice(0));
        this.decodedIrCache.set(id, decoded);
        return decoded;
      }
    } catch {
      // continue to network
    }

    const res = await fetch(url);
    if (!res.ok) {
      // Fallback to library helper if raw request behaves unexpectedly
      const decoded = await fetchIr(ctx, url);
      this.decodedIrCache.set(id, decoded);
      return decoded;
    }
    const blob = await res.blob();
    void saveAudioBlob(cacheKey, blob).catch(() => {});
    const ab = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(ab.slice(0));
    this.decodedIrCache.set(id, decoded);
    return decoded;
  }

  public async loadPresetModel(ctx: AudioContext, id: string | null): Promise<boolean> {
    if (!id) {
      if (this.node) {
        await this.node.unloadModel().catch(() => {});
      }
      this.updateState({
        activeModelId: null,
        activeModelName: null,
        modelStatus: 'idle',
        errorMsg: null,
      });
      return true;
    }

    const preset = TONE3000_NAM_MODELS.find((m) => m.id === id);
    if (!preset) return false;

    this.updateState({
      activeModelId: id,
      activeModelName: preset.name,
      modelStatus: 'loading',
      errorMsg: null,
    });

    const node = await this.ensureNamNode(ctx);
    if (!node) return false;

    try {
      const json = await this.fetchModelJsonCached(preset.id, preset.url);
      // Full quality model (no forced slimming)
      await node.loadModel(json);
      this.updateState({
        activeModelId: id,
        activeModelName: preset.name,
        modelStatus: 'ready',
        errorMsg: null,
      });
      return true;
    } catch (err) {
      console.warn('Failed to load NAM preset:', err);
      this.updateState({
        activeModelId: null,
        activeModelName: null,
        modelStatus: 'error',
        errorMsg: 'Não foi possível carregar este modelo .nam.',
      });
      return false;
    }
  }

  public async loadCustomNamFile(ctx: AudioContext, file: File): Promise<boolean> {
    const cleanName = file.name.replace(/\.nam$/i, '');
    this.updateState({
      activeModelId: 'custom',
      activeModelName: cleanName,
      modelStatus: 'loading',
      errorMsg: null,
    });

    const node = await this.ensureNamNode(ctx);
    if (!node) return false;

    try {
      const json = await file.text();
      await node.loadModel(json);
      this.updateState({
        activeModelId: 'custom',
        activeModelName: cleanName,
        modelStatus: 'ready',
        errorMsg: null,
      });
      return true;
    } catch (err) {
      console.warn('Invalid custom .nam file:', err);
      this.updateState({
        activeModelId: null,
        activeModelName: null,
        modelStatus: 'error',
        errorMsg: 'Arquivo .nam inválido ou incompatível.',
      });
      return false;
    }
  }

  public async loadPresetIr(ctx: AudioContext, id: string | null): Promise<AudioBuffer | null> {
    if (!id) {
      this.updateState({
        activeIrId: null,
        activeIrName: null,
        irStatus: 'idle',
        errorMsg: null,
      });
      return null;
    }

    const preset = TONE3000_CAB_IRS.find((c) => c.id === id);
    if (!preset) return null;

    this.updateState({
      activeIrId: id,
      activeIrName: preset.name,
      irStatus: 'loading',
      errorMsg: null,
    });

    try {
      const buf = await this.fetchIrBufferCached(ctx, preset.id, preset.url);
      this.updateState({
        activeIrId: id,
        activeIrName: preset.name,
        irStatus: 'ready',
        errorMsg: null,
      });
      return buf;
    } catch (err) {
      console.warn('Failed to load IR preset:', err);
      this.updateState({
        activeIrId: null,
        activeIrName: null,
        irStatus: 'error',
        errorMsg: 'Não foi possível carregar esta IR .wav.',
      });
      return null;
    }
  }

  public async loadCustomIrFile(ctx: AudioContext, file: File): Promise<AudioBuffer | null> {
    const cleanName = file.name.replace(/\.(wav|flac|aif|aiff|mp3)$/i, '');
    this.updateState({
      activeIrId: 'custom',
      activeIrName: cleanName,
      irStatus: 'loading',
      errorMsg: null,
    });

    try {
      const ab = await file.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab.slice(0));
      this.updateState({
        activeIrId: 'custom',
        activeIrName: cleanName,
        irStatus: 'ready',
        errorMsg: null,
      });
      return buf;
    } catch (err) {
      console.warn('Failed to decode custom IR:', err);
      this.updateState({
        activeIrId: null,
        activeIrName: null,
        irStatus: 'error',
        errorMsg: 'Não foi possível ler este arquivo de IR.',
      });
      return null;
    }
  }
}

export const namManager = new NamManager();
