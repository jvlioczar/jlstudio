import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Save, Square, Trash2, X } from 'lucide-react';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { guitarEngine } from '../lib/guitarAudioEngine';
import { NoteTechnique, Song } from '../types/studio';

interface RollCell {
  fret: number; // -1 = mute (x)
  technique: NoteTechnique;
}

type RollGrid = Record<string, RollCell>; // key: `${stringIdx}:${stepIdx}`

interface GuitarRollEditorProps {
  tuningMidi: number[]; // high string 0 -> low string N-1
  tuningLabel: string;
  initialBpm: number;
  onSaveSong: (song: Song) => void;
  onClose: () => void;
}

const TECHNIQUES: Array<{ id: NoteTechnique; label: string; suffix: string }> = [
  { id: 'normal', label: 'Normal', suffix: '' },
  { id: 'palm', label: 'Palm', suffix: '' },
  { id: 'hammer', label: 'Hammer', suffix: 'h' },
  { id: 'slide', label: 'Slide', suffix: '/' },
  { id: 'bend', label: 'Bend', suffix: 'b' },
  { id: 'vibrato', label: 'Vibrato', suffix: '~' },
];

const QUICK_CHORDS: Array<{ label: string; frets: number[] }> = [
  { label: 'Em', frets: [0, 0, 0, 2, 2, 0] },
  { label: 'Am', frets: [0, 1, 2, 2, 0, -99] },
  { label: 'C', frets: [0, 1, 0, 2, 3, -99] },
  { label: 'G', frets: [3, 0, 0, 0, 2, 3] },
  { label: 'D', frets: [2, 3, 2, 0, -99, -99] },
  { label: 'E5', frets: [-99, -99, -99, 2, 2, 0] },
  { label: 'A5', frets: [-99, -99, 2, 2, 0, -99] },
  { label: 'D5', frets: [-99, 3, 2, 0, -99, -99] },
];

function buildAsciiTab(
  grid: RollGrid,
  stringCount: number,
  steps: number,
  tuningMidi: number[]
): string {
  const stringNames = tuningMidi.map((m, idx) => {
    const n = NOTE_NAMES[((m % 12) + 12) % 12] ?? 'E';
    return idx === 0 && n === 'E' ? 'e' : n;
  });

  const lines: string[] = [];
  for (let s = 0; s < stringCount; s++) {
    let row = `${(stringNames[s] ?? 'E').padEnd(1, ' ')}|`;
    for (let t = 0; t < steps; t++) {
      const cell = grid[`${s}:${t}`];
      if (!cell) {
        row += '---';
      } else if (cell.fret < 0) {
        row += '-x-';
      } else {
        const tech = TECHNIQUES.find((x) => x.id === cell.technique);
        const token = `${cell.fret}${tech?.suffix ?? ''}`;
        row += token.length === 1 ? `-${token}-` : token.length === 2 ? `${token}-` : token.slice(0, 3);
      }
      if ((t + 1) % 8 === 0 && t < steps - 1) row += '|';
    }
    row += '|';
    lines.push(row);
  }
  return lines.join('\n');
}

