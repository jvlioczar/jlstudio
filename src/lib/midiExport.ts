import { NOTE_NAMES } from '../data/guitarLibrary';

export interface ProgressionStep {
  /** Semitone offset from key root (0..11) */
  offset: number;
  /** Roman numeral label (e.g. 'I', 'bIII', 'vi', 'V7') */
  roman: string;
  /** Chord quality suffix shown after root note */
  suffix: string;
  /** Intervals in semitones from chord root */
  intervals: number[];
  /** Duration in beats (4 = whole measure in 4/4) */
  beats?: number;
}

export interface ModalProgressionDef {
  id: string;
  title: string;
  style: string;
  romanLabel: string;
  modeHint: 'major' | 'minor' | 'modal';
  bpm: number;
  steps: ProgressionStep[];
}

/**
 * Curated Roman-numeral, modal-interchange, and borrowed-chord progressions
 * inspired by the open MIT ldrolez/free-midi-chords naming structure.
 */
export const CURATED_PROGRESSIONS: ModalProgressionDef[] = [
  {
    id: 'pop-axis',
    title: 'Pop / Rock Clássica',
    style: 'Pop · Rock',
    romanLabel: 'I – V – vi – IV',
    modeHint: 'major',
    bpm: 108,
    steps: [
      { offset: 0, roman: 'I', suffix: '', intervals: [0, 4, 7] },
      { offset: 7, roman: 'V', suffix: '', intervals: [0, 4, 7] },
      { offset: 9, roman: 'vi', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 5, roman: 'IV', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'rock-modal-biii',
    title: 'Empréstimo Modal Rock',
    style: 'Hard / Classic Rock',
    romanLabel: 'I – bIII – bVII – IV',
    modeHint: 'modal',
    bpm: 112,
    steps: [
      { offset: 0, roman: 'I', suffix: '', intervals: [0, 4, 7] },
      { offset: 3, roman: 'bIII', suffix: '', intervals: [0, 4, 7] },
      { offset: 10, roman: 'bVII', suffix: '', intervals: [0, 4, 7] },
      { offset: 5, roman: 'IV', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'jazz-251',
    title: 'Cadência Jazz II–V–I',
    style: 'Jazz · Bossa',
    romanLabel: 'ii7 – V7 – Imaj7',
    modeHint: 'major',
    bpm: 100,
    steps: [
      { offset: 2, roman: 'ii7', suffix: 'm7', intervals: [0, 3, 7, 10], beats: 4 },
      { offset: 7, roman: 'V7', suffix: '7', intervals: [0, 4, 7, 10], beats: 4 },
      { offset: 0, roman: 'Imaj7', suffix: 'maj7', intervals: [0, 4, 7, 11], beats: 8 },
    ],
  },
  {
    id: 'andalusian',
    title: 'Cadência Andaluza',
    style: 'Flamenco · Rock',
    romanLabel: 'i – bVII – bVI – V7',
    modeHint: 'minor',
    bpm: 96,
    steps: [
      { offset: 0, roman: 'i', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 10, roman: 'bVII', suffix: '', intervals: [0, 4, 7] },
      { offset: 8, roman: 'bVI', suffix: '', intervals: [0, 4, 7] },
      { offset: 7, roman: 'V7', suffix: '7', intervals: [0, 4, 7, 10] },
    ],
  },
  {
    id: 'cinematic-minor',
    title: 'Épica / Cinematográfica',
    style: 'Metal · Soundtrack',
    romanLabel: 'i – bVI – bIII – bVII',
    modeHint: 'minor',
    bpm: 92,
    steps: [
      { offset: 0, roman: 'i', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 8, roman: 'bVI', suffix: '', intervals: [0, 4, 7] },
      { offset: 3, roman: 'bIII', suffix: '', intervals: [0, 4, 7] },
      { offset: 10, roman: 'bVII', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'phrygian-dark',
    title: 'Frígia Dark / Metal',
    style: 'Metal · Dark',
    romanLabel: 'i – bII – bIII – bII',
    modeHint: 'modal',
    bpm: 104,
    steps: [
      { offset: 0, roman: 'i', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 1, roman: 'bII', suffix: '', intervals: [0, 4, 7] },
      { offset: 3, roman: 'bIII', suffix: '', intervals: [0, 4, 7] },
      { offset: 1, roman: 'bII', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'blues-turn',
    title: 'Blues Turnaround',
    style: 'Blues · Rock',
    romanLabel: 'I7 – IV7 – I7 – V7',
    modeHint: 'major',
    bpm: 98,
    steps: [
      { offset: 0, roman: 'I7', suffix: '7', intervals: [0, 4, 7, 10] },
      { offset: 5, roman: 'IV7', suffix: '7', intervals: [0, 4, 7, 10] },
      { offset: 0, roman: 'I7', suffix: '7', intervals: [0, 4, 7, 10] },
      { offset: 7, roman: 'V7', suffix: '7', intervals: [0, 4, 7, 10] },
    ],
  },
  {
    id: 'borrowed-iv',
    title: 'Subdominante Menor',
    style: 'Pop · Indie · Ballad',
    romanLabel: 'I – IV – iv – I',
    modeHint: 'modal',
    bpm: 84,
    steps: [
      { offset: 0, roman: 'I', suffix: '', intervals: [0, 4, 7] },
      { offset: 5, roman: 'IV', suffix: '', intervals: [0, 4, 7] },
      { offset: 5, roman: 'iv', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 0, roman: 'I', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'neosoul-6251',
    title: 'Neo-Soul / R&B',
    style: 'Soul · Fusion',
    romanLabel: 'vi7 – ii7 – V7 – Imaj7',
    modeHint: 'major',
    bpm: 88,
    steps: [
      { offset: 9, roman: 'vi7', suffix: 'm7', intervals: [0, 3, 7, 10] },
      { offset: 2, roman: 'ii7', suffix: 'm7', intervals: [0, 3, 7, 10] },
      { offset: 7, roman: 'V7', suffix: '7', intervals: [0, 4, 7, 10] },
      { offset: 0, roman: 'Imaj7', suffix: 'maj7', intervals: [0, 4, 7, 11] },
    ],
  },
  {
    id: 'dorian-vamp',
    title: 'Groove Dórico (Santana/Funk)',
    style: 'Fusion · Funk Rock',
    romanLabel: 'i7 – IV7 – i7 – IV7',
    modeHint: 'modal',
    bpm: 102,
    steps: [
      { offset: 0, roman: 'i7', suffix: 'm7', intervals: [0, 3, 7, 10] },
      { offset: 5, roman: 'IV7', suffix: '7', intervals: [0, 4, 7, 10] },
      { offset: 0, roman: 'i7', suffix: 'm7', intervals: [0, 3, 7, 10] },
      { offset: 5, roman: 'IV7', suffix: '7', intervals: [0, 4, 7, 10] },
    ],
  },
  {
    id: 'lydian-dream',
    title: 'Lídio / Atmosférico',
    style: 'Prog · Ambient',
    romanLabel: 'Imaj7 – II – Imaj7 – II',
    modeHint: 'modal',
    bpm: 86,
    steps: [
      { offset: 0, roman: 'Imaj7', suffix: 'maj7', intervals: [0, 4, 7, 11] },
      { offset: 2, roman: 'II', suffix: '', intervals: [0, 4, 7] },
      { offset: 0, roman: 'Imaj7', suffix: 'maj7', intervals: [0, 4, 7, 11] },
      { offset: 2, roman: 'II', suffix: '', intervals: [0, 4, 7] },
    ],
  },
  {
    id: 'chromatic-descent',
    title: 'Cromática Descendente',
    style: 'Fusion · Soundtrack',
    romanLabel: 'bIII – ii – bII – I',
    modeHint: 'modal',
    bpm: 90,
    steps: [
      { offset: 3, roman: 'bIII', suffix: '', intervals: [0, 4, 7] },
      { offset: 2, roman: 'ii', suffix: 'm', intervals: [0, 3, 7] },
      { offset: 1, roman: 'bII', suffix: '', intervals: [0, 4, 7] },
      { offset: 0, roman: 'I', suffix: '', intervals: [0, 4, 7] },
    ],
  },
];

export function resolveProgressionChords(prog: ModalProgressionDef, rootIdx: number) {
  return prog.steps.map((step) => {
    const chordRoot = (rootIdx + step.offset) % 12;
    const baseMidi = 48 + chordRoot; // C3..B3 guitar voicing range
    const midis = step.intervals.map((iv) => baseMidi + iv);
    return {
      ...step,
      symbol: `${NOTE_NAMES[chordRoot]}${step.suffix}`,
      midis,
    };
  });
}

function encodeVlq(value: number): number[] {
  let buffer = value & 0x7f;
  const bytes: number[] = [];
  let v = value >> 7;
  while (v > 0) {
    buffer <<= 8;
    buffer |= (v & 0x7f) | 0x80;
    v >>= 7;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

/**
 * Generates and downloads a valid Format-0 Standard MIDI File (.mid)
 * for any chord progression in any key — works offline in browsers & DAWs.
 */
export function downloadProgressionMidi(prog: ModalProgressionDef, rootIdx: number): void {
  const tpq = 480;
  const microPerQuarter = Math.round(60_000_000 / Math.max(40, Math.min(240, prog.bpm)));
  const resolved = resolveProgressionChords(prog, rootIdx);
  const track: number[] = [];

  // Set tempo meta event
  track.push(0x00, 0xff, 0x51, 0x03, (microPerQuarter >> 16) & 0xff, (microPerQuarter >> 8) & 0xff, microPerQuarter & 0xff);
  // Program change: electric guitar clean (27) on channel 0
  track.push(0x00, 0xc0, 27);

  for (const chord of resolved) {
    const durTicks = (chord.beats ?? 4) * tpq;
    chord.midis.forEach((m) => {
      track.push(0x00, 0x90, m & 0x7f, 92);
    });
    chord.midis.forEach((m, i) => {
      const delta = i === 0 ? durTicks : 0;
      track.push(...encodeVlq(delta), 0x80, m & 0x7f, 0x00);
    });
  }

  // End of track
  track.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = track.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    (tpq >> 8) & 0xff, tpq & 0xff,
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (trackLen >> 24) & 0xff, (trackLen >> 16) & 0xff, (trackLen >> 8) & 0xff, trackLen & 0xff,
  ];

  const bytes = new Uint8Array([...header, ...track]);
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const safeName = `${NOTE_NAMES[rootIdx].replace('#', 's')}-${prog.id}.mid`;
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
