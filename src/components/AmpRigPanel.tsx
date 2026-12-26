import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Download, Mic, MicOff, Play, Square, Upload, Volume2, Zap } from 'lucide-react';
import { AmpRigSettings, CabType, PickupType, StringMaterial } from '../types/studio';
import { AMP_PRESETS, guitarEngine, mapAmpToSoundfont } from '../lib/guitarAudioEngine';
import {
  SOUNDFONT_BANKS,
  SOUNDFONT_LABELS,
  SoundfontBank,
  soundfontManager,
  SoundfontStatusMap,
} from '../lib/soundfontLoader';
import {
  NamManagerState,
  TONE3000_CAB_IRS,
  TONE3000_DI_PREVIEWS,
  TONE3000_NAM_MODELS,
  namManager,
} from '../lib/namManager';
import { ToneScope } from './ToneScope';

interface AmpRigPanelProps {
  rig: AmpRigSettings;
  onChange: (next: AmpRigSettings) => void;
  compact?: boolean;
  useRealSoundfonts?: boolean;
  onToggleSoundfonts?: (real: boolean) => void;
  sevenString?: boolean;
  onToggleSevenString?: (enabled: boolean) => void;
}

const SliderKnob: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min = 0, max = 100, unit = '', onChange }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="font-mono-tab font-medium text-[var(--text-primary)]">
        {value}{unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="studio-slider w-full"
    />
  </div>
);

