import React, { useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, Play, Volume2 } from 'lucide-react';
import {
  CHORD_DICTIONARY,
  NOTE_NAMES,
  SCALES_LIBRARY,
} from '../data/guitarLibrary';
import {
  buildExtendedHarmonicField,
  CAGED_SHAPES,
  CHORD_SYMBOL_GLOSSARY,
  EXTENDED_CHORDS,
  FieldMode,
  THEORY_TOPICS,
  TheoryDemoAction,
  transposeCagedShape,
} from '../data/theoryAndStudy';
import { ChordShape } from '../types/studio';
import { SEVEN_STRING_CHORDS } from '../data/sevenStringLibrary';
import { useStudioPrefs } from '../context/StudioPrefsContext';
import { guitarEngine } from '../lib/guitarAudioEngine';
import {
  CURATED_PROGRESSIONS,
  downloadProgressionMidi,
  resolveProgressionChords,
} from '../lib/midiExport';
import { FretboardView } from './FretboardView';
import {
  analyzeChordFingering,
  FINGER_LIST,
  FINGER_STYLES,
  FingerNumber,
} from '../lib/chordFingering';
import {
  ChordChangeTrainerPanel,
  ChordFinderPanel,
  CircleOfFifthsPanel,
} from './HarmonyExtras';
import { TheoryChartsPanel } from './TheoryChartsPanel';

const LOW_TO_HIGH_MIDI = [40, 45, 50, 55, 59, 64];
const LOW_TO_HIGH_MIDI_7 = [35, 40, 45, 50, 55, 59, 64];

const FingerColorLegend: React.FC = () => (
  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[11px]">
    <span className="font-semibold text-[var(--text-secondary)]">Dedos:</span>
    {FINGER_LIST.map((f) => (
      <span key={f.id} className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
        <span
          className="inline-flex h-4 w-4 items-center justify-center rounded-full font-mono-tab text-[9.5px] font-bold"
          style={{ backgroundColor: f.color, color: f.textColor }}
        >
          {f.id}
        </span>
        <span className="text-[var(--text-secondary)]">{f.full}</span>
      </span>
    ))}
    <span className="ml-1 inline-flex items-center gap-1 text-[var(--text-muted)]">
      <span className="font-mono-tab">○</span> Solta
    </span>
    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
      <span className="font-mono-tab">×</span> Abafada
    </span>
  </div>
);

