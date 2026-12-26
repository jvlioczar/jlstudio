import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { ChordShape } from '../types/studio';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { guitarEngine } from '../lib/guitarAudioEngine';
import { drumEngine } from '../lib/drumAudioEngine';
import { DRUM_GROOVES } from '../data/drumGrooves';
import { useStudioPrefs } from '../context/StudioPrefsContext';

const OPEN_MIDI_6 = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
const STRING_NAMES_6 = ['E', 'A', 'D', 'G', 'B', 'e'];

const CIRCLE_FIFTHS = [
  { major: 'C', minor: 'Am', root: 0, sig: '0 acidentes' },
  { major: 'G', minor: 'Em', root: 7, sig: '1# (F#)' },
  { major: 'D', minor: 'Bm', root: 2, sig: '2# (F#, C#)' },
  { major: 'A', minor: 'F#m', root: 9, sig: '3# (F#, C#, G#)' },
  { major: 'E', minor: 'C#m', root: 4, sig: '4# (F#, C#, G#, D#)' },
  { major: 'B', minor: 'G#m', root: 11, sig: '5# (F#, C#, G#, D#, A#)' },
  { major: 'F#', minor: 'D#m', root: 6, sig: '6# (F#..E#)' },
  { major: 'Db', minor: 'Bbm', root: 1, sig: '5b (Bb..Gb)' },
  { major: 'Ab', minor: 'Fm', root: 8, sig: '4b (Bb, Eb, Ab, Db)' },
  { major: 'Eb', minor: 'Cm', root: 3, sig: '3b (Bb, Eb, Ab)' },
  { major: 'Bb', minor: 'Gm', root: 10, sig: '2b (Bb, Eb)' },
  { major: 'F', minor: 'Dm', root: 5, sig: '1b (Bb)' },
];

const MAJOR_FIELD_OFFSETS = [
  { deg: 'I', semi: 0, qual: '', fn: 'Tônica' },
  { deg: 'ii', semi: 2, qual: 'm', fn: 'Subdominante' },
  { deg: 'iii', semi: 4, qual: 'm', fn: 'Tônica rel.' },
  { deg: 'IV', semi: 5, qual: '', fn: 'Subdominante' },
  { deg: 'V', semi: 7, qual: '7', fn: 'Dominante' },
  { deg: 'vi', semi: 9, qual: 'm', fn: 'Relativa Menor' },
  { deg: 'vii°', semi: 11, qual: 'm7(b5)', fn: 'Sensível' },
];

function buildTriadMidis(rootIdx: number, qual: string): number[] {
  const base = 48 + rootIdx;
  if (qual === 'm') return [base, base + 3, base + 7];
  if (qual === '7') return [base, base + 4, base + 7, base + 10];
  if (qual === 'm7(b5)') return [base, base + 3, base + 6, base + 10];
  return [base, base + 4, base + 7];
}

