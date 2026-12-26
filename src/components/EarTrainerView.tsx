import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  RefreshCw,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { NOTE_NAMES, SCALES_LIBRARY } from '../data/guitarLibrary';
import { guitarEngine } from '../lib/guitarAudioEngine';

type EarMode = 'notes' | 'direction' | 'chords' | 'intervals' | 'scales';

interface EarOption {
  id: string;
  label: string;
  sub?: string;
}

interface EarQuestion {
  mode: EarMode;
  answerId: string;
  answerLabel: string;
  hint: string;
  play: () => void;
  options: EarOption[];
}

interface EarStats {
  correct: number;
  total: number;
  streak: number;
  bestStreak: number;
}

const STORAGE_KEY = 'lrs_ear_stats_v1';

const NATURAL_NOTES = [
  { name: 'C', offset: 0 },
  { name: 'D', offset: 2 },
  { name: 'E', offset: 4 },
  { name: 'F', offset: 5 },
  { name: 'G', offset: 7 },
  { name: 'A', offset: 9 },
  { name: 'B', offset: 11 },
];

const CHORD_TYPES = [
  { id: 'maj', label: 'Maior', intervals: [0, 4, 7, 12] },
  { id: 'min', label: 'Menor', intervals: [0, 3, 7, 12] },
  { id: 'pow', label: 'Power Chord (5)', intervals: [0, 7, 12] },
  { id: 'dom7', label: 'Sétima (7)', intervals: [0, 4, 7, 10] },
  { id: 'maj7', label: 'Sétima Maior (Maj7)', intervals: [0, 4, 7, 11] },
  { id: 'min7', label: 'Menor 7 (m7)', intervals: [0, 3, 7, 10] },
  { id: 'dim', label: 'Diminuto (°)', intervals: [0, 3, 6, 9] },
  { id: 'sus4', label: 'Sus4', intervals: [0, 5, 7, 12] },
];