const ChordDiagramSvg: React.FC<{ chord: ChordShape; altIndex?: number }> = ({
  chord,
  altIndex = 0,
}) => {
  const analysis = useMemo(() => analyzeChordFingering(chord), [chord]);
  const solution =
    analysis.alternatives[altIndex % Math.max(1, analysis.alternatives.length)] ?? analysis.primary;

  const { leftHanded } = useStudioPrefs();
  const baseFret = chord.baseFret ?? 1;
  const numStrings = chord.frets.length;
  const strings = Array.from({ length: numStrings }, (_, i) => i);
  const frets = [0, 1, 2, 3, 4];
  const stepX = numStrings === 7 ? 15 : 16;
  const startX = numStrings === 7 ? 19 : 22;
  const endX = startX + (numStrings - 1) * stepX;
  const viewWidth = endX + 18;
  const strX = (s: number) => startX + (leftHanded ? numStrings - 1 - s : s) * stepX;

  // Map string indices already drawn inside a barre bar so we avoid double-labeling them awkwardly
  const barreCoveredKeys = new Set<string>();
  solution.barres.forEach((b) => {
    for (let s = b.fromString; s <= b.toString; s++) {
      if (chord.frets[s] === b.fret && solution.fingers[s] === b.finger) {
        barreCoveredKeys.add(`${s}:${b.fret}`);
      }
    }
  });

  return (
    <svg
      viewBox={`0 0 ${viewWidth} 128`}
      className={numStrings === 7 ? 'h-32 w-32 select-none' : 'h-32 w-28 select-none'}
      role="img"
      aria-label={`Diagrama do acorde ${chord.symbol} — ${solution.label}`}
    >
      {/* Base fret label */}
      {baseFret > 1 && (
        <text x="4" y="34" fontSize="10" fontWeight="700" fill="var(--text-secondary)" fontFamily="JetBrains Mono, monospace">
          {baseFret}ª
        </text>
      )}

      {/* Nut or top fret */}
      <line
        x1={startX}
        y1="22"
        x2={endX}
        y2="22"
        stroke="var(--text-primary)"
        strokeWidth={baseFret === 1 ? 4 : 1.5}
      />

      {/* Horizontal frets */}
      {frets.map((f) => (
        <line
          key={f}
          x1={startX}
          y1={22 + f * 22}
          x2={endX}
          y2={22 + f * 22}
          stroke="var(--border-hairline)"
          strokeWidth="1.2"
        />
      ))}

      {/* Vertical strings (6 or 7 strings, mirrored when leftHanded) */}
      {strings.map((s) => {
        const sx = strX(s);
        const isLowB = numStrings === 7 && s === 0;
        return (
          <line
            key={s}
            x1={sx}
            y1="22"
            x2={sx}
            y2="110"
            stroke={isLowB ? 'var(--accent-fg)' : 'var(--text-muted)'}
            strokeOpacity={isLowB ? 0.85 : 1}
            strokeWidth={isLowB ? 2.0 : 1.6 - (s - (numStrings === 7 ? 1 : 0)) * 0.14}
          />
        );
      })}

      {/* Auto-detected Barre indicator(s) colored by finger */}
      {solution.barres.map((barre) => {
        if (barre.fret < baseFret || barre.fret > baseFret + 3) return null;
        const style = FINGER_STYLES[barre.finger];
        const x1 = strX(barre.fromString);
        const x2 = strX(barre.toString);
        const x = Math.min(x1, x2) - 6;
        const y = 22 + (barre.fret - baseFret) * 22 + 4.5;
        const width = Math.abs(x2 - x1) + 12;
        return (
          <g key={`barre-${barre.finger}-${barre.fret}-${barre.fromString}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height="13"
              rx="6.5"
              fill={style.color}
              opacity={0.94}
            />
            <text
              x={x + width / 2}
              y={y + 9.5}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill={style.textColor}
              fontFamily="JetBrains Mono, monospace"
            >
              {barre.finger}
            </text>
          </g>
        );
      })}

      {/* Open / mute / finger-colored markers */}
      {chord.frets.map((fret, sIdx) => {
        const cx = strX(sIdx);
        if (fret === -1) {
          return (
            <text
              key={sIdx}
              x={cx}
              y="14"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--text-muted)"
            >
              ×
            </text>
          );
        }
        if (fret === 0) {
          return (
            <circle
              key={sIdx}
              cx={cx}
              cy="11"
              r="4"
              fill="none"
              stroke="var(--text-secondary)"
              strokeWidth="1.5"
            />
          );
        }
        const relFret = fret - baseFret + 1;
        if (relFret < 1 || relFret > 4) return null;
        if (barreCoveredKeys.has(`${sIdx}:${fret}`)) return null;
        const cy = 22 + (relFret - 1) * 22 + 11;
        const fingerNum = solution.fingers[sIdx];
        const fStyle =
          fingerNum >= 1 && fingerNum <= 4 ? FINGER_STYLES[fingerNum as FingerNumber] : null;
        return (
          <g key={sIdx}>
            <circle
              cx={cx}
              cy={cy}
              r="7.2"
              fill={fStyle ? fStyle.color : 'var(--accent)'}
            />
            {fingerNum > 0 && (
              <text
                x={cx}
                y={cy + 3.2}
                textAnchor="middle"
                fontSize="8.8"
                fontWeight="700"
                fill={fStyle ? fStyle.textColor : 'var(--accent-text)'}
                fontFamily="JetBrains Mono, monospace"
              >
                {fingerNum}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const HarmonyView: React.FC = () => {
  const { sevenString } = useStudioPrefs();
  const [subTab, setSubTab] = useState<
    'chords' | 'caged' | 'charts' | 'circle' | 'finder' | 'trainer' | 'scales' | 'field' | 'theory'
  >('chords');
  const [chordCat, setChordCat] = useState<string>('Todos');
  const [rootIdx, setRootIdx] = useState<number>(9); // A
  const [cagedRootIdx, setCagedRootIdx] = useState<number>(0); // C
  const [scaleId, setScaleId] = useState<string>('penta-min');
  const [fieldMode, setFieldMode] = useState<FieldMode>('major');
  const [altIndexMap, setAltIndexMap] = useState<Record<string, number>>({});
  const cycleAlt = (id: string, total: number) => {
    if (total <= 1) return;
    setAltIndexMap((prev) => ({ ...prev, [id]: ((prev[id] ?? 0) + 1) % total }));
  };

  const allChords = useMemo(
    () => (sevenString ? SEVEN_STRING_CHORDS : [...CHORD_DICTIONARY, ...EXTENDED_CHORDS]),
    [sevenString]
  );
  const chordCategories = useMemo(
    () =>
      sevenString
        ? ['Todos', 'Power Chord', 'Maior', 'Menor', 'Sétima', 'Sus & Extensões']
        : [
            'Todos',
            'Maior',
            'Menor',
            'Power Chord',
            'Pestana',
            'Sétima',
            'Sus & Extensões',
            'Extensões & 9ª',
            'Dim / Aug / m7(b5)',
            'Slash (Baixo)',
          ],
    [sevenString]
  );
  const filteredChords = useMemo(() => {
    const CHROMATIC_ORDER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const FLAT_TO_SHARP: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
    const MAJOR_IDS = new Set(CHROMATIC_ORDER);
    const MINOR_IDS = new Set(CHROMATIC_ORDER.map((r) => `${r}m`));

    const rankChord = (sym: string) => {
      const m = sym.match(/^([A-G][#b]?)/);
      if (!m) return 99;
      const root = FLAT_TO_SHARP[m[1]] ?? m[1];
      const idx = CHROMATIC_ORDER.indexOf(root);
      return idx === -1 ? 99 : idx;
    };

    const byChromatic = (list: ChordShape[]) =>
      [...list].sort((a, b) => rankChord(a.symbol) - rankChord(b.symbol) || a.symbol.localeCompare(b.symbol));

    if (sevenString) {
      if (chordCat === 'Todos' || !chordCategories.includes(chordCat)) {
        const ordered = chordCategories
          .filter((c) => c !== 'Todos')
          .flatMap((cat) => byChromatic(allChords.filter((c) => c.category === cat)));
        const seen = new Set(ordered.map((c) => c.id));
        return [...ordered, ...byChromatic(allChords.filter((c) => !seen.has(c.id)))];
      }
      return byChromatic(allChords.filter((c) => c.category === chordCat));
    }

    if (chordCat === 'Maior') {
      return byChromatic(allChords.filter((c) => c.category === 'Maior' || MAJOR_IDS.has(c.symbol)));
    }

    if (chordCat === 'Menor') {
      return byChromatic(allChords.filter((c) => c.category === 'Menor' || MINOR_IDS.has(c.symbol)));
    }

    if (chordCat === 'Todos' || !chordCategories.includes(chordCat)) {
      const majors = byChromatic(allChords.filter((c) => c.category === 'Maior' || MAJOR_IDS.has(c.symbol)));
      const minors = byChromatic(allChords.filter((c) => c.category === 'Menor' || MINOR_IDS.has(c.symbol)));
      const shownIds = new Set([...majors, ...minors].map((c) => c.id));
      const rest = chordCategories
        .filter((cat) => cat !== 'Todos' && cat !== 'Maior' && cat !== 'Menor')
        .flatMap((cat) => byChromatic(allChords.filter((c) => !shownIds.has(c.id) && c.category === cat)));
      const finalSeen = new Set([...majors, ...minors, ...rest].map((c) => c.id));
      const leftovers = byChromatic(allChords.filter((c) => !finalSeen.has(c.id)));
      return [...majors, ...minors, ...rest, ...leftovers];
    }

    return byChromatic(allChords.filter((c) => c.category === chordCat));
  }, [allChords, chordCat, chordCategories, sevenString]);

  const cagedCards = useMemo(
    () => CAGED_SHAPES.map((def) => ({ def, shape: transposeCagedShape(def, cagedRootIdx) })),
    [cagedRootIdx]
  );

  const selectedScale = useMemo(
    () => SCALES_LIBRARY.find((s) => s.id === scaleId) ?? SCALES_LIBRARY[0],
    [scaleId]
  );

  const harmonicField = useMemo(
    () => buildExtendedHarmonicField(rootIdx, fieldMode),
    [rootIdx, fieldMode]
  );

  const playChordShape = (chord: ChordShape) => {
    const tuning = chord.frets.length === 7 ? LOW_TO_HIGH_MIDI_7 : LOW_TO_HIGH_MIDI;
    const midis = chord.frets
      .map((f, sIdx) => (f >= 0 ? tuning[sIdx] + f : -1))
      .filter((m) => m > 0);
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playChord(midis, true, 2.0, 0.78);
    });
  };

  const playScalePreview = () => {
    const baseMidi = 45 + (rootIdx - 9 + 12) % 12;
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      selectedScale.intervals.concat([12]).forEach((iv, i) => {
        guitarEngine.playGuitarNote(baseMidi + iv, {
          durationSec: 0.65,
          startTimeOffset: i * 0.24,
          velocity: 0.85,
        });
      });
    });
  };

  const playTheoryDemo = (demo: TheoryDemoAction) => {
    if (demo.type === 'metronome-sync') {
      const ctx = guitarEngine.ensureContext();
      const base = ctx.currentTime + 0.04;
      const beat = 0.5;
      // 4/4 pulse with highlighted upbeat syncopation
      [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((b, i) => {
        const isDown = i === 0;
        const isSync = i === 3 || i === 5;
        guitarEngine.playMetronomeClick(isDown, !isSync && i % 2 === 1, 'wood', base + b * beat);
      });
      return;
    }
    if (demo.type === 'metronome-triple') {
      const ctx = guitarEngine.ensureContext();
      const base = ctx.currentTime + 0.04;
      const eighth = 0.26;
      for (let i = 0; i < 12; i++) {
        const isAccent = i === 0 || i === 6;
        const isPulse = i === 3 || i === 9;
        guitarEngine.playMetronomeClick(isAccent, !isAccent && !isPulse, 'rimshot', base + i * eighth);
      }
      return;
    }
    if (demo.type === 'chord' && demo.midis) {
      void guitarEngine.prepareRigAndSoundfont().then(() => {
        guitarEngine.playChord(demo.midis!, true, 1.9, 0.8);
      });
      return;
    }
    if (demo.type === 'notes' && demo.midis) {
      const step = demo.stepSec ?? 0.45;
      void guitarEngine.prepareRigAndSoundfont().then(() => {
        demo.midis!.forEach((m, i) => {
          guitarEngine.playGuitarNote(m, {
            durationSec: Math.max(0.55, step * 1.4),
            startTimeOffset: 0.03 + i * step,
            velocity: 0.88,
          });
        });
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {sevenString
              ? 'Acordes & Escalas · Guitarra de 7 Cordas'
              : 'Acordes, CAGED, Escalas & Teoria'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {sevenString
              ? `Exibindo apenas os ${allChords.length} acordes exclusivos para 7 cordas (B–E–A–D–G–B–e). Acordes de 6 cordas ficam ocultos.`
              : `Dicionário estendido (${allChords.length} acordes), sistema CAGED nos 12 tons, campos harmônicos (incluindo Maior Melódica), glossário de cifras e lições interativas.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {[
            { id: 'chords', label: 'Acordes' },
            { id: 'caged', label: 'CAGED' },
            { id: 'charts', label: 'Gráficos' },
            { id: 'circle', label: 'Círculo 5ªs' },
            { id: 'finder', label: 'Identificador' },
            { id: 'trainer', label: 'Troca' },
            { id: 'scales', label: 'Escalas' },
            { id: 'field', label: 'Campos' },
            { id: 'theory', label: 'Teoria' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id as typeof subTab)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === item.id
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={subTab === item.id ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHORDS */}
      {subTab === 'chords' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 w-fit">
              {chordCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChordCat(c)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    chordCat === c
                      ? 'text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={chordCat === c ? { backgroundColor: 'var(--accent)' } : undefined}
                >
                  {c}
                </button>
              ))}
            </div>
            <FingerColorLegend />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredChords.map((chord) => {
              const analysis = analyzeChordFingering(chord);
              const altIdx = (altIndexMap[chord.id] ?? 0) % Math.max(1, analysis.alternatives.length);
              const activeSol = analysis.alternatives[altIdx] ?? analysis.primary;
              return (
                <div
                  key={chord.id}
                  onClick={() => playChordShape(chord)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playChordShape(chord);
                    }
                  }}
                  className="group flex cursor-pointer flex-col items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-center transition-colors hover:border-[var(--accent)]/60"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-display text-xl font-bold text-[var(--text-primary)]">
                      {chord.symbol}
                    </span>
                    <Volume2 className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-fg)]" />
                  </div>
                  <span className="mt-0.5 self-start text-xs text-[var(--text-secondary)]">
                    {chord.name} · {chord.category}
                  </span>
                  <div className="mt-2">
                    <ChordDiagramSvg chord={chord} altIndex={altIdx} />
                  </div>
                  <div className="mt-1 flex w-full items-center justify-between gap-2 text-[10.5px]">
                    <span className="truncate text-[var(--text-muted)]" title={activeSol.label}>
                      {activeSol.label}
                    </span>
                    {analysis.alternatives.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          cycleAlt(chord.id, analysis.alternatives.length);
                        }}
                        className="shrink-0 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-fg)]"
                        title="Alternar digitação alternativa"
                      >
                        Alt {altIdx + 1}/{analysis.alternatives.length}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CAGED INTERACTIVE SYSTEM */}
      {subTab === 'caged' && (
        <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Sistema CAGED Móvel nos 12 Tons
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Escolha a tônica para ver e ouvir as 5 formas conectadas ({NOTE_NAMES[cagedRootIdx]} Maior) ao longo de todo o braço.
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {NOTE_NAMES.map((n, idx) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCagedRootIdx(idx)}
                  className={`h-8 w-8 rounded-md font-mono-tab text-xs font-semibold transition-colors ${
                    cagedRootIdx === idx
                      ? 'text-[var(--accent-text)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={cagedRootIdx === idx ? { backgroundColor: 'var(--accent)' } : undefined}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <FingerColorLegend />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cagedCards.map(({ def, shape }) => {
              const analysis = analyzeChordFingering(shape);
              const altIdx = (altIndexMap[shape.id] ?? 0) % Math.max(1, analysis.alternatives.length);
              return (
                <div
                  key={def.id}
                  onClick={() => playChordShape(shape)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playChordShape(shape);
                    }
                  }}
                  className="group flex cursor-pointer flex-col items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-center transition-colors hover:border-[var(--accent)]"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono-tab text-xs font-bold text-[var(--accent-fg)]">
                      {def.label}
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-fg)]" />
                  </div>
                  <span className="mt-0.5 self-start font-display text-lg font-bold text-[var(--text-primary)]">
                    {shape.symbol} <span className="text-xs font-normal text-[var(--text-muted)]">({shape.baseFret ?? 1}ª casa)</span>
                  </span>
                  <div className="mt-2">
                    <ChordDiagramSvg chord={shape} altIndex={altIdx} />
                  </div>
                  {analysis.alternatives.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cycleAlt(shape.id, analysis.alternatives.length);
                      }}
                      className="mt-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tab text-[10px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-fg)]"
                    >
                      Alt {altIdx + 1}/{analysis.alternatives.length}
                    </button>
                  )}
                  <p className="mt-2 text-left text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {def.tip}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCALES */}
      {subTab === 'scales' && (
        <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Tônica</label>
                <div className="flex flex-wrap gap-1">
                  {NOTE_NAMES.map((n, idx) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRootIdx(idx)}
                      className={`h-8 w-8 rounded-md font-mono-tab text-xs font-semibold transition-colors ${
                        rootIdx === idx
                          ? 'text-[var(--accent-text)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={rootIdx === idx ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Escala / Modo</label>
                <select
                  value={scaleId}
                  onChange={(e) => setScaleId(e.target.value)}
                  className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]"
                >
                  {SCALES_LIBRARY.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={playScalePreview}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              <Volume2 className="h-3.5 w-3.5" />
              Ouvir Escala
            </button>
          </div>

          <div className="rounded-lg bg-[var(--bg-canvas)] p-3.5 text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-semibold text-[var(--text-primary)]">
                {NOTE_NAMES[rootIdx]} {selectedScale.name}
              </span>
              <span className="font-mono-tab text-xs text-[var(--accent-fg)]">
                Fórmula: {selectedScale.formula.join(' · ')}
              </span>
              <span className="font-mono-tab text-xs text-[var(--text-secondary)]">
                Notas: {selectedScale.intervals.map((iv) => NOTE_NAMES[(rootIdx + iv) % 12]).join(' - ')}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{selectedScale.vibe}</p>
          </div>

          <FretboardView
            scaleRoot={rootIdx}
            scaleIntervals={selectedScale.intervals}
            fretCount={15}
            onNoteClick={(_, __, midi) => {
              void guitarEngine.prepareRigAndSoundfont().then(() => {
                guitarEngine.playGuitarNote(midi, { durationSec: 1.2 });
              });
            }}
          />
        </div>
      )}

      {/* HARMONIC FIELD */}
      {subTab === 'field' && (
        <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">Tonalidade</label>
                <div className="flex flex-wrap gap-1">
                  {NOTE_NAMES.map((n, idx) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRootIdx(idx)}
                      className={`h-8 w-8 rounded-md font-mono-tab text-xs font-semibold transition-colors ${
                        rootIdx === idx
                          ? 'text-[var(--accent-text)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={rootIdx === idx ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">Modo / Escala</label>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-canvas)] p-1">
                  {([
                    { id: 'major', label: 'Maior' },
                    { id: 'minor', label: 'Menor' },
                    { id: 'harmonic-minor', label: 'Menor Harm.' },
                    { id: 'melodic-major', label: 'Maior Melód.' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setFieldMode(m.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                        fieldMode === m.id ? 'text-[var(--accent-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={fieldMode === m.id ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
            {harmonicField.map((chord) => (
              <button
                key={chord.degree}
                type="button"
                onClick={() => {
                  void guitarEngine.prepareRigAndSoundfont().then(() => {
                    guitarEngine.playChord(chord.midis, true, 1.8, 0.78);
                  });
                }}
                className="flex flex-col items-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-[var(--accent)]"
              >
                <span className="font-mono-tab text-xs font-semibold text-[var(--accent-fg)]">
                  {chord.degree}
                </span>
                <span className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                  {chord.symbol}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">{chord.quality}</span>
                <span className="mt-1.5 text-[10px] leading-snug text-[var(--text-muted)]">
                  <strong className="text-[var(--text-secondary)]">Riemann:</strong> {chord.riemannFn}
                </span>
                <span className="mt-0.5 text-[10px] leading-snug text-[var(--text-muted)]">
                  <strong className="text-[var(--text-secondary)]">Schoenberg:</strong> {chord.schoenbergFn}
                </span>
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Progressões Modais &amp; Exportação MIDI em {NOTE_NAMES[rootIdx]}
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Inspirado na catalogação por algarismos romanos de <span className="font-mono-tab">ldrolez/free-midi-chords</span> (MIT). Ouça na guitarra ou baixe o <span className="font-mono-tab">.mid</span> pronto para o Tab Player ou sua DAW.
                </p>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {CURATED_PROGRESSIONS.map((prog) => {
                const resolved = resolveProgressionChords(prog, rootIdx);
                return (
                  <div
                    key={prog.id}
                    className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tab text-[10.5px] font-semibold text-[var(--accent-fg)]">
                          {prog.romanLabel}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {prog.style}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-bold text-[var(--text-primary)]">
                        {prog.title}
                      </div>
                      <div className="mt-1 font-mono-tab text-[11px] text-[var(--text-secondary)]">
                        {resolved.map((c) => c.symbol).join(' – ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void guitarEngine.prepareRigAndSoundfont().then(() => {
                            resolved.forEach((chord, pos) => {
                              window.setTimeout(() => {
                                guitarEngine.playChord(chord.midis, true, 1.15, 0.78);
                              }, pos * 900);
                            });
                          });
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
                        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                      >
                        <Play className="h-3 w-3" />
                        Ouvir
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadProgressionMidi(prog, rootIdx)}
                        className="inline-flex items-center justify-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                        title={`Baixar progressão ${prog.title} em ${NOTE_NAMES[rootIdx]} como arquivo .mid`}
                      >
                        <Download className="h-3 w-3" />
                        .MID
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE THEORY & CHORD SYMBOL GLOSSARY */}
      {subTab === 'theory' && (
        <div className="flex flex-col gap-5">
          {/* Interactive Theory Cards */}
          <div className="grid gap-4 lg:grid-cols-2">
            {THEORY_TOPICS.map((topic) => (
              <article
                key={topic.id}
                className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-fg)]">
                  <BookOpen className="h-3.5 w-3.5" />
                  {topic.badge}
                </div>
                <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                  {topic.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {topic.summary}
                </p>
                <ul className="mt-3 flex flex-col gap-1.5 text-xs text-[var(--text-secondary)]">
                  {topic.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {topic.demos.map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => playTheoryDemo(demo)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:border-[var(--accent)]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {demo.label}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Chord Symbol Glossary */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Glossário Interativo de Cifras
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Clique em qualquer cifra para ouvir a sonoridade típica com o seu timbre atual.
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {CHORD_SYMBOL_GLOSSARY.map((entry) => (
                <button
                  key={entry.symbol}
                  type="button"
                  onClick={() => {
                    void guitarEngine.prepareRigAndSoundfont().then(() => {
                      guitarEngine.playChord(entry.exampleMidis, true, 1.7, 0.78);
                    });
                  }}
                  className="group flex flex-col items-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono-tab text-sm font-bold text-[var(--accent-fg)]">
                      {entry.symbol}
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-fg)]" />
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {entry.name}
                  </div>
                  <div className="mt-0.5 font-mono-tab text-[10px] text-[var(--text-muted)]">
                    Fórmula: {entry.formula}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {entry.meaning}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Official Study Credits & Bibliography */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)]">
            <div className="font-display text-sm font-bold text-[var(--text-primary)]">
              Fontes Recomendadas & Bibliografia
            </div>
            <div className="mt-2 flex flex-col gap-1.5 leading-relaxed">
              <p>
                Para aprofundar formação de acordes, dedução de campo harmônico (incluindo escala maior melódica), funções harmônicas e motivos melódicos, acesse o portal gratuito do co-idealizador:{' '}
                <a
                  href="https://lucianocarloscunha.com/teoria-musical/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-fg)] hover:underline"
                >
                  lucianocarloscunha.com/teoria-musical
                  <ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <p>
                Referência bibliográfica clássica de teoria elementar: <em>Compêndio de Teoria Elementar da Música</em> — Osvaldo Lacerda (Ricordi Brasileira). Conteúdo didático desta aba escrito de forma original para estudo prático na guitarra.
              </p>
            </div>
          </section>
        </div>
      )}

      {subTab === 'charts' && <TheoryChartsPanel />}

      {subTab === 'circle' && (
        <CircleOfFifthsPanel
          onOpenScale={(r) => {
            setRootIdx(r);
            setScaleId('major');
            setSubTab('scales');
          }}
        />
      )}

      {subTab === 'finder' && <ChordFinderPanel />}

      {subTab === 'trainer' && <ChordChangeTrainerPanel chords={allChords} />}
    </div>
  );
};
