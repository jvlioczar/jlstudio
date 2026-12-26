import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Save, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';
import {
  cloneDrumPattern,
  DRUM_GENRES,
  DRUM_GROOVES,
  DRUM_VOICES,
  DrumGenre,
  DrumPatternMatrix,
  DrumVoice,
  exportDrumGrooveToMidi,
} from '../data/drumGrooves';
import { drumEngine } from '../lib/drumAudioEngine';

interface DrumMachinePanelProps {
  bpm: number;
  onChangeBpm: (bpm: number) => void;
  onTapTempo: () => void;
  onLogPractice?: (minutes: number, category: 'tools', bpm?: number) => void;
  /** External signal to stop playback (e.g. when switching back to classic metronome) */
  active: boolean;
}

export const DrumMachinePanel: React.FC<DrumMachinePanelProps> = ({
  bpm,
  onChangeBpm,
  onTapTempo,
  onLogPractice,
  active,
}) => {
  const [genreFilter, setGenreFilter] = useState<'Todos' | DrumGenre>('Todos');
  const [grooveId, setGrooveId] = useState<string>(DRUM_GROOVES[0].id);
  const [customPattern, setCustomPattern] = useState<DrumPatternMatrix>(() =>
    cloneDrumPattern(DRUM_GROOVES[0].pattern)
  );
  const [volume, setVolume] = useState(85);
  const [swingOverride, setSwingOverride] = useState<number>(DRUM_GROOVES[0].swing);
  const [mutedVoices, setMutedVoices] = useState<Partial<Record<DrumVoice, boolean>>>({});
  const [savedGrooves, setSavedGrooves] = useState<Array<{ id: string; name: string; bpm: number; swing: number; pattern: DrumPatternMatrix }>>(() => {
    try {
      const raw = localStorage.getItem('jl_custom_drum_grooves_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [humanize, setHumanize] = useState(true);
  const [autoFill, setAutoFill] = useState(true);
  const [queueFill, setQueueFill] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [currentBar, setCurrentBar] = useState(1);
  const [inFillBar, setInFillBar] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const barRef = useRef(0);
  const queueFillRef = useRef(false);

  const filteredGrooves = useMemo(
    () =>
      genreFilter === 'Todos'
        ? DRUM_GROOVES
        : DRUM_GROOVES.filter((g) => g.genre === genreFilter),
    [genreFilter]
  );

  const activeGroove = useMemo(
    () => DRUM_GROOVES.find((g) => g.id === grooveId) ?? DRUM_GROOVES[0],
    [grooveId]
  );

  const stateRef = useRef({
    bpm,
    volume,
    swingOverride,
    mutedVoices,
    humanize,
    autoFill,
    groove: activeGroove,
    pattern: customPattern,
  });

  useEffect(() => {
    stateRef.current = {
      bpm,
      volume,
      swingOverride,
      mutedVoices,
      humanize,
      autoFill,
      groove: activeGroove,
      pattern: customPattern,
    };
  }, [bpm, volume, swingOverride, mutedVoices, humanize, autoFill, activeGroove, customPattern]);

  useEffect(() => {
    queueFillRef.current = queueFill;
  }, [queueFill]);

  // Stop when switching away from drums tab
  useEffect(() => {
    if (!active && isPlaying) {
      setIsPlaying(false);
    }
  }, [active, isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setCurrentStep(-1);
      setInFillBar(false);
      if (startTimeRef.current !== null && onLogPractice) {
        const mins = (Date.now() - startTimeRef.current) / 60000;
        if (mins >= 0.5) onLogPractice(Math.round(mins * 10) / 10, 'tools', bpm);
        startTimeRef.current = null;
      }
      return;
    }

    startTimeRef.current = Date.now();
    stepRef.current = 0;
    barRef.current = 0;

    const tick = () => {
      const s = stateRef.current;
      const step = stepRef.current;
      const bar = barRef.current;
      const isFill =
        queueFillRef.current || (s.autoFill && bar % 4 === 3);

      const baseMat = isFill ? s.groove.fill : s.pattern;
      const mat = cloneDrumPattern(baseMat);
      for (const v of DRUM_VOICES) {
        if (s.mutedVoices[v.id]) mat[v.id].fill(0);
      }
      const sixteenthMs = 60000 / Math.max(30, s.bpm) / 4;
      const swingFactor = s.swingOverride;
      const delayFactor =
        swingFactor > 0
          ? step % 2 === 0
            ? 1 + swingFactor
            : Math.max(0.45, 1 - swingFactor)
          : 1;

      drumEngine.playStep(mat, step, {
        volume: s.volume / 100,
        humanize: s.humanize ? 0.45 : 0,
      });

      setCurrentStep(step);
      setCurrentBar((bar % 4) + 1);
      setInFillBar(isFill);

      const nextStep = (step + 1) % 16;
      if (nextStep === 0) {
        barRef.current = bar + 1;
        if (queueFillRef.current) {
          queueFillRef.current = false;
          setQueueFill(false);
        }
      }
      stepRef.current = nextStep;
      timerRef.current = window.setTimeout(tick, sixteenthMs * delayFactor);
    };

    tick();

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  const selectGroove = (id: string) => {
    const g = DRUM_GROOVES.find((item) => item.id === id);
    if (!g) return;
    setGrooveId(g.id);
    setCustomPattern(cloneDrumPattern(g.pattern));
    setSwingOverride(g.swing);
    onChangeBpm(g.recommendedBpm);
  };

  const handleSaveCustomGroove = () => {
    const entry = {
      id: `custom-${Date.now()}`,
      name: `${activeGroove.name} (${bpm} BPM)`,
      bpm,
      swing: swingOverride,
      pattern: cloneDrumPattern(customPattern),
    };
    const next = [entry, ...savedGrooves].slice(0, 12);
    setSavedGrooves(next);
    try {
      localStorage.setItem('jl_custom_drum_grooves_v1', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleDeleteCustomGroove = (id: string) => {
    const next = savedGrooves.filter((g) => g.id !== id);
    setSavedGrooves(next);
    try {
      localStorage.setItem('jl_custom_drum_grooves_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleCell = (voice: DrumVoice, step: number) => {
    setCustomPattern((prev) => {
      const next = cloneDrumPattern(prev);
      const cur = next[voice][step];
      // Cycle: off -> normal -> accent/open (for hihat/snare) -> ghost (for snare) -> off
      if (cur <= 0) {
        next[voice][step] = voice === 'hihat' ? 0.78 : 0.88;
      } else if (voice === 'snare' && cur >= 0.7) {
        next[voice][step] = 0.34; // ghost note
      } else if (voice === 'hihat' && cur < 0.9) {
        next[voice][step] = 0.94; // open hi-hat
      } else {
        next[voice][step] = 0;
      }
      return next;
    });
  };

  const handleExportMidi = () => {
    const blob = exportDrumGrooveToMidi(activeGroove, customPattern, bpm, 4, autoFill);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeGroove.id}-${bpm}bpm.mid`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const displayMatrix = inFillBar && isPlaying ? activeGroove.fill : customPattern;

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* Genre filter row */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DRUM_GENRES.map((genre) => {
          const selected = genreFilter === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => setGenreFilter(genre)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Groove picker + BPM controls */}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="min-w-0">
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Levada de Bateria
          </label>
          <select
            value={grooveId}
            onChange={(e) => selectGroove(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            {filteredGrooves.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} · {g.genre} ({g.recommendedBpm} BPM)
                {g.drummerStyle ? ` — ${g.drummerStyle}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeBpm(Math.max(30, bpm - 2))}
            className="h-9 w-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
            aria-label="Diminuir BPM"
          >
            -
          </button>
          <div className="min-w-[4.25rem] text-center">
            <div className="font-mono-tab text-lg font-bold leading-none text-[var(--text-primary)]">
              {bpm}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">BPM</div>
          </div>
          <button
            type="button"
            onClick={() => onChangeBpm(Math.min(240, bpm + 2))}
            className="h-9 w-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
            aria-label="Aumentar BPM"
          >
            +
          </button>
          <button
            type="button"
            onClick={onTapTempo}
            className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap"
          >
            Tap
          </button>
        </div>
      </div>

      {/* Groove summary */}
      <div className="rounded-lg bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
        <span className="font-semibold text-[var(--text-primary)]">{activeGroove.name}</span>
        {activeGroove.drummerStyle && (
          <>
            {' '}
            · estilo <strong className="text-[var(--accent-fg)]">{activeGroove.drummerStyle}</strong>
          </>
        )}
        {' — '}
        {activeGroove.description}
      </div>

      {/* BPM slider + volume + Swing slider */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Andamento</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{bpm} BPM</span>
          </div>
          <input
            type="range"
            min={30}
            max={240}
            value={bpm}
            onChange={(e) => onChangeBpm(Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Volume2 className="h-3 w-3" /> Volume
            </span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{volume}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Swing / Shuffle</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{Math.round(swingOverride * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={45}
            value={Math.round(swingOverride * 100)}
            onChange={(e) => setSwingOverride(Number(e.target.value) / 100)}
            className="studio-slider w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setHumanize((v) => !v)}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            humanize
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
          }`}
          title="Adiciona microvariações de tempo e dinâmica como um baterista real"
        >
          Humanização {humanize ? 'Natural' : 'Cravada'}
        </button>
        <button
          type="button"
          onClick={() => setAutoFill((v) => !v)}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            autoFill
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
          }`}
        >
          Virada no Compasso 4: {autoFill ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setQueueFill(true)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            queueFill || inFillBar
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Virada Agora
        </button>
        {isPlaying && (
          <span className="ml-auto font-mono-tab text-[11px] font-semibold text-[var(--text-secondary)]">
            Compasso {currentBar}/4 {inFillBar ? '· VIRADA' : ''}
          </span>
        )}
      </div>

      {/* 16-Step Drum Grid (horizontally scrollable on narrow mobile screens) */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
        <div className="min-w-[520px] flex flex-col gap-1.5">
          {/* Step header numbers */}
          <div className="grid grid-cols-[68px_repeat(16,minmax(0,1fr))] items-center gap-1 text-center font-mono-tab text-[10px] text-[var(--text-muted)]">
            <span className="text-left text-[10px]">Peça</span>
            {Array.from({ length: 16 }, (_, s) => {
              const isBeat = s % 4 === 0;
              const isCurrent = isPlaying && currentStep === s;
              return (
                <span
                  key={s}
                  className={
                    isCurrent
                      ? 'font-bold text-[var(--accent-fg)]'
                      : isBeat
                        ? 'font-semibold text-[var(--text-primary)]'
                        : 'opacity-50'
                  }
                >
                  {isBeat ? s / 4 + 1 : '·'}
                </span>
              );
            })}
          </div>

          {DRUM_VOICES.map((voice) => (
            <div
              key={voice.id}
              className="grid grid-cols-[68px_repeat(16,minmax(0,1fr))] items-center gap-1"
            >
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setMutedVoices((prev) => ({ ...prev, [voice.id]: !prev[voice.id] }))
                  }
                  className={`shrink-0 rounded p-0.5 ${
                    mutedVoices[voice.id]
                      ? 'text-red-500'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                  title={mutedVoices[voice.id] ? `Reativar ${voice.label}` : `Silenciar ${voice.label}`}
                >
                  {mutedVoices[voice.id] ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => drumEngine.playHit(voice.id, 0.88, { volume: volume / 100, humanize: 0 })}
                  className={`flex items-center gap-1 rounded px-0.5 py-0.5 text-left text-[10px] font-medium hover:bg-[var(--bg-surface-2)] truncate ${
                    mutedVoices[voice.id] ? 'opacity-40 line-through' : 'text-[var(--text-primary)]'
                  }`}
                  title={`Ouvir ${voice.label}`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: voice.color }}
                  />
                  <span className="truncate">{voice.label}</span>
                </button>
              </div>

              {displayMatrix[voice.id].map((vel, s) => {
                const on = vel > 0;
                const isGhost = on && voice.id === 'snare' && vel < 0.45;
                const isOpen = on && voice.id === 'hihat' && vel >= 0.9;
                const isCurrent = isPlaying && currentStep === s;
                const beatBorder = s % 4 === 0 && s !== 0 ? 'ml-0.5' : '';
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleCell(voice.id, s)}
                    aria-label={`${voice.label} passo ${s + 1}`}
                    title={
                      isGhost
                        ? `${voice.label} — Nota fantasma (clique para limpar)`
                        : isOpen
                          ? `${voice.label} — Chimbal aberto (clique para limpar)`
                          : `${voice.label} — passo ${s + 1}`
                    }
                    className={`h-6 rounded border transition-transform ${beatBorder} ${
                      isCurrent ? 'scale-105 ring-1 ring-[var(--text-primary)]' : ''
                    } ${on ? 'border-transparent' : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 hover:bg-[var(--bg-surface-2)]'}`}
                    style={
                      on
                        ? {
                            backgroundColor: voice.color,
                            opacity: isGhost ? 0.42 : isOpen ? 1 : Math.max(0.65, vel),
                            boxShadow: isOpen ? `inset 0 0 0 1.5px #ffffff` : undefined,
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Saved custom grooves */}
      {savedGrooves.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-[var(--text-muted)]">Salvas:</span>
          {savedGrooves.map((sg) => (
            <div key={sg.id} className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setCustomPattern(cloneDrumPattern(sg.pattern));
                  setSwingOverride(sg.swing);
                  onChangeBpm(sg.bpm);
                }}
                className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-fg)]"
              >
                {sg.name}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCustomGroove(sg.id)}
                className="text-[var(--text-muted)] hover:text-red-500"
                title="Remover levada salva"
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Bottom utility row + Play button */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
        <span>Clique nas casas para editar (caixa: normal / fantasma · chimbal: fechado / aberto)</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleSaveCustomGroove}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
            title="Salvar esta levada personalizada offline"
          >
            <Save className="h-3 w-3" /> Salvar Levada
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomPattern(cloneDrumPattern(activeGroove.pattern));
              setSwingOverride(activeGroove.swing);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
          >
            <RotateCcw className="h-3 w-3" /> Resetar
          </button>
          <button
            type="button"
            onClick={handleExportMidi}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
            title="Baixar arquivo MIDI padrão (Canal 10 / EZDrummer 3) com 4 compassos"
          >
            <Download className="h-3 w-3" /> Baixar .mid
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsPlaying((v) => !v)}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {isPlaying ? 'Parar Bateria' : 'Tocar Bateria'}
      </button>
    </div>
  );
};
