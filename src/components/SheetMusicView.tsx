import React, { useEffect, useMemo, useRef } from 'react';
import { TabColumn } from '../types/studio';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { STANDARD_TUNING_MIDI } from '../lib/tabParser';
import { useStudioPrefs } from '../context/StudioPrefsContext';

interface SheetMusicViewProps {
  columns: TabColumn[];
  tuningMidi: number[];
  currentColIdx: number;
  loopStart: number | null;
  loopEnd: number | null;
  onColClick: (colIdx: number) => void;
  loopsCompleted?: number;
  sevenString?: boolean;
}

// Map semitone (0..11) to diatonic degree (0..6 => C, D, E, F, G, A, B) and whether it needs a sharp (#)
const SEMITONE_TO_DIATONIC: Array<{ step: number; sharp: boolean }> = [
  { step: 0, sharp: false }, // C
  { step: 0, sharp: true },  // C#
  { step: 1, sharp: false }, // D
  { step: 1, sharp: true },  // D#
  { step: 2, sharp: false }, // E
  { step: 3, sharp: false }, // F
  { step: 3, sharp: true },  // F#
  { step: 4, sharp: false }, // G
  { step: 4, sharp: true },  // G#
  { step: 5, sharp: false }, // A
  { step: 5, sharp: true },  // A#
  { step: 6, sharp: false }, // B
];

// Guitar standard notation uses treble clef 8vb (written one octave higher than sounding MIDI).
// E4 written (MIDI 64 -> sounding 52) sits on the bottom line of the treble staff.
const STAFF_LINE_STEP_REF = 4 * 7 + 2; // E4 = diatonic step 30 (bottom line)
const TOP_LINE_STEP = 5 * 7 + 3;       // F5 = diatonic step 38 (top line)
const LINE_SPACING = 11;               // px between adjacent staff lines
const HALF_STEP_Y = LINE_SPACING / 2;  // px per diatonic step
const BOTTOM_LINE_Y = 98;              // SVG Y coordinate for E4 line
const COL_WIDTH = 42;
const CLEF_WIDTH = 52;
const SVG_HEIGHT = 176;

function midiToWrittenDiatonic(midi: number): { diatonic: number; sharp: boolean; name: string } {
  const writtenMidi = midi + 12; // standard guitar treble clef 8vb transposition
  const octave = Math.floor(writtenMidi / 12) - 1;
  const semi = ((writtenMidi % 12) + 12) % 12;
  const mapped = SEMITONE_TO_DIATONIC[semi];
  const soundingOctave = Math.floor(midi / 12) - 1;
  return {
    diatonic: octave * 7 + mapped.step,
    sharp: mapped.sharp,
    name: `${NOTE_NAMES[((midi % 12) + 12) % 12]}${soundingOctave}`,
  };
}

function diatonicToY(diatonic: number): number {
  return BOTTOM_LINE_Y - (diatonic - STAFF_LINE_STEP_REF) * HALF_STEP_Y;
}

