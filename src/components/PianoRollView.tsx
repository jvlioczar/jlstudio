import React, { useEffect, useMemo, useRef } from 'react';
import { TabColumn } from '../types/studio';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { STANDARD_TUNING_MIDI } from '../lib/tabParser';

interface PianoRollViewProps {
  columns: TabColumn[];
  tuningMidi: number[];
  currentColIdx: number;
  loopStart: number | null;
  loopEnd: number | null;
  onColClick: (colIdx: number) => void;
  onPianoKeyClick?: (midi: number) => void;
  loopsCompleted?: number;
}

const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);
const ROW_H = 18;
const COL_W = 36;

export const PianoRollView: React.FC<PianoRollViewProps> = ({
  columns,
  tuningMidi,
  currentColIdx,
  loopStart,
  loopEnd,
  onColClick,
  onPianoKeyClick,
  loopsCompleted,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-fit visible MIDI range tightly around the song's notes (+ comfortable padding)
  const { minMidi, maxMidi, midiRows } = useMemo(() => {
    let low = Infinity;
    let high = -Infinity;
    columns.forEach((col) => {
      col.notes.forEach((n) => {
        const openMidi = tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string]);
        const m = openMidi + n.fret;
        if (m < low) low = m;
        if (m > high) high = m;
      });
    });
    if (!Number.isFinite(low) || !Number.isFinite(high)) {
      low = 40; // E2
      high = 64; // E4
    }
    const min = Math.max(28, low - 2);
    const max = Math.min(88, Math.max(high + 2, min + 14));
    const rows: number[] = [];
    for (let m = max; m >= min; m--) rows.push(m);
    return { minMidi: min, maxMidi: max, midiRows: rows };
  }, [columns, tuningMidi]);

  const activeMidiSet = useMemo(() => {
    const col = columns[currentColIdx];
    const set = new Set<number>();
    if (!col) return set;
    col.notes.forEach((n) => {
      const openMidi = tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string]);
      set.add(openMidi + n.fret);
    });
    return set;
  }, [columns, currentColIdx, tuningMidi]);

  // Precompute column note MIDI maps for fast rendering
  const colMidiMaps = useMemo(() => {
    return columns.map((col) => {
      const map = new Map<number, { isMute: boolean; fret: number }>();
      col.notes.forEach((n) => {
        const openMidi = tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string]);
        map.set(openMidi + n.fret, { isMute: n.technique === 'mute', fret: n.fret });
      });
      return map;
    });
  }, [columns, tuningMidi]);

  // Smooth auto-scroll following playback
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const targetLeft = currentColIdx * COL_W - container.clientWidth * 0.35;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [currentColIdx]);

  const minName = `${NOTE_NAMES[((minMidi % 12) + 12) % 12]}${Math.floor(minMidi / 12) - 1}`;
  const maxName = `${NOTE_NAMES[((maxMidi % 12) + 12) % 12]}${Math.floor(maxMidi / 12) - 1}`;

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          Piano Lateral (Piano Roll) · Clique nas teclas para ouvir ou nas colunas para pular ({minName}–{maxName})
        </span>
        <span className="font-mono-tab">
          Posição {columns.length > 0 ? currentColIdx + 1 : 0}/{columns.length}
          {loopsCompleted ? ` · ${loopsCompleted} loops` : ''}
        </span>
      </div>

      <div className="flex overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        {/* Fixed Left Vertical Piano Keyboard */}
        <div className="w-[74px] shrink-0 border-r border-[var(--border-hairline)] bg-[#0b0b0e] select-none">
          {midiRows.map((midi) => {
            const semi = ((midi % 12) + 12) % 12;
            const isBlack = BLACK_SEMITONES.has(semi);
            const isC = semi === 0;
            const octave = Math.floor(midi / 12) - 1;
            const isActive = activeMidiSet.has(midi);
            const label = `${NOTE_NAMES[semi]}${octave}`;

            return (
              <button
                key={midi}
                type="button"
                onClick={() => onPianoKeyClick?.(midi)}
                title={`Ouvir ${label}`}
                style={{
                  height: `${ROW_H}px`,
                  backgroundColor: isActive
                    ? 'var(--accent)'
                    : isBlack
                      ? '#151519'
                      : '#f2f2f5',
                  color: isActive
                    ? 'var(--accent-text)'
                    : isBlack
                      ? '#a1a1aa'
                      : '#18181b',
                }}
                className={`relative flex w-full items-center justify-end pr-1.5 font-mono-tab text-[9.5px] font-semibold transition-colors border-b border-black/25 hover:brightness-90 ${
                  isC && !isActive ? 'font-bold' : ''
                }`}
              >
                {isBlack && !isActive && (
                  <span className="pointer-events-none absolute left-0 top-0 bottom-0 w-9 bg-[#050507] border-r border-zinc-700/60" />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontally Scrolling Piano Roll Grid */}
        <div ref={scrollRef} className="flex-1 overflow-x-auto">
          <div
            className="inline-flex min-w-full"
            style={{ width: `${Math.max(540, columns.length * COL_W)}px` }}
          >
            {columns.map((col, idx) => {
              const isCurrent = idx === currentColIdx;
              const inLoop =
                loopStart !== null &&
                loopEnd !== null &&
                idx >= loopStart &&
                idx <= loopEnd;
              const isBarBoundary = idx > 0 && col.measureIndex !== columns[idx - 1].measureIndex;
              const midiMap = colMidiMaps[idx];

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onColClick(idx)}
                  className={`relative flex shrink-0 flex-col ${
                    isBarBoundary ? 'border-l border-l-[var(--text-muted)]/45' : 'border-l border-l-[var(--border-hairline)]/35'
                  } ${
                    isCurrent
                      ? 'bg-[var(--accent-soft)]'
                      : inLoop
                        ? 'bg-[var(--accent-soft)]/35'
                        : 'hover:bg-[var(--bg-surface-2)]/50'
                  }`}
                  style={{ width: `${COL_W}px` }}
                  aria-label={`Coluna ${idx + 1}`}
                >
                  {(idx === loopStart || idx === loopEnd) && (
                    <span
                      className="pointer-events-none absolute top-0.5 left-1/2 z-20 -translate-x-1/2 rounded px-1 font-mono-tab text-[8px] font-bold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                    >
                      {idx === loopStart ? 'A' : 'B'}
                    </span>
                  )}

                  {midiRows.map((midi) => {
                    const semi = ((midi % 12) + 12) % 12;
                    const isBlack = BLACK_SEMITONES.has(semi);
                    const hit = midiMap.get(midi);
                    const noteName = NOTE_NAMES[semi];

                    return (
                      <div
                        key={midi}
                        style={{ height: `${ROW_H}px` }}
                        className={`flex w-full items-center justify-center border-b border-[var(--border-hairline)]/25 px-[2px] ${
                          isBlack && !isCurrent ? 'bg-black/25' : ''
                        }`}
                      >
                        {hit && (
                          <span
                            className={`flex h-[14px] w-full items-center justify-center rounded-[3px] font-mono-tab text-[8.5px] font-bold leading-none ${
                              isCurrent
                                ? 'ring-1 ring-white/40'
                                : hit.isMute
                                  ? 'bg-zinc-600/60 text-zinc-200'
                                  : 'text-[var(--accent-text)] opacity-85'
                            }`}
                            style={
                              hit.isMute
                                ? undefined
                                : {
                                    backgroundColor: 'var(--accent)',
                                    color: 'var(--accent-text)',
                                  }
                            }
                          >
                            {hit.isMute ? 'x' : noteName}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
