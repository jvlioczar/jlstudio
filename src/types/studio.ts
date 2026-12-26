export type AccentTheme = 'aurora' | 'amber' | 'crimson' | 'cobalt' | 'emerald' | 'gold';

export type StudioTab =
  | 'rig'
  | 'player'
  | 'exercises'
  | 'harmony'
  | 'ear'
  | 'guitars'
  | 'guitarists'
  | 'genres'
  | 'tools'
  | 'recorder'
  | 'stats'
  | 'about';

export type NoteTechnique = 'normal' | 'hammer' | 'pull' | 'slide' | 'bend' | 'vibrato' | 'mute' | 'palm';

export interface TabNote {
  /** 0 = 1st string (high e), 5 = 6th string (low E) */
  string: number;
  fret: number;
  technique?: NoteTechnique;
  targetFret?: number;
}

export interface TabColumn {
  index: number;
  notes: TabNote[];
  /** Relative step duration multiplier (default 1 = 16th/8th grid slot) */
  beatLabel?: string;
  measureIndex: number;
  isBarLine?: boolean;
}

export type AmpModelId =
  | 'clean-fender'
  | 'crunch-blues'
  | 'british-classic'
  | 'high-gain-modern'
  | 'fuzz-vintage'
  | 'acoustic-natural';

export type PickupType = 'humbucker' | 'single-coil' | 'acoustic';
export type CabType = '4x12-closed' | '1x12-open' | 'direct-acoustic';
export type StringMaterial = 'nickel' | 'bronze' | 'nylon';

export interface AmpRigSettings {
  ampModel: AmpModelId;
  pickup: PickupType;
  cab: CabType;
  gain: number;      // 0..100
  drivePedal: boolean;
  driveAmount: number; // 0..100
  bass: number;      // 0..100 (50 = flat)
  mid: number;       // 0..100
  treble: number;    // 0..100
  presence: number;  // 0..100
  chorusOn: boolean;
  chorusMix: number; // 0..100
  delayOn: boolean;
  delayTimeMs: number; // 80..900
  delayFeedback: number; // 0..80
  delayMix: number;  // 0..100
  reverbMix: number; // 0..100
  masterVolume: number; // 0..100
  // Physical string modeling & realistic DI (browser-native AudioWorklet)
  stringMaterial?: StringMaterial;
  stringAge?: number;        // 0..100 (0 = fresh, 100 = warm/aged)
  pickPosition?: number;     // 0..100 (0 = bridge bite, 100 = neck warmth)
  humanizeAmount?: number;   // 0..100 (micro-timing, alternating pick, fret noise)
  // Active NAM input calibration & Noise Gate
  inputTrimDb?: number;      // -12..+12 dB
  noiseGateOn?: boolean;
  noiseGateThreshold?: number; // 0..100
}

export interface GuitarTrack {
  id: string;
  name: string;
  role: 'solo' | 'rhythm';
  rawTab: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  style: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
  bpm: number;
  timeSignature: string; // e.g. '4/4'
  tuning: string;        // e.g. 'E A D G B E'
  /** MIDI note numbers from string 0 (high e) to string 5 (low E) */
  tuningMidi: number[];
  /** Steps per beat (e.g. 2 = eighth notes, 4 = sixteenth notes) */
  stepsPerBeat: number;
  rawTab: string;
  /** Present when an imported/built-in song contains 2+ guitar tracks (Dual Guitars: Solo + Harmonia) */
  guitarTracks?: GuitarTrack[];
  source: 'builtin' | 'custom' | 'gp' | 'midi';
  recommendedAmp?: AmpModelId;
  backingTrackId?: string;
  backingTrackName?: string;
  backingTrackOffsetMs?: number;
  createdAt: number;
}

export interface SongProgress {
  songId: string;
  masteryPercent: number; // 0..100
  bestSpeed: number;      // 0.25..2.0
  bestBpm: number;
  practiceCount: number;
  totalMinutes: number;
  loopsCompleted: number;
  lastPracticedAt: number;
  loopStartCol: number | null;
  loopEndCol: number | null;
}

export interface PracticeSession {
  id: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  category: 'player' | 'exercises' | 'harmony' | 'tools' | 'recorder';
  bpm?: number;
  songTitle?: string;
}

export type ExerciseCategory =
  | 'Palhetada Alternada'
  | 'Escalas'
  | 'Técnicas de Guitarra'
  | 'Riffs'
  | 'Arpejos'
  | 'Levadas e Progressões';

export interface ExerciseItem {
  id: string;
  title: string;
  category: ExerciseCategory;
  style: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
  bpm: number;
  targetBpm: number;
  timeSignature: string;
  stepsPerBeat: number;
  description: string;
  tip: string;
  pickPattern?: string[]; // e.g. ['↓', '↑', '↓', '↑']
  rawTab: string;
  recommendedAmp: AmpModelId;
  instrumentMode?: '6' | '7';
}

export interface ChordShape {
  id: string;
  name: string;
  symbol: string;
  category:
    | 'Maior'
    | 'Menor'
    | 'Power Chord'
    | 'Sétima'
    | 'Pestana'
    | 'Sus & Extensões'
    | 'Extensões & 9ª'
    | 'Dim / Aug / m7(b5)'
    | 'Slash (Baixo)'
    | `CAGED (${'C' | 'A' | 'G' | 'E' | 'D'})`;
  /** Fret numbers from string 6 (low E) to string 1 (high e); -1 = mute, 0 = open */
  frets: number[];
  /** Finger numbers 0=open, 1=index, 2=middle, 3=ring, 4=pinky */
  fingers: number[];
  baseFret?: number;
  barre?: { fret: number; fromString: number; toString: number };
  instrumentMode?: '6' | '7';
}

export interface ScaleDef {
  id: string;
  name: string;
  intervals: number[]; // semitones from root
  formula: string[];   // e.g. ['1', 'b3', '4', '5', 'b7']
  vibe: string;
}

export interface RecordingMeta {
  id: string;
  name: string;
  createdAt: number;
  durationSec: number;
  sizeBytes: number;
  mimeType: string;
  songTitle?: string;
  bpm?: number;
  ampUsed?: string;
}

export interface LearningStep {
  id: string;
  module: number;
  moduleTitle: string;
  title: string;
  description: string;
  targetTab?: StudioTab;
  songId?: string;
  exerciseId?: string;
}

export interface StudioSettings {
  darkMode: boolean;
  accent: AccentTheme;
  metronomeSound: 'wood' | 'digital' | 'rimshot' | 'cowbell';
  countIn: boolean;
  a4Freq: number;
  tunerPreset: string;
  dailyGoalMinutes: number;
  globalVolume: number; // 0..150 (100 = normal)
  globalMuted: boolean;
  leftHanded: boolean;
  sevenString: boolean;
  useRealSoundfonts: boolean;
  ampRig: AmpRigSettings;
}