export const SheetMusicView: React.FC<SheetMusicViewProps> = ({
  columns,
  tuningMidi,
  currentColIdx,
  loopStart,
  loopEnd,
  onColClick,
  loopsCompleted,
  sevenString: sevenStringProp,
}) => {
  const prefs = useStudioPrefs();
  const sevenString = sevenStringProp ?? prefs.sevenString;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const svgWidth = useMemo(
    () => Math.max(680, CLEF_WIDTH + columns.length * COL_WIDTH + 24),
    [columns.length]
  );

  // Smooth auto-scroll following active playback column
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const targetLeft = CLEF_WIDTH + currentColIdx * COL_WIDTH - container.clientWidth * 0.35;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [currentColIdx]);

  const staffLines = [0, 1, 2, 3, 4].map((i) => BOTTOM_LINE_Y - i * LINE_SPACING);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          {sevenString
            ? 'Partitura para 7 Cordas (B–E–A–D–G–B–e · Clave de Sol 8vb) · Clique para saltar'
            : 'Partitura (Clave de Sol 8vb para Guitarra) · Clique em qualquer compasso/nota para saltar'}
        </span>
        <span className="font-mono-tab">
          Posição {columns.length > 0 ? currentColIdx + 1 : 0}/{columns.length}
          {sevenString ? ' · 7c' : ''}
          {loopsCompleted ? ` · ${loopsCompleted} loops` : ''}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
      >
        <div className="relative" style={{ width: `${svgWidth}px`, height: `${SVG_HEIGHT}px` }}>
          {/* Sticky Treble Clef header */}
          <div className="sticky left-0 z-20 flex h-full w-[52px] items-start bg-[var(--bg-canvas)]/95 backdrop-blur-xs border-r border-[var(--border-hairline)]">
            <svg width={CLEF_WIDTH} height={SVG_HEIGHT} aria-hidden="true">
              {staffLines.map((y, idx) => (
                <line
                  key={idx}
                  x1={0}
                  x2={CLEF_WIDTH}
                  y1={y}
                  y2={y}
                  stroke="var(--text-muted)"
                  strokeOpacity={0.45}
                  strokeWidth={1}
                />
              ))}
              {/* Clean musical Treble Clef symbol */}
              <text
                x={26}
                y={BOTTOM_LINE_Y - 2}
                textAnchor="middle"
                fill="var(--text-primary)"
                fontSize={58}
                fontFamily="'Times New Roman', Georgia, serif"
              >
                𝄞
              </text>
              <text
                x={26}
                y={BOTTOM_LINE_Y + 20}
                textAnchor="middle"
                fill="var(--accent-fg)"
                fontSize={10}
                fontWeight={700}
                fontFamily="JetBrains Mono, monospace"
              >
                {sevenString ? '7c' : '8vb'}
              </text>
            </svg>
          </div>

          {/* Scrollable notation layer */}
          <svg
            width={svgWidth}
            height={SVG_HEIGHT}
            className="absolute inset-0"
            role="img"
            aria-label="Partitura musical sincronizada"
          >
            {/* Horizontal 5-line treble staff */}
            {staffLines.map((y, idx) => (
              <line
                key={idx}
                x1={CLEF_WIDTH}
                x2={svgWidth}
                y1={y}
                y2={y}
                stroke="var(--text-muted)"
                strokeOpacity={0.38}
                strokeWidth={1}
              />
            ))}

            {/* Columns, bar lines, notes & ledger lines */}
            {columns.map((col, idx) => {
              const x = CLEF_WIDTH + idx * COL_WIDTH;
              const cx = x + COL_WIDTH / 2;
              const isCurrent = idx === currentColIdx;
              const inLoop =
                loopStart !== null &&
                loopEnd !== null &&
                idx >= loopStart &&
                idx <= loopEnd;
              const isBarBoundary = idx > 0 && col.measureIndex !== columns[idx - 1].measureIndex;

              // Convert notes in this column
              const noteItems = col.notes
                .map((n) => {
                  const openMidi = tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string]);
                  const midi = openMidi + n.fret;
                  const written = midiToWrittenDiatonic(midi);
                  const y = diatonicToY(written.diatonic);
                  return {
                    ...n,
                    midi,
                    ...written,
                    y,
                  };
                })
                .sort((a, b) => a.diatonic - b.diatonic);

              // Stem direction based on average vertical position (B4 middle line = step 34)
              const avgDiatonic =
                noteItems.length > 0
                  ? noteItems.reduce((acc, it) => acc + it.diatonic, 0) / noteItems.length
                  : 34;
              const stemUp = avgDiatonic < 34;

              // Ledger lines below E4 (step 30) and above F5 (step 38)
              const ledgerSteps = new Set<number>();
              noteItems.forEach((it) => {
                if (it.diatonic < STAFF_LINE_STEP_REF) {
                  for (let st = STAFF_LINE_STEP_REF - 2; st >= it.diatonic; st -= 2) {
                    ledgerSteps.add(st);
                  }
                }
                if (it.diatonic > TOP_LINE_STEP) {
                  for (let st = TOP_LINE_STEP + 2; st <= it.diatonic; st += 2) {
                    ledgerSteps.add(st);
                  }
                }
              });

              const minY = noteItems.length ? Math.min(...noteItems.map((n) => n.y)) : 0;
              const maxY = noteItems.length ? Math.max(...noteItems.map((n) => n.y)) : 0;

              return (
                <g
                  key={idx}
                  onClick={() => onColClick(idx)}
                  className="cursor-pointer"
                >
                  {/* Column highlight / click target */}
                  <rect
                    x={x}
                    y={6}
                    width={COL_WIDTH}
                    height={SVG_HEIGHT - 12}
                    rx={4}
                    fill={
                      isCurrent
                        ? 'var(--accent-soft)'
                        : inLoop
                          ? 'var(--accent-soft)'
                          : 'transparent'
                    }
                    fillOpacity={isCurrent ? 0.95 : inLoop ? 0.35 : 0}
                  />

                  {/* Subtle active vertical cursor */}
                  {isCurrent && (
                    <line
                      x1={cx}
                      x2={cx}
                      y1={14}
                      y2={SVG_HEIGHT - 14}
                      stroke="var(--accent)"
                      strokeWidth={1.5}
                      strokeOpacity={0.35}
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Loop A/B markers */}
                  {(idx === loopStart || idx === loopEnd) && (
                    <text
                      x={cx}
                      y={18}
                      textAnchor="middle"
                      fill="var(--accent-fg)"
                      fontSize={9}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {idx === loopStart ? 'A' : 'B'}
                    </text>
                  )}

                  {/* Measure Bar Line */}
                  {isBarBoundary && (
                    <line
                      x1={x}
                      x2={x}
                      y1={diatonicToY(TOP_LINE_STEP)}
                      y2={BOTTOM_LINE_Y}
                      stroke="var(--text-secondary)"
                      strokeOpacity={0.65}
                      strokeWidth={1.5}
                    />
                  )}

                  {/* Ledger lines */}
                  {Array.from(ledgerSteps).map((st) => {
                    const ly = diatonicToY(st);
                    return (
                      <line
                        key={st}
                        x1={cx - 10}
                        x2={cx + 10}
                        y1={ly}
                        y2={ly}
                        stroke={isCurrent ? 'var(--accent-fg)' : 'var(--text-secondary)'}
                        strokeWidth={1.2}
                        strokeOpacity={0.8}
                      />
                    );
                  })}

                  {/* Shared Chord/Note Stem */}
                  {noteItems.length > 0 && (
                    <line
                      x1={stemUp ? cx + 5.5 : cx - 5.5}
                      x2={stemUp ? cx + 5.5 : cx - 5.5}
                      y1={stemUp ? maxY : minY}
                      y2={stemUp ? minY - 28 : maxY + 28}
                      stroke={isCurrent ? 'var(--accent)' : 'var(--text-primary)'}
                      strokeWidth={1.6}
                    />
                  )}

                  {/* Note heads, accidentals & readable pitch labels */}
                  {noteItems.map((it, nIdx) => {
                    const isMute = it.technique === 'mute';
                    // Slight horizontal offset for seconds so stacked adjacent notes don't overlap
                    const prev = nIdx > 0 ? noteItems[nIdx - 1] : null;
                    const offsetX = prev && it.diatonic - prev.diatonic === 1 ? 8 : 0;

                    return (
                      <g key={`${it.string}-${it.fret}-${nIdx}`}>
                        {it.sharp && !isMute && (
                          <text
                            x={cx - 12 + offsetX}
                            y={it.y + 4}
                            textAnchor="middle"
                            fontSize={12}
                            fontWeight={700}
                            fill={isCurrent ? 'var(--accent-fg)' : 'var(--text-secondary)'}
                            fontFamily="JetBrains Mono, monospace"
                          >
                            ♯
                          </text>
                        )}
                        {isMute ? (
                          <text
                            x={cx + offsetX}
                            y={it.y + 4}
                            textAnchor="middle"
                            fontSize={12}
                            fontWeight={700}
                            fill={isCurrent ? 'var(--accent)' : 'var(--text-muted)'}
                          >
                            ×
                          </text>
                        ) : (
                          <ellipse
                            cx={cx + offsetX}
                            cy={it.y}
                            rx={6.2}
                            ry={4.5}
                            transform={`rotate(-18 ${cx + offsetX} ${it.y})`}
                            fill={isCurrent ? 'var(--accent)' : 'var(--text-primary)'}
                            stroke={isCurrent ? 'var(--accent-fg)' : 'var(--bg-canvas)'}
                            strokeWidth={isCurrent ? 1.2 : 0.6}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Note name readout strip at bottom for instant sight-reading learning */}
                  {noteItems.length > 0 && (
                    <text
                      x={cx}
                      y={SVG_HEIGHT - 12}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={isCurrent ? 700 : 500}
                      fill={isCurrent ? 'var(--accent-fg)' : 'var(--text-muted)'}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {noteItems.length === 1
                        ? noteItems[0].name
                        : `${noteItems[noteItems.length - 1].name}+`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
