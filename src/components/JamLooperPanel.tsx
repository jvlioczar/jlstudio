import React, { useEffect, useRef, useState } from 'react';
import { Download, Mic, MicOff, Pause, Play, Trash2, Volume2 } from 'lucide-react';
import { DRUM_GROOVES } from '../data/drumGrooves';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { drumEngine } from '../lib/drumAudioEngine';
import { guitarEngine } from '../lib/guitarAudioEngine';

const JAM_PROGRESSIONS = [
  {
    id: 'blues-12',
    name: 'Blues 12 Compassos (I–IV–V)',
    bars: [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7],
    labels: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    defaultBpm: 92,
    grooveId: 'blues-shuffle',
    minor: false,
  },
  {
    id: 'pop-4',
    name: 'Pop Moderno (I–V–vi–IV)',
    bars: [0, 7, 9, 5],
    labels: ['I', 'V', 'vi', 'IV'],
    defaultBpm: 116,
    grooveId: 'pop-four-on-floor',
    minor: false,
  },
  {
    id: 'jazz-251',
    name: 'Jazz II–V–I',
    bars: [2, 7, 0, 0],
    labels: ['ii7', 'V7', 'Imaj7', 'Imaj7'],
    defaultBpm: 120,
    grooveId: 'jazz-swing-ride',
    minor: false,
  },
  {
    id: 'rock-anthem',
    name: 'Rock Clássico (I–bVII–IV–I)',
    bars: [0, 10, 5, 0],
    labels: ['I', 'bVII', 'IV', 'I'],
    defaultBpm: 118,
    grooveId: 'rock-bonham',
    minor: false,
  },
  {
    id: 'minor-epic',
    name: 'Menor Épico (i–bVII–bVI–V)',
    bars: [0, 10, 8, 7],
    labels: ['i', 'bVII', 'bVI', 'V7'],
    defaultBpm: 96,
    grooveId: 'rock-driving-8ths',
    minor: true,
  },
  {
    id: 'ballad-6415',
    name: 'Balada / Emotiva (vi–IV–I–V)',
    bars: [9, 5, 0, 7],
    labels: ['vi', 'IV', 'I', 'V'],
    defaultBpm: 76,
    grooveId: 'pop-ballad',
    minor: false,
  },
];

function playSynthBassNote(midi: number, durationSec: number, gainLevel: number, bright: boolean): void {
  const { ctx, outNode } = guitarEngine.getOutputBus();
  const now = ctx.currentTime;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);

  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = bright ? 'sawtooth' : 'triangle';
  sub.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  sub.frequency.setValueAtTime(freq / 2, now);

  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(bright ? 950 : 420, now);
  lp.frequency.exponentialRampToValueAtTime(bright ? 320 : 180, now + durationSec);

  const peak = Math.max(0.001, Math.min(0.65, 0.36 * gainLevel));
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.08, durationSec));

  osc.connect(lp);
  sub.connect(lp);
  lp.connect(gain);
  gain.connect(outNode);

  osc.start(now);
  sub.start(now);
  osc.stop(now + durationSec + 0.05);
  sub.stop(now + durationSec + 0.05);
}

