import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Pause, Play, Volume2 } from 'lucide-react';
import { guitarEngine } from '../lib/guitarAudioEngine';
import { NOTE_NAMES, TUNING_PRESETS } from '../data/guitarLibrary';
import { DrumMachinePanel } from './DrumMachinePanel';
import { AudioLooperPanel, BassDrumJamPanel } from './JamLooperPanel';

interface ToolsViewProps {
  metronomeSound: 'wood' | 'digital' | 'rimshot' | 'cowbell';
  onChangeMetronomeSound: (s: 'wood' | 'digital' | 'rimshot' | 'cowbell') => void;
  a4Freq: number;
  onChangeA4: (hz: number) => void;
  tunerPresetId: string;
  onChangeTunerPreset: (id: string) => void;
  onLogPractice: (minutes: number, category: 'tools', bpm?: number) => void;
}

const TIME_SIGNATURES = [
  { id: '2/4', beats: 2 },
  { id: '3/4', beats: 3 },
  { id: '4/4', beats: 4 },
  { id: '5/4', beats: 5 },
  { id: '6/8', beats: 6 },
  { id: '7/8', beats: 7 },
  { id: '12/8', beats: 12 },
];

/**
 * High-precision autocorrelation pitch detector with parabolic interpolation.
 */
function autoCorrelate(buffer: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.008) return -1;

  // Trim low-energy edges
  let r1 = 0;
  let r2 = buffer.length - 1;
  const thres = 0.2;
  for (let i = 0; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[buffer.length - i]) < thres) {
      r2 = buffer.length - i;
      break;
    }
  }
  const trimmed = buffer.slice(r1, r2);
  const size = trimmed.length;
  if (size < 64) return -1;

  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size - i; j++) {
      sum += trimmed[j] * trimmed[j + i];
    }
    c[i] = sum;
  }

  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++;

  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxVal) {
      maxVal = c[i];
      maxPos = i;
    }
  }
  if (maxPos <= 0 || maxPos >= size - 1) return -1;

  const x1 = c[maxPos - 1];
  const x2 = c[maxPos];
  const x3 = c[maxPos + 1];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  const shift = a !== 0 ? -b / (2 * a) : 0;
  const period = maxPos + shift;
  const freq = sampleRate / period;
  if (freq < 55 || freq > 1100) return -1;
  return freq;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  metronomeSound,
  onChangeMetronomeSound,
  a4Freq,
  onChangeA4,
  tunerPresetId,
  onChangeTunerPreset,
  onLogPractice,
}) => {
  /* --- Metronome / Drums state --- */
  const [rhythmMode, setRhythmMode] = useState<'drums' | 'metronome' | 'jam' | 'looper'>('drums');
  const [bpm, setBpm] = useState(112);
  const [timeSig, setTimeSig] = useState('4/4');
  const [subdivision, setSubdivision] = useState(1); // 1, 2, 3, 4
  const [accentPattern, setAccentPattern] = useState<boolean[]>([true, false, false, false]);
  const [isMetRunning, setIsMetRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const tapTimesRef = useRef<number[]>([]);
  const metTimerRef = useRef<number | null>(null);
  const metStartRef = useRef<number | null>(null);

  const beatsCount = TIME_SIGNATURES.find((t) => t.id === timeSig)?.beats ?? 4;

  useEffect(() => {
    setAccentPattern((prev) => {
      const next = Array.from({ length: beatsCount }, (_, i) => (i === 0 ? true : prev[i] ?? false));
      return next;
    });
  }, [beatsCount]);

  const metStateRef = useRef({ bpm, beatsCount, subdivision, accentPattern, metronomeSound });
  useEffect(() => {
    metStateRef.current = { bpm, beatsCount, subdivision, accentPattern, metronomeSound };
  }, [bpm, beatsCount, subdivision, accentPattern, metronomeSound]);

  useEffect(() => {
    if (!isMetRunning) {
      if (metTimerRef.current !== null) {
        window.clearTimeout(metTimerRef.current);
        metTimerRef.current = null;
      }
      setActiveBeat(-1);
      if (metStartRef.current !== null) {
        const mins = (Date.now() - metStartRef.current) / 60000;
        if (mins >= 0.5) onLogPractice(Math.round(mins * 10) / 10, 'tools', bpm);
        metStartRef.current = null;
      }
      return;
    }

    metStartRef.current = Date.now();
    let step = 0;

    const tick = () => {
      const s = metStateRef.current;
      const totalSteps = s.beatsCount * s.subdivision;
      const currentBeat = Math.floor(step / s.subdivision);
      const isSub = step % s.subdivision !== 0;
      const isAccent = !isSub && Boolean(s.accentPattern[currentBeat]);

      guitarEngine.playMetronomeClick(isAccent, isSub, s.metronomeSound);
      if (!isSub) setActiveBeat(currentBeat);

      step = (step + 1) % totalSteps;
      const stepMs = (60000 / Math.max(30, s.bpm)) / s.subdivision;
      metTimerRef.current = window.setTimeout(tick, stepMs);
    };
    tick();

    return () => {
      if (metTimerRef.current !== null) window.clearTimeout(metTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMetRunning]);

  const handleTapTempo = () => {
    const now = Date.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent.slice(-5);
    if (recent.length >= 2) {
      const diffs = [];
      for (let i = 1; i < recent.length; i++) diffs.push(recent[i] - recent[i - 1]);
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      setBpm(Math.max(30, Math.min(300, Math.round(60000 / avg))));
    }
  };

  /* --- High-Precision Chromatic Tuner state --- */
  const [tunerActive, setTunerActive] = useState(false);
  const [tunerError, setTunerError] = useState<string | null>(null);
  const [detectedFreq, setDetectedFreq] = useState<number | null>(null);
  const [detectedNote, setDetectedNote] = useState<string>('—');
  const [detectedOctave, setDetectedOctave] = useState<string>('');
  const [cents, setCents] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedCentsRef = useRef<number>(0);

  const preset = TUNING_PRESETS.find((p) => p.id === tunerPresetId) ?? TUNING_PRESETS[0];

  const stopTuner = () => {
    setTunerActive(false);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setDetectedFreq(null);
  };

  const startTuner = async () => {
    setTunerError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
        },
      });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);

      audioCtxRef.current = ctx;
      streamRef.current = stream;
      setTunerActive(true);

      const buf = new Float32Array(analyser.fftSize);
      const detect = () => {
        analyser.getFloatTimeDomainData(buf);
        const freq = autoCorrelate(buf, ctx.sampleRate);
        if (freq > 0) {
          const midiFloat = 69 + 12 * Math.log2(freq / a4Freq);
          const midiRound = Math.round(midiFloat);
          const rawCents = (midiFloat - midiRound) * 100;
          smoothedCentsRef.current = smoothedCentsRef.current * 0.72 + rawCents * 0.28;
          const noteIdx = ((midiRound % 12) + 12) % 12;
          const oct = Math.floor(midiRound / 12) - 1;

          setDetectedFreq(freq);
          setDetectedNote(NOTE_NAMES[noteIdx]);
          setDetectedOctave(String(oct));
          setCents(Math.round(smoothedCentsRef.current));
        }
        rafRef.current = requestAnimationFrame(detect);
      };
      detect();
    } catch {
      setTunerError('Permissão de microfone negada ou indisponível. Você também pode clicar nas cordas abaixo para afinar de ouvido.');
    }
  };

  useEffect(() => {
    return () => {
      stopTuner();
    };
  }, []);

  const isInTune = detectedFreq !== null && Math.abs(cents) <= 4;
  const tuneStatus =
    detectedFreq === null
      ? 'Toque uma corda'
      : isInTune
        ? 'AFINADO'
        : cents < 0
          ? 'ABAIXO — Aperte a tarraxa'
          : 'ACIMA — Solte a tarraxa';

  const needlePct = Math.max(0, Math.min(100, 50 + cents));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* PRECISION METRONOME & DRUM GROOVE MACHINE */}
      <section className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {rhythmMode === 'drums'
                  ? 'Bateria & Sequenciador'
                  : rhythmMode === 'jam'
                    ? 'Jam Track (Baixo + Bateria)'
                    : rhythmMode === 'looper'
                      ? 'Looper de Áudio Real'
                      : 'Metrônomo de Estúdio'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {rhythmMode === 'drums'
                  ? 'Levadas realistas, swing, mixer por peça, grooves salvos e MIDI'
                  : rhythmMode === 'jam'
                    ? 'Progressões com linha de baixo e bateria sincronizados para solar'
                    : rhythmMode === 'looper'
                      ? 'Grave sua base real pelo microfone/interface e toque por cima'
                      : 'Subdivisões, acentuação personalizada e Tap Tempo'}
              </p>
            </div>
            <div className="flex flex-wrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              {(
                [
                  { id: 'drums', label: 'Bateria' },
                  { id: 'metronome', label: 'Metrônomo' },
                  { id: 'jam', label: 'Jam Baixo' },
                  { id: 'looper', label: 'Looper' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.id !== 'metronome') setIsMetRunning(false);
                    setRhythmMode(tab.id);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    rhythmMode === tab.id
                      ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {rhythmMode === 'drums' ? (
            <DrumMachinePanel
              bpm={bpm}
              onChangeBpm={setBpm}
              onTapTempo={handleTapTempo}
              onLogPractice={onLogPractice}
              active={rhythmMode === 'drums'}
            />
          ) : rhythmMode === 'jam' ? (
            <BassDrumJamPanel active={rhythmMode === 'jam'} onLogPractice={onLogPractice} />
          ) : rhythmMode === 'looper' ? (
            <AudioLooperPanel />
          ) : (
            <>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleTapTempo}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
                >
                  Tap Tempo
                </button>
              </div>

              {/* Big BPM Display */}
              <div className="mt-4 flex flex-col items-center">
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => setBpm((v) => Math.max(30, v - 1))}
                    className="h-10 w-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-lg font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                  >
                    -
                  </button>
                  <div className="text-center">
                    <div className="font-mono-tab text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                      {bpm}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">BPM</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBpm((v) => Math.min(300, v + 1))}
                    className="h-10 w-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-lg font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                  >
                    +
                  </button>
                </div>
                <input
                  type="range"
                  min={30}
                  max={300}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="studio-slider mt-5 w-full max-w-sm"
                />
              </div>

              {/* Beat Accent Blocks */}
              <div className="mt-6">
                <div className="mb-2 text-center text-xs text-[var(--text-secondary)]">
                  Clique nos tempos para alternar acentuação
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {Array.from({ length: beatsCount }, (_, idx) => {
                    const isCurrent = isMetRunning && activeBeat === idx;
                    const accented = accentPattern[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAccentPattern((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                        }
                        className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg border font-mono-tab transition-transform duration-75 ${
                          isCurrent
                            ? 'scale-105 border-[var(--accent)] text-[var(--accent-text)] shadow-md'
                            : accented
                              ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                        }`}
                        style={isCurrent ? { backgroundColor: 'var(--accent)' } : undefined}
                      >
                        <span className="text-sm font-bold">{idx + 1}</span>
                        <span className="text-[9px]">{accented ? 'Forte' : 'Normal'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Controls Grid */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Compasso</label>
                  <select
                    value={timeSig}
                    onChange={(e) => setTimeSig(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {TIME_SIGNATURES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Subdivisão</label>
                  <select
                    value={subdivision}
                    onChange={(e) => setSubdivision(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value={1}>Semínima (1x)</option>
                    <option value={2}>Colcheia (2x)</option>
                    <option value={3}>Tercina (3x)</option>
                    <option value={4}>Semicolcheia (4x)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Timbre</label>
                  <select
                    value={metronomeSound}
                    onChange={(e) => onChangeMetronomeSound(e.target.value as typeof metronomeSound)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value="wood">Madeira (Studio)</option>
                    <option value="digital">Digital</option>
                    <option value="rimshot">Rimshot</option>
                    <option value="cowbell">Cowbell</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {rhythmMode === 'metronome' && (
          <button
            type="button"
            onClick={() => setIsMetRunning((v) => !v)}
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            {isMetRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isMetRunning ? 'Parar Metrônomo' : 'Iniciar Metrônomo'}
          </button>
        )}
      </section>

      {/* HIGH-PRECISION CHROMATIC TUNER */}
      <section className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Afinador Cromático de Precisão
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Detecção sub-Hz em tempo real com calibração A4
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-[var(--text-secondary)]">A4</label>
              <select
                value={a4Freq}
                onChange={(e) => onChangeA4(Number(e.target.value))}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tab text-xs text-[var(--text-primary)]"
              >
                {[432, 436, 440, 442, 444, 446, 448].map((hz) => (
                  <option key={hz} value={hz}>
                    {hz} Hz
                  </option>
                ))}
              </select>
            </div>
          </div>

          {tunerError && (
            <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-500">
              {tunerError}
            </div>
          )}

          {/* Readout */}
          <div className="mt-6 flex flex-col items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
            <div className="flex items-baseline gap-1">
              <span
                className={`font-display text-6xl font-bold tracking-tight ${
                  isInTune ? 'text-emerald-500' : 'text-[var(--text-primary)]'
                }`}
              >
                {detectedNote}
              </span>
              <span className="font-mono-tab text-xl font-semibold text-[var(--text-secondary)]">
                {detectedOctave}
              </span>
            </div>

            <div className="mt-1 font-mono-tab text-sm text-[var(--text-secondary)]">
              {detectedFreq ? `${detectedFreq.toFixed(1)} Hz · ${cents > 0 ? `+${cents}` : cents} cents` : '— Hz'}
            </div>

            {/* Horizontal Precision Gauge */}
            <div className="mt-6 w-full max-w-sm">
              <div className="relative h-3 w-full rounded-full bg-[var(--bg-surface-2)]">
                {/* Center sweet spot */}
                <div className="absolute left-[46%] right-[46%] top-0 bottom-0 rounded-full bg-emerald-500/35" />
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-emerald-500" />
                {detectedFreq !== null && (
                  <div
                    className={`absolute top-1/2 h-5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-sm transition-transform duration-75 ${
                      isInTune ? 'bg-emerald-500' : 'bg-[var(--accent)]'
                    }`}
                    style={{ left: `${needlePct}%` }}
                  />
                )}
              </div>
              <div className="mt-1.5 flex justify-between font-mono-tab text-[10px] text-[var(--text-muted)]">
                <span>-50c</span>
                <span>0c</span>
                <span>+50c</span>
              </div>
            </div>

            <div
              className={`mt-4 text-xs font-semibold ${
                isInTune
                  ? 'text-emerald-500'
                  : detectedFreq === null
                    ? 'text-[var(--text-muted)]'
                    : 'text-[var(--accent-fg)]'
              }`}
            >
              {tuneStatus}
            </div>
          </div>

          {/* Preset Tuning Selector + Ear Reference Strings */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Afinação & Tom de Referência</label>
              <select
                value={tunerPresetId}
                onChange={(e) => onChangeTunerPreset(e.target.value)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                {TUNING_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {preset.strings.map((st, idx) => (
                <button
                  key={st.label + idx}
                  type="button"
                  onClick={() => guitarEngine.playReferenceTone(st.freq * (a4Freq / 440), 2.2)}
                  className="flex flex-col items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 transition-colors hover:border-[var(--accent)]"
                  title={`Ouvir nota ${st.label}`}
                >
                  <Volume2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span className="mt-1 font-mono-tab text-xs font-bold text-[var(--text-primary)]">
                    {st.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={tunerActive ? stopTuner : startTuner}
          className={`mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors ${
            tunerActive
              ? 'border border-red-500 bg-red-500/15 text-red-500 hover:bg-red-500/20'
              : ''
          }`}
          style={!tunerActive ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' } : undefined}
        >
          {tunerActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {tunerActive ? 'Desligar Microfone' : 'Ativar Afinador pelo Microfone'}
        </button>
      </section>
    </div>
  );
};
