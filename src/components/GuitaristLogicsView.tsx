import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Loader2,
  Music2,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import { AmpRigSettings } from '../types/studio';
import {
  GUITARIST_CATEGORIES,
  GUITARIST_PROFILES,
  GuitaristCategory,
  GuitaristProfile,
} from '../data/guitaristLogics';
import { guitarEngine } from '../lib/guitarAudioEngine';

const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const TECH_LABELS: Record<string, string> = {
  bend: 'Bend',
  vibrato: 'Vibrato',
  hammer: 'Hammer-on',
  pull: 'Pull-off',
  slide: 'Slide',
  palm: 'Palm Mute',
  mute: 'Abafada',
};
function formatMidi(midi: number): string {
  const n = Math.round(midi);
  const name = NOTE_NAMES_SHARP[((n % 12) + 12) % 12];
  const octave = Math.floor(n / 12) - 1;
  return `${name}${octave}`;
}

interface GuitaristLogicsViewProps {
  ampRig: AmpRigSettings;
  onApplyRigPatch: (patch: Partial<AmpRigSettings>, label: string) => void;
  onOpenLickInPlayer?: (profile: GuitaristProfile) => void;
}

export const GuitaristLogicsView: React.FC<GuitaristLogicsViewProps> = ({
  ampRig,
  onApplyRigPatch,
  onOpenLickInPlayer,
}) => {
  const [category, setCategory] = useState<GuitaristCategory>('Todos');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(GUITARIST_PROFILES[0].id);
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [lickSpeed, setLickSpeed] = useState<number>(1);
  const [liveNote, setLiveNote] = useState<{ label: string; progress: number } | null>(null);
  const restoreTimerRef = useRef<number | null>(null);
  const noteTimersRef = useRef<number[]>([]);
  const playReqRef = useRef<number>(0);
  const toneSnapshotRef = useRef<ReturnType<typeof guitarEngine.captureToneSnapshot> | null>(null);

  const clearAllTimers = () => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    noteTimersRef.current.forEach((id) => window.clearTimeout(id));
    noteTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      guitarEngine.stopAllNotes();
      if (toneSnapshotRef.current) {
        const snap = toneSnapshotRef.current;
        toneSnapshotRef.current = null;
        void guitarEngine.restoreToneSnapshot(snap);
      } else {
        guitarEngine.applyRigSettings(ampRig);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qNorm = q.replace(/[.\s-]+/g, '');
    return GUITARIST_PROFILES.filter((g) => {
      if (category !== 'Todos' && g.category !== category) return false;
      if (!q) return true;
      const nameLower = g.name.toLowerCase();
      return (
        nameLower.includes(q) ||
        nameLower.replace(/[.\s-]+/g, '').includes(qNorm) ||
        g.band.toLowerCase().includes(q) ||
        g.scales.some((s) => s.toLowerCase().includes(q)) ||
        g.techniqueLogic.some((t) => t.toLowerCase().includes(q)) ||
        g.guitar.toLowerCase().includes(q) ||
        g.country.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const selected: GuitaristProfile =
    filtered.find((g) => g.id === selectedId) ??
    GUITARIST_PROFILES.find((g) => g.id === selectedId) ??
    GUITARIST_PROFILES[0];

  const stopLick = () => {
    playReqRef.current += 1;
    clearAllTimers();
    guitarEngine.stopAllNotes();
    if (toneSnapshotRef.current) {
      const snap = toneSnapshotRef.current;
      toneSnapshotRef.current = null;
      void guitarEngine.restoreToneSnapshot(snap);
    } else {
      guitarEngine.applyRigSettings(ampRig, true);
    }
    setLoadingId(null);
    setPlayingId(null);
    setLiveNote(null);
  };

  const handlePlayLick = async (profile: GuitaristProfile, useProfileTone: boolean) => {
    const key = `${profile.id}-${useProfileTone ? 'tone' : 'global'}`;
    if (playingId === key || loadingId === key) {
      stopLick();
      return;
    }

    const reqId = ++playReqRef.current;
    clearAllTimers();
    guitarEngine.stopAllNotes();
    setPlayingId(null);
    setLiveNote(null);

    if (useProfileTone && !toneSnapshotRef.current) {
      toneSnapshotRef.current = guitarEngine.captureToneSnapshot();
    } else if (!useProfileTone && toneSnapshotRef.current) {
      const snap = toneSnapshotRef.current;
      toneSnapshotRef.current = null;
      await guitarEngine.restoreToneSnapshot(snap);
    }

    const targetRig: AmpRigSettings = useProfileTone
      ? { ...ampRig, ...profile.rigPatch }
      : ampRig;
    const needsMuted = profile.sampleLick.notes.some((n) => n.technique === 'palm');

    if (!guitarEngine.isRigSoundfontReady(targetRig.ampModel, needsMuted)) {
      setLoadingId(key);
    }

    await guitarEngine.prepareRigAndSoundfont(targetRig, {
      includeMuted: needsMuted,
      isPreview: useProfileTone,
    });
    if (playReqRef.current !== reqId) return;

    setLoadingId(null);
    guitarEngine.applyRigSettings(targetRig, true);
    setPlayingId(key);

    const speedFactor = Math.max(0.4, Math.min(1.25, lickSpeed));
    const lookaheadSec = 0.03;
    let maxEnd = 0;
    const totalNotes = profile.sampleLick.notes.length;

    // Sample-accurate Web Audio API scheduling eliminates setTimeout jitter
    profile.sampleLick.notes.forEach((n, idx) => {
      const scaledOffset = n.offsetSec / speedFactor;
      const scaledDur = n.durSec / speedFactor;
      const end = scaledOffset + scaledDur + lookaheadSec;
      if (end > maxEnd) maxEnd = end;

      guitarEngine.playGuitarNote(n.midi, {
        durationSec: scaledDur,
        technique: n.technique,
        targetMidi: n.targetMidi,
        velocity: n.velocity ?? 0.9,
        startTimeOffset: lookaheadSec + scaledOffset,
      });

      const tid = window.setTimeout(() => {
        if (playReqRef.current !== reqId) return;
        const tech = n.technique && TECH_LABELS[n.technique] ? ` · ${TECH_LABELS[n.technique]}` : '';
        const pct = totalNotes > 0 ? Math.min(100, Math.round(((idx + 1) / totalNotes) * 100)) : 100;
        setLiveNote({ label: `${formatMidi(n.midi)}${tech}`, progress: pct });
      }, Math.max(0, Math.round((lookaheadSec + scaledOffset) * 1000)));
      noteTimersRef.current.push(tid);
    });

    restoreTimerRef.current = window.setTimeout(() => {
      if (playReqRef.current !== reqId) return;
      noteTimersRef.current = [];
      if (useProfileTone && toneSnapshotRef.current) {
        const snap = toneSnapshotRef.current;
        toneSnapshotRef.current = null;
        void guitarEngine.restoreToneSnapshot(snap);
      } else if (useProfileTone) {
        guitarEngine.applyRigSettings(ampRig, true);
      }
      setPlayingId(null);
      setLiveNote(null);
      restoreTimerRef.current = null;
    }, Math.max(1200, Math.round(maxEnd * 1000) + 450));
  };

  const handleApplyTone = (profile: GuitaristProfile) => {
    toneSnapshotRef.current = null;
    guitarEngine.unlockAutoNamForPreset();
    onApplyRigPatch(profile.rigPatch, profile.name);
    setAppliedId(profile.id);
    window.setTimeout(() => {
      setAppliedId((prev) => (prev === profile.id ? null : prev));
    }, 2400);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Guitarristas
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Decifre o equipamento, as escalas, os acordes, a técnica e a mentalidade dos maiores guitarristas e virtuosos do mundo. Ouça o lick característico e aplique o timbre no estúdio inteiro.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar guitarrista, banda, escala..."
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
          {GUITARIST_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Studio Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Guitarist List */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="flex flex-col gap-2 max-h-[680px] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
                Nenhum guitarrista encontrado para “{query}”.
              </div>
            ) : (
              filtered.map((g) => {
                const isSelected = g.id === selected.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedId(g.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                          {g.name}
                        </div>
                        <div className="truncate text-xs text-[var(--text-secondary)]">
                          {g.band}
                        </div>
                      </div>
                      <span className="font-mono-tab text-[10px] font-medium text-[var(--text-muted)] shrink-0">
                        {g.country}
                      </span>
                    </div>
                    <div className="mt-2 truncate text-[11px] text-[var(--text-secondary)]">
                      {g.category} · {g.scales[0]}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Guitarist Logic Inspector */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            {/* Identity & Actions */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{selected.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.country}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tab">{selected.era}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {selected.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{selected.band}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handlePlayLick(selected, true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  {loadingId === `${selected.id}-tone` ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Carregando timbre...
                    </>
                  ) : playingId === `${selected.id}-tone` ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Parar Lick
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Ouvir Lick (Timbre Dele)
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handlePlayLick(selected, false)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
                >
                  {loadingId === `${selected.id}-global` ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-fg)]" />
                      Carregando...
                    </>
                  ) : playingId === `${selected.id}-global` ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current text-[var(--accent-fg)]" />
                      Parar
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                      Meu Timbre
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyTone(selected)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
                >
                  {appliedId === selected.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Aplicado!
                    </>
                  ) : (
                    <>
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Aplicar Timbre Global
                    </>
                  )}
                </button>
                {onOpenLickInPlayer && (
                  <button
                    type="button"
                    onClick={() => onOpenLickInPlayer(selected)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-3 text-xs font-semibold text-[var(--accent-fg)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Estudar no Tab Player
                  </button>
                )}
              </div>
            </div>

            {/* Golden Mental Formula */}
            <div className="mt-4 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-fg)]">
                <Sparkles className="h-3.5 w-3.5" />
                Fórmula Mental de {selected.name}
              </div>
              <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                {selected.keyFormula}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span>
                  Lick de demonstração: <span className="font-medium text-[var(--text-primary)]">{selected.sampleLick.label}</span>
                </span>
                <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                  {[0.5, 0.75, 1].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setLickSpeed(spd)}
                      className={`rounded px-2 py-0.5 font-mono-tab text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        lickSpeed === spd
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={lickSpeed === spd ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>
              {liveNote && playingId?.startsWith(`${selected.id}-`) && (
                <div className="mt-2.5 flex items-center gap-3">
                  <span className="font-mono-tab text-[11px] font-semibold text-[var(--accent-fg)] whitespace-nowrap min-w-[92px]">
                    {liveNote.label}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                    <div
                      className="h-full rounded-full transition-all duration-100"
                      style={{ width: `${liveNote.progress}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Specs Strip */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Afinação & Andamento</div>
                <div className="mt-1 font-mono-tab text-xs font-semibold text-[var(--text-primary)]">
                  {selected.tuning}
                </div>
                <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{selected.bpmFeel}</div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Setup Clássico</div>
                <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{selected.guitar}</div>
                <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{selected.amp}</div>
              </div>
            </div>

            {/* Harmonic & Rhythm Logic */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Music2 className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                  Lógica Harmônica & Melódica
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.harmonicLogic}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Zap className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                  Lógica Rítmica & Pegada
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.rhythmLogic}
                </p>
              </div>
            </div>

            {/* Lists: Scales, Techniques, Effects, Tracks */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Escalas & Modos Preferidos</div>
                <ul className="mt-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                  {selected.scales.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Técnicas Assinatura</div>
                <ul className="mt-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                  {selected.techniqueLogic.map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Pedais & Efeitos-Chave</div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.effects.join(' · ')}
                </p>
              </div>
              <div className="sm:col-span-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    Músicas Essenciais para Estudar (Tablaturas Externas)
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Busca direta em sites oficiais (respeita direitos autorais)
                  </span>
                </div>
                <ul className="mt-2.5 flex flex-col gap-2">
                  {selected.essentialTracks.map((track) => {
                    const searchQuery = encodeURIComponent(`${selected.name} ${track}`);
                    return (
                      <li
                        key={track}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[var(--text-primary)]">{track}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`https://www.songsterr.com/?pattern=${searchQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-fg)] hover:border-[var(--accent)] whitespace-nowrap"
                          >
                            Songsterr <ExternalLink className="h-3 w-3" />
                          </a>
                          <a
                            href={`https://www.ultimate-guitar.com/search.php?search_type=title&value=${searchQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] whitespace-nowrap"
                          >
                            Ultimate Guitar <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