export const BassDrumJamPanel: React.FC<{
  active: boolean;
  onLogPractice?: (minutes: number, category: 'tools', bpm?: number) => void;
}> = ({ active, onLogPractice }) => {
  const [progId, setProgId] = useState(JAM_PROGRESSIONS[0].id);
  const [rootIdx, setRootIdx] = useState(9); // A
  const [bpm, setBpm] = useState(JAM_PROGRESSIONS[0].defaultBpm);
  const [grooveId, setGrooveId] = useState(JAM_PROGRESSIONS[0].grooveId);
  const [bassVol, setBassVol] = useState(85);
  const [drumVol, setDrumVol] = useState(80);
  const [pickBass, setPickBass] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBar, setCurrentBar] = useState(0);

  const prog = JAM_PROGRESSIONS.find((p) => p.id === progId) ?? JAM_PROGRESSIONS[0];
  const groove = DRUM_GROOVES.find((g) => g.id === grooveId) ?? DRUM_GROOVES[0];

  const ref = useRef({ prog, groove, rootIdx, bpm, bassVol, drumVol, pickBass });
  useEffect(() => {
    ref.current = { prog, groove, rootIdx, bpm, bassVol, drumVol, pickBass };
  }, [prog, groove, rootIdx, bpm, bassVol, drumVol, pickBass]);

  useEffect(() => {
    if (!active && isPlaying) setIsPlaying(false);
  }, [active, isPlaying]);

  const startRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying) {
      if (startRef.current !== null && onLogPractice) {
        const mins = (Date.now() - startRef.current) / 60000;
        if (mins >= 0.5) onLogPractice(Math.round(mins * 10) / 10, 'tools', bpm);
        startRef.current = null;
      }
      return;
    }

    startRef.current = Date.now();
    let step = 0;
    let bar = 0;

    const tick = () => {
      const s = ref.current;
      const barIdx = bar % s.prog.bars.length;
      const chordSemi = s.prog.bars[barIdx];
      const baseMidi = 28 + ((s.rootIdx - 4 + chordSemi + 24) % 12); // E1..D#2 bass register

      // Drum hit
      const isFill = bar % 4 === 3;
      drumEngine.playStep(isFill ? s.groove.fill : s.groove.pattern, step, {
        volume: s.drumVol / 100,
        humanize: 0.3,
      });

      // Walking / root-fifth bass line synced to steps 0, 4, 8, 12 (plus passing note on 14)
      const beatLen = 60 / Math.max(30, s.bpm);
      if (s.bassVol > 0) {
        if (step === 0) {
          playSynthBassNote(baseMidi, beatLen * 0.9, s.bassVol / 100, s.pickBass);
        } else if (step === 4) {
          playSynthBassNote(baseMidi + (s.prog.minor ? 3 : 4), beatLen * 0.85, (s.bassVol / 100) * 0.85, s.pickBass);
        } else if (step === 8) {
          playSynthBassNote(baseMidi + 7, beatLen * 0.9, s.bassVol / 100, s.pickBass);
        } else if (step === 12) {
          playSynthBassNote(baseMidi + (s.prog.minor ? 10 : 5), beatLen * 0.8, (s.bassVol / 100) * 0.88, s.pickBass);
        } else if (step === 14) {
          const nextSemi = s.prog.bars[(bar + 1) % s.prog.bars.length];
          const nextMidi = 28 + ((s.rootIdx - 4 + nextSemi + 24) % 12);
          playSynthBassNote(nextMidi - 1, beatLen * 0.45, (s.bassVol / 100) * 0.72, s.pickBass);
        }
      }

      if (step === 0) setCurrentBar(barIdx);

      const swing = s.groove.swing;
      const delayFactor = swing > 0 ? (step % 2 === 0 ? 1 + swing : Math.max(0.45, 1 - swing)) : 1;
      const sixteenthMs = 60000 / Math.max(30, s.bpm) / 4;

      step = (step + 1) % 16;
      if (step === 0) bar++;
      timer = window.setTimeout(tick, sixteenthMs * delayFactor);
    };

    let timer = window.setTimeout(tick, 10);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">Progressão de Jam</label>
          <select
            value={progId}
            onChange={(e) => {
              const p = JAM_PROGRESSIONS.find((x) => x.id === e.target.value);
              if (p) {
                setProgId(p.id);
                setBpm(p.defaultBpm);
                setGrooveId(p.grooveId);
                setCurrentBar(0);
              }
            }}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            {JAM_PROGRESSIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">Bateria de Acompanhamento</label>
          <select
            value={grooveId}
            onChange={(e) => setGrooveId(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            {DRUM_GROOVES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.genre})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Key picker */}
      <div>
        <div className="mb-1.5 text-xs text-[var(--text-secondary)]">Tom da Jam</div>
        <div className="flex flex-wrap gap-1">
          {NOTE_NAMES.map((n, i) => (
            <button
              key={n}
              type="button"
              onClick={() => setRootIdx(i)}
              className={`h-8 w-8 rounded-md font-mono-tab text-xs font-semibold transition-colors ${
                rootIdx === i
                  ? 'text-[var(--accent-text)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={rootIdx === i ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Chord chart bar grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {prog.bars.map((semi, idx) => {
          const noteName = NOTE_NAMES[(rootIdx + semi) % 12];
          const activeBar = isPlaying && currentBar === idx;
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-center transition-all ${
                activeBar
                  ? 'scale-[1.03] border-[var(--accent)] text-[var(--accent-text)] shadow'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
              }`}
              style={activeBar ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              <div className="font-mono-tab text-sm font-bold">{noteName}</div>
              <div className={`text-[10px] ${activeBar ? 'opacity-90' : 'text-[var(--text-muted)]'}`}>
                {prog.labels[idx]}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mix & BPM */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <div className="mb-1 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>BPM</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{bpm}</span>
          </div>
          <input type="range" min={50} max={200} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="studio-slider w-full" />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Baixo</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{bassVol}%</span>
          </div>
          <input type="range" min={0} max={100} value={bassVol} onChange={(e) => setBassVol(Number(e.target.value))} className="studio-slider w-full" />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Bateria</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">{drumVol}%</span>
          </div>
          <input type="range" min={0} max={100} value={drumVol} onChange={(e) => setDrumVol(Number(e.target.value))} className="studio-slider w-full" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPickBass((v) => !v)}
          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
        >
          Timbre Baixo: <strong>{pickBass ? 'Palheta (Bright)' : 'Dedo (Warm)'}</strong>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsPlaying((v) => !v)}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {isPlaying ? 'Parar Jam Track' : 'Tocar Baixo + Bateria'}
      </button>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────── */
/* LOOPER DE ÁUDIO REAL (MICROFONE / INTERFACE)                                */
/* ──────────────────────────────────────────────────────────────────────────── */
export const AudioLooperPanel: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'ready' | 'playing'>('idle');
  const [loopUrl, setLoopUrl] = useState<string | null>(null);
  const [volume, setVolume] = useState(90);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume / 100));
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (loopUrl) URL.revokeObjectURL(loopUrl);
    };
  }, [loopUrl]);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (loopUrl) URL.revokeObjectURL(loopUrl);
        const url = URL.createObjectURL(blob);
        setLoopUrl(url);
        setStatus('playing');
        stream.getTracks().forEach((t) => t.stop());
        window.setTimeout(() => {
          audioRef.current?.play().catch(() => {});
        }, 80);
      };
      recorderRef.current = mr;
      mr.start();
      setElapsedSec(0);
      setStatus('recording');
      const t0 = Date.now();
      timerRef.current = window.setInterval(() => {
        setElapsedSec((Date.now() - t0) / 1000);
      }, 100);
    } catch {
      setError('Permissão de microfone ou interface de áudio indisponível neste navegador.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recorderRef.current?.stop();
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !loopUrl) return;
    if (status === 'playing') {
      el.pause();
      setStatus('ready');
    } else {
      el.play().catch(() => {});
      setStatus('playing');
    }
  };

  const clearLoop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (loopUrl) URL.revokeObjectURL(loopUrl);
    setLoopUrl(null);
    setElapsedSec(0);
    setStatus('idle');
  };

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 text-center">
        <div className="font-mono-tab text-4xl font-bold text-[var(--text-primary)]">
          {elapsedSec.toFixed(1)}s
        </div>
        <div className="mt-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          {status === 'idle' && 'Pronto para gravar sua base (ex.: 4 compassos)'}
          {status === 'recording' && '● Gravando loop... clique em Parar no tempo 1!'}
          {status === 'playing' && '↻ Reproduzindo em loop contínuo — sole por cima!'}
          {status === 'ready' && 'Loop salvo e pausado'}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-500">
          {error}
        </div>
      )}

      {loopUrl && (
        <audio ref={audioRef} src={loopUrl} loop className="hidden" />
      )}

      <div className="flex items-center gap-3">
        <Volume2 className="h-4 w-4 text-[var(--text-secondary)]" />
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="studio-slider flex-1"
          aria-label="Volume do Loop"
        />
        <span className="font-mono-tab text-xs font-semibold text-[var(--text-primary)] w-9 text-right">
          {volume}%
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={status === 'recording' ? stopRecording : startRecording}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-lg text-sm font-semibold ${
            status === 'recording' ? 'bg-red-600 text-white' : ''
          }`}
          style={status !== 'recording' ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' } : undefined}
        >
          {status === 'recording' ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {status === 'recording' ? 'Parar & Dar Loop' : loopUrl ? 'Gravar Novo Loop' : 'Gravar Base'}
        </button>

        <button
          type="button"
          onClick={togglePlay}
          disabled={!loopUrl}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] disabled:opacity-40"
        >
          {status === 'playing' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {status === 'playing' ? 'Pausar Loop' : 'Tocar Loop'}
        </button>
      </div>

      {loopUrl && (
        <div className="flex items-center justify-between gap-2">
          <a
            href={loopUrl}
            download="jl-guitar-loop.webm"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
          >
            <Download className="h-3.5 w-3.5" /> Baixar Loop
          </a>
          <button
            type="button"
            onClick={clearLoop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" /> Limpar
          </button>
        </div>
      )}
    </div>
  );
};
