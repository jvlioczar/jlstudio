import React, { useMemo } from 'react';
import { TabColumn, TabNote } from '../types/studio';
import { CHORD_DICTIONARY, NOTE_NAMES } from '../data/guitarLibrary';
import { EXTENDED_CHORDS } from '../data/theoryAndStudy';
import { SEVEN_STRING_CHORDS } from '../data/sevenStringLibrary';
import { STANDARD_TUNING_MIDI } from '../lib/tabParser';
import { analyzeChordFingering, FINGER_STYLES } from '../lib/chordFingering';
import { useStudioPrefs } from '../context/StudioPrefsContext';

export type FingerId = 1 | 2 | 3 | 4;

interface FingerMeta {
  id: FingerId;
  short: string;
  full: string;
  /** X position of fingertip center in SVG viewBox (0..180) — right-hand mirror flips X cleanly */
  cx: number;
  /** Y position of fingertip center */
  tipY: number;
  /** Finger shaft height */
  height: number;
  /** Finger width */
  width: number;
}

/**
 * Anatomically balanced palm-facing LEFT fretting hand (for right-handed players):
 * From viewer's left -> right: Index (In), Middle (Mé), Ring (An), Pinky (Mí),
 * with thumb on the left side.
 * In left-handed mode we mirror the finger order cleanly so labels remain upright.
 */
const FINGERS: FingerMeta[] = [
  { id: 1, short: 'In', full: 'Indicador', cx: 58, tipY: 42, height: 68, width: 22 },
  { id: 2, short: 'Mé', full: 'Médio', cx: 86, tipY: 28, height: 82, width: 23 },
  { id: 3, short: 'An', full: 'Anelar', cx: 114, tipY: 40, height: 70, width: 22 },
  { id: 4, short: 'Mí', full: 'Mínimo', cx: 140, tipY: 60, height: 54, width: 19 },
];

export interface AssignedFinger {
  note: TabNote;
  finger: FingerId | null; // null for open string (0) or muted (x)
  stringLabel: string;
}

const ALL_CHORDS_6 = [...CHORD_DICTIONARY, ...EXTENDED_CHORDS];

/**
 * Assigns accurate fretting fingers for chords, power chords, and intervals
 * using the unified intelligent chordFingering engine (6- and 7-string).
 */
function assignChordFingers(notes: TabNote[], numStrings = 6): Map<number, FingerId | null> {
  const result = new Map<number, FingerId | null>();
  const active = notes.filter((n) => n.technique !== 'mute');
  if (active.length === 0) return result;

  const isSeven = numStrings >= 7 || active.some((n) => n.string >= 6);
  const strCount = isSeven ? 7 : 6;
  const maxStrIdx = strCount - 1;

  // Build low-to-high frets array aligned with chord dictionaries
  const frets = Array.from({ length: strCount }, () => -1);
  for (const n of active) {
    const lowToHighIdx = maxStrIdx - n.string;
    if (lowToHighIdx >= 0 && lowToHighIdx < strCount) {
      frets[lowToHighIdx] = n.fret;
    }
  }

  // Try matching an existing chord shape (for symbol/category guidance only — physics still wins!)
  const pool = isSeven ? SEVEN_STRING_CHORDS : ALL_CHORDS_6;
  let matchedSymbol = '';
  let matchedCategory: Parameters<typeof analyzeChordFingering>[0]['category'] | undefined;
  let matchedHint: number[] = [];
  for (const chord of pool) {
    if (chord.frets.length !== strCount) continue;
    let matches = true;
    for (let i = 0; i < strCount; i++) {
      if (frets[i] !== -1) {
        if (chord.frets[i] !== frets[i]) {
          matches = false;
          break;
        }
      } else if (chord.frets[i] > 0) {
        matches = false;
        break;
      }
    }
    if (matches) {
      matchedSymbol = chord.symbol;
      matchedCategory = chord.category;
      matchedHint = chord.fingers;
      break;
    }
  }

  const analysis = analyzeChordFingering({
    frets,
    symbol: matchedSymbol,
    category: matchedCategory,
    fingers: matchedHint,
  });

  for (const n of active) {
    if (n.fret === 0) {
      result.set(n.string, null);
    } else {
      const fn = analysis.primary.fingers[maxStrIdx - n.string];
      result.set(n.string, fn >= 1 && fn <= 4 ? (fn as FingerId) : null);
    }
  }
  return result;
}

