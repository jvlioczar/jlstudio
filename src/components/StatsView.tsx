import React, { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CalendarCheck2, Check, Download, RotateCcw, Upload } from 'lucide-react';
import {
  LearningStep,
  PracticeSession,
  Song,
  SongProgress,
} from '../types/studio';
import { EXERCISES_LIBRARY, LEARNING_PATH } from '../data/guitarLibrary';
import { SEVEN_STRING_EXERCISES } from '../data/sevenStringLibrary';
import { useStudioPrefs } from '../context/StudioPrefsContext';
import {
  STUDY_LEVEL_LABELS,
  StudyDuration,
  StudyLevel,
  getStudyPlanBlocks,
} from '../data/theoryAndStudy';
import { studioStorage } from '../lib/storage';
import { triggerDownload } from '../lib/mp3Encoder';

const STUDY_PLAN_KEY = 'lgs_study_plan_v1';

interface StudyPlanState {
  level: StudyLevel;
  duration: StudyDuration;
  checked: string[];
  date: string;
}

function loadStudyPlan(todayStr: string): StudyPlanState {
  try {
    const raw = window.localStorage.getItem(STUDY_PLAN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudyPlanState>;
      const level: StudyLevel =
        parsed.level === 'iniciante' || parsed.level === 'intermediario' || parsed.level === 'avancado'
          ? parsed.level
          : 'intermediario';
      const duration: StudyDuration =
        parsed.duration === 20 || parsed.duration === 30 || parsed.duration === 60
          ? parsed.duration
          : 30;
      const checked = parsed.date === todayStr && Array.isArray(parsed.checked)
        ? parsed.checked.filter((id): id is string => typeof id === 'string')
        : [];
      return { level, duration, checked, date: todayStr };
    }
  } catch {
    // ignore storage errors
  }
  return { level: 'intermediario', duration: 30, checked: [], date: todayStr };
}