export const CircleOfFifthsPanel: React.FC<{
  onOpenScale?: (rootIdx: number) => void;
}> = ({ onOpenScale }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = CIRCLE_FIFTHS[selectedIdx];

  const field = useMemo(
    () =>
      MAJOR_FIELD_OFFSETS.map((d) => {
        const r = (current.root + d.semi) % 12;
        return {
          ...d,
          rootIdx: r,
          symbol: `${NOTE_NAMES[r]}${d.qual}`,
          midis: buildTriadMidis(r, d.qual),
        };
      }),
    [current.root]
  );

  const playChord = (midis: number[]) => {
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playChord(midis, true, 1.8, 0.78);
    });
  };

  return (
    <div className="grid gap-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:grid-cols-[360px_1fr] lg:items-center">
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 320 320" className="h-72 w-72 sm:h-80 sm:w-80 select-none" role="img" aria-label="Círculo de Quintas Interativo">
          <circle cx="160" cy="160" r="148" fill="var(--bg-canvas)" stroke="var(--border-hairline)" strokeWidth="2" />
          <circle cx="160" cy="160" r="98" fill="var(--bg-surface)" stroke="var(--border-hairline)" strokeWidth="1.5" />
          <circle cx="160" cy="160" r="54" fill="var(--bg-canvas)" stroke="var(--border-hairline)" strokeWidth="1.5" />

          {CIRCLE_FIFTHS.map((item, i) => {
            const angleDeg = i * 30 - 90;
            const rad = (angleDeg * Math.PI) / 180;
            const outerX = 160 + Math.cos(rad) * 123;
            const outerY = 160 + Math.sin(rad) * 123;
            const innerX = 160 + Math.cos(rad) * 76;
            const innerY = 160 + Math.sin(rad) * 76;
            const active = i === selectedIdx;
            const isNeighbor =
              i === (selectedIdx + 1) % 12 || i === (selectedIdx + 11) % 12;

            return (
              <g
                key={item.major}
                onClick={() => {
                  setSelectedIdx(i);
                  playChord(buildTriadMidis(item.root, ''));
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={outerX}
                  cy={outerY}
                  r={active ? 21 : 18}
                  fill={active ? 'var(--accent)' : isNeighbor ? 'var(--accent-soft)' : 'transparent'}
                  stroke={active ? 'var(--accent)' : isNeighbor ? 'var(--accent)' : 'transparent'}
                  strokeOpacity={isNeighbor ? 0.5 : 1}
                  strokeWidth="1.5"
                />
                <text
                  x={outerX}
                  y={outerY + 4}
                  textAnchor="middle"
                  fontSize={active ? 13 : 12}
                  fontWeight="700"
                  fill={active ? 'var(--accent-text)' : 'var(--text-primary)'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {item.major}
                </text>
                <text
                  x={innerX}
                  y={innerY + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill={active ? 'var(--accent-fg)' : 'var(--text-secondary)'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {item.minor}
                </text>
              </g>
            );
          })}

          <text x="160" y="156" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--text-primary)">
            {current.major}
          </text>
          <text x="160" y="174" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--accent-fg)">
            rel. {current.minor}
          </text>
        </svg>
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
          Clique em qualquer tom para ouvir e ver seus vizinhos (IV e V).
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Tom de {current.major} Maior / {current.minor} (Relativa Menor)
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Armadura de clave: <strong className="text-[var(--text-primary)]">{current.sig}</strong> · Acordes vizinhos mais próximos:{' '}
            <strong>{CIRCLE_FIFTHS[(selectedIdx + 11) % 12].major}</strong> (subdominante IV) e{' '}
            <strong>{CIRCLE_FIFTHS[(selectedIdx + 1) % 12].major}</strong> (dominante V).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {field.map((c) => (
            <button
              key={c.deg}
              type="button"
              onClick={() => playChord(c.midis)}
              className="flex flex-col items-start rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-left transition-colors hover:border-[var(--accent)]"
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono-tab text-[10px] font-semibold text-[var(--accent-fg)]">
                  {c.deg}
                </span>
                <Volume2 className="h-3 w-3 text-[var(--text-muted)]" />
              </div>
              <span className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
                {c.symbol}
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">{c.fn}</span>
            </button>
          ))}
        </div>

        {onOpenScale && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenScale(current.root)}
              className="rounded-lg px-3.5 py-2 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              Abrir Escala de {current.major} no Braço →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────── */
/* IDENTIFICADOR DE ACORDES ("QUE ACORDE É ESSE?")                             */
/* ──────────────────────────────────────────────────────────────────────────── */
const CHORD_PATTERNS: Array<{ suffix: string; name: string; intervals: number[] }> = [
  { suffix: '', name: 'Maior', intervals: [0, 4, 7] },
  { suffix: 'm', name: 'Menor', intervals: [0, 3, 7] },
  { suffix: '5', name: 'Power Chord', intervals: [0, 7] },
  { suffix: 'dim', name: 'Diminuto', intervals: [0, 3, 6] },
  { suffix: 'aug', name: 'Aumentado', intervals: [0, 4, 8] },
  { suffix: 'sus2', name: 'Sus2', intervals: [0, 2, 7] },
  { suffix: 'sus4', name: 'Sus4', intervals: [0, 5, 7] },
  { suffix: '7', name: 'Dominante com 7ª', intervals: [0, 4, 7, 10] },
  { suffix: 'maj7', name: 'Sétima Maior', intervals: [0, 4, 7, 11] },
  { suffix: 'm7', name: 'Menor com 7ª', intervals: [0, 3, 7, 10] },
  { suffix: 'm7(b5)', name: 'Meio-Diminuto', intervals: [0, 3, 6, 10] },
  { suffix: '6', name: 'Maior com 6ª', intervals: [0, 4, 7, 9] },
  { suffix: 'm6', name: 'Menor com 6ª', intervals: [0, 3, 7, 9] },
  { suffix: 'add9', name: 'Com 9ª Adicionada', intervals: [0, 2, 4, 7] },
  { suffix: 'm(add9)', name: 'Menor com 9ª', intervals: [0, 2, 3, 7] },
  { suffix: '9', name: 'Dominante com 9ª', intervals: [0, 2, 4, 7, 10] },
];

export const ChordFinderPanel: React.FC = () => {
  const { leftHanded } = useStudioPrefs();
  // -1 = muted, 0..12 = fret pressed
  const [frets, setFrets] = useState<number[]>([-1, 3, 2, 0, 1, 0]); // starts on C major

  const stringOrder = useMemo(
    () => (leftHanded ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]),
    [leftHanded]
  );

  const activeMidis = useMemo(
    () => frets.map((f, s) => (f >= 0 ? OPEN_MIDI_6[s] + f : -1)).filter((m) => m >= 0),
    [frets]
  );

  const matches = useMemo(() => {
    if (activeMidis.length < 2) return [];
    const lowest = Math.min(...activeMidis);
    const bassPc = lowest % 12;
    const pcs = [...new Set(activeMidis.map((m) => m % 12))];
    const found: Array<{ symbol: string; name: string; score: number; notes: string[] }> = [];

    for (const root of pcs) {
      const relSet = new Set(pcs.map((p) => (p - root + 12) % 12));
      for (const pat of CHORD_PATTERNS) {
        const allPresent = pat.intervals.every((iv) => relSet.has(iv));
        const noExtra = [...relSet].every((iv) => pat.intervals.includes(iv));
        if (allPresent && noExtra) {
          const isRootBass = bassPc === root;
          const symbol = isRootBass
            ? `${NOTE_NAMES[root]}${pat.suffix}`
            : `${NOTE_NAMES[root]}${pat.suffix}/${NOTE_NAMES[bassPc]}`;
          found.push({
            symbol,
            name: isRootBass ? `${NOTE_NAMES[root]} ${pat.name}` : `${NOTE_NAMES[root]} ${pat.name} (baixo em ${NOTE_NAMES[bassPc]})`,
            score: (isRootBass ? 10 : 5) + pat.intervals.length,
            notes: pat.intervals.map((iv) => NOTE_NAMES[(root + iv) % 12]),
          });
        }
      }
    }
    return found.sort((a, b) => b.score - a.score).slice(0, 6);
  }, [activeMidis]);

  const toggleFret = (strIdx: number, fret: number) => {
    setFrets((prev) => {
      const next = [...prev];
      next[strIdx] = prev[strIdx] === fret ? -1 : fret;
      return next;
    });
    if (frets[strIdx] !== fret) {
      void guitarEngine.prepareRigAndSoundfont().then(() => {
        guitarEngine.playGuitarNote(OPEN_MIDI_6[strIdx] + fret, { durationSec: 1.1, velocity: 0.8 });
      });
    }
  };

  const playCurrent = () => {
    if (activeMidis.length === 0) return;
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playChord(activeMidis, true, 1.9, 0.82);
    });
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Identificador de Acordes (“Que acorde é esse?”)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Clique nas casas do braço (0 = corda solta) para ouvir e descobrir o acorde e suas inversões.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playCurrent}
            disabled={activeMidis.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <Volume2 className="h-3.5 w-3.5" /> Tocar Acorde
          </button>
          <button
            type="button"
            onClick={() => setFrets([-1, -1, -1, -1, -1, -1])}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Limpar
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
        {matches.length > 0 ? (
          <>
            <div className="pr-3 border-r border-[var(--border-hairline)]">
              <div className="font-display text-2xl font-bold text-[var(--accent-fg)]">
                {matches[0].symbol}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">{matches[0].name}</div>
              <div className="mt-0.5 font-mono-tab text-[10px] text-[var(--text-muted)]">
                Notas: {matches[0].notes.join(' · ')}
              </div>
            </div>
            {matches.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {matches.slice(1).map((m) => (
                  <div key={m.symbol} className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
                    <span className="font-mono-tab text-xs font-bold text-[var(--text-primary)]">{m.symbol}</span>
                    <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">{m.name}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-xs text-[var(--text-secondary)]">
            {activeMidis.length === 0
              ? 'Clique em pelo menos 2 casas abaixo para identificar o acorde.'
              : `Notas selecionadas: ${[...new Set(activeMidis.map((m) => NOTE_NAMES[m % 12]))].join(' · ')} — nenhuma tríade/tétrade exata encontrada.`}
          </div>
        )}
      </div>

      {/* Interactive Fretboard */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
        <div className="min-w-[600px] flex flex-col gap-1.5">
          {[...stringOrder].reverse().map((sIdx) => {
            const selectedFret = frets[sIdx];
            return (
              <div key={sIdx} className="grid grid-cols-[44px_repeat(10,minmax(0,1fr))] items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleFret(sIdx, -1)}
                  className="rounded px-1.5 py-1 text-left font-mono-tab text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]"
                  title="Clique para mutar esta corda"
                >
                  {STRING_NAMES_6[sIdx]} {selectedFret === -1 ? '×' : ''}
                </button>
                {Array.from({ length: 10 }, (_, f) => {
                  const active = selectedFret === f;
                  const noteName = NOTE_NAMES[(OPEN_MIDI_6[sIdx] + f) % 12];
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFret(sIdx, f)}
                      className={`h-7 rounded border font-mono-tab text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[var(--accent)] text-[var(--accent-text)]'
                          : f === 0
                            ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 text-[var(--text-muted)] hover:border-[var(--accent)]/60 hover:text-[var(--text-primary)]'
                      }`}
                      style={active ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {active ? noteName : f === 0 ? '0' : f}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────── */
/* TREINO DE TROCA DE ACORDES CRONOMETRADO                                     */
/* ──────────────────────────────────────────────────────────────────────────── */
const PRESET_PROGRESSIONS = [
  { label: 'Básico Pop (G → C → D → Em)', symbols: ['G', 'C', 'D', 'Em'] },
  { label: 'Clássico (C → G → Am → F)', symbols: ['C', 'G', 'Am', 'F'] },
  { label: 'Folk / Blues (A → D → E)', symbols: ['A', 'D', 'E'] },
  { label: 'Troca Rápida (Em → Am)', symbols: ['Em', 'Am'] },
];

export const ChordChangeTrainerPanel: React.FC<{ chords: ChordShape[] }> = ({ chords }) => {
  const [selected, setSelected] = useState<string[]>(['G', 'C', 'D', 'Em']);
  const [bpm, setBpm] = useState(80);
  const [beatsPerChord, setBeatsPerChord] = useState(4);
  const [useDrums, setUseDrums] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [slotIdx, setSlotIdx] = useState(0);
  const [beat, setBeat] = useState(0);
  const [switches, setSwitches] = useState(0);

  const chordMap = useMemo(() => {
    const map = new Map<string, ChordShape>();
    for (const c of chords) {
      if (!map.has(c.symbol)) map.set(c.symbol, c);
    }
    return map;
  }, [chords]);

  const selectableSymbols = useMemo(
    () => chords.slice(0, 48).map((c) => c.symbol).filter((v, i, a) => a.indexOf(v) === i),
    [chords]
  );

  const stateRef = useRef({ selected, bpm, beatsPerChord, useDrums });
  useEffect(() => {
    stateRef.current = { selected, bpm, beatsPerChord, useDrums };
  }, [selected, bpm, beatsPerChord, useDrums]);

  useEffect(() => {
    if (!isRunning) return;
    let step = 0;
    let currentSlot = 0;
    const groove = DRUM_GROOVES[0];

    const playChordBySymbol = (sym: string) => {
      const ch = chordMap.get(sym);
      if (!ch) return;
      const midis = ch.frets
        .map((f, s) => (f >= 0 ? (OPEN_MIDI_6[s] ?? 40) + f : -1))
        .filter((m) => m >= 0);
      if (midis.length) guitarEngine.playChord(midis, true, 1.4, 0.7);
    };

    const tick = () => {
      const s = stateRef.current;
      const bInChord = step % s.beatsPerChord;
      if (bInChord === 0 && s.selected.length > 0) {
        if (step > 0) {
          currentSlot = (currentSlot + 1) % s.selected.length;
          setSwitches((prev) => prev + 1);
        }
        setSlotIdx(currentSlot);
        playChordBySymbol(s.selected[currentSlot]);
      }
      setBeat(bInChord);
      if (s.useDrums) {
        drumEngine.playStep(groove.pattern, (bInChord * 4) % 16, { volume: 0.6, humanize: 0.2 });
      } else {
        guitarEngine.playMetronomeClick(bInChord === 0, false, 'wood');
      }
      step++;
      timer = window.setTimeout(tick, 60000 / Math.max(30, s.bpm));
    };

    let timer = window.setTimeout(tick, 10);
    return () => window.clearTimeout(timer);
  }, [isRunning, chordMap]);

  const currentSymbol = selected[slotIdx % Math.max(1, selected.length)] ?? 'C';
  const nextSymbol = selected[(slotIdx + 1) % Math.max(1, selected.length)] ?? 'G';

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Treino de Troca de Acordes Cronometrado
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Escolha de 2 a 4 acordes e pratique a transição no tempo com bateria ou clique.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_PROGRESSIONS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setSelected(p.symbols);
                setSlotIdx(0);
              }}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              {p.symbols.join(' → ')}
            </button>
          ))}
        </div>
      </div>

      {/* Slot selectors */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {selected.map((sym, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <select
              value={sym}
              onChange={(e) =>
                setSelected((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))
              }
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tab text-xs font-bold text-[var(--text-primary)]"
            >
              {selectableSymbols.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Active display */}
      <div className="grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 sm:grid-cols-3 sm:items-center text-center">
        <div>
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">AGORA</div>
          <div className="mt-1 font-display text-5xl font-bold text-[var(--accent-fg)]">
            {currentSymbol}
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="flex gap-2">
            {Array.from({ length: beatsPerChord }, (_, b) => (
              <div
                key={b}
                className={`h-4 w-4 rounded-full border transition-transform ${
                  isRunning && beat === b ? 'scale-125 border-[var(--accent)]' : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                }`}
                style={isRunning && beat === b ? { backgroundColor: 'var(--accent)' } : undefined}
              />
            ))}
          </div>
          <div className="font-mono-tab text-xs text-[var(--text-secondary)]">
            Trocas concluídas: <strong className="text-[var(--text-primary)]">{switches}</strong>
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">PRÓXIMO</div>
          <div className="mt-1 font-display text-3xl font-bold text-[var(--text-secondary)]">
            {nextSymbol}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          BPM: <strong className="font-mono-tab text-[var(--text-primary)]">{bpm}</strong>
          <input
            type="range"
            min={40}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="studio-slider w-28"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          Tempos/acorde:
          <select
            value={beatsPerChord}
            onChange={(e) => setBeatsPerChord(Number(e.target.value))}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tab text-xs text-[var(--text-primary)]"
          >
            {[2, 4, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setUseDrums((v) => !v)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            useDrums
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
          }`}
        >
          {useDrums ? 'Com Bateria' : 'Só Metrônomo'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!isRunning) setSwitches(0);
            setIsRunning((v) => !v);
          }}
          className="ml-auto inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
        >
          {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isRunning ? 'Parar' : 'Iniciar Treino'}
        </button>
      </div>
    </div>
  );
};