/**
 * Suggests fretting fingers (1=In, 2=Mé, 3=An, 4=Mí) for the active column
 * using fretboard-aware logic:
 *  - 1-2-3-4 / Permutations: maps the 4-fret span inside the string group to 1..4
 *  - 3-notes-per-string scales: textbook 1-2-4 / 1-3-4 / open fingerings
 *  - Power chords & chords: dictionary lookup, 3-finger (1-3-4) power chords & smart barre logic
 *  - General lines: maps relative to local measure/window position
 */
export function assignFingersForColumn(
  columns: TabColumn[],
  colIdx: number,
  songId: string,
  tuningMidi: number[]
): AssignedFinger[] {
  const col = columns[colIdx];
  if (!col || col.notes.length === 0) return [];

  const getLabel = (sIdx: number) => {
    const midi = tuningMidi[sIdx] ?? (sIdx === 6 ? 35 : STANDARD_TUNING_MIDI[sIdx]);
    const name = NOTE_NAMES[((midi % 12) + 12) % 12] ?? '?';
    return sIdx === 0 ? name.toLowerCase() : name;
  };

  // Detect 1-2-3-4 chromatic / permutation exercise (each string runs a 4-note group)
  const isChromaticOrPerm =
    songId.includes('ex-alt-1234') ||
    songId.includes('ex-alt-perm-1234') ||
    songId.includes('ex7-alt-1234');

  // Detect 3-notes-per-string scale exercise
  const is3NpsScale =
    songId.includes('ex-scale-c-major-full') || songId.includes('ex-scale-c-minor-full');

  // Pre-compute same-string contiguous group bounds for chromatic/3NPS logic
  // (skip empty spacer/rest columns inserted by ASCII tab parsing)
  const getContiguousStringGroup = (sIdx: number): TabNote[] => {
    const notes: TabNote[] = [];
    // Walk left while same string has notes (skip empty columns)
    let l = colIdx;
    let i = colIdx - 1;
    while (i >= 0) {
      const prev = columns[i];
      if (!prev || prev.measureIndex !== col.measureIndex) break;
      if (prev.notes.length === 0) {
        i--;
        continue;
      }
      const hit = prev.notes.find((n) => n.string === sIdx && n.technique !== 'mute');
      if (!hit) break;
      l = i;
      i--;
    }
    // Walk right while same string has notes (skip empty columns)
    let r = colIdx;
    let j = colIdx + 1;
    while (j < columns.length) {
      const next = columns[j];
      if (!next || next.measureIndex !== col.measureIndex) break;
      if (next.notes.length === 0) {
        j++;
        continue;
      }
      const hit = next.notes.find((n) => n.string === sIdx && n.technique !== 'mute');
      if (!hit) break;
      r = j;
      j++;
    }
    for (let k = l; k <= r; k++) {
      const hit = columns[k]?.notes.find((n) => n.string === sIdx && n.technique !== 'mute');
      if (hit) notes.push(hit);
    }
    return notes;
  };

  // Collect positive frets in the current measure for general position anchoring
  const measureFrets: number[] = [];
  for (let i = 0; i < columns.length; i++) {
    const c = columns[i];
    if (c.measureIndex !== col.measureIndex) continue;
    for (const n of c.notes) {
      if (n.technique !== 'mute' && n.fret > 0) measureFrets.push(n.fret);
    }
  }
  const minMeasureFret = measureFrets.length > 0 ? Math.min(...measureFrets) : 1;
  const maxMeasureFret = measureFrets.length > 0 ? Math.max(...measureFrets) : 4;
  const isOpenPos = maxMeasureFret <= 4;

  // Precompute chord finger map when multiple notes sound together
  const chordFingerMap =
    col.notes.length > 1 ? assignChordFingers(col.notes, tuningMidi.length) : null;

  return col.notes.map((note): AssignedFinger => {
    const stringLabel = getLabel(note.string);
    if (note.technique === 'mute' || note.fret === 0) {
      return { note, finger: null, stringLabel };
    }

    // 1. Chromatic 1-2-3-4 & Permutations: exact 4-finger position inside each string group
    if (isChromaticOrPerm) {
      const grp = getContiguousStringGroup(note.string).filter((n) => n.fret > 0);
      const base = grp.length > 0 ? Math.min(...grp.map((n) => n.fret)) : minMeasureFret;
      const diff = Math.max(0, Math.min(3, note.fret - base));
      return { note, finger: (diff + 1) as FingerId, stringLabel };
    }

    // 2. 3-Notes-Per-String scales: textbook 1-2-4 / 1-3-4 / open position
    if (is3NpsScale) {
      const grp = getContiguousStringGroup(note.string);
      const sorted = [...new Set(grp.map((n) => n.fret))].sort((a, b) => a - b);
      if (sorted.length === 3) {
        const [f0, f1, f2] = sorted;
        if (f0 === 0) {
          // Open string position: open -> In/Mé/An naturally
          if (note.fret === f1) return { note, finger: f1 <= 1 ? 1 : 2, stringLabel };
          if (note.fret === f2) return { note, finger: f2 <= 3 ? 3 : 4, stringLabel };
        }
        if (note.fret === f0) return { note, finger: 1, stringLabel };
        if (note.fret === f2) return { note, finger: 4, stringLabel };
        // Middle note: closer to f0 -> 2 (Mé), closer to f2 -> 3 (An), symmetric (e.g. 1-3-5) -> 2 (Mé)
        const dLow = f1 - f0;
        const dHigh = f2 - f1;
        return { note, finger: dLow < dHigh || dLow === dHigh ? 2 : 3, stringLabel };
      }
    }

    // 3. Multi-note chord / power-chord voicing
    if (chordFingerMap) {
      const mapped = chordFingerMap.get(note.string);
      if (mapped !== undefined) {
        return { note, finger: mapped, stringLabel };
      }
    }

    // 4. General single-note line / pentatonic / riffs
    if (isOpenPos) {
      const f = Math.max(1, Math.min(4, note.fret)) as FingerId;
      return { note, finger: f, stringLabel };
    }

    // Anchor to current string group if it spans 2..4 frets (pentatonic boxes!)
    const grp = getContiguousStringGroup(note.string).filter((n) => n.fret > 0);
    if (grp.length === 2) {
      const frets = [...new Set(grp.map((n) => n.fret))].sort((a, b) => a - b);
      if (frets.length === 2) {
        const span = frets[1] - frets[0];
        if (note.fret === frets[0]) {
          // If low note sits at minMeasureFret -> 1 (In), else shift cleanly
          const shift = frets[0] - minMeasureFret;
          return {
            note,
            finger: Math.max(1, Math.min(4, 1 + shift)) as FingerId,
            stringLabel,
          };
        }
        if (span === 3) return { note, finger: 4, stringLabel };
        const shift = frets[0] - minMeasureFret;
        return {
          note,
          finger: Math.max(1, Math.min(4, 1 + shift + span)) as FingerId,
          stringLabel,
        };
      }
    }

    const offset = Math.max(0, Math.min(3, note.fret - minMeasureFret));
    return { note, finger: (offset + 1) as FingerId, stringLabel };
  });
}

