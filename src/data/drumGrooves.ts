export type DrumGenre = 'Rock' | 'Metal' | 'Blues' | 'Funk' | 'Jazz' | 'Pop';

export type DrumVoice = 'kick' | 'snare' | 'hihat' | 'ride' | 'tom' | 'crash';

export interface DrumVoiceMeta {
  id: DrumVoice;
  label: string;
  short: string;
  midiNote: number; // GM / EZDrummer 3 Channel 10 note
  color: string;
}

export const DRUM_VOICES: DrumVoiceMeta[] = [
  { id: 'crash', label: 'Ataque', short: 'CR', midiNote: 49, color: '#f59e0b' },
  { id: 'ride', label: 'Condução', short: 'RD', midiNote: 51, color: '#38bdf8' },
  { id: 'hihat', label: 'Chimbal', short: 'HH', midiNote: 42, color: '#10b981' },
  { id: 'tom', label: 'Tons', short: 'TM', midiNote: 48, color: '#a855f7' },
  { id: 'snare', label: 'Caixa', short: 'CX', midiNote: 38, color: '#f43f5e' },
  { id: 'kick', label: 'Bumbo', short: 'BM', midiNote: 36, color: '#3b82f6' },
];

/** 16-step velocity pattern (0 = off, 0.25..0.45 = ghost, 0.5..0.85 = normal, 0.86..1 = accent/open) */
export type DrumPatternMatrix = Record<DrumVoice, number[]>;

export interface DrumGroove {
  id: string;
  name: string;
  genre: DrumGenre;
  drummerStyle?: string;
  recommendedBpm: number;
  /** 0 = straight, 0.12..0.28 = shuffle/swing delay on odd 16th/8th slots */
  swing: number;
  description: string;
  pattern: DrumPatternMatrix;
  /** 16-step realistic fill respecting 4-limb feasibility */
  fill: DrumPatternMatrix;
}

function emptyRow(): number[] {
  return Array(16).fill(0);
}

function makeMatrix(partial: Partial<DrumPatternMatrix>): DrumPatternMatrix {
  return {
    kick: partial.kick ?? emptyRow(),
    snare: partial.snare ?? emptyRow(),
    hihat: partial.hihat ?? emptyRow(),
    ride: partial.ride ?? emptyRow(),
    tom: partial.tom ?? emptyRow(),
    crash: partial.crash ?? emptyRow(),
  };
}

/** Standard classic rock tom fill (4-limb feasible: no simultaneous hi-hat during tom roll) */
const FILL_ROCK_TOMS: DrumPatternMatrix = makeMatrix({
  crash: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  hihat: [0.7, 0, 0.55, 0, 0.7, 0, 0.55, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0.88, 0, 0, 0, 0.8, 0.68, 0, 0, 0.88, 0, 0, 0],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.85, 0.72, 0, 0.9, 0.88, 0.85],
  kick:  [0.92, 0, 0, 0, 0, 0, 0.72, 0, 0.88, 0, 0, 0, 0.9, 0, 0, 0.8],
});

const FILL_DOUBLE_KICK: DrumPatternMatrix = makeMatrix({
  crash: [0, 0, 0, 0, 0, 0, 0, 0, 0.95, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0.9, 0, 0, 0, 0.85, 0.7, 0.88, 0.72, 0.92, 0.8, 0.92, 0.85],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.9, 0.85, 0.95, 0.9],
  kick:  [0.95, 0.8, 0.9, 0.8, 0.92, 0.82, 0.9, 0.82, 0.95, 0.85, 0.92, 0.85, 0.95, 0.88, 0.95, 0.88],
});

const FILL_SHUFFLE_BLUES: DrumPatternMatrix = makeMatrix({
  ride:  [0.75, 0, 0, 0.55, 0.72, 0, 0, 0.52, 0, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0.85, 0, 0, 0.35, 0.8, 0, 0.65, 0.78, 0.9, 0, 0.72, 0],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.85, 0, 0.9],
  kick:  [0.9, 0, 0, 0, 0, 0, 0, 0, 0.82, 0, 0, 0, 0.88, 0, 0, 0.75],
});