const INTERVAL_TYPES = [
  { id: 'm2', label: '2ª Menor', semitones: 1, sub: '1 semitom' },
  { id: 'M2', label: '2ª Maior', semitones: 2, sub: '1 tom' },
  { id: 'm3', label: '3ª Menor', semitones: 3, sub: '1½ tom' },
  { id: 'M3', label: '3ª Maior', semitones: 4, sub: '2 tons' },
  { id: 'P4', label: '4ª Justa', semitones: 5, sub: '2½ tons' },
  { id: 'TT', label: 'Trítono', semitones: 6, sub: '3 tons' },
  { id: 'P5', label: '5ª Justa', semitones: 7, sub: '3½ tons' },
  { id: 'm6', label: '6ª Menor', semitones: 8, sub: '4 tons' },
  { id: 'M6', label: '6ª Maior', semitones: 9, sub: '4½ tons' },
  { id: 'm7', label: '7ª Menor', semitones: 10, sub: '5 tons' },
  { id: 'M7', label: '7ª Maior', semitones: 11, sub: '5½ tons' },
  { id: 'P8', label: 'Oitava', semitones: 12, sub: '6 tons' },
];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const EarTrainerView: React.FC = () => {
  const [mode, setMode] = useState<EarMode>('notes');
  const [difficulty, setDifficulty] = useState<'easy' | 'all'>('easy');
  const [question, setQuestion] = useState<EarQuestion | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stats, setStats] = useState<EarStats>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as EarStats;
    } catch {
      // ignore
    }
    return { correct: 0, total: 0, streak: 0, bestStreak: 0 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  const buildQuestion = useCallback(
    (targetMode: EarMode, diff: 'easy' | 'all'): EarQuestion => {
      const baseMidi = 48 + Math.floor(Math.random() * 12); // C3..B3

      if (targetMode === 'notes') {
        const pool =
          diff === 'easy'
            ? NATURAL_NOTES.map((n) => ({ id: n.name, label: n.name, midi: 48 + n.offset }))
            : NOTE_NAMES.map((n, i) => ({ id: n, label: n, midi: 48 + i }));
        const target = rand(pool);
        return {
          mode: 'notes',
          answerId: target.id,
          answerLabel: target.label,
          hint: 'Ouça a nota tocada na guitarra e identifique seu nome.',
          play: () => guitarEngine.playGuitarNote(target.midi, { durationSec: 1.9, velocity: 0.92 }),
          options: pool.map((p) => ({ id: p.id, label: p.label })),
        };
      }

      if (targetMode === 'direction') {
        const isUp = Math.random() >= 0.5;
        const gap =
          diff === 'easy'
            ? 3 + Math.floor(Math.random() * 7) // 3..9 semitones
            : 1 + Math.floor(Math.random() * 2); // 1..2 semitones (harder!)
        const firstMidi = 48 + Math.floor(Math.random() * 12);
        const secondMidi = isUp ? firstMidi + gap : firstMidi - gap;
        return {
          mode: 'direction',
          answerId: isUp ? 'up' : 'down',
          answerLabel: isUp ? 'Subiu (Mais Aguda)' : 'Desceu (Mais Grave)',
          hint: `Intervalo de ${gap} semitom(ns). A segunda nota ficou mais aguda ou mais grave?`,
          play: () => {
            guitarEngine.playGuitarNote(firstMidi, { durationSec: 0.75, startTimeOffset: 0 });
            guitarEngine.playGuitarNote(secondMidi, { durationSec: 1.15, startTimeOffset: 0.65 });
          },
          options: [
            { id: 'up', label: 'Subiu (Mais Aguda)', sub: 'Altura aumentou' },
            { id: 'down', label: 'Desceu (Mais Grave)', sub: 'Altura diminuiu' },
          ],
        };
      }

      if (targetMode === 'chords') {
        const pool = diff === 'easy' ? CHORD_TYPES.slice(0, 4) : CHORD_TYPES;
        const target = rand(pool);
        const midis = target.intervals.map((iv) => baseMidi + iv);
        return {
          mode: 'chords',
          answerId: target.id,
          answerLabel: target.label,
          hint: `Acorde com tônica em ${NOTE_NAMES[baseMidi % 12]}. Identifique a qualidade do acorde.`,
          play: () => guitarEngine.playChord(midis, true, 2.0, 0.8),
          options: pool.map((c) => ({ id: c.id, label: c.label })),
        };
      }

      if (targetMode === 'intervals') {
        const easyIds = ['m3', 'M3', 'P4', 'P5', 'P8'];
        const pool =
          diff === 'easy'
            ? INTERVAL_TYPES.filter((it) => easyIds.includes(it.id))
            : INTERVAL_TYPES;
        const target = rand(pool);
        return {
          mode: 'intervals',
          answerId: target.id,
          answerLabel: target.label,
          hint: `Partindo de ${NOTE_NAMES[baseMidi % 12]}, identifique a distância até a segunda nota.`,
          play: () => {
            guitarEngine.playGuitarNote(baseMidi, { durationSec: 0.8, startTimeOffset: 0 });
            guitarEngine.playGuitarNote(baseMidi + target.semitones, { durationSec: 1.25, startTimeOffset: 0.62 });
          },
          options: pool.map((it) => ({ id: it.id, label: it.label, sub: it.sub })),
        };
      }

      // scales
      const pool = diff === 'easy' ? SCALES_LIBRARY.slice(0, 5) : SCALES_LIBRARY;
      const target = rand(pool);
      const scaleMidis = target.intervals.concat([12]).map((iv) => baseMidi + iv);
      return {
        mode: 'scales',
        answerId: target.id,
        answerLabel: target.name,
        hint: `Escala tocada a partir de ${NOTE_NAMES[baseMidi % 12]}.`,
        play: () => {
          scaleMidis.forEach((m, i) => {
            guitarEngine.playGuitarNote(m, {
              durationSec: i === scaleMidis.length - 1 ? 1.1 : 0.45,
              startTimeOffset: i * 0.24,
              velocity: 0.86,
            });
          });
        },
        options: pool.map((s) => ({ id: s.id, label: s.name })),
      };
    },
    []
  );

  // Create first question when mode or difficulty changes
  useEffect(() => {
    const q = buildQuestion(mode, difficulty);
    setQuestion(q);
    setSelectedId(null);
  }, [mode, difficulty, buildQuestion]);

  const handleReplay = () => {
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      question?.play();
    });
  };

  const handleAnswer = (optId: string) => {
    if (!question || selectedId !== null) return;
    setSelectedId(optId);
    const ok = optId === question.answerId;
    setStats((prev) => {
      const nextStreak = ok ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (ok ? 1 : 0),
        total: prev.total + 1,
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
    });
  };

  const handleNext = () => {
    const q = buildQuestion(mode, difficulty);
    setQuestion(q);
    setSelectedId(null);
    setTimeout(() => {
      void guitarEngine.prepareRigAndSoundfont().then(() => {
        q.play();
      });
    }, 80);
  };

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const isCorrect = selectedId !== null && selectedId === question?.answerId;

  const MODES: Array<{ id: EarMode; label: string }> = [
    { id: 'notes', label: 'Notas' },
    { id: 'direction', label: 'Subir ou Descer' },
    { id: 'chords', label: 'Acordes' },
    { id: 'intervals', label: 'Intervalos' },
    { id: 'scales', label: 'Escalas' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Stats */}
      <section className="studio-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Treinador de Ouvido Musical
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Desenvolva percepção real usando o mesmo timbre de guitarra e amplificador ativo no estúdio.
            </p>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Precisão</div>
              <div className="font-mono-tab text-xl font-bold text-[var(--text-primary)]">
                {accuracy}%
              </div>
            </div>
            <div className="h-8 w-px bg-[var(--border-hairline)]" />
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Acertos</div>
              <div className="font-mono-tab text-xl font-bold text-[var(--text-primary)]">
                {stats.correct}/{stats.total}
              </div>
            </div>
            <div className="h-8 w-px bg-[var(--border-hairline)]" />
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Sequência</div>
              <div className="font-mono-tab text-xl font-bold text-[var(--accent-fg)]">
                {stats.streak}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStats({ correct: 0, total: 0, streak: 0, bestStreak: 0 })}
              className="rounded-lg border border-[var(--border-hairline)] p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title="Zerar placar"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mode Tabs & Difficulty */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === m.id
                    ? 'text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={mode === m.id ? { backgroundColor: 'var(--accent)' } : undefined}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
            <button
              type="button"
              onClick={() => setDifficulty('easy')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                difficulty === 'easy'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Iniciante
            </button>
            <button
              type="button"
              onClick={() => setDifficulty('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                difficulty === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Completo
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Quiz Stage */}
      {question && (
        <section className="studio-panel p-6 sm:p-8">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-sm text-[var(--text-secondary)]">{question.hint}</p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex h-12 items-center gap-2.5 rounded-xl px-7 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                <Volume2 className="h-4 w-4" />
                Ouvir Som
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
              >
                <RefreshCw className="h-4 w-4" />
                Próximo Desafio
              </button>
            </div>

            {/* Answer Grid */}
            <div
              className={`mt-8 grid w-full gap-3 ${
                mode === 'direction'
                  ? 'sm:grid-cols-2'
                  : mode === 'notes'
                    ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6'
                    : 'sm:grid-cols-2 md:grid-cols-4'
              }`}
            >
              {question.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const isAnswer = opt.id === question.answerId;
                let cls =
                  'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]';

                if (selectedId !== null) {
                  if (isAnswer) {
                    cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';
                  } else if (isSelected && !isAnswer) {
                    cls = 'border-red-500 bg-red-500/15 text-red-500';
                  } else {
                    cls = 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-55';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={selectedId !== null}
                    onClick={() => handleAnswer(opt.id)}
                    className={`flex flex-col items-center justify-center rounded-xl border px-4 py-4 transition-all ${cls}`}
                  >
                    <div className="flex items-center gap-1.5 font-display text-base font-bold">
                      {mode === 'direction' && opt.id === 'up' && <ArrowUp className="h-4 w-4" />}
                      {mode === 'direction' && opt.id === 'down' && <ArrowDown className="h-4 w-4" />}
                      {opt.label}
                    </div>
                    {opt.sub && <span className="mt-0.5 text-[11px] opacity-80">{opt.sub}</span>}
                  </button>
                );
              })}
            </div>

            {/* Result feedback banner */}
            {selectedId !== null && (
              <div
                className={`mt-6 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm ${
                  isCorrect
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500'
                    : 'border-red-500/50 bg-red-500/10 text-red-500'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {isCorrect ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  {isCorrect
                    ? `Acertou! Resposta correta: ${question.answerLabel}`
                    : `Quase! A resposta correta era: ${question.answerLabel}`}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  Continuar
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
