import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  GitBranch,
  List,
  Loader2,
  Music2,
  Network,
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
  GENRE_FAMILIES,
  GENRE_LOGICS,
  GenreFamily,
  GenreLogic,
} from '../data/genreLogics';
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

interface GenreLogicsViewProps {
  ampRig: AmpRigSettings;
  onApplyRigPatch: (patch: Partial<AmpRigSettings>, label: string) => void;
}

export const GenreLogicsView: React.FC<GenreLogicsViewProps> = ({
  ampRig,
  onApplyRigPatch,
}) => {
  const [family, setFamily] = useState<GenreFamily>('Todos');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'year' | 'name'>('year');
  const [viewMode, setViewMode] = useState<'list' | 'tree'>('list');
  const [selectedId, setSelectedId] = useState<string>(
    GENRE_LOGICS.find((g) => g.id === 'classic-rock')?.id ?? GENRE_LOGICS[0].id
  );
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [sampleSpeed, setSampleSpeed] = useState<number>(1);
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
    const list = GENRE_LOGICS.filter((g) => {
      if (family !== 'Todos' && g.family !== family) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.family.toLowerCase().includes(q) ||
        g.keyArtists.some((a) => a.toLowerCase().includes(q)) ||
        g.scales.some((s) => s.toLowerCase().includes(q)) ||
        g.parents.some((p) => p.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) =>
      sortBy === 'year' ? a.year - b.year || a.name.localeCompare(b.name) : a.name.localeCompare(b.name)
    );
  }, [family, query, sortBy]);

  const selected: GenreLogic =
    filtered.find((g) => g.id === selectedId) ??
    GENRE_LOGICS.find((g) => g.id === selectedId) ??
    GENRE_LOGICS[0];

  // Build evolutionary timeline tree coordinates grouped into 7 chronological columns
  const treeLayout = useMemo(() => {
    const columnsDef = [
      { key: 'roots', label: 'Raízes (<1950)', test: (y: number) => y < 1950 },
      { key: '50s', label: 'Anos 1950', test: (y: number) => y >= 1950 && y < 1960 },
      { key: '60s', label: 'Anos 1960', test: (y: number) => y >= 1960 && y < 1970 },
      { key: '70s', label: 'Anos 1970', test: (y: number) => y >= 1970 && y < 1980 },
      { key: '80s', label: 'Anos 1980', test: (y: number) => y >= 1980 && y < 1990 },
      { key: '90s', label: 'Anos 1990', test: (y: number) => y >= 1990 && y < 2000 },
      { key: '00s', label: '2000+', test: (y: number) => y >= 2000 },
    ];

    const colW = 196;
    const nodeW = 152;
    const nodeH = 38;
    const gapY = 12;
    const padX = 24;
    const headerY = 48;

    const source = filtered.length > 0 ? filtered : GENRE_LOGICS;
    const nameMap = new Map<string, GenreLogic>();
    GENRE_LOGICS.forEach((g) => nameMap.set(g.name.toLowerCase(), g));

    const colBuckets: GenreLogic[][] = columnsDef.map(() => []);
    source.forEach((g) => {
      const idx = columnsDef.findIndex((c) => c.test(g.year));
      colBuckets[idx >= 0 ? idx : columnsDef.length - 1].push(g);
    });

    colBuckets.forEach((bucket) => bucket.sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)));

    const positions = new Map<string, { x: number; y: number; genre: GenreLogic; colIdx: number }>();
    let maxRows = 1;
    colBuckets.forEach((bucket, colIdx) => {
      if (bucket.length > maxRows) maxRows = bucket.length;
      bucket.forEach((g, rowIdx) => {
        positions.set(g.id, {
          x: padX + colIdx * colW,
          y: headerY + rowIdx * (nodeH + gapY),
          genre: g,
          colIdx,
        });
      });
    });

    // Compute edges between visible nodes (or name-matched parent/child)
    const edges: Array<{ from: string; to: string; x1: number; y1: number; x2: number; y2: number }> = [];
    positions.forEach((childPos) => {
      childPos.genre.parents.forEach((pName) => {
        const parent = nameMap.get(pName.toLowerCase());
        if (!parent) return;
        const parentPos = positions.get(parent.id);
        if (!parentPos || parentPos.genre.id === childPos.genre.id) return;
        edges.push({
          from: parent.id,
          to: childPos.genre.id,
          x1: parentPos.x + nodeW,
          y1: parentPos.y + nodeH / 2,
          x2: childPos.x,
          y2: childPos.y + nodeH / 2,
        });
      });
    });

    // Lineage highlight for selected genre (ancestors + direct descendants)
    const ancestorIds = new Set<string>();
    const visitAncestors = (id: string, depth: number) => {
      if (depth > 4) return;
      const g = GENRE_LOGICS.find((x) => x.id === id);
      if (!g) return;
      g.parents.forEach((pName) => {
        const p = nameMap.get(pName.toLowerCase());
        if (p && !ancestorIds.has(p.id)) {
          ancestorIds.add(p.id);
          visitAncestors(p.id, depth + 1);
        }
      });
    };
    visitAncestors(selected.id, 0);

    const childIds = new Set<string>();
    GENRE_LOGICS.forEach((g) => {
      if (g.parents.some((pName) => pName.toLowerCase() === selected.name.toLowerCase())) {
        childIds.add(g.id);
      }
    });

    const width = padX * 2 + columnsDef.length * colW - (colW - nodeW);
    const height = headerY + maxRows * (nodeH + gapY) + 28;

    return {
      columnsDef,
      colBuckets,
      colW,
      nodeW,
      nodeH,
      padX,
      positions,
      edges,
      ancestorIds,
      childIds,
      width,
      height,
      nameMap,
    };
  }, [filtered, selected]);

  const stopSample = () => {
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

  const handlePlaySample = async (genre: GenreLogic, useGenreTone: boolean) => {
    const key = `${genre.id}-${useGenreTone ? 'tone' : 'global'}`;
    if (playingId === key || loadingId === key) {
      stopSample();
      return;
    }

    const reqId = ++playReqRef.current;
    clearAllTimers();
    guitarEngine.stopAllNotes();
    setPlayingId(null);
    setLiveNote(null);

    if (useGenreTone && !toneSnapshotRef.current) {
      toneSnapshotRef.current = guitarEngine.captureToneSnapshot();
    } else if (!useGenreTone && toneSnapshotRef.current) {
      const snap = toneSnapshotRef.current;
      toneSnapshotRef.current = null;
      await guitarEngine.restoreToneSnapshot(snap);
    }

    const targetRig: AmpRigSettings = useGenreTone
      ? { ...ampRig, ...genre.rigPatch }
      : ampRig;
    const needsMuted = genre.sampleNotes.some((n) => n.technique === 'palm');

    if (!guitarEngine.isRigSoundfontReady(targetRig.ampModel, needsMuted)) {
      setLoadingId(key);
    }

    await guitarEngine.prepareRigAndSoundfont(targetRig, {
      includeMuted: needsMuted,
      isPreview: useGenreTone,
    });
    if (playReqRef.current !== reqId) return;

    setLoadingId(null);
    guitarEngine.applyRigSettings(targetRig, true);
    setPlayingId(key);

    const speedFactor = Math.max(0.4, Math.min(1.25, sampleSpeed));
    const lookaheadSec = 0.03;
    let maxEnd = 0;
    const totalNotes = genre.sampleNotes.length;

    // Sample-accurate Web Audio API scheduling eliminates setTimeout jitter
    genre.sampleNotes.forEach((n, idx) => {
      const scaledOffset = n.offsetSec / speedFactor;
      const scaledDur = n.durSec / speedFactor;
      const end = scaledOffset + scaledDur + lookaheadSec;
      if (end > maxEnd) maxEnd = end;

      guitarEngine.playGuitarNote(n.midi, {
        durationSec: scaledDur,
        technique: n.technique,
        velocity: 0.9,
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
      if (useGenreTone && toneSnapshotRef.current) {
        const snap = toneSnapshotRef.current;
        toneSnapshotRef.current = null;
        void guitarEngine.restoreToneSnapshot(snap);
      } else if (useGenreTone) {
        guitarEngine.applyRigSettings(ampRig, true);
      }
      setPlayingId(null);
      setLiveNote(null);
      restoreTimerRef.current = null;
    }, Math.max(1200, Math.round(maxEnd * 1000) + 450));
  };

  const handleApplyTone = (genre: GenreLogic) => {
    toneSnapshotRef.current = null;
    guitarEngine.unlockAutoNamForPreset();
    onApplyRigPatch(genre.rigPatch, genre.name);
    setAppliedId(genre.id);
    window.setTimeout(() => {
      setAppliedId((prev) => (prev === genre.id ? null : prev));
    }, 2400);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Gêneros
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Explore {GENRE_LOGICS.length} gêneros e subgêneros do rock e suas raízes (do Clássico e Blues ao Djent, Shoegaze e Rock Brasileiro). Veja origens, afinações, progressões, escalas, BPM e ouça o timbre típico de cada estilo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar gênero, banda, escala..."
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div className="flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={viewMode === 'list' ? { backgroundColor: 'var(--accent)' } : undefined}
              >
                <List className="h-3.5 w-3.5" />
                Lista
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'tree'
                    ? 'text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={viewMode === 'tree' ? { backgroundColor: 'var(--accent)' } : undefined}
              >
                <Network className="h-3.5 w-3.5" />
                Árvore Evolutiva
              </button>
            </div>
            {viewMode === 'list' && (
              <button
                type="button"
                onClick={() => setSortBy((s) => (s === 'year' ? 'name' : 'year'))}
                className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              >
                Ordem: {sortBy === 'year' ? 'Linha do tempo' : 'A–Z'}
              </button>
            )}
          </div>
        </div>

        {/* Family Filters */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
          {GENRE_FAMILIES.map((fam) => {
            const active = family === fam;
            return (
              <button
                key={fam}
                type="button"
                onClick={() => setFamily(fam)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {fam}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Evolutionary Tree Mode */}
      {viewMode === 'tree' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">
                Árvore Evolutiva Interativa ({filtered.length} gêneros)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                Selecionado / Linhagem ativa
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-emerald-500/70 bg-emerald-500/20" />
                Raiz ancestral
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-sky-400/70 bg-sky-400/20" />
                Derivado direto
              </span>
            </div>
            <span className="font-mono-tab text-[11px] text-[var(--text-muted)]">
              Role horizontalmente e clique em qualquer gênero
            </span>
          </div>

          <div className="overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[#060608] max-h-[540px]">
            <div
              className="relative"
              style={{ width: `${treeLayout.width}px`, height: `${treeLayout.height}px` }}
            >
              {/* Decade Column Headers */}
              {treeLayout.columnsDef.map((col, idx) => (
                <div
                  key={col.key}
                  className="sticky top-0 z-20 flex h-9 items-center border-b border-[var(--border-hairline)] bg-[#0b0b0f]/95 px-2 font-mono-tab text-[11px] font-semibold text-[var(--text-secondary)] backdrop-blur-xs"
                  style={{
                    position: 'absolute',
                    left: `${treeLayout.padX + idx * treeLayout.colW}px`,
                    width: `${treeLayout.nodeW}px`,
                  }}
                >
                  {col.label} ({treeLayout.colBuckets[idx].length})
                </div>
              ))}

              {/* Curved Bezier SVG Connectors */}
              <svg
                width={treeLayout.width}
                height={treeLayout.height}
                className="pointer-events-none absolute inset-0 z-0"
                aria-hidden="true"
              >
                {treeLayout.edges.map((edge, idx) => {
                  const isLineage =
                    edge.to === selected.id ||
                    edge.from === selected.id ||
                    (treeLayout.ancestorIds.has(edge.from) && treeLayout.ancestorIds.has(edge.to));
                  const dx = Math.max(24, (edge.x2 - edge.x1) * 0.5);
                  const d = `M ${edge.x1} ${edge.y1} C ${edge.x1 + dx} ${edge.y1}, ${edge.x2 - dx} ${edge.y2}, ${edge.x2} ${edge.y2}`;
                  return (
                    <path
                      key={`${edge.from}-${edge.to}-${idx}`}
                      d={d}
                      fill="none"
                      stroke={isLineage ? 'var(--accent)' : '#71717a'}
                      strokeWidth={isLineage ? 2 : 1}
                      strokeOpacity={isLineage ? 0.92 : 0.14}
                    />
                  );
                })}
              </svg>

              {/* Clickable Genre Nodes */}
              {Array.from(treeLayout.positions.values()).map(({ x, y, genre }) => {
                const isSelected = genre.id === selected.id;
                const isAncestor = treeLayout.ancestorIds.has(genre.id);
                const isChild = treeLayout.childIds.has(genre.id);
                const dim = !isSelected && !isAncestor && !isChild;

                return (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => setSelectedId(genre.id)}
                    style={{
                      left: `${x}px`,
                      top: `${y}px`,
                      width: `${treeLayout.nodeW}px`,
                      height: `${treeLayout.nodeH}px`,
                      ...(isSelected
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-text)',
                            borderColor: 'var(--accent)',
                          }
                        : undefined),
                    }}
                    className={`absolute z-10 flex flex-col justify-center rounded-lg border px-2.5 text-left transition-all ${
                      isSelected
                        ? 'shadow-lg scale-[1.03]'
                        : isAncestor
                          ? 'border-emerald-500/70 bg-emerald-950/60 text-emerald-100 hover:border-emerald-400'
                          : isChild
                            ? 'border-sky-400/70 bg-sky-950/60 text-sky-100 hover:border-sky-300'
                            : `border-zinc-700/70 bg-zinc-900/90 text-zinc-200 hover:border-[var(--accent)] ${
                                dim ? 'opacity-70 hover:opacity-100' : ''
                              }`
                    }`}
                  >
                    <span className="truncate font-display text-[11px] font-bold leading-tight">
                      {genre.name}
                    </span>
                    <span
                      className={`font-mono-tab text-[9.5px] leading-tight ${
                        isSelected ? 'opacity-85' : 'text-zinc-400'
                      }`}
                    >
                      {genre.year} · {genre.family.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Master-Detail Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Scrollable Genre Catalog */}
        {viewMode === 'list' && (
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-[var(--text-muted)]">
              <span>{filtered.length} gêneros exibidos</span>
              <span className="font-mono-tab">Inspirado em Types of Rock</span>
            </div>
            <div className="flex flex-col gap-1.5 max-h-[680px] overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
                  Nenhum gênero encontrado para “{query}”.
                </div>
              ) : (
                filtered.map((g) => {
                  const isSelected = g.id === selected.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedId(g.id)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                          {g.name}
                        </span>
                        <span className="font-mono-tab text-[11px] font-semibold text-[var(--accent-fg)] shrink-0">
                          {g.year}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                        {g.family} · {g.bpmRange}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Selected Genre Logic Inspector */}
        <div className={viewMode === 'list' ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'}>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{selected.family}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tab">Origem: {selected.year}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {selected.name}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Principais nomes: <span className="font-medium text-[var(--text-primary)]">{selected.keyArtists.join(' · ')}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handlePlaySample(selected, true)}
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
                      Parar Sample
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Ouvir Estilo
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handlePlaySample(selected, false)}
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
              </div>
            </div>

            {/* Key Formula */}
            <div className="mt-4 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-fg)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Essência Sonora de {selected.name}
                </div>
                <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                  {[0.5, 0.75, 1].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSampleSpeed(spd)}
                      className={`rounded px-2 py-0.5 font-mono-tab text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        sampleSpeed === spd
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={sampleSpeed === spd ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                {selected.keyFormula}
              </p>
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

            {/* Evolutionary Roots & Technical Specs */}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <GitBranch className="h-3 w-3" />
                  Raízes Evolutivas
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.parents.length > 0 ? (
                    selected.parents.map((pName) => {
                      const match = treeLayout.nameMap.get(pName.toLowerCase());
                      return match ? (
                        <button
                          key={pName}
                          type="button"
                          onClick={() => setSelectedId(match.id)}
                          className="rounded-md border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-fg)] hover:border-[var(--accent)]"
                        >
                          {pName}
                        </button>
                      ) : (
                        <span
                          key={pName}
                          className="text-xs font-semibold text-[var(--text-primary)]"
                        >
                          {pName}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Gênero matriz (raiz original)
                    </span>
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Andamento Típico</div>
                <div className="mt-1 font-mono-tab text-xs font-semibold text-[var(--text-primary)]">
                  {selected.bpmRange}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Afinação Comum</div>
                <div className="mt-1 font-mono-tab text-xs font-semibold text-[var(--text-primary)]">
                  {selected.tuning}
                </div>
              </div>
            </div>

            {/* Harmony & Rhythm */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Music2 className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                  Lógica Harmônica & Progressão
                </div>
                <div className="mt-2 font-mono-tab text-xs font-semibold text-[var(--accent-fg)]">
                  {selected.progression}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.harmonicLogic}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Zap className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                  Lógica Rítmica & Groove
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.rhythmLogic}
                </p>
              </div>
            </div>

            {/* Scales & Tone */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Escalas & Modos Mais Usados</div>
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
                <div className="text-xs font-semibold text-[var(--text-primary)]">Lógica de Timbre & Equipamento</div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selected.toneLogic}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
              Taxonomia inspirada na árvore evolutiva de gêneros do projeto BiblioVerse — Types of Rock (typesofrock.biblioverse.org).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