interface StatsViewProps {
  songs: Song[];
  progressMap: Record<string, SongProgress>;
  completedExercises: string[];
  completedLearning: string[];
  sessions: PracticeSession[];
  dailyGoalMinutes: number;
  onChangeDailyGoal: (mins: number) => void;
  onToggleLearning: (id: string) => void;
  onJumpToLearningStep: (step: LearningStep) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  songs,
  progressMap,
  completedExercises,
  completedLearning,
  sessions,
  dailyGoalMinutes,
  onChangeDailyGoal,
  onToggleLearning,
  onJumpToLearningStep,
}) => {
  const { sevenString } = useStudioPrefs();
  const activeExercises = sevenString ? SEVEN_STRING_EXERCISES : EXERCISES_LIBRARY;
  const completedInMode = completedExercises.filter((id) =>
    activeExercises.some((e) => e.id === id)
  ).length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlanState>(() => loadStudyPlan(todayStr));
  const importRef = useRef<HTMLInputElement | null>(null);

  const persistStudyPlan = (next: StudyPlanState) => {
    setStudyPlan(next);
    try {
      window.localStorage.setItem(STUDY_PLAN_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const planBlocks = useMemo(
    () => getStudyPlanBlocks(studyPlan.level, studyPlan.duration),
    [studyPlan.level, studyPlan.duration]
  );

  const donePlanMinutes = useMemo(
    () =>
      planBlocks
        .filter((b) => studyPlan.checked.includes(b.id))
        .reduce((acc, b) => acc + b.minutes, 0),
    [planBlocks, studyPlan.checked]
  );

  const totalPlanMinutes = useMemo(
    () => planBlocks.reduce((acc, b) => acc + b.minutes, 0),
    [planBlocks]
  );

  const planDoneCount = planBlocks.filter((b) => studyPlan.checked.includes(b.id)).length;

  const togglePlanBlock = (id: string) => {
    const exists = studyPlan.checked.includes(id);
    const nextChecked = exists
      ? studyPlan.checked.filter((x) => x !== id)
      : [...studyPlan.checked, id];
    persistStudyPlan({ ...studyPlan, date: todayStr, checked: nextChecked });
  };

  const handleExportBackup = () => {
    const json = studioStorage.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(blob, `jl-guitar-studio-backup-${stamp}.json`);
    setBackupMsg('Avanço exportado! Guarde o arquivo .json para não perder seu progresso ao limpar o cache.');
    window.setTimeout(() => setBackupMsg(null), 5000);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = studioStorage.importBackupJson(text);
    if (ok) {
      setBackupMsg('Backup restaurado! Recarregando o estúdio...');
      window.setTimeout(() => window.location.reload(), 900);
    } else {
      setBackupMsg('Arquivo inválido. Selecione um backup .json do JL Guitar Studio.');
      window.setTimeout(() => setBackupMsg(null), 4000);
    }
    e.target.value = '';
  };

  const metrics = useMemo(() => {
    const totalMinutes = Math.round(sessions.reduce((acc, s) => acc + s.minutes, 0));
    const todayMinutes = Math.round(
      sessions.filter((s) => s.date === todayStr).reduce((acc, s) => acc + s.minutes, 0)
    );
    const uniqueDays = new Set(sessions.map((s) => s.date));

    // Calculate current streak
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const ds = cursor.toISOString().slice(0, 10);
      if (uniqueDays.has(ds)) {
        streak++;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }

    const masteredSongs = Object.values(progressMap).filter((p) => p.masteryPercent >= 80).length;
    const bestBpm = Object.values(progressMap).reduce((m, p) => Math.max(m, p.bestBpm || 0), 0);
    const totalLoops = Object.values(progressMap).reduce((a, p) => a + (p.loopsCompleted || 0), 0);

    return { totalMinutes, todayMinutes, streak, masteredSongs, bestBpm, totalLoops };
  }, [sessions, progressMap, todayStr]);

  const weeklyData = useMemo(() => {
    const result: Array<{ day: string; minutos: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      const mins = Math.round(
        sessions.filter((s) => s.date === iso).reduce((acc, s) => acc + s.minutes, 0)
      );
      result.push({ day: label, minutos: mins });
    }
    return result;
  }, [sessions]);

  const modules = useMemo(() => {
    const map = new Map<number, { title: string; steps: LearningStep[] }>();
    LEARNING_PATH.forEach((step) => {
      const cur = map.get(step.module) ?? { title: step.moduleTitle, steps: [] };
      cur.steps.push(step);
      map.set(step.module, cur);
    });
    return Array.from(map.entries());
  }, []);

  const learningPct = Math.round(
    (completedLearning.filter((id) => LEARNING_PATH.some((l) => l.id === id)).length /
      LEARNING_PATH.length) *
      100
  );
  const dailyPct = Math.min(100, Math.round((metrics.todayMinutes / Math.max(5, dailyGoalMinutes)) * 100));

  return (
    <div className="flex flex-col gap-5">
      {/* Header: Aprender Guitarra Sozinho + Export/Import Progress Backup */}
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Aprender Guitarra Sozinho
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Sua rotina diária guiada passo a passo. Exporte seu avanço em arquivo .json para não perder nada se limpar o cache do navegador.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Exportar Avanço
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar Avanço
          </button>
          <span className="text-[var(--text-secondary)]">Meta diária</span>
          <select
            value={dailyGoalMinutes}
            onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tab text-xs text-[var(--text-primary)]"
          >
            {[15, 20, 30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </div>
      </div>

      {backupMsg && (
        <div className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2 text-xs font-medium text-[var(--accent-fg)]">
          {backupMsg}
        </div>
      )}

      {/* Guided Daily Study Plan — featured right at the top */}
      <section className="rounded-xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-fg)]">
              <CalendarCheck2 className="h-4 w-4" />
              O que fazer hoje
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-[var(--text-primary)]">
              Plano de Estudos Diário
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {STUDY_LEVEL_LABELS[studyPlan.level].subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              {(['iniciante', 'intermediario', 'avancado'] as StudyLevel[]).map((lvl) => {
                const active = studyPlan.level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => persistStudyPlan({ ...studyPlan, level: lvl, date: todayStr })}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'text-[var(--accent-text)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                    style={active ? { backgroundColor: 'var(--accent)' } : undefined}
                  >
                    {STUDY_LEVEL_LABELS[lvl].name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              {([20, 30, 60] as StudyDuration[]).map((mins) => {
                const active = studyPlan.duration === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => persistStudyPlan({ ...studyPlan, duration: mins, date: todayStr })}
                    className={`rounded-md px-2.5 py-1 font-mono-tab text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>

            {planDoneCount > 0 && (
              <button
                type="button"
                onClick={() => persistStudyPlan({ ...studyPlan, checked: [], date: todayStr })}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] whitespace-nowrap"
                title="Desmarcar blocos de hoje"
              >
                <RotateCcw className="h-3 w-3" />
                Limpar
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">
            Progresso de hoje: <strong className="font-mono-tab text-[var(--text-primary)]">{planDoneCount}/{planBlocks.length}</strong> blocos ({donePlanMinutes} / {totalPlanMinutes} min)
          </span>
          <div className="h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-[var(--bg-canvas)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${totalPlanMinutes > 0 ? Math.min(100, Math.round((donePlanMinutes / totalPlanMinutes) * 100)) : 0}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {planBlocks.map((block) => {
            const done = studyPlan.checked.includes(block.id);
            return (
              <div
                key={block.id}
                className={`flex flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors ${
                  done
                    ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => togglePlanBlock(block.id)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        done
                          ? 'border-[var(--accent)] text-[var(--accent-text)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                      }`}
                      style={done ? { backgroundColor: 'var(--accent)' } : undefined}
                      aria-label={`Marcar ${block.label} como concluído`}
                    >
                      {done && <Check className="h-3 w-3" />}
                    </button>
                    <span className="font-mono-tab text-[11px] font-semibold text-[var(--accent-fg)]">
                      {block.minutes} min
                    </span>
                  </div>
                  <div
                    className={`mt-2 text-xs font-semibold ${
                      done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {block.label}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {block.focus}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onJumpToLearningStep({
                      id: block.id,
                      module: 0,
                      moduleTitle: 'Plano Diário',
                      title: block.label,
                      description: block.focus,
                      targetTab: block.targetTab,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-fg)] hover:underline w-fit"
                >
                  Ir praticar <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Hoje / Meta', value: `${metrics.todayMinutes}/${dailyGoalMinutes}m`, sub: `${dailyPct}% da meta` },
          { label: 'Tempo Total', value: `${metrics.totalMinutes} min`, sub: `${sessions.length} sessões` },
          { label: 'Sequência', value: `${metrics.streak} dias`, sub: 'Constância diária' },
          {
            label: sevenString ? 'Exercícios (7c)' : 'Exercícios',
            value: `${completedInMode}/${activeExercises.length}`,
            sub: 'Concluídos',
          },
          { label: 'Melhor BPM', value: metrics.bestBpm > 0 ? `${metrics.bestBpm}` : '—', sub: `${metrics.totalLoops} loops feitos` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div className="text-xs text-[var(--text-secondary)]">{kpi.label}</div>
            <div className="mt-1 font-mono-tab text-2xl font-bold text-[var(--text-primary)]">
              {kpi.value}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart + Song Progress Table */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Prática nos Últimos 7 Dias (Minutos)
          </h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="minutos" fill="var(--accent)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Progresso por Música
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-secondary)]">
                  <th className="py-2 pr-3 font-medium">Música</th>
                  <th className="py-2 pr-3 font-medium text-right">Domínio</th>
                  <th className="py-2 pr-3 font-medium text-right">Melhor BPM</th>
                  <th className="py-2 font-medium text-right">Loops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {songs.map((song) => {
                  const p = progressMap[song.id];
                  const pct = p?.masteryPercent ?? 0;
                  return (
                    <tr key={song.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-[var(--text-primary)]">{song.title}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{song.style}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-tab font-semibold text-[var(--text-primary)]">
                        {pct}%
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-tab text-[var(--text-secondary)]">
                        {p?.bestBpm ? `${p.bestBpm}` : `${song.bpm}*`}
                      </td>
                      <td className="py-2.5 text-right font-mono-tab text-[var(--text-secondary)]">
                        {p?.loopsCompleted ?? 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>



      {/* Guided Beginner-to-Advanced Learning Path */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Aprendizado do Início ao Palco
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Roteiro guiado passo a passo para evoluir na guitarra com constância
            </p>
          </div>
          <div className="font-mono-tab text-sm font-bold text-[var(--accent-fg)]">
            {learningPct}% concluído
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map(([modNum, mod]) => (
            <div
              key={modNum}
              className="flex flex-col gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="text-xs font-semibold text-[var(--accent-fg)]">
                Módulo {modNum} · {mod.title}
              </div>
              <div className="flex flex-col gap-2.5">
                {mod.steps.map((step) => {
                  const done = completedLearning.includes(step.id);
                  return (
                    <div key={step.id} className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleLearning(step.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          done
                            ? 'border-[var(--accent)] text-[var(--accent-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                        }`}
                        style={done ? { backgroundColor: 'var(--accent)' } : undefined}
                        aria-label={`Marcar ${step.title} como concluído`}
                      >
                        {done && <Check className="h-3 w-3" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className={`text-xs font-semibold ${done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                          {step.title}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {step.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => onJumpToLearningStep(step)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-fg)] hover:underline"
                        >
                          Praticar agora <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
