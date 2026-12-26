import {
  ChordShape,
  ExerciseItem,
  LearningStep,
  ScaleDef,
  Song,
} from '../types/studio';
import { STANDARD_TUNING_MIDI } from '../lib/tabParser';

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export interface TuningPresetDef {
  id: string;
  name: string;
  label: string;
  /** MIDI numbers from string 0 (high e) to string 5 (low E) */
  midi: number[];
  strings: Array<{ label: string; freq: number }>;
}

export const TUNING_PRESETS: TuningPresetDef[] = [
  {
    id: 'standard',
    name: 'Standard (E)',
    label: 'E A D G B E',
    midi: [64, 59, 55, 50, 45, 40],
    strings: [
      { label: 'E2', freq: 82.41 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'E4', freq: 329.63 },
    ],
  },
  {
    id: 'half-down',
    name: '½ Tom Abaixo (Eb)',
    label: 'Eb Ab Db Gb Bb Eb',
    midi: [63, 58, 54, 49, 44, 39],
    strings: [
      { label: 'D#2', freq: 77.78 },
      { label: 'G#2', freq: 103.83 },
      { label: 'C#3', freq: 138.59 },
      { label: 'F#3', freq: 185.0 },
      { label: 'A#3', freq: 233.08 },
      { label: 'D#4', freq: 311.13 },
    ],
  },
  {
    id: 'full-down',
    name: '1 Tom Abaixo (D)',
    label: 'D G C F A D',
    midi: [62, 57, 53, 48, 43, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'G2', freq: 98.0 },
      { label: 'C3', freq: 130.81 },
      { label: 'F3', freq: 174.61 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D',
    label: 'D A D G B E',
    midi: [64, 59, 55, 50, 45, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'E4', freq: 329.63 },
    ],
  },
  {
    id: 'drop-c',
    name: 'Drop C',
    label: 'C G C F A D',
    midi: [62, 57, 53, 48, 43, 36],
    strings: [
      { label: 'C2', freq: 65.41 },
      { label: 'G2', freq: 98.0 },
      { label: 'C3', freq: 130.81 },
      { label: 'F3', freq: 174.61 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'c-sharp',
    name: 'C# Standard (Sabbath)',
    label: 'C# F# B E G# C#',
    midi: [61, 56, 52, 47, 42, 37],
    strings: [
      { label: 'C#2', freq: 69.3 },
      { label: 'F#2', freq: 92.5 },
      { label: 'B2', freq: 123.47 },
      { label: 'E3', freq: 164.81 },
      { label: 'G#3', freq: 207.65 },
      { label: 'C#4', freq: 277.18 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (Stones / Slide)',
    label: 'D G D G B D',
    midi: [62, 59, 55, 50, 43, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'G2', freq: 98.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'open-d',
    name: 'Open D (Blues / Acoustic)',
    label: 'D A D F# A D',
    midi: [62, 57, 54, 50, 45, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'F#3', freq: 185.0 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD (Celta / Page)',
    label: 'D A D G A D',
    midi: [62, 57, 55, 50, 45, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'facgce',
    name: 'FACGCE (Math Rock / Emo)',
    label: 'F A C G C E',
    midi: [64, 60, 55, 48, 45, 41],
    strings: [
      { label: 'F2', freq: 87.31 },
      { label: 'A2', freq: 110.0 },
      { label: 'C3', freq: 130.81 },
      { label: 'G3', freq: 196.0 },
      { label: 'C4', freq: 261.63 },
      { label: 'E4', freq: 329.63 },
    ],
  },
  {
    id: 'baritone-b',
    name: 'Barítono 6 Cordas (B)',
    label: 'B E A D F# B',
    midi: [59, 54, 50, 45, 40, 35],
    strings: [
      { label: 'B1', freq: 61.74 },
      { label: 'E2', freq: 82.41 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'F#3', freq: 185.0 },
      { label: 'B3', freq: 246.94 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (Slide / Delta Blues)',
    label: 'D G D G B D',
    midi: [62, 59, 55, 50, 43, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'G2', freq: 98.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'open-d',
    name: 'Open D (Slide / Blues)',
    label: 'D A D F# A D',
    midi: [62, 57, 54, 50, 45, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'F#3', freq: 185.0 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD (Folk / Céltico)',
    label: 'D A D G A D',
    midi: [62, 57, 55, 50, 45, 38],
    strings: [
      { label: 'D2', freq: 73.42 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'A3', freq: 220.0 },
      { label: 'D4', freq: 293.66 },
    ],
  },
  {
    id: 'seven-string-b',
    name: '7 Cordas Standard (B)',
    label: 'B E A D G B e',
    midi: [64, 59, 55, 50, 45, 40, 35],
    strings: [
      { label: 'B1', freq: 61.74 },
      { label: 'E2', freq: 82.41 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'E4', freq: 329.63 },
    ],
  },
  {
    id: 'seven-string-drop-a',
    name: '7 Cordas Drop A',
    label: 'A E A D G B e',
    midi: [64, 59, 55, 50, 45, 40, 33],
    strings: [
      { label: 'A1', freq: 55.0 },
      { label: 'E2', freq: 82.41 },
      { label: 'A2', freq: 110.0 },
      { label: 'D3', freq: 146.83 },
      { label: 'G3', freq: 196.0 },
      { label: 'B3', freq: 246.94 },
      { label: 'E4', freq: 329.63 },
    ],
  },
  {
    id: 'seven-string-half-down',
    name: '7 Cordas ½ Tom Abaixo (Bb)',
    label: 'Bb Eb Ab Db Gb Bb Eb',
    midi: [63, 58, 54, 49, 44, 39, 34],
    strings: [
      { label: 'A#1', freq: 58.27 },
      { label: 'D#2', freq: 77.78 },
      { label: 'G#2', freq: 103.83 },
      { label: 'C#3', freq: 138.59 },
      { label: 'F#3', freq: 185.0 },
      { label: 'A#3', freq: 233.08 },
      { label: 'D#4', freq: 311.13 },
    ],
  },
];

export const BUILTIN_SONGS: Song[] = [
  {
    id: 'song-classic-riff',
    title: 'Riff Clássico em Mi',
    artist: 'JL Guitar Studio',
    style: 'Classic Rock',
    difficulty: 'Iniciante',
    bpm: 112,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'british-classic',
    createdAt: 1700000001000,
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|--------2-0-----|--------2-0-----|--------2-0-----|----2---2-------|
A|--2-----2-0-2---|--2-----2-0-2---|--5-4-2-2-0-2---|--2-2-0-2-2-0---|
E|--0-3-5-----0---|--0-3-5-----0---|------------0---|--0---3---0-3-0-|`,
  },
  {
    id: 'song-power-drive',
    title: 'Hard Rock Power Drive',
    artist: 'JL Guitar Studio',
    style: 'Hard Rock',
    difficulty: 'Iniciante',
    bpm: 126,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'british-classic',
    createdAt: 1700000002000,
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|--------5---7---|--5-----7---9---|--------5---7---|--9-7-5---------|
D|--2-2-2-5-2-7-2-|--5-5-5-7-5-9-5-|--2-2-2-5-2-7-2-|--9-7-5-7---5-2-|
A|--2-2-2-3-2-5-2-|--3-3-3-5-3-7-3-|--2-2-2-3-2-5-2-|--7-5-3-7---5-2-|
E|--0-0-0---0---0-|----------------|--0-0-0---0---0-|--------5---3-0-|`,
  },
  {
    id: 'song-blues-shuffle',
    title: 'Blues Shuffle em Lá',
    artist: 'JL Guitar Studio',
    style: 'Blues Rock',
    difficulty: 'Iniciante',
    bpm: 104,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000003000,
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|2-2-4-2-2-2-4-2-|----------------|4-4-6-4-2-2-4-2-|
A|0-0-2-0-0-0-2-0-|0-0-0-0-0-0-0-0-|2-2-4-2-2-2-4-2-|2-2-2-2-0-0-2-0-|
E|----------------|----------------|0-0-0-0-0-0-0-0-|----------------|`,
  },
  {
    id: 'song-dual-rock-demo',
    title: 'Dual Guitars Rock (Solo + Harmonia)',
    artist: 'JL Guitar Studio',
    style: 'Dual Guitars · Rock',
    difficulty: 'Intermediário',
    bpm: 112,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'british-classic',
    createdAt: 1700000004000,
    rawTab: `e|------5---8-7---|--5-------------|------7---10-8---|--7-----5-------|
B|--5-8---8-----8-|----8-5---5-----|--5-8---8------8-|----8-5---8-5---|
G|7---------------|--------7---7-5-|7----------------|--------------7-|
D|----------------|----------------|-----------------|----------------|
A|----------------|----------------|-----------------|----------------|
E|----------------|----------------|-----------------|----------------|`,
    guitarTracks: [
      {
        id: 'track-solo',
        name: 'Guitarra Solo (Melodia)',
        role: 'solo',
        rawTab: `e|------5---8-7---|--5-------------|------7---10-8---|--7-----5-------|
B|--5-8---8-----8-|----8-5---5-----|--5-8---8------8-|----8-5---8-5---|
G|7---------------|--------7---7-5-|7----------------|--------------7-|
D|----------------|----------------|-----------------|----------------|
A|----------------|----------------|-----------------|----------------|
E|----------------|----------------|-----------------|----------------|`,
      },
      {
        id: 'track-rhythm',
        name: 'Guitarra Harmonia (Base)',
        role: 'rhythm',
        rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|5-5-5-5-7-7-7-7-|----------------|5-5-5-5-7-7-7-7-|
D|7-7-7-7-7-7-7-7-|5-5-5-5-7-7-7-7-|7-7-7-7-7-7-7-7-|5-5-5-5-7-7-7-7-|
A|7-7-7-7-7-7-7-7-|3-3-3-3-5-5-5-5-|7-7-7-7-7-7-7-7-|3-3-3-3-5-5-5-5-|
E|5-5-5-5-5-5-5-5-|----------------|5-5-5-5-5-5-5-5-|----------------|`,
      },
    ],
  },
  {
    id: 'song-metal-gallop',
    title: 'Heavy Metal Gallop',
    artist: 'JL Guitar Studio',
    style: 'Heavy Metal',
    difficulty: 'Intermediário',
    bpm: 138,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'high-gain-modern',
    createdAt: 1700000004000,
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|------------5---|------------7---|------------9---|--9-7-5-7---5-2-|
A|------------5---|------------7---|------------9---|--7-5-3-5---3-0-|
E|0-0-0-0-0-0-3-0-|0-0-0-0-0-0-5-0-|0-0-0-0-0-0-7-0-|----------------|`,
  },
  {
    id: 'song-ballad-arp',
    title: 'Balada Arpejada em Am',
    artist: 'JL Guitar Studio',
    style: 'Rock Ballad',
    difficulty: 'Iniciante',
    bpm: 84,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'clean-fender',
    createdAt: 1700000005000,
    rawTab: `e|------0---------|------3---------|------1---------|------0---------|
B|----1---1-------|----0---0-------|----1---1-------|----0---0-------|
G|--2-------2-----|--0-------0-----|--2-------2-----|--1-------1-----|
D|2-----------2---|0-----------0---|3-----------3---|2-----------2---|
A|0---------------|2---------------|3---------------|2---------------|
E|----------------|3---------------|1---------------|0---------------|`,
  },
  {
    id: 'song-penta-solo',
    title: 'Solo Pentatônico em Am',
    artist: 'JL Guitar Studio',
    style: 'Rock Solo',
    difficulty: 'Avançado',
    bpm: 118,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'fuzz-vintage',
    createdAt: 1700000006000,
    rawTab: `e|----------5-8-5-|------8b10--8-5-|----------------|----------------|
B|------5-8-------|--8-5-----------|--8-5---5-------|----------------|
G|--5-7-----------|----------------|------7---7b9-7-|5-7-5-----------|
D|7---------------|----------------|----------------|------7-5-7~~~--|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
];

/**
 * Generates an aligned full-neck alternating 1-2-3-4 / 4-3-2-1 chromatic tab.
 * Odd positions go lowest->highest string; even positions shift +1 fret and return highest->lowest.
 * Works seamlessly for both 6-string (`['e','B','G','D','A','E']`) and 7-string (`['e','B','G','D','A','E','B']`).
 */
export function buildAlternating1234Tab(
  labels: string[],
  startFret = 1,
  endFret = 12
): string {
  const n = labels.length;
  const rows: string[] = labels.map((l) => `${l}|`);
  for (let base = startFret; base <= endFret; base++) {
    const order =
      (base - startFret) % 2 === 0
        ? Array.from({ length: n }, (_, i) => n - 1 - i)
        : Array.from({ length: n }, (_, i) => i);
    for (let pair = 0; pair < n; pair += 2) {
      const sA = order[pair];
      const sB = pair + 1 < n ? order[pair + 1] : -1;
      const asc = `${base}-${base + 1}-${base + 2}-${base + 3}-`;
      const desc = sB >= 0 ? `${base + 3}-${base + 2}-${base + 1}-${base}-` : '';
      const blankA = '-'.repeat(asc.length);
      const blankB = '-'.repeat(desc.length);
      for (let s = 0; s < n; s++) {
        if (s === sA) rows[s] += asc + blankB + '|';
        else if (s === sB) rows[s] += blankA + desc + '|';
        else rows[s] += blankA + blankB + '|';
      }
    }
  }
  return rows.join('\n');
}

export const EXERCISES_LIBRARY: ExerciseItem[] = [
  // Palhetada Alternada
  {
    id: 'ex-alt-1234',
    title: 'Cromático 1-2-3-4 — Braço Todo (Casas 1–12)',
    category: 'Palhetada Alternada',
    style: 'Técnica',
    difficulty: 'Iniciante',
    bpm: 76,
    targetBpm: 128,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'O exercício mais fundamental da guitarra pelo braço inteiro: 1-2-3-4 descendo da 6ª à 1ª corda na casa 1, anda 1 casa para a direita e sobe (e→E), repetindo casa por casa até a casa 12–15.',
    tip: 'Comece devagar, mantendo todos os dedos próximos ao braço e alternando rigorosamente a palheta (↓ ↑ ↓ ↑). Sempre que mudar de casa, use o dedo 1 como guia.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|----------------|----------------|--------1-2-3-4-|2-3-4-5---------|----------------|----------------|----------------|----------------|--------3-4-5-6-|4-5-6-7---------|----------------|----------------|----------------|----------------|--------5-6-7-8-|6-7-8-9---------|----------------|----------------|------------------|------------------|---------7-8-9-10-|8-9-10-11-----------|--------------------|--------------------|----------------------|----------------------|-----------9-10-11-12-|10-11-12-13-------------|------------------------|------------------------|------------------------|------------------------|------------11-12-13-14-|12-13-14-15-------------|------------------------|------------------------|
B|----------------|----------------|1-2-3-4---------|--------2-3-4-5-|----------------|----------------|----------------|----------------|3-4-5-6---------|--------4-5-6-7-|----------------|----------------|----------------|----------------|5-6-7-8---------|--------6-7-8-9-|----------------|----------------|------------------|------------------|7-8-9-10----------|----------8-9-10-11-|--------------------|--------------------|----------------------|----------------------|9-10-11-12------------|------------10-11-12-13-|------------------------|------------------------|------------------------|------------------------|11-12-13-14-------------|------------12-13-14-15-|------------------------|------------------------|
G|----------------|--------1-2-3-4-|----------------|----------------|2-3-4-5---------|----------------|----------------|--------3-4-5-6-|----------------|----------------|4-5-6-7---------|----------------|----------------|--------5-6-7-8-|----------------|----------------|6-7-8-9---------|----------------|------------------|---------7-8-9-10-|------------------|--------------------|8-9-10-11-----------|--------------------|----------------------|-----------9-10-11-12-|----------------------|------------------------|10-11-12-13-------------|------------------------|------------------------|------------11-12-13-14-|------------------------|------------------------|12-13-14-15-------------|------------------------|
D|----------------|1-2-3-4---------|----------------|----------------|--------2-3-4-5-|----------------|----------------|3-4-5-6---------|----------------|----------------|--------4-5-6-7-|----------------|----------------|5-6-7-8---------|----------------|----------------|--------6-7-8-9-|----------------|------------------|7-8-9-10----------|------------------|--------------------|----------8-9-10-11-|--------------------|----------------------|9-10-11-12------------|----------------------|------------------------|------------10-11-12-13-|------------------------|------------------------|11-12-13-14-------------|------------------------|------------------------|------------12-13-14-15-|------------------------|
A|--------1-2-3-4-|----------------|----------------|----------------|----------------|2-3-4-5---------|--------3-4-5-6-|----------------|----------------|----------------|----------------|4-5-6-7---------|--------5-6-7-8-|----------------|----------------|----------------|----------------|6-7-8-9---------|---------7-8-9-10-|------------------|------------------|--------------------|--------------------|8-9-10-11-----------|-----------9-10-11-12-|----------------------|----------------------|------------------------|------------------------|10-11-12-13-------------|------------11-12-13-14-|------------------------|------------------------|------------------------|------------------------|12-13-14-15-------------|
E|1-2-3-4---------|----------------|----------------|----------------|----------------|--------2-3-4-5-|3-4-5-6---------|----------------|----------------|----------------|----------------|--------4-5-6-7-|5-6-7-8---------|----------------|----------------|----------------|----------------|--------6-7-8-9-|7-8-9-10----------|------------------|------------------|--------------------|--------------------|----------8-9-10-11-|9-10-11-12------------|----------------------|----------------------|------------------------|------------------------|------------10-11-12-13-|11-12-13-14-------------|------------------------|------------------------|------------------------|------------------------|------------12-13-14-15-|`,
  },
  {
    id: 'ex-alt-1234-4321',
    title: 'Alternado 1234 / 4321 — Braço Todo (Casas 1–12)',
    category: 'Palhetada Alternada',
    style: 'Técnica',
    difficulty: 'Iniciante',
    bpm: 72,
    targetBpm: 124,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Começa na casa 1 fazendo 1-2-3-4 na 6ª corda, 4-3-2-1 na próxima, alternando 1234 / 4321 até a 1ª corda. Depois avança 1 casa para o lado e volta subindo (e→E) na mesma sequência, repetindo até o final do braço (casas 12–15).',
    tip: 'Mantenha os dedos 1, 2, 3 e 4 prontos sobre as 4 casas da região e alterne sempre a palheta (↓ ↑ ↓ ↑). Ao avançar de casa, desloque a mão inteira com leveza sem perder o pulso.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: buildAlternating1234Tab(['e', 'B', 'G', 'D', 'A', 'E'], 1, 12),
  },
  {
    id: 'ex-alt-perm-1234',
    title: 'Permutações 1234 (1243 · 1324 · 1342 · 1423 · 1432)',
    category: 'Palhetada Alternada',
    style: 'Técnica',
    difficulty: 'Iniciante',
    bpm: 72,
    targetBpm: 120,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Cada corda muda imediatamente para a próxima permutação (1234 → 1243 → 1324 → 1342 → 1423 → 1432) descendo da 6ª à 1ª corda na casa 1, avançando 1 casa e subindo da 1ª à 6ª corda, repetindo até a casa 4.',
    tip: 'Descendo na casa 1: E=1234, A=1243, D=1324, G=1342, B=1423, e=1432. Avance para a casa 2 e suba (e→E) repetindo a mesma troca de padrão a cada corda.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|----------------|----------------|--------1-4-3-2-|2-3-4-5---------|----------------|----------------|----------------|----------------|--------3-6-5-4-|4-5-6-7---------|----------------|----------------|
B|----------------|----------------|1-4-2-3---------|--------2-3-5-4-|----------------|----------------|----------------|----------------|3-6-4-5---------|--------4-5-7-6-|----------------|----------------|
G|----------------|--------1-3-4-2-|----------------|----------------|2-4-3-5---------|----------------|----------------|--------3-5-6-4-|----------------|----------------|4-6-5-7---------|----------------|
D|----------------|1-3-2-4---------|----------------|----------------|--------2-4-5-3-|----------------|----------------|3-5-4-6---------|----------------|----------------|--------4-6-7-5-|----------------|
A|--------1-2-4-3-|----------------|----------------|----------------|----------------|2-5-3-4---------|--------3-4-6-5-|----------------|----------------|----------------|----------------|4-7-5-6---------|
E|1-2-3-4---------|----------------|----------------|----------------|----------------|--------2-5-4-3-|3-4-5-6---------|----------------|----------------|----------------|----------------|--------4-7-6-5-|`,
  },
  {
    id: 'ex-alt-spider',
    title: 'Saltos de Corda (String Skipping)',
    category: 'Palhetada Alternada',
    style: 'Shred / Rock',
    difficulty: 'Intermediário',
    bpm: 88,
    targetBpm: 144,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Treina precisão da mão direita ao saltar uma corda sem perder o pulso alternado.',
    tip: 'Use apoio leve na ponte e faça movimentos curtos com a ponta da palheta.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'british-classic',
    rawTab: `e|----5-8-----7-5-|----------------|----------------|----------------|
B|----------------|----5-8-----7-5-|----------------|----------------|
G|5-8-----5-8-----|----------------|5-8-----5-8-----|----------------|
D|----------------|5-8-----5-8-----|----------------|5-7-8-7-5-------|
A|----------------|----------------|----5-8-----5-8-|----------7-5-7-|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-alt-tremolo',
    title: 'Palhetada Rápida em Semicolcheia',
    category: 'Palhetada Alternada',
    style: 'Heavy Metal',
    difficulty: 'Avançado',
    bpm: 112,
    targetBpm: 170,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Desenvolve resistência e firmeza rítmica na corda solta e na escala menor.',
    tip: 'Relaxe o antebraço e rotacione o punho em vez de travar o cotovelo.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|2-2-2-2-3-3-3-3-|5-5-5-5-3-3-2-2-|
E|0-0-0-0-3-3-3-3-|5-5-5-5-7-7-7-7-|----------------|----------------|`,
  },
  // Escalas (Braço Todo)
  {
    id: 'ex-scale-penta-am-full',
    title: 'Pentatônica Menor de Lá (Am) — Braço Todo',
    category: 'Escalas',
    style: 'Rock / Blues',
    difficulty: 'Intermediário',
    bpm: 78,
    targetBpm: 132,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Os 5 shapes da Pentatônica Menor de Lá (A C D E G) conectados da casa 0 até a casa 17, descendo (E→e), avançando para o próximo desenho e subindo (e→E).',
    tip: 'Decore as notas tônicas (Lá: E5, D7, G2, G14, A12, e5, e17) para transitar entre os shapes com fluidez no improviso.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'crunch-blues',
    rawTab: `e|--------------------0-3-|5-3---------------------|--------------------5-8-|10-8-------------------------|-----------------------------10-12-|15-12-------------------------------|------------------------------15-17-|
B|----------------1-3-----|----5-3-----------------|----------------5-8-----|-----10-8--------------------|-----------------------10-13-------|------15-13-------------------------|------------------------15-17-------|
G|------------0-2---------|--------5-2-------------|------------5-7---------|----------9-7----------------|------------------9-12-------------|------------14-12-------------------|------------------14-17-------------|
D|--------0-2-------------|------------5-2---------|--------5-7-------------|--------------10-7-----------|------------10-12------------------|------------------14-12-------------|------------14-17-------------------|
A|----0-3-----------------|----------------5-3-----|----5-7-----------------|-------------------10-7------|------10-12------------------------|------------------------15-12-------|------15-17-------------------------|
E|0-3---------------------|--------------------5-3-|5-8---------------------|------------------------10-8-|10-12------------------------------|------------------------------15-12-|15-17-------------------------------|`,
  },
  {
    id: 'ex-scale-c-major-full',
    title: 'Escala Maior de Dó (C) — Braço Todo (3 Notas/Corda)',
    category: 'Escalas',
    style: 'Técnica / Teoria',
    difficulty: 'Intermediário',
    bpm: 60,
    targetBpm: 112,
    timeSignature: '4/4',
    stepsPerBeat: 6,
    description: 'Todos os 7 desenhos diatônicos (mais a oitava) da Escala Maior de Dó (C D E F G A B) em 3 notas por corda, cobrindo da casa 0 à 17 alternando descida (E→e) e subida (e→E).',
    tip: 'Cada compasso é um modo completo em Dó Maior: Frígio (0), Lídio (1), Mixolídio (3), Eólio (5), Lócrio (7), Jônio (8), Dórico (10) e Frígio oitava (12).',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|------------------------------1-3-5-|7-5-3-------------------------------|------------------------------5-7-8-|10-8-7--------------------------------|------------------------------------8-10-12-|13-12-10------------------------------------------|---------------------------------------------12-13-15-|17-15-13----------------------------------------------|
B|------------------------1-3-5-------|------6-5-3-------------------------|------------------------5-6-8-------|-------10-8-6-------------------------|----------------------------8-10-12---------|---------13-12-10---------------------------------|------------------------------------12-13-15----------|---------17-15-13-------------------------------------|
G|------------------0-2-4-------------|------------5-4-2-------------------|------------------4-5-7-------------|--------------9-7-5-------------------|---------------------7-9-10-----------------|------------------12-10-9-------------------------|---------------------------10-12-14-------------------|------------------16-14-12----------------------------|
D|------------0-2-3-------------------|------------------5-3-2-------------|------------3-5-7-------------------|--------------------9-7-5-------------|--------------7-9-10------------------------|--------------------------12-10-9-----------------|------------------10-12-14----------------------------|---------------------------15-14-12-------------------|
A|------0-2-3-------------------------|------------------------5-3-2-------|------3-5-7-------------------------|--------------------------8-7-5-------|-------7-8-10-------------------------------|----------------------------------12-10-8---------|---------10-12-14-------------------------------------|------------------------------------15-14-12----------|
E|0-1-3-------------------------------|------------------------------5-3-1-|3-5-7-------------------------------|--------------------------------8-7-5-|7-8-10--------------------------------------|------------------------------------------12-10-8-|10-12-13----------------------------------------------|---------------------------------------------15-13-12-|`,
  },
  {
    id: 'ex-scale-c-minor-full',
    title: 'Escala Menor Natural de Dó (Cm) — Braço Todo (3 Notas/Corda)',
    category: 'Escalas',
    style: 'Rock / Neoclássico',
    difficulty: 'Intermediário',
    bpm: 60,
    targetBpm: 112,
    timeSignature: '4/4',
    stepsPerBeat: 6,
    description: 'Todos os 7 desenhos diatônicos (mais a oitava) da Escala Menor Natural de Dó (C D Eb F G Ab Bb) em 3 notas por corda, cobrindo da casa 1 à 18 alternando descida (E→e) e subida (e→E).',
    tip: 'Cm é a relativa menor de Mib Maior (Eb). Destaque as tônicas Dó (A3, E8, D10, G5, G17) e repare na sonoridade expressiva da terça menor (Eb) e sexta menor (Ab).',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'british-classic',
    rawTab: `e|------------------------------3-4-6-|8-6-4-------------------------------|------------------------------6-8-10-|11-10-8------------------------------------|----------------------------------------10-11-13-|15-13-11----------------------------------------------|---------------------------------------------13-15-16-|18-16-15----------------------------------------------|
B|------------------------3-4-6-------|------8-6-4-------------------------|------------------------6-8-9--------|--------11-9-8-----------------------------|--------------------------------9-11-13----------|---------15-13-11-------------------------------------|------------------------------------13-15-16----------|---------18-16-15-------------------------------------|
G|------------------1-3-5-------------|------------7-5-3-------------------|------------------5-7-8--------------|---------------10-8-7----------------------|------------------------8-10-12------------------|------------------13-12-10----------------------------|---------------------------12-13-15-------------------|------------------17-15-13----------------------------|
D|------------1-3-5-------------------|------------------6-5-3-------------|------------5-6-8--------------------|----------------------10-8-6---------------|----------------8-10-12--------------------------|---------------------------13-12-10-------------------|------------------12-13-15----------------------------|---------------------------17-15-13-------------------|
A|------1-3-5-------------------------|------------------------6-5-3-------|------5-6-8--------------------------|-----------------------------10-8-6--------|--------8-10-11----------------------------------|------------------------------------13-11-10----------|---------11-13-15-------------------------------------|------------------------------------17-15-13----------|
E|1-3-4-------------------------------|------------------------------6-4-3-|4-6-8--------------------------------|------------------------------------10-8-6-|8-10-11------------------------------------------|---------------------------------------------13-11-10-|11-13-15----------------------------------------------|---------------------------------------------16-15-13-|`,
  },
  // Técnicas de Guitarra
  {
    id: 'ex-tech-legato',
    title: 'Hammer-on e Pull-off (Legato)',
    category: 'Técnicas de Guitarra',
    style: 'Rock / Fusion',
    difficulty: 'Iniciante',
    bpm: 84,
    targetBpm: 132,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Conecta notas com fluidez tocando a palheta apenas na primeira nota do grupo.',
    tip: 'No pull-off, puxe levemente a corda para baixo para manter o mesmo volume do hammer-on.',
    recommendedAmp: 'british-classic',
    rawTab: `e|5h8p5---5h8p5---|5h7h8p7p5-------|----------------|----------------|
B|------8-------8-|----------8p5---|5h8p5-----------|----------------|
G|----------------|--------------7-|------7p5---5---|----------------|
D|----------------|----------------|----------7---7-|5h7p5-----------|
A|----------------|----------------|----------------|------7p5-7~~~--|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-tech-bend',
    title: 'Bends de 1 Tom e Vibrato Expressivo',
    category: 'Técnicas de Guitarra',
    style: 'Blues Rock',
    difficulty: 'Intermediário',
    bpm: 78,
    targetBpm: 112,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Controle de afinação no bend de tom inteiro e vibrato constante com apoio de três dedos.',
    tip: 'Sempre apoie os dedos 1 e 2 atrás do dedo 3 para empurrar a corda com controle.',
    recommendedAmp: 'crunch-blues',
    rawTab: `e|--------8b10----|8---5-----------|----------------|----------------|
B|8b10------------|------8b10--8-5-|----------------|----------------|
G|----------------|----------------|7b9---7-5---5~~~|7b9-7-5---------|
D|----------------|----------------|----------7-----|--------7~~~----|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-tech-slide',
    title: 'Slides e Conexão de Shapes',
    category: 'Técnicas de Guitarra',
    style: 'Classic Rock',
    difficulty: 'Iniciante',
    bpm: 92,
    targetBpm: 126,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Liga a primeira e a segunda região da pentatônica de Lá menor usando slides limpos.',
    tip: 'Olhe para a casa de destino antes de iniciar o deslize.',
    recommendedAmp: 'british-classic',
    rawTab: `e|----------------|------8/10--8---|10/12--10-8-----|----------------|
B|------------5/8-|8-10----------10|------------10-8|5/8--5----------|
G|--------5/7-----|----------------|----------------|-------7/5-2~~~-|
D|----5/7---------|----------------|----------------|----------------|
A|5/7-------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  // Riffs
  {
    id: 'ex-riff-punk',
    title: 'Punk Rock Downstrokes',
    category: 'Riffs',
    style: 'Punk Rock',
    difficulty: 'Iniciante',
    bpm: 148,
    targetBpm: 180,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Energia direta em colcheias com palhetadas para baixo e troca rápida de power chords.',
    tip: 'Use apenas os dedos 1 e 3 no power chord e abafe as cordas sobrando com o indicador.',
    pickPattern: ['↓', '↓', '↓', '↓'],
    recommendedAmp: 'british-classic',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|5-5-5-5-5-5-5-5-|7-7-7-7-7-7-7-7-|----------------|
D|5-5-5-5-5-5-5-5-|5-5-5-5-5-5-5-5-|7-7-7-7-7-7-7-7-|7-7-7-7-5-5-5-5-|
A|5-5-5-5-5-5-5-5-|3-3-3-3-3-3-3-3-|5-5-5-5-5-5-5-5-|7-7-7-7-5-5-5-5-|
E|3-3-3-3-3-3-3-3-|----------------|----------------|5-5-5-5-3-3-3-3-|`,
  },
  {
    id: 'ex-riff-grunge',
    title: 'Grunge Drop Vibe em Mi',
    category: 'Riffs',
    style: 'Grunge / Alt Rock',
    difficulty: 'Intermediário',
    bpm: 110,
    targetBpm: 132,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Riff denso misturando notas soltas, acordes sujos e pausa rítmica.',
    tip: 'Experimente o amplificador Fuzz Garage para textura vintage anos 90.',
    recommendedAmp: 'fuzz-vintage',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|2-2-x-x-5-5-x-x-|4-4-x-x-2-2-0---|2-2-x-x-7-7-x-x-|5-5-4-4-2---0---|
A|2-2-x-x-5-5-x-x-|4-4-x-x-2-2-0---|2-2-x-x-7-7-x-x-|5-5-4-4-2---0---|
E|0-0-x-x-3-3-x-x-|2-2-x-x-0-0-----|0-0-x-x-5-5-x-x-|3-3-2-2-0-------|`,
  },
  // Arpejos
  {
    id: 'ex-arp-triads',
    title: 'Tríades Maior e Menor (3 Cordas)',
    category: 'Arpejos',
    style: 'Neoclássico / Rock',
    difficulty: 'Intermediário',
    bpm: 84,
    targetBpm: 138,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Arpejos em Am, G, F e E preparados para transição limpa até Sweep Picking.',
    tip: 'Não deixe uma nota soar por cima da outra: alivie a pressão logo após tocar cada corda.',
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|----5-8-5-------|----3-7-3-------|----1-5-1-------|----0-4-0-------|
B|--5-------5-----|--3-------3-----|--1-------1-----|--0-------0-----|
G|5-----------5---|4-----------4---|2-----------2---|1-----------1---|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-arp-sweep',
    title: 'Sweep Picking em Lá Menor (5 Cordas)',
    category: 'Arpejos',
    style: 'Shred / Metal',
    difficulty: 'Avançado',
    bpm: 80,
    targetBpm: 136,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Deslize contínuo da palheta em um único movimento descendente e ascendente.',
    tip: 'Use palhetada única descendente (↓) nas cordas 5 até 1 e ascendente (↑) no retorno.',
    pickPattern: ['↓', '↓', '↓', '↓', '↑', '↑', '↑'],
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|--------8-12p8--|----------------|--------7-10p7--|----------------|
B|------10------10|----------------|------8-------8-|----------------|
G|----9-----------|9---------------|----7-----------|7---------------|
D|--10------------|10--------------|--9-------------|9---------------|
A|12--------------|----12----------|10--------------|----10----------|
E|----------------|----------------|----------------|----------------|`,
  },
  // Levadas e Progressões
  {
    id: 'ex-prog-poprock',
    title: 'Progressão Rock Clássico (I - V - vi - IV)',
    category: 'Levadas e Progressões',
    style: 'Pop Rock',
    difficulty: 'Iniciante',
    bpm: 96,
    targetBpm: 124,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'A progressão mais usada no rock e pop: G - D - Em - C com batida dinâmica.',
    tip: 'Mantenha o braço direito oscilando em colcheias mesmo nos tempos sem palhetar.',
    pickPattern: ['↓', '-', '↓', '↑', '-', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|3-3-3-3-3-3-3-3-|2-2-2-2-2-2-2-2-|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|
B|3-3-3-3-3-3-3-3-|3-3-3-3-3-3-3-3-|0-0-0-0-0-0-0-0-|1-1-1-1-1-1-1-1-|
G|0-0-0-0-0-0-0-0-|2-2-2-2-2-2-2-2-|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|
D|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|2-2-2-2-2-2-2-2-|2-2-2-2-2-2-2-2-|
A|2-2-2-2-2-2-2-2-|----------------|2-2-2-2-2-2-2-2-|3-3-3-3-3-3-3-3-|
E|3-3-3-3-3-3-3-3-|----------------|0-0-0-0-0-0-0-0-|----------------|`,
  },
  {
    id: 'ex-prog-funkrock',
    title: 'Groove Funk Rock com Notas Fantasma',
    category: 'Levadas e Progressões',
    style: 'Funk Rock',
    difficulty: 'Intermediário',
    bpm: 102,
    targetBpm: 120,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Alterna acordes curtos (staccato) com batidas percussivas abafadas (x).',
    tip: 'Relaxe a mão esquerda sobre as cordas exatamente na marcação "x" para criar o efeito percussivo.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'crunch-blues',
    rawTab: `e|7---x-x-7---x-x-|5---x-x-5---x-x-|7---x-x-x-7-x-7-|5---x-x-x-5-----|
B|8---x-x-8---x-x-|7---x-x-7---x-x-|8---x-x-x-8-x-8-|7---x-x-x-7-----|
G|7---x-x-7---x-x-|5---x-x-5---x-x-|7---x-x-x-7-x-7-|5---x-x-x-5-----|
D|9---x-x-9---x-x-|7---x-x-7---x-x-|9---x-x-x-9-x-9-|7---x-x-x-7-----|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-prog-reggae',
    title: 'Contratempo Reggae / Ska Rock',
    category: 'Levadas e Progressões',
    style: 'Reggae Rock',
    difficulty: 'Iniciante',
    bpm: 88,
    targetBpm: 112,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Destaca os tempos fracos ("e" do compasso) em acordes Am - Dm - Em - Am.',
    tip: 'Conte em voz alta: "1 - E - 2 - E - 3 - E - 4 - E" e ataque somente no "E".',
    pickPattern: ['-', '↓', '-', '↓', '-', '↓', '-', '↓'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|--5---5---5---5-|--5---5---5---5-|--7---7---7---7-|--5---5---5---5-|
B|--5---5---5---5-|--6---6---6---6-|--8---8---8---8-|--5---5---5---5-|
G|--5---5---5---5-|--7---7---7---7-|--9---9---9---9-|--5---5---5---5-|
D|--7---7---7---7-|--7---7---7---7-|--9---9---9---9-|--7---7---7---7-|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  // Coleção Prática Curada (referências abertas CC0 / MIT)
  {
    id: 'ex-tech-legato-3nps',
    title: 'Legato 3 Notas por Corda (Am — H/P)',
    category: 'Técnicas de Guitarra',
    style: 'Rock / Fusion',
    difficulty: 'Intermediário',
    bpm: 78,
    targetBpm: 126,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Treina fluidez e força da mão esquerda usando hammer-on e pull-off em 3 notas por corda (inspirado em estudos clássicos de manutenção técnica GP).',
    tip: 'Palhete apenas a primeira nota de cada corda e mantenha os dedos próximos ao braço para volume uniforme.',
    pickPattern: ['↓', 'h', 'h', 'p', 'p'],
    recommendedAmp: 'british-classic',
    rawTab: `e|----------------|----------------|----------------|5h7h8p7p5-------|
B|----------------|----------------|5h6h8p6p5-------|----------8p6p5-|
G|----------------|5h7h9p7p5-------|----------7p5---|----------------|
D|5h7h9p7p5-------|----------7p5---|----------------|----------------|
A|----------7p5---|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-scale-hm-thirds',
    title: 'Menor Harmônica em Terças (Lá Menor)',
    category: 'Escalas',
    style: 'Neoclássico / Metal',
    difficulty: 'Intermediário',
    bpm: 76,
    targetBpm: 122,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Sequência melódica em intervalos de terça sobre Lá menor harmônica (incluindo o Sol# sensível que resolve no Lá).',
    tip: 'Mantenha palhetada estritamente alternada e acentue levemente a nota Sol# (casa 1 da corda G / casa 4 da corda e).',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|----------------|----------------|0-4-1-5-4-7-5---|----------------|
B|----------------|0-3-1-5-3-6-5---|----------------|----------------|
G|1-4-2-5-4-7-5---|----------------|----------------|2---------------|
D|2-6-3-7-6-------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-tech-pedal-neoclassic',
    title: 'Pedal Point Neoclássico (Em)',
    category: 'Palhetada Alternada',
    style: 'Shred / Neoclássico',
    difficulty: 'Avançado',
    bpm: 88,
    targetBpm: 142,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Alterna a corda Mi aguda (pedal na casa 0) com notas melódicas da escala de Mi menor na corda e/B.',
    tip: 'Mantenha o pulso solto e faça o movimento alternado entre duas cordas o mais econômico possível.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|7-0-5-0-3-0-5-0-|8-0-7-0-5-0-7-0-|10-0-8-0-7-0-5-0-|12-0-10-0-8-0-7-0-|
B|----------------|----------------|-----------------|------------------|
G|----------------|----------------|-----------------|------------------|
D|----------------|----------------|-----------------|------------------|
A|----------------|----------------|-----------------|------------------|
E|----------------|----------------|-----------------|------------------|`,
  },
  {
    id: 'ex-arp-sweep-triads',
    title: 'Sweep Picking Tríades (Am · G · F · E)',
    category: 'Arpejos',
    style: 'Shred / Metal',
    difficulty: 'Avançado',
    bpm: 68,
    targetBpm: 118,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description: 'Estudo progressivo de tríades em 3 cordas (G-B-e) descendo com um único movimento contínuo da palheta.',
    tip: 'Evite que as notas soem juntas como acorde: levante cada dedo imediatamente após tocar sua nota.',
    pickPattern: ['↓', '↓', '↓', 'p', '↑', '↑'],
    recommendedAmp: 'high-gain-modern',
    rawTab: `e|----5-8p5-------|----3-7p3-------|----1-5p1-------|----0-4p0-------|
B|--5-------5-----|--3-------3-----|--1-------1-----|--0-------0-----|
G|5-----------5---|4-----------4---|2-----------2---|1-----------1---|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|----------------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex-prog-modal-interchange',
    title: 'Empréstimo Modal Rock (A – C – G – D)',
    category: 'Levadas e Progressões',
    style: 'Classic / Hard Rock',
    difficulty: 'Iniciante',
    bpm: 102,
    targetBpm: 126,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Progressão I – bIII – bVII – IV com acordes emprestados do modo menor (referência de progressões modais abertas).',
    tip: 'Ouça o impacto dramático ao passar do Lá maior (A) direto para o Dó maior (C) e Sol maior (G).',
    pickPattern: ['↓', '-', '↓', '↑', '-', '↑', '↓', '↑'],
    recommendedAmp: 'british-classic',
    rawTab: `e|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|3-3-3-3-3-3-3-3-|2-2-2-2-2-2-2-2-|
B|2-2-2-2-2-2-2-2-|1-1-1-1-1-1-1-1-|3-3-3-3-3-3-3-3-|3-3-3-3-3-3-3-3-|
G|2-2-2-2-2-2-2-2-|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|2-2-2-2-2-2-2-2-|
D|2-2-2-2-2-2-2-2-|2-2-2-2-2-2-2-2-|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|
A|0-0-0-0-0-0-0-0-|3-3-3-3-3-3-3-3-|2-2-2-2-2-2-2-2-|----------------|
E|----------------|----------------|3-3-3-3-3-3-3-3-|----------------|`,
  },
  {
    id: 'ex-prog-andalusian',
    title: 'Cadência Andaluza (Am – G – F – E7)',
    category: 'Levadas e Progressões',
    style: 'Flamenco / Rock Clássico',
    difficulty: 'Iniciante',
    bpm: 92,
    targetBpm: 118,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'Progressão i – bVII – bVI – V7 arpejada, clássica em solos espanhóis, rock progressivo e trilhas.',
    tip: 'Deixe os baixos (A → G → F → E) soarem bem definidos enquanto troca os formatos de acorde.',
    pickPattern: ['↓', '↓', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|--------0-------|--------3-------|--------1-------|--------0-------|
B|------1---1-----|------0---0-----|------1---1-----|------3---3-----|
G|----2-------2---|----0-------0---|----2-------2---|----1-------1---|
D|--2-----------2-|--0-----------0-|--3-----------3-|--2-----------2-|
A|0---------------|2---------------|3---------------|2---------------|
E|----------------|3---------------|1---------------|0---------------|`,
  },
  {
    id: 'ex-prog-jazz-251',
    title: 'Cadência Jazz II–V–I (Dm7 – G7 – Cmaj7)',
    category: 'Levadas e Progressões',
    style: 'Jazz / Bossa / Fusion',
    difficulty: 'Intermediário',
    bpm: 96,
    targetBpm: 128,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description: 'A cadência harmônica mais importante da música ocidental em voicings fechados de 4 cordas prontos para base e improviso.',
    tip: 'Observe a condução suave de vozes entre a 7ª de um acorde e a 3ª do acorde seguinte.',
    pickPattern: ['↓', '-', '↑', '-', '↓', '-', '↑', '-'],
    recommendedAmp: 'clean-fender',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|6---6---6---6---|6---6---6---6---|5---5---5---5---|5---5---5---5---|
G|5---5---5---5---|4---4---4---4---|4---4---4---4---|4---4---4---4---|
D|7---7---7---7---|5---5---5---5---|5---5---5---5---|5---5---5---5---|
A|5---5---5---5---|----------------|3---3---3---3---|3---3---3---3---|
E|----------------|3---3---3---3---|----------------|----------------|`,
  },
];

export const CHORD_DICTIONARY: ChordShape[] = [
  // Maiores
  { id: 'c-maj', name: 'Dó Maior', symbol: 'C', category: 'Maior', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  { id: 'd-maj', name: 'Ré Maior', symbol: 'D', category: 'Maior', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  { id: 'e-maj', name: 'Mi Maior', symbol: 'E', category: 'Maior', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  { id: 'g-maj', name: 'Sol Maior', symbol: 'G', category: 'Maior', frets: [3, 2, 0, 0, 3, 3], fingers: [2, 1, 0, 0, 3, 4] },
  { id: 'a-maj', name: 'Lá Maior', symbol: 'A', category: 'Maior', frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  // Menores
  { id: 'am-min', name: 'Lá Menor', symbol: 'Am', category: 'Menor', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  { id: 'em-min', name: 'Mi Menor', symbol: 'Em', category: 'Menor', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  { id: 'dm-min', name: 'Ré Menor', symbol: 'Dm', category: 'Menor', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  // Power Chords
  { id: 'e5-pwr', name: 'Mi Power Chord', symbol: 'E5', category: 'Power Chord', frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0] },
  { id: 'a5-pwr', name: 'Lá Power Chord', symbol: 'A5', category: 'Power Chord', frets: [5, 7, 7, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], baseFret: 5 },
  { id: 'c5-pwr', name: 'Dó Power Chord', symbol: 'C5', category: 'Power Chord', frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], baseFret: 3 },
  { id: 'g5-pwr', name: 'Sol Power Chord', symbol: 'G5', category: 'Power Chord', frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], baseFret: 3 },
  // Pestana
  { id: 'f-bar', name: 'Fá Maior', symbol: 'F', category: 'Pestana', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, fromString: 0, toString: 5 } },
  { id: 'bm-bar', name: 'Si Menor', symbol: 'Bm', category: 'Pestana', frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], baseFret: 2, barre: { fret: 2, fromString: 1, toString: 5 } },
  { id: 'fsharp-bar', name: 'Fá# Menor', symbol: 'F#m', category: 'Pestana', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], baseFret: 2, barre: { fret: 2, fromString: 0, toString: 5 } },
  // Sétima
  { id: 'e7-dom', name: 'Mi com Sétima', symbol: 'E7', category: 'Sétima', frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  { id: 'a7-dom', name: 'Lá com Sétima', symbol: 'A7', category: 'Sétima', frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 1, 0, 2, 0] },
  { id: 'g7-dom', name: 'Sol com Sétima', symbol: 'G7', category: 'Sétima', frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  { id: 'b7-dom', name: 'Si com Sétima', symbol: 'B7', category: 'Sétima', frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
  // Sus & Extensões
  { id: 'dsus4', name: 'Ré Sus4', symbol: 'Dsus4', category: 'Sus & Extensões', frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3] },
  { id: 'asus2', name: 'Lá Sus2', symbol: 'Asus2', category: 'Sus & Extensões', frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] },
  { id: 'cmaj7', name: 'Dó Sétima Maior', symbol: 'Cmaj7', category: 'Sus & Extensões', frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  { id: 'am7', name: 'Lá Menor 7', symbol: 'Am7', category: 'Sus & Extensões', frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
];

export const SCALES_LIBRARY: ScaleDef[] = [
  { id: 'penta-min', name: 'Pentatônica Menor', intervals: [0, 3, 5, 7, 10], formula: ['1', 'b3', '4', '5', 'b7'], vibe: 'Base essencial para solos de Rock, Blues e Metal' },
  { id: 'blues', name: 'Escala de Blues', intervals: [0, 3, 5, 6, 7, 10], formula: ['1', 'b3', '4', 'b5', '5', 'b7'], vibe: 'Adiciona a Blue Note (b5) para frases ácidas' },
  { id: 'penta-maj', name: 'Pentatônica Maior', intervals: [0, 2, 4, 7, 9], formula: ['1', '2', '3', '5', '6'], vibe: 'Sonoridade aberta, Country Rock e Classic Rock' },
  { id: 'major', name: 'Escala Maior (Jônio)', intervals: [0, 2, 4, 5, 7, 9, 11], formula: ['1', '2', '3', '4', '5', '6', '7'], vibe: 'Base da harmonia tonal e melodias brilhantes' },
  { id: 'minor', name: 'Menor Natural (Eólio)', intervals: [0, 2, 3, 5, 7, 8, 10], formula: ['1', '2', 'b3', '4', '5', 'b6', 'b7'], vibe: 'Expressiva e melancólica, padrão do Rock/Metal' },
  { id: 'harmonic-min', name: 'Menor Harmônica', intervals: [0, 2, 3, 5, 7, 8, 11], formula: ['1', '2', 'b3', '4', '5', 'b6', '7'], vibe: 'Sabor neoclássico dramático com 7ª maior' },
  { id: 'dorian', name: 'Modo Dórico', intervals: [0, 2, 3, 5, 7, 9, 10], formula: ['1', '2', 'b3', '4', '5', '6', 'b7'], vibe: 'Groove moderno, Funk Rock, Blues e Fusion' },
  { id: 'mixolydian', name: 'Modo Mixolídio', intervals: [0, 2, 4, 5, 7, 9, 10], formula: ['1', '2', '3', '4', '5', '6', 'b7'], vibe: 'Clássico para improvisar sobre acordes 7 e Hard Rock' },
];

export interface HarmonicFieldChord {
  degree: string;
  symbol: string;
  rootNote: string;
  quality: string;
  fn: string;
  midis: number[];
}

export function buildHarmonicField(rootIndex: number, mode: 'major' | 'minor'): HarmonicFieldChord[] {
  const majorSteps = [0, 2, 4, 5, 7, 9, 11];
  const majorQualities = ['', 'm', 'm', '', '', 'm', '°'];
  const majorDegrees = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const majorNames = ['Maior', 'Menor', 'Menor', 'Maior', 'Maior', 'Menor', 'Diminuto'];
  const majorFn = ['Tônica', 'Relativa', 'Antirelativa', 'Subdominante', 'Dominante', 'Relativa Menor', 'Sensível'];
  const majorIntervals: number[][] = [
    [0, 4, 7], [0, 3, 7], [0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 3, 6],
  ];

  const minorSteps = [0, 2, 3, 5, 7, 8, 10];
  const minorQualities = ['m', '°', '', 'm', 'm', '', ''];
  const minorDegrees = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
  const minorNames = ['Menor', 'Diminuto', 'Maior', 'Menor', 'Menor', 'Maior', 'Maior'];
  const minorFn = ['Tônica Menor', 'Subdominante', 'Relativa Maior', 'Subdominante', 'Dominante Menor', 'Subdominante', 'Subtônica'];
  const minorIntervals: number[][] = [
    [0, 3, 7], [0, 3, 6], [0, 4, 7], [0, 3, 7], [0, 3, 7], [0, 4, 7], [0, 4, 7],
  ];

  const steps = mode === 'major' ? majorSteps : minorSteps;
  const quals = mode === 'major' ? majorQualities : minorQualities;
  const degs = mode === 'major' ? majorDegrees : minorDegrees;
  const names = mode === 'major' ? majorNames : minorNames;
  const fns = mode === 'major' ? majorFn : minorFn;
  const ints = mode === 'major' ? majorIntervals : minorIntervals;

  return steps.map((semitone, idx) => {
    const r = (rootIndex + semitone) % 12;
    const rootNote = NOTE_NAMES[r];
    const baseMidi = 48 + r; // C3..B3 guitar chord range
    const midis = ints[idx].map((iv) => baseMidi + iv);
    // Add octave root for fuller guitar strum
    midis.push(baseMidi + 12);
    return {
      degree: degs[idx],
      symbol: `${rootNote}${quals[idx]}`,
      rootNote,
      quality: names[idx],
      fn: fns[idx],
      midis,
    };
  });
}

export const LEARNING_PATH: LearningStep[] = [
  {
    id: 'lp-1',
    module: 1,
    moduleTitle: 'Primeiros Passos',
    title: 'Afine sua guitarra com precisão',
    description: 'Use o Afinador Cromático para deixar todas as 6 cordas em Afinação Padrão (E A D G B E).',
    targetTab: 'tools',
  },
  {
    id: 'lp-2',
    module: 1,
    moduleTitle: 'Primeiros Passos',
    title: 'Seu primeiro Riff de Rock',
    description: 'Toque o Riff Clássico em Mi a 75% da velocidade usando o Loop A-B até sair limpo.',
    targetTab: 'player',
    songId: 'song-classic-riff',
  },
  {
    id: 'lp-3',
    module: 2,
    moduleTitle: 'Base Rítmica & Coordenação',
    title: 'Domine a Palhetada Alternada 1-2-3-4',
    description: 'Pratique 5 minutos diários sincronizando metrônomo e palhetada para baixo e para cima.',
    targetTab: 'exercises',
    exerciseId: 'ex-alt-1234',
  },
  {
    id: 'lp-4',
    module: 2,
    moduleTitle: 'Base Rítmica & Coordenação',
    title: 'Acordes abertos e Power Chords',
    description: 'Memorize C, G, D, Em, Am e os Power Chords E5/A5/G5 ouvindo cada acorde no dicionário.',
    targetTab: 'harmony',
  },
  {
    id: 'lp-5',
    module: 3,
    moduleTitle: 'Ritmo & Estilo Rock',
    title: 'Progressão I - V - vi - IV com metrônomo',
    description: 'Mantenha o pulso constante alternando G - D - Em - C sem parar entre as trocas.',
    targetTab: 'exercises',
    exerciseId: 'ex-prog-poprock',
  },
  {
    id: 'lp-6',
    module: 3,
    moduleTitle: 'Ritmo & Estilo Rock',
    title: 'Blues Shuffle e Hard Rock Drive',
    description: 'Pratique a pegada shuffle em Lá e suba a distorção para o Rock Britânico no Power Drive.',
    targetTab: 'player',
    songId: 'song-blues-shuffle',
  },
  {
    id: 'lp-7',
    module: 4,
    moduleTitle: 'Expressão & Improviso',
    title: 'Pentatônica Menor + Bends e Legato',
    description: 'Visualize a escala Pentatônica Menor em Am no braço e aplique hammer-on, pull-off e bend.',
    targetTab: 'harmony',
  },
  {
    id: 'lp-8',
    module: 4,
    moduleTitle: 'Expressão & Improviso',
    title: 'Grave seu primeiro solo e exporte em MP3',
    description: 'Use o Gravador de Solos para registrar sua evolução e exportar sua performance em MP3.',
    targetTab: 'recorder',
  },
  {
    id: 'lp-9',
    module: 5,
    moduleTitle: 'Nível Avançado',
    title: 'Heavy Metal Gallop & Sweep Picking',
    description: 'Acelere gradualmente o palm mute galopado e os arpejos em 5 cordas com precisão.',
    targetTab: 'player',
    songId: 'song-metal-gallop',
  },
];