const FILL_FUNK_LINEAR: DrumPatternMatrix = makeMatrix({
  hihat: [0.78, 0.45, 0.62, 0.4, 0.8, 0, 0.6, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0.32, 0.9, 0, 0.36, 0, 0.88, 0.38, 0, 0.78, 0.9, 0.38, 0.82, 0],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.82, 0, 0, 0, 0, 0.88],
  kick:  [0.92, 0, 0.68, 0, 0, 0.78, 0, 0.74, 0.9, 0, 0, 0, 0.86, 0, 0, 0.78],
});

const FILL_JAZZ_BRUSH: DrumPatternMatrix = makeMatrix({
  ride:  [0.72, 0, 0, 0.5, 0.72, 0, 0, 0.52, 0.68, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0.38, 0, 0.58, 0, 0.72, 0.42, 0.65, 0.4, 0.76, 0, 0.7, 0.45],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.72, 0, 0.78],
  kick:  [0.65, 0, 0, 0, 0, 0, 0, 0, 0.68, 0, 0, 0, 0, 0, 0.62, 0],
});

const FILL_POP_CLEAN: DrumPatternMatrix = makeMatrix({
  hihat: [0.7, 0, 0.55, 0, 0.7, 0, 0.55, 0, 0.7, 0, 0.55, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0.86, 0, 0, 0, 0, 0, 0, 0, 0.88, 0.75, 0.84, 0.92],
  tom:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0],
  kick:  [0.9, 0, 0, 0, 0, 0, 0, 0, 0.88, 0, 0.72, 0, 0, 0, 0, 0.76],
});

export const DRUM_GENRES: Array<'Todos' | DrumGenre> = [
  'Todos',
  'Rock',
  'Metal',
  'Blues',
  'Funk',
  'Jazz',
  'Pop',
];

/**
 * Curated drum grooves library inspired by fsecada01/midi-drums:
 * covers Rock, Metal, Blues/Shuffle, Funk, Jazz/Fusion, and Pop with
 * ghost notes, humanization velocity tiers, iconic drummer feels, and
 * 4-limb-feasible fills mapped to General MIDI / EZDrummer 3.
 */
