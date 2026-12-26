import React from 'react';
import { TabNote } from '../types/studio';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { SEVEN_STRING_TUNING_MIDI, STANDARD_TUNING_MIDI } from '../lib/tabParser';
import { useStudioPrefs } from '../context/StudioPrefsContext';

interface FretboardViewProps {
  /** Active notes currently being played (from real-time tab player) */
  activeNotes?: TabNote[];
  /** Scale mode: highlight scale notes on the neck */
  scaleRoot?: number;
  scaleIntervals?: number[];
  /** Number of visible frets (default 15) */
  fretCount?: number;
  /** Optional click callback for playing a single string/fret */
  onNoteClick?: (stringIdx: number, fret: number, midi: number) => void;
  tuningMidi?: number[];
  compact?: boolean;
  /** Show every note name on all frets simultaneously */
  showAllNotes?: boolean;
}

const FRET_MARKERS = [3, 5, 7, 9, 12, 15, 17, 19, 21];

export const FretboardView: React.FC<FretboardViewProps> = ({
  activeNotes = [],
  scaleRoot,
  scaleIntervals,
  fretCount = 15,
  onNoteClick,
  tuningMidi = STANDARD_TUNING_MIDI,
  compact = false,
  showAllNotes = false,
}) => {
  const { leftHanded, sevenString } = useStudioPrefs();

  const effectiveTuningMidi = React.useMemo(() => {
    if (tuningMidi.length >= 7) return tuningMidi;
    if (sevenString) return SEVEN_STRING_TUNING_MIDI;
    return tuningMidi;
  }, [tuningMidi, sevenString]);

  const frets = React.useMemo(() => {
    const arr = Array.from({ length: fretCount + 1 }, (_, i) => i);
    return leftHanded ? arr.reverse() : arr;
  }, [fretCount, leftHanded]);

  const scaleSet = React.useMemo(() => {
    if (scaleRoot === undefined || !scaleIntervals) return null;
    return new Set(scaleIntervals.map((iv) => (scaleRoot + iv) % 12));
  }, [scaleRoot, scaleIntervals]);

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[#0b0a09] p-3 text-zinc-200 shadow-inner">
      <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-medium text-zinc-400">
        <span>
          {leftHanded ? 'Modo Canhoto (espelhado)' : 'Modo Destro'}
          {effectiveTuningMidi.length === 7 ? ' · 7 Cordas (B–E–A–D–G–B–e)' : ''}
          {showAllNotes ? ' · Todas as notas visíveis' : ''}
        </span>
        <span className="font-mono-tab">
          {effectiveTuningMidi
            .slice()
            .reverse()
            .map((m) => NOTE_NAMES[((m % 12) + 12) % 12])
            .join(' ')}
        </span>
      </div>

      <div className="min-w-[740px]">
        {/* Fretboard body with continuous vertical metallic frets & on-neck inlays */}
        <div className="relative rounded-md border-y border-zinc-700/70 bg-gradient-to-b from-[#1a1410] via-[#110d0a] to-[#1a1410] overflow-hidden">
          {/* Background continuous fret layer + pearl inlay dots */}
          <div
            className={`pointer-events-none absolute inset-0 z-0 flex ${
              leftHanded ? 'flex-row-reverse' : ''
            }`}
            aria-hidden="true"
          >
            <div className="w-7 shrink-0 bg-[#0b0a09]" />
            <div className="flex flex-1">
              {frets.map((fret) => {
                const marked = FRET_MARKERS.includes(fret);
                const isDouble = fret === 12;
                const isNut = fret === 0;
                const wireClass = isNut
                  ? leftHanded
                    ? 'w-9 shrink-0 bg-[#090807] border-l-[5px] border-l-[#e7dfd1]'
                    : 'w-9 shrink-0 bg-[#090807] border-r-[5px] border-r-[#e7dfd1]'
                  : leftHanded
                    ? 'flex-1 border-l-[2px] border-l-zinc-400/70'
                    : 'flex-1 border-r-[2px] border-r-zinc-400/70';

                return (
                  <div
                    key={`wire-${fret}`}
                    className={`relative h-full ${wireClass}`}
                    style={
                      !isNut
                        ? {
                            boxShadow: leftHanded
                              ? 'inset 1px 0 0 rgba(255,255,255,0.22)'
                              : 'inset -1px 0 0 rgba(255,255,255,0.22)',
                          }
                        : {
                            boxShadow: leftHanded
                              ? 'inset 2px 0 4px rgba(0,0,0,0.45)'
                              : 'inset -2px 0 4px rgba(0,0,0,0.45)',
                          }
                    }
                  >
                    {marked && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-10">
                        {isDouble ? (
                          <>
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-200/30 shadow-inner ring-1 ring-white/10" />
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-200/30 shadow-inner ring-1 ring-white/10" />
                          </>
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-zinc-200/30 shadow-inner ring-1 ring-white/10" />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strings & interactive fret cells */}
          <div className="relative z-10">
            {effectiveTuningMidi.map((openMidi, sIdx) => {
              const label = NOTE_NAMES[((openMidi % 12) + 12) % 12];
              const stringThickness = 1 + sIdx * 0.45;
              const stringGradient =
                sIdx >= 3
                  ? 'linear-gradient(180deg, #ecd9ba 0%, #9b8361 100%)'
                  : 'linear-gradient(180deg, #f4f4f5 0%, #a1a1aa 100%)';

              return (
                <div
                  key={`${sIdx}-${openMidi}`}
                  className={`relative flex items-stretch ${compact ? 'h-7' : 'h-8'} ${
                    leftHanded ? 'flex-row-reverse' : ''
                  }`}
                >
                  {/* Dynamic open string note label */}
                  <div className="flex w-7 shrink-0 items-center justify-center bg-[#0b0a09]/85 font-mono-tab text-[11px] font-semibold text-zinc-300">
                    {label}
                  </div>

                  {/* Fret slots */}
                  <div className="relative flex h-full flex-1 items-stretch">
                    {/* Main string */}
                    <div
                      className="pointer-events-none absolute left-0 right-0 z-0"
                      style={{
                        top: '50%',
                        transform: 'translateY(-50%)',
                        height: `${stringThickness}px`,
                        background: stringGradient,
                        opacity: 0.86,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.65)',
                      }}
                    />

                    {frets.map((fret) => {
                      const midi = openMidi + fret;
                      const notePitch = ((midi % 12) + 12) % 12;
                      const noteName = NOTE_NAMES[notePitch];
                      const isSharp = noteName.includes('#');
                      const active = activeNotes.find(
                        (n) => n.string === sIdx && n.fret === fret
                      );
                      const isScaleNote = scaleSet ? scaleSet.has(notePitch) : false;
                      const isRoot = scaleRoot !== undefined && notePitch === scaleRoot;

                      const slotWidthClass = fret === 0 ? 'w-9 shrink-0' : 'flex-1';

                      return (
                        <button
                          key={fret}
                          type="button"
                          onClick={() => onNoteClick?.(sIdx, fret, midi)}
                          className={`relative z-10 flex h-full items-center justify-center hover:bg-white/10 ${slotWidthClass}`}
                          title={`${noteName}${Math.floor(midi / 12) - 1} (Corda ${sIdx + 1}, Casa ${fret})`}
                        >
                          {active ? (
                            <span
                              className="flex h-6 min-w-6 items-center justify-center rounded-full px-1 font-mono-tab text-[10px] font-bold"
                              style={{
                                backgroundColor: 'var(--accent)',
                                color: 'var(--accent-text)',
                              }}
                            >
                              {active.technique === 'mute' ? 'X' : showAllNotes ? noteName : fret}
                            </span>
                          ) : isScaleNote ? (
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-tab text-[10px] font-semibold ${
                                isRoot
                                  ? 'text-[var(--accent-text)] shadow'
                                  : 'border border-zinc-400/50 bg-zinc-800/95 text-zinc-200'
                              }`}
                              style={isRoot ? { backgroundColor: 'var(--accent)' } : undefined}
                            >
                              {noteName}
                            </span>
                          ) : showAllNotes ? (
                            <span
                              className={`flex h-[18px] min-w-[20px] items-center justify-center rounded px-0.5 font-mono-tab text-[9.5px] font-semibold leading-none ${
                                isSharp
                                  ? 'bg-zinc-900/90 text-zinc-400 border border-zinc-700/60'
                                  : 'bg-zinc-800/95 text-zinc-100 border border-zinc-600/60'
                              }`}
                            >
                              {noteName}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fret numbers & inlay markers */}
        <div className={`mt-1.5 flex items-center ${leftHanded ? 'flex-row-reverse' : ''}`}>
          <div className="w-7 shrink-0" />
          <div className="flex flex-1 items-center">
            {frets.map((fret) => {
              const marked = FRET_MARKERS.includes(fret);
              const isDouble = fret === 12;
              return (
                <div
                  key={fret}
                  className={`flex flex-col items-center justify-center font-mono-tab text-[10px] ${
                    fret === 0 ? 'w-9 shrink-0' : 'flex-1'
                  } ${marked ? 'font-semibold text-zinc-200' : 'text-zinc-500'}`}
                >
                  <span>{fret}</span>
                  <div className="mt-0.5 flex h-1.5 items-center gap-0.5">
                    {marked && (
                      <>
                        <span className="h-1 w-1 rounded-full bg-zinc-400/85" />
                        {isDouble && <span className="h-1 w-1 rounded-full bg-zinc-400/85" />}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