export const GuitarRollEditor: React.FC<GuitarRollEditorProps> = ({
  tuningMidi,
  tuningLabel,
  initialBpm,
  onSaveSong,
  onClose,
}) => {
  const stringCount = tuningMidi.length === 7 ? 7 : 6;
  const [title, setTitle] = useState('Meu Riff (Guitar Roll)');
  const [bpm, setBpm] = useState(Math.max(50, Math.min(220, initialBpm || 110)));
  const [steps, setSteps] = useState<16 | 32>(16);
  const [selectedFret, setSelectedFret] = useState<number>(0);
  const [selectedTech, setSelectedTech] = useState<NoteTechnique>('normal');
  const [grid, setGrid] = useState<RollGrid>(() => ({
    '5:0': { fret: 0, technique: 'palm' },
    '5:2': { fret: 0, technique: 'palm' },
    '5:3': { fret: 3, technique: 'normal' },
    '4:4': { fret: 2, technique: 'normal' },
    '5:4': { fret: 0, technique: 'normal' },
    '5:8': { fret: 0, technique: 'palm' },
    '5:10': { fret: 5, technique: 'slide' },
    '4:12': { fret: 2, technique: 'vibrato' },
  }));
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState(-1);

  const stateRef = useRef({ grid, bpm, steps, tuningMidi });
  useEffect(() => {
    stateRef.current = { grid, bpm, steps, tuningMidi };
  }, [grid, bpm, steps, tuningMidi]);

  const stringLabels = useMemo(
    () =>
      tuningMidi.slice(0, stringCount).map((m, idx) => {
        const n = NOTE_NAMES[((m % 12) + 12) % 12] ?? 'E';
        return idx === 0 && n === 'E' ? 'e' : n;
      }),
    [tuningMidi, stringCount]
  );

  // Playback loop (16th notes = 4 steps per beat)
  useEffect(() => {
    if (!isPlaying) {
      setPlayStep(-1);
      return;
    }
    let step = 0;
    let timer: number | undefined;
    let cancelled = false;

    void guitarEngine.prepareRigAndSoundfont();

    const tick = () => {
      if (cancelled) return;
      const cur = stateRef.current;
      const stepIdx = step % cur.steps;
      setPlayStep(stepIdx);
      const stepSec = 60 / Math.max(40, cur.bpm) / 2; // 8th-note feel by default

      for (let s = 0; s < cur.tuningMidi.length; s++) {
        const cell = cur.grid[`${s}:${stepIdx}`];
        if (!cell) continue;
        if (cell.fret < 0) {
          guitarEngine.playGuitarNote(cur.tuningMidi[s], {
            durationSec: stepSec * 0.6,
            velocity: 0.72,
            technique: 'mute',
          });
        } else {
          const midi = cur.tuningMidi[s] + cell.fret;
          guitarEngine.playGuitarNote(midi, {
            durationSec: cell.technique === 'palm' ? stepSec * 0.85 : stepSec * 1.9,
            velocity: 0.85,
            technique: cell.technique,
            targetMidi: cell.technique === 'bend' || cell.technique === 'slide' ? midi + 2 : undefined,
          });
        }
      }

      step += 1;
      timer = window.setTimeout(tick, Math.max(60, Math.round(stepSec * 1000)));
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      guitarEngine.stopAllNotes();
    };
  }, [isPlaying]);

  const handleCellClick = (s: number, t: number) => {
    const key = `${s}:${t}`;
    setGrid((prev) => {
      const existing = prev[key];
      const next = { ...prev };
      if (existing && existing.fret === selectedFret && existing.technique === selectedTech) {
        delete next[key];
      } else {
        next[key] = { fret: selectedFret, technique: selectedTech };
      }
      return next;
    });
    // Live audition
    const openMidi = tuningMidi[s] ?? 40;
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playGuitarNote(selectedFret < 0 ? openMidi : openMidi + selectedFret, {
        durationSec: 0.65,
        velocity: 0.85,
        technique: selectedFret < 0 ? 'mute' : selectedTech,
        targetMidi: selectedTech === 'bend' || selectedTech === 'slide' ? openMidi + Math.max(0, selectedFret) + 2 : undefined,
      });
    });
  };

  const stampChord = (frets: number[]) => {
    const targetStep = playStep >= 0 ? playStep : 0;
    setGrid((prev) => {
      const next = { ...prev };
      for (let s = 0; s < Math.min(stringCount, frets.length); s++) {
        const key = `${s}:${targetStep}`;
        if (frets[s] === -99) delete next[key];
        else next[key] = { fret: frets[s], technique: selectedTech };
      }
      return next;
    });
  };

  const handleSave = () => {
    const rawTab = buildAsciiTab(grid, stringCount, steps, tuningMidi.slice(0, stringCount));
    const song: Song = {
      id: `custom-roll-${Date.now()}`,
      title: title.trim() || 'Meu Riff (Guitar Roll)',
      artist: 'Guitar Roll Studio',
      style: 'Riff Criado',
      difficulty: 'Intermediário',
      bpm,
      timeSignature: '4/4',
      tuning: tuningLabel,
      tuningMidi: tuningMidi.slice(0, stringCount),
      stepsPerBeat: 2,
      rawTab,
      source: 'custom',
      createdAt: Date.now(),
    };
    setIsPlaying(false);
    onSaveSong(song);
    onClose();
  };

  return (
    <div className="border-t border-[var(--border-hairline)] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            Guitar Roll Visual (por corda)
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Escolha a casa e a técnica, clique na grade para montar riffs/dedilhados e ouça com o amp NAM em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            onClose();
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]"
        >
          <X className="h-3.5 w-3.5" />
          Fechar
        </button>
      </div>

      {/* Top Controls */}
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-[var(--bg-canvas)] p-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nome do riff..."
          className="min-w-[160px] flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
        />
        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <span>BPM</span>
          <input
            type="number"
            min={50}
            max={220}
            value={bpm}
            onChange={(e) => setBpm(Math.max(50, Math.min(220, Number(e.target.value) || 100)))}
            className="w-16 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tab text-xs text-[var(--text-primary)]"
          />
        </label>
        <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setSteps(16)}
            className={`rounded px-2 py-1 font-semibold ${
              steps === 16 ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            16 passos
          </button>
          <button
            type="button"
            onClick={() => setSteps(32)}
            className={`rounded px-2 py-1 font-semibold ${
              steps === 32 ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            32 passos
          </button>
        </div>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? 'Parar' : 'Tocar'}
        </button>
        <button
          type="button"
          onClick={() => setGrid({})}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Limpar
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)]"
        >
          <Save className="h-3.5 w-3.5" />
          Salvar na Biblioteca
        </button>
      </div>

      {/* Fret & Technique Picker + Quick Chord Stamps */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-[var(--text-secondary)]">Casa:</span>
        <div className="flex flex-wrap gap-1">
          {[-1, 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 14, 15, 17].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSelectedFret(f)}
              className={`h-7 min-w-[28px] rounded border px-1.5 font-mono-tab text-[11px] font-bold transition-colors ${
                selectedFret === f
                  ? 'border-transparent bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {f < 0 ? 'X' : f}
            </button>
          ))}
        </div>
        <select
          value={selectedTech}
          onChange={(e) => setSelectedTech(e.target.value as NoteTechnique)}
          aria-label="Técnica da nota"
          className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
        >
          {TECHNIQUES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <span className="text-[11px] text-[var(--text-muted)]">Carimbar acorde:</span>
          {QUICK_CHORDS.map((ch) => (
            <button
              key={ch.label}
              type="button"
              onClick={() => stampChord(ch.frets)}
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tab text-[10px] font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {/* String-by-String Roll Grid */}
      <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2">
        <div className={steps === 32 ? 'min-w-[1120px]' : 'min-w-[640px]'}>
          {Array.from({ length: stringCount }, (_, s) => (
            <div key={s} className="mb-1 flex items-center gap-1 last:mb-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[var(--bg-surface)] font-mono-tab text-xs font-bold text-[var(--text-primary)]">
                {stringLabels[s]}
              </div>
              <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))` }}>
                {Array.from({ length: steps }, (__, t) => {
                  const cell = grid[`${s}:${t}`];
                  const isPlayhead = playStep === t;
                  const isBeat = t % 4 === 0;
                  const techSuffix = cell ? TECHNIQUES.find((x) => x.id === cell.technique)?.suffix ?? '' : '';
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleCellClick(s, t)}
                      className={`flex h-8 items-center justify-center rounded border font-mono-tab text-[11px] font-bold transition-colors ${
                        cell
                          ? 'border-transparent bg-[var(--accent)] text-[var(--accent-text)] shadow-sm'
                          : isPlayhead
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : isBeat
                              ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--accent)]/60'
                              : 'border-[var(--border-hairline)]/60 bg-[var(--bg-canvas)] text-transparent hover:border-[var(--accent)]/60'
                      } ${t > 0 && t % 8 === 0 ? 'ml-1' : ''}`}
                      title={`Corda ${stringLabels[s]} · Passo ${t + 1}`}
                    >
                      {cell ? (cell.fret < 0 ? 'x' : `${cell.fret}${techSuffix}`) : '·'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