export const AmpRigPanel: React.FC<AmpRigPanelProps> = ({
  rig,
  onChange,
  compact = false,
  useRealSoundfonts: useRealProp,
  onToggleSoundfonts,
  sevenString: sevenProp,
  onToggleSevenString,
}) => {
  const [useSfLocal, setUseSfLocal] = useState<boolean>(() => guitarEngine.getUseRealSoundfonts());
  const [sevenLocal, setSevenLocal] = useState<boolean>(() => guitarEngine.isSevenString());
  const useSf = useRealProp ?? useSfLocal;
  const sevenOn = sevenProp ?? sevenLocal;
  const [sfStatus, setSfStatus] = useState<SoundfontStatusMap>(() => soundfontManager.getStatus());
  const [sfBank, setSfBank] = useState<SoundfontBank>(() => soundfontManager.getBank());
  const [namState, setNamState] = useState<NamManagerState>(() => namManager.getState());
  const [selectedDiId, setSelectedDiId] = useState<string>('brit');
  const [playingDiId, setPlayingDiId] = useState<string | null>(null);
  const [loadingDi, setLoadingDi] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [liveInputOn, setLiveInputOn] = useState<boolean>(() => guitarEngine.isLiveInputActive());
  const [liveInputMsg, setLiveInputMsg] = useState<string | null>(null);
  const namInputRef = useRef<HTMLInputElement | null>(null);
  const irInputRef = useRef<HTMLInputElement | null>(null);

  const toggleLiveInput = async () => {
    setLiveInputMsg(null);
    if (liveInputOn) {
      guitarEngine.stopLiveInput();
      setLiveInputOn(false);
      return;
    }
    const res = await guitarEngine.startLiveInput();
    if (res.ok) {
      setLiveInputOn(true);
      setLiveInputMsg('Entrada ao vivo ativa (cabo P10 / interface).');
    } else {
      setLiveInputOn(false);
      setLiveInputMsg(res.error ?? 'Não foi possível ativar a entrada.');
    }
  };

  useEffect(() => {
    const unsubStatus = soundfontManager.subscribe(setSfStatus);
    const unsubBank = soundfontManager.subscribeBank(setSfBank);
    const unsubNam = namManager.subscribe(setNamState);
    const unsubDi = guitarEngine.subscribeDiDemo(setPlayingDiId);
    return () => {
      unsubStatus();
      unsubBank();
      unsubNam();
      unsubDi();
    };
  }, []);

  const activeSf = mapAmpToSoundfont(rig.ampModel);
  const activeSfState = sfStatus[activeSf];
  const readyCount = Object.values(sfStatus).filter((s) => s === 'ready').length;

  const update = (patch: Partial<AmpRigSettings>) => {
    const next = { ...rig, ...patch };
    onChange(next);
    guitarEngine.applyRigSettings(next, true);
  };

  const applyPreset = async (id: string) => {
    const preset = AMP_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const next = { ...rig, ...preset.settings };
    onChange(next);
    guitarEngine.unlockAutoNamForPreset();
    await guitarEngine.prepareRigAndSoundfont(next);
    guitarEngine.applyRigSettings(next, true);
    guitarEngine.playChord([40, 47, 52, 56], true, 1.4, 0.85);
  };

  const testRiff = async () => {
    await guitarEngine.prepareRigAndSoundfont(rig, { includeMuted: true });
    guitarEngine.applyRigSettings(rig, true);
    guitarEngine.playGuitarNote(40, { durationSec: 0.45, technique: 'palm' });
    guitarEngine.playGuitarNote(40, { durationSec: 0.45, startTimeOffset: 0.16, technique: 'palm' });
    guitarEngine.playChord([43, 50, 55], true, 0.7, 0.85);
    setTimeout(() => guitarEngine.playChord([45, 52, 57], true, 1.1, 0.88), 380);
  };

  const toggleEngine = (real: boolean) => {
    setUseSfLocal(real);
    guitarEngine.setUseRealSoundfonts(real);
    onToggleSoundfonts?.(real);
    void guitarEngine.prepareRigAndSoundfont(rig);
  };

  const toggleSeven = async () => {
    const next = !sevenOn;
    setSevenLocal(next);
    guitarEngine.setSevenString(next);
    onToggleSevenString?.(next);
    await guitarEngine.prepareRigAndSoundfont(rig);
    guitarEngine.applyRigSettings(rig, true);
    guitarEngine.playChord(next ? [35, 42, 47] : [45, 52, 57, 61, 64], true, 1.5, 0.88);
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    try {
      await guitarEngine.preloadAllSoundfonts();
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleBankChange = async (bank: SoundfontBank) => {
    setSfBank(bank);
    if (!useSf) {
      setUseSfLocal(true);
      guitarEngine.setUseRealSoundfonts(true);
      onToggleSoundfonts?.(true);
    }
    await guitarEngine.setSoundfontBank(bank);
  };

  const handleNamPresetChange = async (value: string) => {
    const id = value === 'off' ? null : value;
    if (id) {
      const preset = TONE3000_NAM_MODELS.find((m) => m.id === id);
      if (preset?.defaultDiId) setSelectedDiId(preset.defaultDiId);
    }
    await guitarEngine.setNamPreset(id);
  };

  const handleToggleDiDemo = async () => {
    if (playingDiId) {
      guitarEngine.stopNamDiDemo();
      return;
    }
    setLoadingDi(true);
    try {
      await guitarEngine.playNamDiDemo(selectedDiId);
    } finally {
      setLoadingDi(false);
    }
  };

  const handleIrPresetChange = async (value: string) => {
    const id = value === 'synth' ? null : value;
    await guitarEngine.setRealCabIrPreset(id);
  };

  const handleCustomNamUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await guitarEngine.loadCustomNamFile(file);
  };

  const handleCustomIrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await guitarEngine.loadCustomIrFile(file);
  };

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Amplificador & Pedais de Distorção
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Híbrido realista padrão: Samples MIDI (FluidR3_GM / FatBoy / MusyngKite) + Física de Captador + NAM (.nam) & IRs (.wav) da TONE3000
          </p>
        </div>
        <button
          type="button"
          onClick={testRiff}
          className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
        >
          <Volume2 className="h-3.5 w-3.5" />
          Testar Timbre
        </button>
      </div>

      {/* Amp Model Selector (immediately below Testar Timbre for fast switching) */}
      <div className="mt-4">
        <div className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
          Modelos de Amplificador
        </div>
        <div className={`grid gap-2 ${compact ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {AMP_PRESETS.map((preset) => {
            const active = rig.ampModel === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-2)]'
                }`}
              >
                <span className={`text-xs font-semibold ${active ? 'text-[var(--accent-fg)]' : 'text-[var(--text-primary)]'}`}>
                  {preset.name}
                </span>
                <span className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                  {preset.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SoundFont Engine Selector & Offline Download */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => toggleEngine(true)}
              className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                useSf
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={useSf ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              Híbrido Realista (Samples + NAM)
            </button>
            <button
              type="button"
              onClick={() => toggleEngine(false)}
              className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                !useSf
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={!useSf ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              Modelagem Física Pura
            </button>
          </div>
          {useSf ? (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sfBank}
                onChange={(e) => void handleBankChange(e.target.value as SoundfontBank)}
                aria-label="Banco de SoundFont"
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
              >
                {SOUNDFONT_BANKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.subtitle}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-[var(--text-secondary)]">
                {SOUNDFONT_LABELS[activeSf]} ·{' '}
                <strong className={activeSfState === 'ready' ? 'text-emerald-500' : 'text-[var(--accent-fg)]'}>
                  {activeSfState === 'ready'
                    ? 'Offline'
                    : activeSfState === 'loading'
                      ? 'Carregando...'
                      : activeSfState === 'error'
                        ? 'Fallback local'
                        : 'Sob demanda'}
                </strong>
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-[var(--text-secondary)]">
              AudioWorklet em tempo real (captador magnético + ressonância) ·{' '}
              <strong className="text-emerald-500">100% Local / GitHub</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSeven}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              sevenOn
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
            title="Ativar modo Guitarra 7 Cordas (B–E–A–D–G–B–e) com acordes, exercícios e braço exclusivos"
          >
            7 Cordas: {sevenOn ? 'Ligado' : 'Off'}
          </button>

          <button
            type="button"
            disabled={downloadingAll || readyCount === 6}
            onClick={handleDownloadAll}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-55 whitespace-nowrap shrink-0"
          >
            <Download className="h-3 w-3" />
            {readyCount === 6
              ? '6/6 Timbres Salvos Offline'
              : downloadingAll
                ? `Baixando (${readyCount}/6)...`
                : `Baixar Todos p/ Offline (${readyCount}/6)`}
          </button>
        </div>
      </div>

      {/* Interactive Signal Chain & Live Oscilloscope */}
      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_240px] items-center">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px]">
          <span className="font-mono-tab font-semibold text-[var(--text-primary)] whitespace-nowrap">
            {useSf
              ? (sevenOn ? '7 Cordas + Captador' : 'Samples + Captador')
              : (sevenOn ? '7 Cordas Física' : 'Corda Física')}
          </span>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <button
            type="button"
            onClick={() => update({ drivePedal: !rig.drivePedal })}
            className={`rounded border px-2 py-0.5 font-semibold transition-colors whitespace-nowrap ${
              rig.drivePedal
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Drive
          </button>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <span
            className={`rounded border px-2 py-0.5 font-semibold whitespace-nowrap ${
              namState.modelStatus === 'ready' && namState.activeModelId
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--accent)]/40 bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {namState.modelStatus === 'ready' && namState.activeModelName
              ? `NAM ${namState.activeModelName}`
              : 'Amp Tube'}
          </span>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <span
            className={`rounded border px-2 py-0.5 font-medium whitespace-nowrap ${
              namState.irStatus === 'ready' && namState.activeIrId
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {namState.irStatus === 'ready' && namState.activeIrName
              ? `IR ${namState.activeIrName}`
              : `IR ${rig.cab === '4x12-closed' ? '4x12' : rig.cab === '1x12-open' ? '1x12' : 'Acústica'}`}
          </span>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <button
            type="button"
            onClick={() => update({ chorusOn: !rig.chorusOn })}
            className={`rounded border px-2 py-0.5 font-semibold transition-colors whitespace-nowrap ${
              rig.chorusOn
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Chorus
          </button>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <button
            type="button"
            onClick={() => update({ delayOn: !rig.delayOn })}
            className={`rounded border px-2 py-0.5 font-semibold transition-colors whitespace-nowrap ${
              rig.delayOn
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Tape Echo
          </button>
          <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
          <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium text-[var(--text-secondary)] whitespace-nowrap">
            Reverb {rig.reverbMix}%
          </span>
        </div>
        <ToneScope height={38} />
      </div>

      {/* Pickup & Cabinet + Main EQ */}
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Tone Stack */}
        <div className="flex flex-col gap-3 rounded-lg bg-[var(--bg-canvas)] p-3.5">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">Pré-Amp & Equalizador</div>
            <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--text-muted)]">
              {namState.modelStatus === 'ready'
                ? 'Todos os controles ativos — EQ aplicado após o .nam para moldar o timbre final.'
                : 'Todos os controles atuando no amp valvulado integrado.'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SliderKnob label="Ganho" value={rig.gain} onChange={(v) => update({ gain: v })} />
            <SliderKnob label="Master" value={rig.masterVolume} unit="%" onChange={(v) => update({ masterVolume: v })} />
            <SliderKnob label="Graves" value={rig.bass} onChange={(v) => update({ bass: v })} />
            <SliderKnob label="Médios" value={rig.mid} onChange={(v) => update({ mid: v })} />
            <SliderKnob label="Agudos" value={rig.treble} onChange={(v) => update({ treble: v })} />
            <SliderKnob label="Presença" value={rig.presence} onChange={(v) => update({ presence: v })} />
          </div>
        </div>

        {/* Distortion Pedal & Guitar Pickup/Cab */}
        <div className="flex flex-col gap-3 rounded-lg bg-[var(--bg-canvas)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Pedal Overdrive & Captador</span>
            <button
              type="button"
              onClick={() => update({ drivePedal: !rig.drivePedal })}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                rig.drivePedal
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
            >
              <Zap className="h-3 w-3" />
              {rig.drivePedal ? 'Ligado' : 'Desligado'}
            </button>
          </div>
          <SliderKnob
            label="Drive do Pedal"
            value={rig.driveAmount}
            unit="%"
            onChange={(v) => update({ driveAmount: v })}
          />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-secondary)]">Captador</label>
              <select
                value={rig.pickup}
                onChange={(e) => update({ pickup: e.target.value as PickupType })}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="humbucker">Humbucker</option>
                <option value="single-coil">Single Coil</option>
                <option value="acoustic">Acústico</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-secondary)]">Caixa / Falante</label>
              <select
                value={rig.cab}
                onChange={(e) => update({ cab: e.target.value as CabType })}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="4x12-closed">4x12 Fechada</option>
                <option value="1x12-open">1x12 Aberta</option>
                <option value="direct-acoustic">Direta / Acústica</option>
              </select>
            </div>
          </div>
          <p className="text-[10.5px] leading-snug text-[var(--text-muted)]">
            Captador atua sempre antes do amp.{' '}
            {rig.ampModel === 'clean-fender' || rig.ampModel === 'acoustic-natural'
              ? 'Overdrive fica em bypass nos amps limpo/acústico. '
              : 'Overdrive empurra o ganho antes do amp. '}
            {namState.irStatus === 'ready'
              ? 'Caixa sintética substituída pela IR real (.wav).'
              : 'Caixa/Falante ativa enquanto não houver IR .wav real.'}
          </p>
        </div>

        {/* Modulation, Delay & Reverb */}
        <div className="flex flex-col gap-3 rounded-lg bg-[var(--bg-canvas)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Efeitos & Ambiência</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => update({ chorusOn: !rig.chorusOn })}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rig.chorusOn
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                }`}
              >
                Chorus
              </button>
              <button
                type="button"
                onClick={() => update({ delayOn: !rig.delayOn })}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rig.delayOn
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                }`}
              >
                Delay
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SliderKnob
              label="Delay Tempo"
              value={rig.delayTimeMs}
              min={80}
              max={850}
              unit="ms"
              onChange={(v) => update({ delayTimeMs: v })}
            />
            <SliderKnob
              label="Delay Mix"
              value={rig.delayMix}
              unit="%"
              onChange={(v) => update({ delayMix: v })}
            />
            <SliderKnob
              label="Chorus Mix"
              value={rig.chorusMix}
              unit="%"
              onChange={(v) => update({ chorusMix: v })}
            />
            <SliderKnob
              label="Reverb Sala"
              value={rig.reverbMix}
              unit="%"
              onChange={(v) => update({ reverbMix: v })}
            />
          </div>
          <p className="text-[10.5px] leading-snug text-[var(--text-muted)]">
            Sempre ativos após o amp e a caixa, tanto com capturas NAM quanto no amp integrado.
          </p>
        </div>
      </div>

      {/* Physical String Modeling, Realistic DI, Input Trim, Noise Gate & Live P10 Input */}
      <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Cordas, Realismo Físico (DI) &amp; Noise Gate
            </div>
            <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
              Simulação em tempo real no navegador (cavalete ↔ braço, corpo acústico e palhetada alternada) alimentando o NAM + IR.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => update({ noiseGateOn: !rig.noiseGateOn })}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                rig.noiseGateOn
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
            >
              Gate {rig.noiseGateOn ? 'Ligado' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => void toggleLiveInput()}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                liveInputOn
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {liveInputOn ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
              {liveInputOn ? 'Parar P10' : 'Entrada P10 ao Vivo'}
            </button>
          </div>
        </div>
        {liveInputMsg && (
          <p className="mt-2 text-[11px] text-[var(--accent-fg)]">{liveInputMsg}</p>
        )}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] text-[var(--text-secondary)]">Material da Corda</label>
            <select
              value={rig.stringMaterial ?? (rig.ampModel === 'acoustic-natural' ? 'bronze' : 'nickel')}
              onChange={(e) => update({ stringMaterial: e.target.value as StringMaterial })}
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="nickel">Níquel (Guitarra Elétrica)</option>
              <option value="bronze">Bronze (Violão Aço)</option>
              <option value="nylon">Nylon (Violão Clássico)</option>
            </select>
          </div>
          <SliderKnob
            label="Idade da Corda"
            value={rig.stringAge ?? 20}
            unit="%"
            onChange={(v) => update({ stringAge: v })}
          />
          <SliderKnob
            label="Palheta (Ponte ↔ Braço)"
            value={rig.pickPosition ?? 35}
            unit="%"
            onChange={(v) => update({ pickPosition: v })}
          />
          <SliderKnob
            label="Humanização DI"
            value={rig.humanizeAmount ?? 35}
            unit="%"
            onChange={(v) => update({ humanizeAmount: v })}
          />
          <SliderKnob
            label="Trim Entrada NAM"
            value={rig.inputTrimDb ?? 0}
            min={-12}
            max={12}
            unit=" dB"
            onChange={(v) => update({ inputTrimDb: v })}
          />
          <SliderKnob
            label="Limite Noise Gate"
            value={rig.noiseGateThreshold ?? 25}
            unit="%"
            onChange={(v) => update({ noiseGateThreshold: v })}
          />
        </div>
      </div>

      {/* TONE3000 Neural Amp Modeler (NAM WASM) & Real Cabinet IRs */}
      <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Cpu className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
            TONE3000 · Amplificadores NAM (WASM) & Gabinetes IR Reais
          </div>
          <a
            href="https://www.tone3000.com/"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-medium text-[var(--accent-fg)] hover:underline whitespace-nowrap"
          >
            Baixar mais capturas em tone3000.com ↗
          </a>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--text-secondary)]">Captura de Amp (.nam)</span>
              <span className="font-medium text-[var(--accent-fg)]">
                {namState.modelStatus === 'loading'
                  ? 'Carregando...'
                  : namState.modelStatus === 'ready'
                    ? 'Ativo (Padrão)'
                    : 'Auto / Integrado'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={namState.activeModelId ?? 'off'}
                onChange={(e) => void handleNamPresetChange(e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="off">Desligado (Usar Amp Tube Integrado)</option>
                {TONE3000_NAM_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.subtitle}
                  </option>
                ))}
                {namState.activeModelId === 'custom' && namState.activeModelName && (
                  <option value="custom">Local: {namState.activeModelName}</option>
                )}
              </select>
              <button
                type="button"
                onClick={() => namInputRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
                title="Abrir arquivo .nam do computador"
              >
                <Upload className="h-3 w-3" />
                .nam
              </button>
              <input
                ref={namInputRef}
                type="file"
                accept=".nam,.json"
                onChange={handleCustomNamUpload}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--text-secondary)]">Gabinete / IR Real (.wav)</span>
              <span className="font-medium text-[var(--accent-fg)]">
                {namState.irStatus === 'loading'
                  ? 'Carregando...'
                  : namState.irStatus === 'ready'
                    ? 'IR Real Ativa'
                    : 'IR Sintética'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={namState.activeIrId ?? 'synth'}
                onChange={(e) => void handleIrPresetChange(e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="synth">Integrada (acompanha Caixa / Falante)</option>
                {TONE3000_CAB_IRS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.subtitle}
                  </option>
                ))}
                {namState.activeIrId === 'custom' && namState.activeIrName && (
                  <option value="custom">Local: {namState.activeIrName}</option>
                )}
              </select>
              <button
                type="button"
                onClick={() => irInputRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
                title="Abrir arquivo Impulse Response (.wav) do computador"
              >
                <Upload className="h-3 w-3" />
                .wav
              </button>
              <input
                ref={irInputRef}
                type="file"
                accept=".wav,.flac,.aif,.aiff,.mp3"
                onChange={handleCustomIrUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Real Studio DI Audition (exact same DI -> NAM -> IR chain as TONE3000) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap">
              Ouvir Guitarra Real (DI → NAM → IR):
            </span>
            <select
              value={selectedDiId}
              onChange={(e) => setSelectedDiId(e.target.value)}
              aria-label="Faixa DI de referência"
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-primary)]"
            >
              {TONE3000_DI_PREVIEWS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.style}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={loadingDi}
            onClick={() => void handleToggleDiDemo()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
            style={
              playingDiId
                ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }
                : { borderColor: 'var(--border-hairline)', backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
            }
          >
            {playingDiId ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {loadingDi ? 'Carregando DI...' : playingDiId ? 'Parar Demo DI' : 'Ouvir Demo DI'}
          </button>
          <p className="w-full text-[11px] text-[var(--text-muted)]">
            Áudio de referência gravado com guitarra real para testar o amp <span className="font-mono-tab">.NAM</span> e o gabinete <span className="font-mono-tab">.WAV</span> (diferente dos samples MIDI tocados nas tablaturas e licks).
          </p>
        </div>

        {namState.errorMsg && (
          <p className="mt-2 text-[11px] text-amber-400">{namState.errorMsg}</p>
        )}
      </div>
    </div>
  );
};