interface FrettingHandGuideProps {
  columns: TabColumn[];
  currentColIdx: number;
  songId: string;
  tuningMidi: number[];
}

export const FrettingHandGuide: React.FC<FrettingHandGuideProps> = ({
  columns,
  currentColIdx,
  songId,
  tuningMidi,
}) => {
  const { leftHanded } = useStudioPrefs();

  const assignments = useMemo(
    () => assignFingersForColumn(columns, currentColIdx, songId, tuningMidi),
    [columns, currentColIdx, songId, tuningMidi]
  );

  const activeFingerSet = useMemo(() => {
    const s = new Set<FingerId>();
    for (const a of assignments) {
      if (a.finger) s.add(a.finger);
    }
    return s;
  }, [assignments]);

  const hasOpenString = assignments.some((a) => a.note.technique !== 'mute' && a.note.fret === 0);
  const hasMute = assignments.some((a) => a.note.technique === 'mute');

  // Mirror finger X positions in left-handed mode while keeping text upright
  const displayFingers = useMemo(
    () =>
      FINGERS.map((f) => ({
        ...f,
        drawCx: leftHanded ? 180 - f.cx : f.cx,
      })),
    [leftHanded]
  );

  const summaryText = useMemo(() => {
    if (assignments.length === 0) return 'Sem nota neste tempo';
    if (assignments.length === 1) {
      const a = assignments[0];
      if (a.note.technique === 'mute') return `Corda ${a.stringLabel} · Abafada (x)`;
      if (a.note.fret === 0) return `Corda ${a.stringLabel} · Solta (0)`;
      const fMeta = FINGERS.find((f) => f.id === a.finger);
      return `${a.stringLabel} casa ${a.note.fret} · ${fMeta?.full ?? ''}`;
    }
    return assignments
      .map((a) => {
        if (a.note.technique === 'mute') return `${a.stringLabel}:x`;
        if (a.note.fret === 0) return `${a.stringLabel}:solta`;
        const fMeta = FINGERS.find((f) => f.id === a.finger);
        return `${a.stringLabel}${a.note.fret}(${fMeta?.short})`;
      })
      .join(' · ');
  }, [assignments]);

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 lg:w-[228px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-primary)]">Mão no Braço</span>
        <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
          {leftHanded ? 'Canhoto · Dir.' : 'Destro · Esq.'}
        </span>
      </div>

      {/* Unified solid fretting hand SVG — single continuous outer border, zero seams/transparency */}
      <div className="my-2 flex items-center justify-center rounded-lg border border-[var(--border-hairline)]/60 bg-[var(--bg-canvas)] py-2">
        <svg
          viewBox="0 0 180 186"
          className="h-[148px] w-[144px]"
          role="img"
          aria-label={leftHanded ? 'Mão direita (modo canhoto)' : 'Mão esquerda (modo destro)'}
        >
          {/* Pass 1: Unified outer border behind all shapes */}
          <g
            transform={leftHanded ? 'translate(180 0) scale(-1 1)' : undefined}
            fill="var(--border-hairline)"
            stroke="var(--border-hairline)"
            strokeWidth="3.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {/* Wrist */}
            <rect x="56" y="146" width="78" height="32" rx="10" />
            {/* Palm */}
            <path d="M46 112 C46 96 58 92 94 92 C132 92 150 98 150 116 L146 140 C144 152 134 158 118 158 L72 158 C56 158 46 146 46 130 Z" />
            {/* Thumb */}
            <path d="M47 132 L26 114 C20 109 22 98 30 95 C36 93 43 97 49 106 L54 116 Z" />
            {/* Four fingers */}
            {FINGERS.map((f) => (
              <rect
                key={`b-${f.id}`}
                x={f.cx - f.width / 2}
                y={f.tipY}
                width={f.width}
                height={f.height}
                rx={f.width / 2}
              />
            ))}
          </g>

          {/* Pass 2: Seamless solid interior fill (removes all internal seam lines) */}
          <g
            transform={leftHanded ? 'translate(180 0) scale(-1 1)' : undefined}
            fill="var(--bg-surface-2)"
            stroke="none"
          >
            {/* Wrist */}
            <rect x="56" y="146" width="78" height="32" rx="10" />
            {/* Palm */}
            <path d="M46 112 C46 96 58 92 94 92 C132 92 150 98 150 116 L146 140 C144 152 134 158 118 158 L72 158 C56 158 46 146 46 130 Z" />
            {/* Thumb */}
            <path d="M47 132 L26 114 C20 109 22 98 30 95 C36 93 43 97 49 106 L54 116 Z" />
            {/* Four fingers */}
            {FINGERS.map((f) => (
              <rect
                key={`f-${f.id}`}
                x={f.cx - f.width / 2}
                y={f.tipY}
                width={f.width}
                height={f.height}
                rx={f.width / 2}
              />
            ))}
          </g>

          {/* Pass 3: Subtle separation creases between adjacent fingers */}
          <g
            transform={leftHanded ? 'translate(180 0) scale(-1 1)' : undefined}
            stroke="var(--border-hairline)"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          >
            <line x1="72" y1="68" x2="72" y2="96" />
            <line x1="100" y1="66" x2="100" y2="96" />
            <line x1="128" y1="74" x2="128" y2="100" />
          </g>

          {/* Pass 4: Consistent per-finger colored fill & upright pt-BR labels */}
          {displayFingers.map((f) => {
            const active = activeFingerSet.has(f.id);
            const fStyle = FINGER_STYLES[f.id];
            const x = f.drawCx - f.width / 2;
            const y = f.tipY;
            return (
              <g key={f.id}>
                {active && (
                  <rect
                    x={x}
                    y={y}
                    width={f.width}
                    height={f.height - 6}
                    rx={f.width / 2}
                    fill={fStyle.color}
                  />
                )}
                {/* Solid fingertip pad */}
                <circle
                  cx={f.drawCx}
                  cy={y + f.width / 2 + 1}
                  r={f.width / 2 - 2.5}
                  fill={active ? fStyle.color : 'var(--bg-canvas)'}
                />
                {/* Upright short label: In, Mé, An, Mí */}
                <text
                  x={f.drawCx}
                  y={y + f.width / 2 + 4.5}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fill={active ? fStyle.textColor : 'var(--text-primary)'}
                >
                  {f.short}
                </text>
                {/* Finger number near knuckle */}
                <text
                  x={f.drawCx}
                  y={y + f.height - 14}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fill={active ? fStyle.textColor : fStyle.color}
                >
                  {f.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Finger legend row (consistent per-finger colors matching chord diagrams) */}
      <div className="grid grid-cols-4 gap-1">
        {FINGERS.map((f) => {
          const active = activeFingerSet.has(f.id);
          const fStyle = FINGER_STYLES[f.id];
          return (
            <div
              key={f.id}
              className={`flex flex-col items-center rounded-md border py-1 ${
                active
                  ? 'border-transparent'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
              style={
                active
                  ? { backgroundColor: fStyle.color, color: fStyle.textColor }
                  : { borderBottomColor: fStyle.color, borderBottomWidth: '2px' }
              }
              title={`Dedo ${f.id}: ${f.full}`}
            >
              <span className="font-mono-tab text-[11px] font-bold leading-none">{f.short}</span>
              <span className="mt-0.5 font-mono-tab text-[9px] font-semibold leading-none opacity-90">{f.id}</span>
            </div>
          );
        })}
      </div>

      {/* Active note & finger readout */}
      {hasOpenString && activeFingerSet.size > 0 && (
        <div className="mt-1.5 text-center text-[10px] font-medium text-[var(--text-muted)]">
          Corda solta (0) não usa dedo
        </div>
      )}
      <div className="mt-1.5 truncate rounded-md bg-[var(--bg-canvas)] px-2 py-1 text-center font-mono-tab text-[10.5px] font-medium text-[var(--text-secondary)]" title={summaryText}>
        {hasOpenString && !activeFingerSet.size && !hasMute
          ? 'Corda solta (sem dedo)'
          : summaryText}
      </div>
    </aside>
  );
};