export const DRUM_GROOVES: DrumGroove[] = [
  // ROCK
  {
    id: 'rock-classic',
    name: 'Rock Clássico 4/4',
    genre: 'Rock',
    recommendedBpm: 112,
    swing: 0,
    description: 'Bumbo firme nos tempos 1 e 3, caixa marcante em 2 e 4 com chimbal em colcheias.',
    pattern: makeMatrix({
      crash: [0.92, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hihat: [0.78, 0, 0.56, 0, 0.78, 0, 0.56, 0, 0.78, 0, 0.56, 0, 0.78, 0, 0.58, 0],
      snare: [0, 0, 0, 0, 0.92, 0, 0, 0, 0, 0, 0, 0, 0.92, 0, 0, 0],
      kick:  [0.95, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0.76, 0, 0, 0, 0, 0],
    }),
    fill: FILL_ROCK_TOMS,
  },
  {
    id: 'rock-bonham',
    name: 'Rock Pesado (Pocket)',
    genre: 'Rock',
    drummerStyle: 'John Bonham',
    recommendedBpm: 96,
    swing: 0.08,
    description: 'Bumbo com pegada pesada, ghost notes sutis na caixa e chimbal aberto no contratempo.',
    pattern: makeMatrix({
      hihat: [0.82, 0, 0.62, 0, 0.8, 0, 0.6, 0, 0.84, 0, 0.62, 0, 0.8, 0, 0.92, 0],
      snare: [0, 0, 0, 0, 0.96, 0, 0, 0.34, 0, 0.32, 0, 0, 0.96, 0, 0, 0],
      kick:  [0.98, 0, 0, 0.78, 0, 0, 0, 0, 0.92, 0, 0.86, 0.78, 0, 0, 0.82, 0],
    }),
    fill: FILL_ROCK_TOMS,
  },
  {
    id: 'rock-hard',
    name: 'Hard Rock (Chimbal Aberto)',
    genre: 'Rock',
    recommendedBpm: 126,
    swing: 0,
    description: 'Levada energética para riffs e solos de guitarra com drive.',
    pattern: makeMatrix({
      crash: [0.9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hihat: [0.92, 0, 0.82, 0, 0.92, 0, 0.82, 0, 0.92, 0, 0.82, 0, 0.92, 0, 0.94, 0],
      snare: [0, 0, 0, 0, 0.96, 0, 0, 0, 0, 0, 0, 0, 0.96, 0, 0, 0],
      kick:  [0.96, 0, 0.8, 0, 0, 0, 0.76, 0, 0.92, 0, 0.8, 0, 0, 0, 0.74, 0],
    }),
    fill: FILL_ROCK_TOMS,
  },
  {
    id: 'rock-punk',
    name: 'Punk Rock Drive',
    genre: 'Rock',
    drummerStyle: 'Stewart Copeland',
    recommendedBpm: 162,
    swing: 0,
    description: 'Pulso acelerado com bumbo nos tempos rápidos e caixa forte no backbeat.',
    pattern: makeMatrix({
      hihat: [0.9, 0, 0.78, 0, 0.9, 0, 0.78, 0, 0.9, 0, 0.78, 0, 0.9, 0, 0.92, 0],
      snare: [0, 0, 0, 0, 0.96, 0, 0, 0, 0, 0, 0, 0, 0.96, 0, 0, 0],
      kick:  [0.96, 0, 0, 0, 0, 0, 0.82, 0, 0.92, 0, 0.84, 0, 0, 0, 0.78, 0],
    }),
    fill: FILL_ROCK_TOMS,
  },
  {
    id: 'rock-halftime',
    name: 'Balada / Meio-Tempo',
    genre: 'Rock',
    recommendedBpm: 78,
    swing: 0.04,
    description: 'Caixa no tempo 3 para baladas emocionais, arpejos e solos melódicos.',
    pattern: makeMatrix({
      ride:  [0.72, 0, 0.48, 0, 0.68, 0, 0.46, 0, 0.72, 0, 0.48, 0, 0.68, 0, 0.5, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0.28, 0.94, 0, 0, 0, 0, 0, 0, 0.3],
      kick:  [0.92, 0, 0, 0, 0.78, 0, 0.66, 0, 0, 0, 0, 0, 0.82, 0, 0.7, 0],
    }),
    fill: FILL_POP_CLEAN,
  },

  // METAL
  {
    id: 'metal-heavy',
    name: 'Heavy Metal Galope',
    genre: 'Metal',
    drummerStyle: 'Nicko McBrain',
    recommendedBpm: 138,
    swing: 0,
    description: 'Galope clássico em semicolcheias para palm mute e riffs de metal tradicional.',
    pattern: makeMatrix({
      ride:  [0.84, 0, 0.66, 0, 0.84, 0, 0.66, 0, 0.84, 0, 0.66, 0, 0.84, 0, 0.68, 0],
      snare: [0, 0, 0, 0, 0.96, 0, 0, 0, 0, 0, 0, 0, 0.96, 0, 0, 0],
      kick:  [0.98, 0, 0.8, 0.82, 0.92, 0, 0.78, 0.8, 0.96, 0, 0.8, 0.82, 0.92, 0, 0.78, 0.8],
    }),
    fill: FILL_DOUBLE_KICK,
  },
  {
    id: 'metal-thrash',
    name: 'Thrash (Bumbo Duplo)',
    genre: 'Metal',
    drummerStyle: 'Gene Hoglan',
    recommendedBpm: 152,
    swing: 0,
    description: 'Bumbo duplo contínuo em colcheias/semicolcheias com caixa agressiva.',
    pattern: makeMatrix({
      crash: [0.95, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hihat: [0.92, 0, 0.78, 0, 0.92, 0, 0.78, 0, 0.92, 0, 0.78, 0, 0.92, 0, 0.92, 0],
      snare: [0, 0, 0, 0, 0.98, 0, 0, 0, 0, 0, 0, 0, 0.98, 0, 0, 0],
      kick:  [0.98, 0.82, 0.9, 0.82, 0.94, 0.8, 0.9, 0.8, 0.96, 0.82, 0.9, 0.82, 0.94, 0.8, 0.9, 0.82],
    }),
    fill: FILL_DOUBLE_KICK,
  },
  {
    id: 'metal-breakdown',
    name: 'Breakdown Pesado',
    genre: 'Metal',
    recommendedBpm: 108,
    swing: 0,
    description: 'Meio-tempo demolidor em prato de condução/ataque para riffs graves e 7 cordas.',
    pattern: makeMatrix({
      crash: [0.95, 0, 0, 0, 0.88, 0, 0, 0, 0.92, 0, 0, 0, 0.88, 0, 0, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0, 0.98, 0, 0, 0, 0, 0, 0, 0],
      kick:  [0.98, 0, 0.88, 0, 0, 0.82, 0.9, 0, 0, 0, 0.92, 0.84, 0, 0.88, 0, 0],
    }),
    fill: FILL_DOUBLE_KICK,
  },

  // BLUES
  {
    id: 'blues-shuffle',
    name: 'Blues Shuffle',
    genre: 'Blues',
    drummerStyle: 'Jeff Porcaro',
    recommendedBpm: 104,
    swing: 0.24,
    description: 'Balanço clássico com feeling tercinado (Rosanna / Texas Blues) e ghost notes.',
    pattern: makeMatrix({
      hihat: [0.8, 0, 0, 0.56, 0.78, 0, 0, 0.58, 0.8, 0, 0, 0.56, 0.78, 0, 0, 0.58],
      snare: [0, 0, 0, 0, 0.92, 0, 0, 0.34, 0, 0, 0, 0.32, 0.92, 0, 0, 0.34],
      kick:  [0.92, 0, 0, 0, 0, 0, 0, 0, 0.86, 0, 0, 0.7, 0, 0, 0, 0],
    }),
    fill: FILL_SHUFFLE_BLUES,
  },
  {
    id: 'blues-slow',
    name: 'Slow Blues (Ride)',
    genre: 'Blues',
    recommendedBpm: 72,
    swing: 0.26,
    description: 'Prato de condução macio e espaçoso ideal para treinar bends, vibrato e fraseado.',
    pattern: makeMatrix({
      ride:  [0.74, 0, 0, 0.5, 0.72, 0, 0, 0.48, 0.74, 0, 0, 0.5, 0.72, 0, 0, 0.48],
      snare: [0, 0, 0, 0, 0.86, 0, 0, 0, 0, 0, 0, 0, 0.86, 0, 0, 0.3],
      kick:  [0.86, 0, 0, 0, 0, 0, 0, 0.62, 0.84, 0, 0, 0, 0, 0, 0, 0],
    }),
    fill: FILL_SHUFFLE_BLUES,
  },

  // FUNK
  {
    id: 'funk-classic',
    name: 'Funk Pocket (Ghost Notes)',
    genre: 'Funk',
    recommendedBpm: 102,
    swing: 0.06,
    description: 'Chimbal em semicolcheias com notas fantasma vivas na caixa para groove de base.',
    pattern: makeMatrix({
      hihat: [0.84, 0.44, 0.66, 0.42, 0.82, 0.44, 0.68, 0.42, 0.84, 0.44, 0.92, 0, 0.82, 0.44, 0.68, 0.42],
      snare: [0, 0, 0, 0.32, 0.94, 0, 0, 0.38, 0, 0.34, 0, 0, 0.94, 0, 0, 0.36],
      kick:  [0.95, 0, 0, 0.72, 0, 0, 0.82, 0, 0, 0.76, 0.86, 0, 0, 0, 0.76, 0],
    }),
    fill: FILL_FUNK_LINEAR,
  },
  {
    id: 'funk-neworleans',
    name: 'Funk Sincopado',
    genre: 'Funk',
    drummerStyle: 'Dennis Chambers',
    recommendedBpm: 110,
    swing: 0.1,
    description: 'Sincopação moderna com deslocamento de bumbo e acentos secos na caixa.',
    pattern: makeMatrix({
      hihat: [0.82, 0.4, 0.68, 0, 0.8, 0.42, 0.9, 0, 0.82, 0.42, 0.7, 0.4, 0.8, 0, 0.9, 0],
      snare: [0, 0, 0, 0.4, 0.92, 0, 0, 0.74, 0, 0.36, 0, 0.38, 0.92, 0, 0, 0.65],
      kick:  [0.95, 0, 0.78, 0, 0, 0.72, 0, 0, 0.9, 0, 0.82, 0, 0, 0.78, 0, 0],
    }),
    fill: FILL_FUNK_LINEAR,
  },

  // JAZZ
  {
    id: 'jazz-swing',
    name: 'Jazz Swing (Ride)',
    genre: 'Jazz',
    drummerStyle: 'Buddy Rich',
    recommendedBpm: 132,
    swing: 0.28,
    description: 'Clássico padrão de prato spang-a-lang com chimbal pisado em 2 e 4.',
    pattern: makeMatrix({
      ride:  [0.78, 0, 0, 0, 0.8, 0, 0, 0.56, 0.78, 0, 0, 0, 0.8, 0, 0, 0.56],
      hihat: [0, 0, 0, 0, 0.66, 0, 0, 0, 0, 0, 0, 0, 0.66, 0, 0, 0],
      snare: [0, 0, 0, 0.32, 0, 0, 0, 0, 0, 0, 0.38, 0, 0, 0, 0, 0.34],
      kick:  [0.64, 0, 0, 0, 0, 0, 0, 0, 0.62, 0, 0, 0, 0, 0, 0, 0],
    }),
    fill: FILL_JAZZ_BRUSH,
  },
  {
    id: 'jazz-fusion',
    name: 'Fusion Linear',
    genre: 'Jazz',
    drummerStyle: 'Dave Weckl',
    recommendedBpm: 118,
    swing: 0.08,
    description: 'Padrão técnico linear com divisões limpas entre bumbo, caixa fantasma e condução.',
    pattern: makeMatrix({
      ride:  [0.76, 0, 0.62, 0, 0, 0.58, 0.76, 0, 0.74, 0, 0, 0.62, 0, 0.56, 0.78, 0],
      snare: [0, 0, 0, 0.36, 0.88, 0, 0, 0.42, 0, 0.34, 0.82, 0, 0.9, 0, 0, 0.38],
      kick:  [0.9, 0.64, 0, 0, 0, 0, 0, 0.78, 0.86, 0, 0, 0, 0, 0.72, 0, 0],
    }),
    fill: FILL_FUNK_LINEAR,
  },

  // POP & BRASIL
  {
    id: 'pop-modern',
    name: 'Pop Rock Moderno',
    genre: 'Pop',
    recommendedBpm: 118,
    swing: 0,
    description: 'Limpo, direto e equilibrado — ótimo para acordes, base rítmica e exercícios.',
    pattern: makeMatrix({
      hihat: [0.76, 0, 0.58, 0, 0.76, 0, 0.58, 0, 0.76, 0, 0.58, 0, 0.76, 0, 0.58, 0],
      snare: [0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0],
      kick:  [0.92, 0, 0, 0, 0, 0, 0.78, 0, 0.9, 0, 0, 0, 0, 0, 0, 0.72],
    }),
    fill: FILL_POP_CLEAN,
  },
  {
    id: 'pop-bossa',
    name: 'Bossa / Groove Brasileiro',
    genre: 'Pop',
    recommendedBpm: 124,
    swing: 0.04,
    description: 'Condução suave com clave de caixa e pulso de bumbo característico.',
    pattern: makeMatrix({
      hihat: [0.64, 0, 0.44, 0, 0.64, 0, 0.44, 0, 0.64, 0, 0.44, 0, 0.64, 0, 0.44, 0],
      snare: [0.62, 0, 0, 0.58, 0, 0, 0.62, 0, 0, 0, 0.58, 0, 0, 0.6, 0, 0],
      kick:  [0.84, 0, 0, 0.66, 0.8, 0, 0, 0.66, 0.84, 0, 0, 0.66, 0.8, 0, 0, 0.66],
    }),
    fill: FILL_JAZZ_BRUSH,
  },
];

export function cloneDrumPattern(pattern: DrumPatternMatrix): DrumPatternMatrix {
  return {
    kick: [...pattern.kick],
    snare: [...pattern.snare],
    hihat: [...pattern.hihat],
    ride: [...pattern.ride],
    tom: [...pattern.tom],
    crash: [...pattern.crash],
  };
}

function writeVarLen(val: number): number[] {
  const bytes = [val & 0x7f];
  let v = val >>> 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  return bytes;
}

/**
 * Exports a drum groove (with optional fill on the final bar) as a real
 * Standard MIDI File (Channel 10 / GM & EZDrummer 3 compatible).
 */
export function exportDrumGrooveToMidi(
  groove: DrumGroove,
  pattern: DrumPatternMatrix,
  bpm: number,
  bars = 4,
  includeFill = true
): Blob {
  const ppq = 480;
  const stepTicks = ppq / 4; // 16th note
  const events: Array<{ tick: number; data: number[] }> = [];

  // Set tempo meta event
  const usPerBeat = Math.round(60000000 / Math.max(30, Math.min(300, bpm)));
  events.push({
    tick: 0,
    data: [0xff, 0x51, 0x03, (usPerBeat >> 16) & 0xff, (usPerBeat >> 8) & 0xff, usPerBeat & 0xff],
  });

  const tomCycle = [50, 47, 45, 43];
  let tomIdx = 0;

  for (let bar = 0; bar < bars; bar++) {
    const isFillBar = includeFill && bar === bars - 1;
    const mat = isFillBar ? groove.fill : pattern;
    for (let step = 0; step < 16; step++) {
      const swingShift = groove.swing > 0 && step % 2 === 1 ? Math.round(stepTicks * groove.swing) : 0;
      const tick = (bar * 16 + step) * stepTicks + swingShift;

      for (const voice of DRUM_VOICES) {
        const vel = mat[voice.id][step];
        if (!vel || vel <= 0) continue;
        let note = voice.midiNote;
        if (voice.id === 'hihat' && vel >= 0.9) note = 46; // open hi-hat
        if (voice.id === 'tom') {
          note = tomCycle[tomIdx % tomCycle.length];
          tomIdx++;
        }
        const midiVel = Math.max(18, Math.min(127, Math.round(vel * 124)));
        events.push({ tick, data: [0x99, note, midiVel] });
        events.push({ tick: tick + Math.round(stepTicks * 0.45), data: [0x89, note, 0] });
      }
    }
  }

  events.sort((a, b) => a.tick - b.tick);
  const trackBytes: number[] = [];
  let prevTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    trackBytes.push(...writeVarLen(delta), ...ev.data);
  }
  trackBytes.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = trackBytes.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
    0x00, 0x00, 0x00, 0x01, (ppq >> 8) & 0xff, ppq & 0xff,
    0x4d, 0x54, 0x72, 0x6b,
    (trackLen >> 24) & 0xff, (trackLen >> 16) & 0xff, (trackLen >> 8) & 0xff, trackLen & 0xff,
  ];
  return new Blob([new Uint8Array([...header, ...trackBytes])], { type: 'audio/midi' });
}
