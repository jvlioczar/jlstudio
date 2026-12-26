import React, { useMemo, useState } from 'react';
import { Check, Play } from 'lucide-react';
import { ExerciseCategory, ExerciseItem } from '../types/studio';
import { EXERCISES_LIBRARY } from '../data/guitarLibrary';
import { SEVEN_STRING_EXERCISES } from '../data/sevenStringLibrary';
import { useStudioPrefs } from '../context/StudioPrefsContext';

interface ExercisesViewProps {
  completedIds: string[];
  onToggleComplete: (id: string) => void;
  onOpenInPlayer: (exercise: ExerciseItem) => void;
}

const CATEGORIES: Array<'Todos' | ExerciseCategory> = [
  'Todos',
  'Palhetada Alternada',
  'Escalas',
  'Técnicas de Guitarra',
  'Riffs',
  'Arpejos',
  'Levadas e Progressões',
];

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  completedIds,
  onToggleComplete,
  onOpenInPlayer,
}) => {
  const { sevenString } = useStudioPrefs();
  const [category, setCategory] = useState<'Todos' | ExerciseCategory>('Todos');
  const [difficulty, setDifficulty] = useState<'Todos' | 'Iniciante' | 'Intermediário' | 'Avançado'>('Todos');

  const activeLibrary = useMemo(
    () => (sevenString ? SEVEN_STRING_EXERCISES : EXERCISES_LIBRARY),
    [sevenString]
  );

  const filtered = useMemo(() => {
    return activeLibrary.filter((ex) => {
      if (category !== 'Todos' && ex.category !== category) return false;
      if (difficulty !== 'Todos' && ex.difficulty !== difficulty) return false;
      return true;
    });
  }, [activeLibrary, category, difficulty]);

  const completedCount = completedIds.filter((id) =>
    activeLibrary.some((e) => e.id === id)
  ).length;
  const pct = activeLibrary.length > 0 ? Math.round((completedCount / activeLibrary.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {sevenString
              ? 'Exercícios para Guitarra de 7 Cordas'
              : 'Treino e Exercícios de Guitarra (6 Cordas)'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {sevenString
              ? 'Somente exercícios exclusivos para guitarra de 7 cordas (B–E–A–D–G–B–e). Os exercícios de 6 cordas ficam ocultos neste modo.'
              : 'Palhetada alternada, escalas, técnicas de expressão, riffs, arpejos, levadas e progressões de rock e outros gêneros.'}
          </p>
        </div>
        <div className="min-w-[190px]">
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>Concluídos</span>
            <span className="font-mono-tab font-semibold text-[var(--text-primary)]">
              {completedCount}/{activeLibrary.length} ({pct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-surface)] p-1 border border-[var(--border-hairline)]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={category === cat ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          aria-label="Filtrar dificuldade"
        >
          <option value="Todos">Todos os níveis</option>
          <option value="Iniciante">Iniciante</option>
          <option value="Intermediário">Intermediário</option>
          <option value="Avançado">Avançado</option>
        </select>
      </div>

      {/* Exercises List */}
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((ex) => {
          const done = completedIds.includes(ex.id);
          return (
            <article
              key={ex.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent)]/40"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span>
                    {ex.category} · {ex.style} · {ex.difficulty}
                  </span>
                  <span className="font-mono-tab">
                    {ex.bpm} → {ex.targetBpm} BPM
                  </span>
                </div>

                <h2 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {ex.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {ex.description}
                </p>

                {ex.pickPattern && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span>Palhetada:</span>
                    <span className="font-mono-tab text-sm font-bold tracking-widest text-[var(--text-primary)]">
                      {ex.pickPattern.join(' ')}
                    </span>
                  </div>
                )}

                <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono-tab text-[11px] leading-snug text-[var(--text-primary)]">
                  {ex.rawTab}
                </pre>

                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  Dica: {ex.tip}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
                <button
                  type="button"
                  onClick={() => onToggleComplete(ex.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    done
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {done ? 'Concluído' : 'Marcar concluído'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInPlayer(ex)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  <Play className="h-3.5 w-3.5" />
                  Praticar no Player
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
