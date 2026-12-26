import { LickNote } from './guitaristLogics';

export interface ExtendedLickDef {
  label: string;
  notes: LickNote[];
}

const pwr = (root: number, t: number, dur: number, tech?: LickNote['technique'], vel = 0.9): LickNote[] => [
  { midi: root, offsetSec: t, durSec: dur, technique: tech, velocity: vel },
  { midi: root + 7, offsetSec: t + 0.006, durSec: dur, technique: tech, velocity: vel * 0.92 },
  { midi: root + 12, offsetSec: t + 0.012, durSec: dur, technique: tech, velocity: vel * 0.82 },
];

const chord = (midis: number[], t: number, dur: number, strum = 0.022, vel = 0.85): LickNote[] =>
  midis.map((m, i) => ({ midi: m, offsetSec: t + i * strum, durSec: dur, velocity: vel }));

/**
 * Extended, iconic multi-bar signature licks (8.5–13.5 seconds each) for every guitarist
 * in GuitaristLogicsView, built for expressive playback AND full Tab Player study.
 */
const BASE_GUITARIST_LICKS: Record<string, ExtendedLickDef> = {
  hendrix: {
    label: 'Embellishments & double-stops (estilo Little Wing / Purple Haze)',
    notes: [
      // Open Em bass + Hendrix double-stop walkup
      { midi: 40, offsetSec: 0, durSec: 0.9, velocity: 0.95 },
      { midi: 59, offsetSec: 0.2, durSec: 0.24, technique: 'hammer', velocity: 0.88 },
      { midi: 62, offsetSec: 0.2, durSec: 0.24, velocity: 0.85 },
      { midi: 60, offsetSec: 0.44, durSec: 0.24, velocity: 0.88 },
      { midi: 64, offsetSec: 0.44, durSec: 0.24, velocity: 0.86 },
      { midi: 62, offsetSec: 0.72, durSec: 0.35, technique: 'vibrato', velocity: 0.92 },
      // G major embellishment
      { midi: 43, offsetSec: 1.15, durSec: 0.85, velocity: 0.9 },
      { midi: 55, offsetSec: 1.38, durSec: 0.22, velocity: 0.82 },
      { midi: 59, offsetSec: 1.56, durSec: 0.22, technique: 'hammer', targetMidi: 62, velocity: 0.88 },
      { midi: 62, offsetSec: 1.82, durSec: 0.24, technique: 'pull', targetMidi: 59, velocity: 0.85 },
      { midi: 59, offsetSec: 2.08, durSec: 0.28, velocity: 0.84 },
      // Am thumb-over + melodic double-stop fill
      { midi: 45, offsetSec: 2.45, durSec: 0.85, velocity: 0.9 },
      { midi: 60, offsetSec: 2.68, durSec: 0.26, velocity: 0.86 },
      { midi: 64, offsetSec: 2.68, durSec: 0.26, velocity: 0.86 },
      { midi: 62, offsetSec: 2.98, durSec: 0.24, technique: 'hammer', velocity: 0.88 },
      { midi: 64, offsetSec: 3.24, durSec: 0.32, technique: 'slide', targetMidi: 67, velocity: 0.9 },
      { midi: 67, offsetSec: 3.6, durSec: 0.42, technique: 'bend', targetMidi: 69, velocity: 0.95 },
      // Turnaround Hendrix E7#9 punch
      { midi: 64, offsetSec: 4.12, durSec: 0.25, velocity: 0.9 },
      { midi: 62, offsetSec: 4.38, durSec: 0.25, velocity: 0.86 },
      { midi: 59, offsetSec: 4.66, durSec: 0.32, technique: 'vibrato', velocity: 0.92 },
      ...chord([40, 47, 52, 56, 62, 67], 5.1, 1.35, 0.024, 0.92),
    ],
  },

  page: {
    label: 'Riff pentatônico & subida épica (estilo Stairway to Heaven / Whole Lotta Love)',
    notes: [
      ...pwr(45, 0, 0.26),
      { midi: 57, offsetSec: 0.3, durSec: 0.16, velocity: 0.88 },
      { midi: 60, offsetSec: 0.46, durSec: 0.18, technique: 'hammer', targetMidi: 62, velocity: 0.9 },
      { midi: 62, offsetSec: 0.66, durSec: 0.22, velocity: 0.92 },
      { midi: 60, offsetSec: 0.9, durSec: 0.18, technique: 'pull', targetMidi: 57, velocity: 0.88 },
      { midi: 57, offsetSec: 1.1, durSec: 0.26, velocity: 0.9 },
      ...pwr(43, 1.42, 0.28),
      ...pwr(45, 1.78, 0.32),
      // Whole Lotta Love / Black Dog style syncopation
      { midi: 64, offsetSec: 2.2, durSec: 0.2, velocity: 0.92 },
      { midi: 67, offsetSec: 2.42, durSec: 0.22, technique: 'bend', targetMidi: 69, velocity: 0.96 },
      { midi: 64, offsetSec: 2.72, durSec: 0.18, velocity: 0.88 },
      { midi: 62, offsetSec: 2.92, durSec: 0.2, velocity: 0.86 },
      { midi: 60, offsetSec: 3.14, durSec: 0.22, technique: 'bend', targetMidi: 62, velocity: 0.9 },
      { midi: 57, offsetSec: 3.42, durSec: 0.35, technique: 'vibrato', velocity: 0.92 },
      // Dramatic Stairway-inspired ascending cadence
      ...chord([45, 52, 57, 60], 3.88, 0.38, 0.02, 0.88),
      ...chord([43, 50, 55, 59], 4.32, 0.38, 0.02, 0.88),
      ...chord([41, 48, 53, 57], 4.76, 0.42, 0.02, 0.9),
      { midi: 69, offsetSec: 5.26, durSec: 0.24, technique: 'bend', targetMidi: 72, velocity: 0.96 },
      ...pwr(45, 5.56, 1.25),
    ],
  },

  gilmour: {
    label: 'Solo épico com bends vocais sustentados em Bm (estilo Comfortably Numb)',
    notes: [
      { midi: 59, offsetSec: 0, durSec: 0.72, technique: 'vibrato', velocity: 0.9 },
      { midi: 62, offsetSec: 0.74, durSec: 0.55, technique: 'slide', targetMidi: 66, velocity: 0.9 },
      { midi: 66, offsetSec: 1.32, durSec: 0.92, technique: 'bend', targetMidi: 69, velocity: 0.95 },
      { midi: 69, offsetSec: 2.26, durSec: 0.65, technique: 'vibrato', velocity: 0.94 },
      { midi: 66, offsetSec: 2.94, durSec: 0.42, velocity: 0.86 },
      { midi: 64, offsetSec: 3.38, durSec: 0.46, technique: 'pull', targetMidi: 62, velocity: 0.85 },
      { midi: 62, offsetSec: 3.88, durSec: 0.62, technique: 'vibrato', velocity: 0.92 },
      // Soaring climax octave higher
      { midi: 71, offsetSec: 4.58, durSec: 0.85, technique: 'bend', targetMidi: 74, velocity: 0.96 },
      { midi: 74, offsetSec: 5.45, durSec: 0.72, technique: 'vibrato', velocity: 0.95 },
      { midi: 71, offsetSec: 6.2, durSec: 0.4, velocity: 0.88 },
      { midi: 69, offsetSec: 6.62, durSec: 0.45, velocity: 0.88 },
      { midi: 71, offsetSec: 7.1, durSec: 1.35, technique: 'vibrato', velocity: 0.96 },
      { midi: 47, offsetSec: 7.1, durSec: 1.35, velocity: 0.75 },
    ],
  },

  clapton: {
    label: 'Riff pesado + turnaround blues maior/menor em A (estilo Sunshine / Crossroads)',
    notes: [
      // Heavy Cream-inspired riff opening
      { midi: 50, offsetSec: 0, durSec: 0.24, velocity: 0.92 },
      { midi: 50, offsetSec: 0.28, durSec: 0.24, velocity: 0.9 },
      { midi: 48, offsetSec: 0.56, durSec: 0.22, velocity: 0.88 },
      { midi: 50, offsetSec: 0.8, durSec: 0.34, velocity: 0.92 },
      { midi: 45, offsetSec: 1.2, durSec: 0.28, velocity: 0.9 },
      { midi: 44, offsetSec: 1.52, durSec: 0.28, velocity: 0.9 },
      { midi: 43, offsetSec: 1.84, durSec: 0.36, velocity: 0.92 },
      // Woman-tone major/minor blues lead
      { midi: 57, offsetSec: 2.32, durSec: 0.22, velocity: 0.88 },
      { midi: 60, offsetSec: 2.56, durSec: 0.28, technique: 'bend', targetMidi: 61, velocity: 0.94 },
      { midi: 64, offsetSec: 2.9, durSec: 0.24, velocity: 0.9 },
      { midi: 67, offsetSec: 3.16, durSec: 0.32, technique: 'bend', targetMidi: 69, velocity: 0.94 },
      { midi: 64, offsetSec: 3.54, durSec: 0.24, velocity: 0.88 },
      { midi: 60, offsetSec: 3.8, durSec: 0.26, technique: 'bend', targetMidi: 61, velocity: 0.92 },
      { midi: 57, offsetSec: 4.12, durSec: 0.34, technique: 'vibrato', velocity: 0.92 },
      // Classic turnaround chord
      ...chord([45, 52, 55, 61, 64], 4.56, 1.3, 0.025, 0.9),
    ],
  },

  bbking: {
    label: 'Solo clássico na B.B. Box com vibrato de borboleta (estilo The Thrill Is Gone)',
    notes: [
      { midi: 59, offsetSec: 0, durSec: 0.38, velocity: 0.86 },
      { midi: 66, offsetSec: 0.42, durSec: 0.56, technique: 'bend', targetMidi: 69, velocity: 0.94 },
      { midi: 66, offsetSec: 1.04, durSec: 0.72, technique: 'vibrato', velocity: 0.92 },
      // Signature breathing pause before answer
      { midi: 69, offsetSec: 2.02, durSec: 0.36, velocity: 0.9 },
      { midi: 66, offsetSec: 2.42, durSec: 0.28, velocity: 0.86 },
      { midi: 62, offsetSec: 2.74, durSec: 0.38, technique: 'bend', targetMidi: 63, velocity: 0.9 },
      { midi: 59, offsetSec: 3.2, durSec: 0.65, technique: 'vibrato', velocity: 0.92 },
      // High emotional thrill cry
      { midi: 71, offsetSec: 4.12, durSec: 0.68, technique: 'bend', targetMidi: 73, velocity: 0.95 },
      { midi: 69, offsetSec: 4.86, durSec: 0.35, velocity: 0.88 },
      { midi: 66, offsetSec: 5.24, durSec: 0.38, velocity: 0.88 },
      { midi: 59, offsetSec: 5.66, durSec: 1.15, technique: 'vibrato', velocity: 0.94 },
    ],
  },

  srv: {
    label: 'Texas Blues shuffle agressivo com rakes & bends em Eb (estilo Pride & Joy)',
    notes: [
      // Aggressive Texas shuffle groove
      { midi: 39, offsetSec: 0, durSec: 0.16, velocity: 0.98 },
      { midi: 51, offsetSec: 0.16, durSec: 0.11, technique: 'mute', velocity: 0.85 },
      { midi: 54, offsetSec: 0.32, durSec: 0.18, technique: 'bend', targetMidi: 55, velocity: 0.96 },
      { midi: 56, offsetSec: 0.54, durSec: 0.16, velocity: 0.94 },
      { midi: 58, offsetSec: 0.72, durSec: 0.18, velocity: 0.96 },
      { midi: 56, offsetSec: 0.92, durSec: 0.15, technique: 'pull', targetMidi: 54, velocity: 0.92 },
      { midi: 51, offsetSec: 1.1, durSec: 0.24, velocity: 0.94 },
      // High triplet cascade
      { midi: 63, offsetSec: 1.44, durSec: 0.16, velocity: 0.96 },
      { midi: 66, offsetSec: 1.6, durSec: 0.22, technique: 'bend', targetMidi: 68, velocity: 0.98 },
      { midi: 63, offsetSec: 1.84, durSec: 0.15, velocity: 0.92 },
      { midi: 61, offsetSec: 2.0, durSec: 0.15, technique: 'pull', targetMidi: 58, velocity: 0.92 },
      { midi: 58, offsetSec: 2.18, durSec: 0.2, velocity: 0.94 },
      { midi: 56, offsetSec: 2.4, durSec: 0.2, technique: 'bend', targetMidi: 58, velocity: 0.94 },
      { midi: 51, offsetSec: 2.66, durSec: 0.34, technique: 'vibrato', velocity: 0.95 },
      // Thunderous turnaround
      { midi: 39, offsetSec: 3.12, durSec: 0.18, velocity: 0.98 },
      { midi: 46, offsetSec: 3.32, durSec: 0.18, velocity: 0.96 },
      { midi: 51, offsetSec: 3.52, durSec: 0.18, velocity: 0.96 },
      { midi: 54, offsetSec: 3.74, durSec: 0.28, technique: 'bend', targetMidi: 55, velocity: 0.96 },
      { midi: 51, offsetSec: 4.08, durSec: 0.26, velocity: 0.94 },
      ...chord([39, 46, 51, 55, 58, 63], 4.44, 1.35, 0.018, 0.96),
    ],
  },

  angus: {
    label: 'Riff stomp + solo pentatônico de alta voltagem (estilo Back in Black / Thunderstruck)',
    notes: [
      ...pwr(40, 0, 0.34),
      ...pwr(50, 0.38, 0.18), ...pwr(50, 0.58, 0.18), ...pwr(50, 0.78, 0.18),
      ...pwr(45, 1.04, 0.18), ...pwr(45, 1.24, 0.18), ...pwr(45, 1.44, 0.18),
      // Classic Angus turnaround lick
      { midi: 55, offsetSec: 1.72, durSec: 0.16, velocity: 0.94 },
      { midi: 52, offsetSec: 1.9, durSec: 0.16, velocity: 0.92 },
      { midi: 56, offsetSec: 2.08, durSec: 0.16, velocity: 0.94 },
      { midi: 52, offsetSec: 2.26, durSec: 0.16, velocity: 0.92 },
      { midi: 57, offsetSec: 2.44, durSec: 0.22, technique: 'bend', targetMidi: 59, velocity: 0.96 },
      // High energy Angus solo phrase
      { midi: 64, offsetSec: 2.8, durSec: 0.18, velocity: 0.94 },
      { midi: 67, offsetSec: 3.0, durSec: 0.22, technique: 'bend', targetMidi: 69, velocity: 0.96 },
      { midi: 69, offsetSec: 3.26, durSec: 0.24, velocity: 0.96 },
      { midi: 72, offsetSec: 3.52, durSec: 0.28, technique: 'bend', targetMidi: 74, velocity: 0.96 },
      { midi: 69, offsetSec: 3.86, durSec: 0.26, velocity: 0.94 },
      { midi: 64, offsetSec: 4.14, durSec: 0.26, velocity: 0.92 },
      ...pwr(45, 4.48, 1.25),
    ],
  },

  iommi: {
    label: 'Riff trítono sombrio & peso clássico (estilo Iron Man / Paranoid)',
    notes: [
      ...pwr(40, 0, 0.56), ...pwr(46, 0.62, 0.56), ...pwr(45, 1.24, 0.28),
      ...pwr(44, 1.56, 0.28), ...pwr(43, 1.88, 0.56),
      ...pwr(40, 2.58, 0.26, 'palm'), ...pwr(40, 2.88, 0.26, 'palm'),
      ...pwr(43, 3.2, 0.42), ...pwr(45, 3.68, 0.42), ...pwr(47, 4.16, 0.46),
      // Menacing Iommi lead wail
      { midi: 64, offsetSec: 4.72, durSec: 0.24, velocity: 0.94 },
      { midi: 67, offsetSec: 4.98, durSec: 0.34, technique: 'bend', targetMidi: 69, velocity: 0.96 },
      { midi: 64, offsetSec: 5.38, durSec: 0.28, velocity: 0.92 },
      ...pwr(40, 5.74, 1.25),
    ],
  },

  brianmay: {
    label: 'Melodia épica orquestrada em terças harmonizadas (estilo Bohemian Rhapsody)',
    notes: [
      // Harmonized Red Special twin/triple guitar melody
      ...([
        [67, 64, 0.36],
        [69, 66, 0.36],
        [71, 67, 0.48],
        [72, 69, 0.36],
        [71, 67, 0.36],
        [69, 66, 0.48],
        [67, 64, 0.36],
        [66, 62, 0.36],
        [64, 60, 0.55],
        [67, 64, 0.34],
        [71, 67, 0.34],
        [74, 71, 0.52],
        [76, 72, 0.38],
        [74, 71, 0.38],
        [72, 69, 0.44],
        [71, 67, 1.35],
      ] as Array<[number, number, number]>).flatMap(([lead, harm, dur], idx, arr) => {
        const offset = arr.slice(0, idx).reduce((acc, item) => acc + item[2], 0);
        const isLast = idx === arr.length - 1;
        return [
          { midi: lead, offsetSec: offset, durSec: dur, technique: isLast ? 'vibrato' : undefined, velocity: 0.94 },
          { midi: harm, offsetSec: offset + 0.008, durSec: dur, technique: isLast ? 'vibrato' : undefined, velocity: 0.86 },
        ] as LickNote[];
      }),
    ],
  },

  slash: {
    label: 'Intro arpejada icônica + solo cantado em D/C# (estilo Sweet Child)',
    notes: [
      // Signature wide string-skipping arpeggio intro motif
      { midi: 62, offsetSec: 0, durSec: 0.24, velocity: 0.9 },
      { midi: 74, offsetSec: 0.2, durSec: 0.24, velocity: 0.92 },
      { midi: 69, offsetSec: 0.4, durSec: 0.24, velocity: 0.9 },
      { midi: 67, offsetSec: 0.6, durSec: 0.24, velocity: 0.88 },
      { midi: 79, offsetSec: 0.8, durSec: 0.24, velocity: 0.94 },
      { midi: 69, offsetSec: 1.0, durSec: 0.24, velocity: 0.9 },
      { midi: 78, offsetSec: 1.2, durSec: 0.24, velocity: 0.92 },
      { midi: 69, offsetSec: 1.4, durSec: 0.24, velocity: 0.88 },
      // Bar 2 shift down to C
      { midi: 64, offsetSec: 1.62, durSec: 0.24, velocity: 0.9 },
      { midi: 74, offsetSec: 1.82, durSec: 0.24, velocity: 0.92 },
      { midi: 69, offsetSec: 2.02, durSec: 0.24, velocity: 0.9 },
      { midi: 67, offsetSec: 2.22, durSec: 0.24, velocity: 0.88 },
      { midi: 79, offsetSec: 2.42, durSec: 0.24, velocity: 0.94 },
      { midi: 69, offsetSec: 2.62, durSec: 0.24, velocity: 0.9 },
      { midi: 78, offsetSec: 2.82, durSec: 0.24, velocity: 0.92 },
      { midi: 69, offsetSec: 3.02, durSec: 0.24, velocity: 0.88 },
      // Emotional Slash Les Paul singing bends
      { midi: 71, offsetSec: 3.3, durSec: 0.45, technique: 'bend', targetMidi: 74, velocity: 0.96 },
      { midi: 74, offsetSec: 3.8, durSec: 0.35, velocity: 0.92 },
      { midi: 76, offsetSec: 4.18, durSec: 0.55, technique: 'bend', targetMidi: 78, velocity: 0.96 },
      { midi: 74, offsetSec: 4.78, durSec: 0.36, velocity: 0.9 },
      { midi: 71, offsetSec: 5.18, durSec: 0.36, velocity: 0.88 },
      { midi: 74, offsetSec: 5.58, durSec: 1.2, technique: 'vibrato', velocity: 0.95 },
    ],
  },

  evh: {
    label: 'Cascata de Tapping + solo explosivo (estilo Eruption / Beat It)',
    notes: (() => {
      const out: LickNote[] = [];
      const triads: Array<[number, number, number]> = [
        [69, 61, 57], // A
        [69, 61, 57],
        [71, 61, 57], // B move
        [71, 61, 57],
        [71, 64, 59], // Em-ish climb
        [71, 64, 59],
        [73, 64, 59],
        [73, 64, 59],
        [74, 66, 62], // D
        [74, 66, 62],
        [76, 68, 64], // E climax
        [76, 68, 64],
        [76, 68, 64],
      ];
      let t = 0;
      triads.forEach(([tap, hammer, pull]) => {
        out.push({ midi: tap, offsetSec: t, durSec: 0.1, technique: 'hammer', velocity: 0.95 });
        out.push({ midi: pull, offsetSec: t + 0.095, durSec: 0.1, technique: 'pull', velocity: 0.88 });
        out.push({ midi: hammer, offsetSec: t + 0.19, durSec: 0.1, technique: 'hammer', velocity: 0.9 });
        t += 0.295;
      });
      // Screaming bend + power chord finish
      out.push({ midi: 76, offsetSec: t + 0.04, durSec: 0.55, technique: 'bend', targetMidi: 79, velocity: 0.98 });
      out.push(...pwr(40, t + 0.64, 1.25));
      return out;
    })(),
  },

  cobain: {
    label: 'Dinâmica quiet-loud Grunge com chorus & power chords (estilo Smells Like Teen Spirit)',
    notes: [
      // Hypnotic chorus clean verse riff (Come As You Are feel)
      { midi: 40, offsetSec: 0, durSec: 0.24, velocity: 0.84 },
      { midi: 40, offsetSec: 0.26, durSec: 0.24, velocity: 0.84 },
      { midi: 41, offsetSec: 0.52, durSec: 0.24, velocity: 0.86 },
      { midi: 42, offsetSec: 0.78, durSec: 0.28, velocity: 0.88 },
      { midi: 45, offsetSec: 1.08, durSec: 0.24, velocity: 0.86 },
      { midi: 42, offsetSec: 1.34, durSec: 0.24, velocity: 0.84 },
      { midi: 45, offsetSec: 1.6, durSec: 0.24, velocity: 0.86 },
      { midi: 42, offsetSec: 1.86, durSec: 0.24, velocity: 0.84 },
      { midi: 41, offsetSec: 2.12, durSec: 0.24, velocity: 0.86 },
      { midi: 40, offsetSec: 2.38, durSec: 0.36, velocity: 0.88 },
      // Sudden loud grunge chorus explosion (Smells Like feel)
      ...pwr(41, 2.86, 0.26), ...pwr(41, 3.16, 0.22),
      ...pwr(46, 3.46, 0.44),
      ...pwr(44, 3.98, 0.26), ...pwr(44, 4.28, 0.22),
      ...pwr(49, 4.58, 0.44),
      ...pwr(41, 5.1, 0.28), ...pwr(46, 5.42, 0.28), ...pwr(41, 5.74, 1.1),
    ],
  },

  frusciante: {
    label: 'Embellishments funk + arpejo Hendrix/RHCP (estilo Under the Bridge / Can’t Stop)',
    notes: [
      // Sparkling E/B chord embellishment
      ...chord([52, 59, 64, 68], 0, 0.55, 0.02, 0.88),
      { midi: 66, offsetSec: 0.58, durSec: 0.22, technique: 'hammer', targetMidi: 68, velocity: 0.86 },
      { midi: 64, offsetSec: 0.84, durSec: 0.22, velocity: 0.84 },
      ...chord([47, 54, 59, 63], 1.12, 0.55, 0.02, 0.88),
      { midi: 64, offsetSec: 1.7, durSec: 0.22, technique: 'pull', targetMidi: 63, velocity: 0.86 },
      // Percussive Can't Stop funk stabs
      { midi: 40, offsetSec: 2.1, durSec: 0.14, velocity: 0.94 },
      { midi: 52, offsetSec: 2.26, durSec: 0.09, technique: 'mute', velocity: 0.82 },
      { midi: 59, offsetSec: 2.4, durSec: 0.16, velocity: 0.92 },
      { midi: 64, offsetSec: 2.6, durSec: 0.18, velocity: 0.94 },
      { midi: 52, offsetSec: 2.82, durSec: 0.09, technique: 'mute', velocity: 0.82 },
      { midi: 62, offsetSec: 2.96, durSec: 0.18, velocity: 0.92 },
      { midi: 59, offsetSec: 3.18, durSec: 0.18, velocity: 0.9 },
      { midi: 57, offsetSec: 3.4, durSec: 0.18, technique: 'slide', targetMidi: 59, velocity: 0.9 },
      // Soulful C#m7/A resolution
      ...chord([49, 56, 59, 64], 3.74, 0.65, 0.025, 0.88),
      ...chord([45, 52, 57, 61, 64], 4.5, 1.3, 0.03, 0.9),
    ],
  },

  knopfler: {
    label: 'Dedilhado veloz Dm–C–Bb–A + tercinas (estilo Sultans of Swing)',
    notes: [
      // Clean fingerpicked triad gallop
      { midi: 50, offsetSec: 0, durSec: 0.28, velocity: 0.9 },
      { midi: 57, offsetSec: 0.2, durSec: 0.22, velocity: 0.86 },
      { midi: 62, offsetSec: 0.38, durSec: 0.22, velocity: 0.88 },
      { midi: 65, offsetSec: 0.56, durSec: 0.22, velocity: 0.9 },
      { midi: 62, offsetSec: 0.74, durSec: 0.2, velocity: 0.85 },
      { midi: 57, offsetSec: 0.92, durSec: 0.2, velocity: 0.84 },
      // C major answer
      { midi: 48, offsetSec: 1.16, durSec: 0.28, velocity: 0.9 },
      { midi: 55, offsetSec: 1.36, durSec: 0.22, velocity: 0.86 },
      { midi: 60, offsetSec: 1.54, durSec: 0.22, velocity: 0.88 },
      { midi: 64, offsetSec: 1.72, durSec: 0.26, technique: 'pull', targetMidi: 60, velocity: 0.9 },
      // Bb -> A turnaround
      { midi: 46, offsetSec: 2.04, durSec: 0.28, velocity: 0.9 },
      { midi: 53, offsetSec: 2.24, durSec: 0.22, velocity: 0.86 },
      { midi: 58, offsetSec: 2.42, durSec: 0.22, velocity: 0.88 },
      { midi: 62, offsetSec: 2.6, durSec: 0.22, velocity: 0.9 },
      // Famous Sultans rapid arpeggio triplet burst
      { midi: 65, offsetSec: 2.94, durSec: 0.14, velocity: 0.92 },
      { midi: 62, offsetSec: 3.07, durSec: 0.14, velocity: 0.88 },
      { midi: 57, offsetSec: 3.2, durSec: 0.14, velocity: 0.86 },
      { midi: 65, offsetSec: 3.33, durSec: 0.14, velocity: 0.92 },
      { midi: 62, offsetSec: 3.46, durSec: 0.14, velocity: 0.88 },
      { midi: 57, offsetSec: 3.59, durSec: 0.14, velocity: 0.86 },
      { midi: 64, offsetSec: 3.74, durSec: 0.22, technique: 'hammer', targetMidi: 67, velocity: 0.94 },
      { midi: 69, offsetSec: 4.02, durSec: 0.35, technique: 'vibrato', velocity: 0.94 },
      ...chord([50, 57, 62, 65], 4.5, 1.35, 0.025, 0.9),
    ],
  },

  vai: {
    label: 'Tema Lídio (#4) dramático & vibrato vocal (estilo For the Love of God)',
    notes: [
      // E Lydian / G major singing phrase with dramatic slides
      { midi: 52, offsetSec: 0, durSec: 0.65, velocity: 0.88 },
      { midi: 59, offsetSec: 0.56, durSec: 0.52, technique: 'slide', targetMidi: 64, velocity: 0.92 },
      { midi: 64, offsetSec: 1.1, durSec: 0.72, technique: 'vibrato', velocity: 0.95 },
      { midi: 66, offsetSec: 1.88, durSec: 0.35, velocity: 0.9 },
      { midi: 67, offsetSec: 2.25, durSec: 0.36, technique: 'hammer', targetMidi: 71, velocity: 0.94 },
      { midi: 71, offsetSec: 2.66, durSec: 0.68, technique: 'bend', targetMidi: 73, velocity: 0.96 },
      // Vai's expressive Lydian #4 cry + legato cascade
      { midi: 74, offsetSec: 3.4, durSec: 0.32, velocity: 0.94 },
      { midi: 73, offsetSec: 3.74, durSec: 0.2, technique: 'pull', targetMidi: 71, velocity: 0.9 },
      { midi: 69, offsetSec: 3.96, durSec: 0.2, technique: 'pull', targetMidi: 66, velocity: 0.88 },
      { midi: 64, offsetSec: 4.2, durSec: 0.28, technique: 'slide', targetMidi: 67, velocity: 0.92 },
      { midi: 76, offsetSec: 4.56, durSec: 0.68, technique: 'bend', targetMidi: 78, velocity: 0.97 },
      { midi: 71, offsetSec: 5.3, durSec: 1.35, technique: 'vibrato', velocity: 0.95 },
      { midi: 47, offsetSec: 5.3, durSec: 1.35, velocity: 0.75 },
    ],
  },

  satriani: {
    label: 'Melodia Lídia cantada + legato fluido (estilo Always With Me)',
    notes: [
      { midi: 59, offsetSec: 0, durSec: 0.55, velocity: 0.9 },
      { midi: 63, offsetSec: 0.56, durSec: 0.45, velocity: 0.9 },
      { midi: 64, offsetSec: 1.04, durSec: 0.52, technique: 'vibrato', velocity: 0.92 },
      { midi: 66, offsetSec: 1.6, durSec: 0.38, velocity: 0.9 },
      { midi: 71, offsetSec: 2.02, durSec: 0.85, technique: 'vibrato', velocity: 0.95 },
      // Second phrase answering higher
      { midi: 68, offsetSec: 2.98, durSec: 0.36, velocity: 0.9 },
      { midi: 71, offsetSec: 3.36, durSec: 0.36, velocity: 0.92 },
      { midi: 73, offsetSec: 3.74, durSec: 0.44, technique: 'bend', targetMidi: 75, velocity: 0.95 },
      // Smooth Satch legato descending run
      { midi: 76, offsetSec: 4.28, durSec: 0.16, velocity: 0.94 },
      { midi: 75, offsetSec: 4.44, durSec: 0.16, technique: 'pull', targetMidi: 73, velocity: 0.9 },
      { midi: 71, offsetSec: 4.6, durSec: 0.16, technique: 'pull', targetMidi: 68, velocity: 0.88 },
      { midi: 66, offsetSec: 4.76, durSec: 0.24, velocity: 0.88 },
      { midi: 71, offsetSec: 5.04, durSec: 1.35, technique: 'vibrato', velocity: 0.95 },
      { midi: 47, offsetSec: 5.04, durSec: 1.35, velocity: 0.72 },
    ],
  },

  malmsteen: {
    label: 'Arpejos Menor Harmônica & sweeps neoclássicos (estilo Far Beyond the Sun / Black Star)',
    notes: (() => {
      const out: LickNote[] = [];
      const seq = [
        // Am harmonic minor pedal + climb
        57, 64, 60, 64, 62, 64, 64, 68, 69, 72, 71, 69, 68, 64,
        // Diminished 7 sweep
        56, 59, 62, 68, 71, 74, 71, 68, 62, 59,
        // Dramatic harmonic minor resolution sweep
        57, 60, 64, 69, 72, 76, 80, 81,
      ];
      seq.forEach((m, i) => {
        const isLast = i === seq.length - 1;
        out.push({
          midi: m,
          offsetSec: i * 0.135,
          durSec: isLast ? 1.3 : 0.16,
          technique: isLast ? 'vibrato' : undefined,
          velocity: isLast ? 0.98 : 0.92,
        });
      });
      out.push(...pwr(45, (seq.length - 1) * 0.135, 1.3));
      return out;
    })(),
  },

  petrucci: {
    label: 'Riff Prog 7/8 cirúrgico + solo épico em Em (estilo Metropolis / Pull Me Under)',
    notes: (() => {
      const out: LickNote[] = [];
      const bar1 = [40, 47, 52, 40, 54, 55, 40, 59, 40, 57, 55, 54];
      const bar2 = [48, 55, 60, 48, 62, 64, 48, 67, 66, 64, 62, 59];
      [...bar1, ...bar2].forEach((m, i) => {
        const isPedal = m === 40 || m === 48;
        out.push({
          midi: m,
          offsetSec: i * 0.145,
          durSec: isPedal ? 0.14 : 0.2,
          technique: isPedal ? 'palm' : undefined,
          velocity: isPedal ? 0.94 : 0.9,
        });
      });
      const baseT = 24 * 0.145;
      // Soaring Petrucci lead finish
      [64, 66, 67, 71, 72, 74, 76].forEach((m, i) => {
        const last = i === 6;
        out.push({
          midi: m,
          offsetSec: baseT + i * 0.16,
          durSec: last ? 1.25 : 0.2,
          technique: last ? 'vibrato' : undefined,
          velocity: 0.95,
        });
      });
      out.push(...pwr(40, baseT + 6 * 0.16, 1.25));
      return out;
    })(),
  },

  govan: {
    label: 'Fraseado Fusion Dórico com cromatismo & bends (estilo Waves)',
    notes: [
      { midi: 50, offsetSec: 0, durSec: 0.34, velocity: 0.88 },
      { midi: 57, offsetSec: 0.32, durSec: 0.26, velocity: 0.86 },
      { midi: 60, offsetSec: 0.56, durSec: 0.22, technique: 'hammer', targetMidi: 62, velocity: 0.9 },
      { midi: 64, offsetSec: 0.8, durSec: 0.24, technique: 'slide', targetMidi: 67, velocity: 0.92 },
      // Chromatic jazz-fusion connector
      { midi: 69, offsetSec: 1.12, durSec: 0.14, velocity: 0.9 },
      { midi: 68, offsetSec: 1.26, durSec: 0.14, velocity: 0.88 },
      { midi: 67, offsetSec: 1.4, durSec: 0.14, velocity: 0.88 },
      { midi: 66, offsetSec: 1.54, durSec: 0.14, velocity: 0.88 },
      { midi: 65, offsetSec: 1.68, durSec: 0.14, velocity: 0.88 },
      { midi: 64, offsetSec: 1.84, durSec: 0.26, technique: 'bend', targetMidi: 66, velocity: 0.94 },
      // Wide expressive fusion leap
      { midi: 74, offsetSec: 2.22, durSec: 0.35, technique: 'vibrato', velocity: 0.95 },
      { midi: 71, offsetSec: 2.6, durSec: 0.22, technique: 'pull', targetMidi: 67, velocity: 0.9 },
      { midi: 69, offsetSec: 2.86, durSec: 0.24, velocity: 0.9 },
      { midi: 72, offsetSec: 3.14, durSec: 0.42, technique: 'bend', targetMidi: 74, velocity: 0.95 },
      { midi: 67, offsetSec: 3.64, durSec: 0.26, velocity: 0.88 },
      { midi: 62, offsetSec: 3.94, durSec: 0.32, velocity: 0.88 },
      ...chord([50, 57, 60, 64, 69], 4.38, 1.35, 0.03, 0.9),
    ],
  },

  henson: {
    label: 'Cascata híbrida Maj7/m9 + harmônicos modernos (estilo Playing God / G.O.A.T.)',
    notes: [
      { midi: 52, offsetSec: 0, durSec: 0.24, velocity: 0.9 },
      { midi: 64, offsetSec: 0.16, durSec: 0.22, technique: 'hammer', targetMidi: 67, velocity: 0.9 },
      { midi: 71, offsetSec: 0.32, durSec: 0.22, velocity: 0.92 },
      { midi: 76, offsetSec: 0.48, durSec: 0.26, velocity: 0.94 },
      { midi: 74, offsetSec: 0.72, durSec: 0.18, technique: 'pull', targetMidi: 71, velocity: 0.9 },
      { midi: 67, offsetSec: 0.92, durSec: 0.18, velocity: 0.88 },
      // Polyphia percussive slide & m9 jump
      { midi: 48, offsetSec: 1.18, durSec: 0.22, velocity: 0.9 },
      { midi: 60, offsetSec: 1.34, durSec: 0.18, velocity: 0.88 },
      { midi: 64, offsetSec: 1.5, durSec: 0.18, technique: 'hammer', targetMidi: 67, velocity: 0.9 },
      { midi: 71, offsetSec: 1.66, durSec: 0.22, velocity: 0.94 },
      { midi: 79, offsetSec: 1.88, durSec: 0.28, technique: 'slide', targetMidi: 76, velocity: 0.96 },
      { midi: 72, offsetSec: 2.22, durSec: 0.2, velocity: 0.9 },
      { midi: 69, offsetSec: 2.42, durSec: 0.2, velocity: 0.88 },
      { midi: 71, offsetSec: 2.66, durSec: 0.22, technique: 'hammer', targetMidi: 74, velocity: 0.92 },
      { midi: 76, offsetSec: 2.94, durSec: 0.28, velocity: 0.94 },
      { midi: 83, offsetSec: 3.26, durSec: 0.42, velocity: 0.92 },
      ...chord([45, 52, 55, 59, 64, 71], 3.84, 1.35, 0.025, 0.9),
    ],
  },

  hetfield: {
    label: 'Downpicking Thrash implacável em E (estilo Master of Puppets / Sandman)',
    notes: (() => {
      const out: LickNote[] = [];
      const seq: Array<[number, boolean]> = [
        [40, true], [40, true], [52, false], [40, true], [40, true], [50, false],
        [40, true], [40, true], [49, false], [48, false], [47, false],
        [40, true], [40, true], [43, false], [40, true], [40, true], [42, false],
        [41, false], [40, true], [40, true],
        [40, true], [40, true], [46, false], [45, false], [43, false], [42, false],
        [40, false],
      ];
      seq.forEach(([m, pm], i) => {
        const t = i * 0.14;
        const isLast = i === seq.length - 1;
        if (pm) {
          out.push({ midi: m, offsetSec: t, durSec: 0.13, technique: 'palm', velocity: 0.98 });
        } else {
          out.push(...pwr(m, t, isLast ? 1.2 : 0.19));
        }
      });
      return out;
    })(),
  },

  dimebag: {
    label: 'Riff Groove sincopado + bends furiosos em D (estilo Walk / Cowboys)',
    notes: [
      ...pwr(38, 0, 0.22, 'palm'), ...pwr(38, 0.24, 0.22, 'palm'),
      { midi: 50, offsetSec: 0.52, durSec: 0.34, technique: 'bend', targetMidi: 52, velocity: 0.98 },
      ...pwr(38, 0.94, 0.22, 'palm'), ...pwr(41, 1.2, 0.28), ...pwr(43, 1.52, 0.3),
      ...pwr(38, 1.9, 0.22, 'palm'), ...pwr(38, 2.14, 0.22, 'palm'),
      { midi: 53, offsetSec: 2.42, durSec: 0.34, technique: 'bend', targetMidi: 55, velocity: 0.98 },
      { midi: 50, offsetSec: 2.82, durSec: 0.2, velocity: 0.94 },
      { midi: 48, offsetSec: 3.04, durSec: 0.2, velocity: 0.92 },
      // Cowboys-inspired rapid blues-metal climb
      { midi: 50, offsetSec: 3.36, durSec: 0.16, velocity: 0.94 },
      { midi: 53, offsetSec: 3.52, durSec: 0.16, velocity: 0.94 },
      { midi: 55, offsetSec: 3.68, durSec: 0.16, velocity: 0.96 },
      { midi: 56, offsetSec: 3.84, durSec: 0.16, velocity: 0.96 },
      { midi: 57, offsetSec: 4.0, durSec: 0.16, velocity: 0.96 },
      { midi: 60, offsetSec: 4.16, durSec: 0.22, velocity: 0.96 },
      { midi: 62, offsetSec: 4.42, durSec: 0.45, technique: 'vibrato', velocity: 0.98 },
      ...pwr(38, 4.94, 1.2),
    ],
  },

  kikoloureiro: {
    label: 'Motivo melódico brasileiro/power metal + sweep (estilo Nova Era / Carry On)',
    notes: (() => {
      const out: LickNote[] = [];
      // Heroic Angra-inspired soaring melody + Brazilian syncopated bounce
      const melody = [
        { m: 64, d: 0.24 }, { m: 66, d: 0.16 }, { m: 67, d: 0.16 },
        { m: 71, d: 0.32 }, { m: 69, d: 0.18 }, { m: 67, d: 0.18 },
        { m: 66, d: 0.24 }, { m: 64, d: 0.24 }, { m: 62, d: 0.24 },
        { m: 64, d: 0.34 },
      ];
      let t = 0;
      melody.forEach((n, i) => {
        out.push({ midi: n.m, offsetSec: t, durSec: n.d * 1.1, velocity: 0.94 });
        if (i === 0 || i === 3 || i === 6) out.push(...pwr(40 + (i === 3 ? 3 : i === 6 ? 7 : 0), t, 0.55, 'palm'));
        t += n.d;
      });
      // Rapid Em neoclassical sweep run
      const sweep = [52, 55, 59, 64, 67, 71, 76, 79, 76, 71, 67, 64, 71, 76];
      sweep.forEach((m, i) => {
        const last = i === sweep.length - 1;
        out.push({
          midi: m,
          offsetSec: t + 0.12 + i * 0.11,
          durSec: last ? 1.25 : 0.15,
          technique: last ? 'vibrato' : undefined,
          velocity: 0.95,
        });
      });
      out.push(...pwr(40, t + 0.12 + (sweep.length - 1) * 0.11, 1.25));
      return out;
    })(),
  },

  asato: {
    label: 'Double-stops Neo-Soul / Gospel com slides suaves (estilo Don’t Dream It’s Over)',
    notes: [
      ...chord([48, 55, 59, 64, 67], 0, 0.9, 0.035, 0.85),
      { midi: 64, offsetSec: 0.65, durSec: 0.24, technique: 'hammer', targetMidi: 67, velocity: 0.86 },
      { midi: 69, offsetSec: 0.65, durSec: 0.24, velocity: 0.85 },
      { midi: 67, offsetSec: 0.94, durSec: 0.28, technique: 'slide', targetMidi: 71, velocity: 0.88 },
      { midi: 71, offsetSec: 0.94, durSec: 0.28, velocity: 0.85 },
      ...chord([45, 52, 57, 60, 64], 1.38, 0.9, 0.035, 0.85),
      { midi: 60, offsetSec: 2.02, durSec: 0.24, velocity: 0.86 },
      { midi: 64, offsetSec: 2.02, durSec: 0.24, velocity: 0.86 },
      { midi: 62, offsetSec: 2.3, durSec: 0.24, technique: 'hammer', targetMidi: 64, velocity: 0.88 },
      ...chord([41, 48, 53, 57, 64], 2.68, 0.95, 0.035, 0.85),
      { midi: 67, offsetSec: 3.36, durSec: 0.24, technique: 'pull', targetMidi: 64, velocity: 0.88 },
      { midi: 62, offsetSec: 3.64, durSec: 0.26, velocity: 0.86 },
      { midi: 64, offsetSec: 3.92, durSec: 0.42, technique: 'vibrato', velocity: 0.9 },
      ...chord([43, 50, 55, 59, 62, 69], 4.44, 0.85, 0.035, 0.86),
      ...chord([48, 55, 59, 64, 67, 72], 5.38, 1.45, 0.04, 0.9),
    ],
  },

  buckethead: {
    label: 'Melodia épica + stutter killswitch e shred frígio (estilo Soothsayer / Jordan)',
    notes: (() => {
      const out: LickNote[] = [];
      // Soothsayer-inspired emotional Phrygian/minor intro melody in Em
      const intro: Array<{ m: number; t: number; d: number; tech?: LickNote['technique']; tm?: number }> = [
        { m: 52, t: 0, d: 0.48, tech: 'vibrato' },
        { m: 59, t: 0.48, d: 0.46 },
        { m: 60, t: 0.94, d: 0.34, tech: 'hammer', tm: 62 },
        { m: 64, t: 1.28, d: 0.52, tech: 'bend', tm: 66 },
        { m: 62, t: 1.82, d: 0.28 },
        { m: 60, t: 2.1, d: 0.28 },
        { m: 59, t: 2.38, d: 0.56, tech: 'vibrato' },
      ];
      intro.forEach((n) => {
        out.push({ midi: n.m, offsetSec: n.t, durSec: n.d, technique: n.tech, targetMidi: n.tm, velocity: 0.92 });
      });
      // Jordan-style killswitch stutter bursts
      const stutters = [
        { m: 64, t: 3.0 },
        { m: 64, t: 3.1 },
        { m: 65, t: 3.22 },
        { m: 64, t: 3.34 },
        { m: 67, t: 3.46 },
        { m: 67, t: 3.56 },
        { m: 64, t: 3.68 },
        { m: 59, t: 3.82 },
      ];
      stutters.forEach((s) => {
        out.push({ midi: s.m, offsetSec: s.t, durSec: 0.09, technique: 'palm', velocity: 0.95 });
      });
      // Blazing rapid chromatic/Phrygian run up to high climax
      const run = [52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
      run.forEach((m, i) => {
        const last = i === run.length - 1;
        out.push({
          midi: m,
          offsetSec: 4.0 + i * 0.09,
          durSec: last ? 1.15 : 0.12,
          technique: last ? 'vibrato' : undefined,
          velocity: last ? 0.96 : 0.9,
        });
      });
      out.push(...pwr(40, 5.26, 1.25));
      return out;
    })(),
  },

  andreaskisser: {
    label: 'Riff thrash tribal sincopado + solo harmônico (estilo Refuse/Resist / Arise)',
    notes: (() => {
      const out: LickNote[] = [];
      // Tight chromatic thrash gallop in E
      const pattern: Array<{ m: number; d: number; tech?: LickNote['technique']; chord?: boolean }> = [
        { m: 40, d: 0.16, tech: 'palm' },
        { m: 40, d: 0.14, tech: 'palm' },
        { m: 40, d: 0.14, tech: 'palm' },
        { m: 41, d: 0.24, chord: true },
        { m: 40, d: 0.16, tech: 'palm' },
        { m: 40, d: 0.14, tech: 'palm' },
        { m: 43, d: 0.24, chord: true },
        { m: 42, d: 0.24, chord: true },
        // Tribal syncopated Brazilian groove accent
        { m: 40, d: 0.2, tech: 'palm' },
        { m: 40, d: 0.2, tech: 'palm' },
        { m: 46, d: 0.26, chord: true },
        { m: 45, d: 0.26, chord: true },
        { m: 40, d: 0.16, tech: 'palm' },
        { m: 40, d: 0.14, tech: 'palm' },
        { m: 41, d: 0.22, chord: true },
        { m: 40, d: 0.28, chord: true },
      ];
      let t = 0;
      pattern.forEach((p) => {
        if (p.chord) out.push(...pwr(p.m, t, p.d + 0.06, undefined, 0.96));
        else out.push({ midi: p.m, offsetSec: t, durSec: p.d, technique: p.tech, velocity: 0.94 });
        t += p.d;
      });
      // Screaming melodic-thrash solo climb
      const solo: Array<{ m: number; dt: number; d: number; tech?: LickNote['technique']; tm?: number }> = [
        { m: 64, dt: 0.1, d: 0.18 },
        { m: 67, dt: 0.16, d: 0.18, tech: 'hammer', tm: 69 },
        { m: 69, dt: 0.16, d: 0.2 },
        { m: 71, dt: 0.18, d: 0.34, tech: 'bend', tm: 72 },
        { m: 69, dt: 0.36, d: 0.18 },
        { m: 67, dt: 0.16, d: 0.18 },
        { m: 64, dt: 0.16, d: 0.22 },
        { m: 71, dt: 0.22, d: 0.42, tech: 'bend', tm: 74 },
        { m: 76, dt: 0.44, d: 1.15, tech: 'vibrato' },
      ];
      let st = t;
      solo.forEach((s) => {
        st += s.dt;
        out.push({ midi: s.m, offsetSec: st, durSec: s.d, technique: s.tech, targetMidi: s.tm, velocity: 0.95 });
      });
      out.push(...pwr(40, st, 1.15));
      return out;
    })(),
  },

  stephencarpenter: {
    label: 'Groove pesado + acordes shoegaze abertos (estilo My Own Summer / Be Quiet)',
    notes: [
      // Heavy drop-tuned syncopated riff stab
      ...pwr(38, 0, 0.22, 'palm', 0.96),
      ...pwr(38, 0.24, 0.22, 'palm', 0.92),
      ...pwr(41, 0.5, 0.36, undefined, 0.95),
      ...pwr(40, 0.88, 0.38, undefined, 0.94),
      ...pwr(38, 1.32, 0.2, 'palm', 0.94),
      ...pwr(38, 1.54, 0.2, 'palm', 0.92),
      ...pwr(43, 1.78, 0.42, undefined, 0.95),
      ...pwr(41, 2.22, 0.4, undefined, 0.92),
      // Wide shoegaze/post-metal ringing chords (Deftones contrast)
      ...chord([45, 52, 57, 62, 64], 2.74, 1.1, 0.03, 0.88),
      ...chord([43, 50, 55, 59, 64], 3.88, 1.05, 0.03, 0.86),
      ...chord([41, 48, 53, 57, 64], 4.98, 1.45, 0.035, 0.9),
    ],
  },

  paulgilbert: {
    label: 'Alternate picking & string skipping veloz (estilo Technical Difficulties)',
    notes: (() => {
      const out: LickNote[] = [];
      // Crisp 3-notes-per-string pedal sequence in A minor / E Phrygian
      const seq = [
        57, 59, 60, 59, 57, 60,
        59, 60, 62, 60, 59, 62,
        60, 62, 64, 62, 60, 64,
        62, 64, 65, 64, 62, 65,
      ];
      seq.forEach((m, i) => {
        out.push({
          midi: m,
          offsetSec: i * 0.1,
          durSec: 0.12,
          velocity: i % 6 === 0 ? 0.96 : 0.86,
        });
      });
      // Wide string-skipping arpeggio climb (Am -> G -> F -> E)
      const skip = [52, 60, 69, 50, 59, 67, 48, 57, 65, 52, 64, 71, 76];
      const baseT = seq.length * 0.1 + 0.14;
      skip.forEach((m, i) => {
        const last = i === skip.length - 1;
        out.push({
          midi: m,
          offsetSec: baseT + i * 0.15,
          durSec: last ? 1.15 : 0.2,
          technique: last ? 'vibrato' : undefined,
          velocity: last ? 0.96 : 0.92,
        });
      });
      out.push(...pwr(45, baseT + (skip.length - 1) * 0.15, 1.15));
      return out;
    })(),
  },

  santana: {
    label: 'Melodia Dórica latina com sustain vocal em Am (estilo Europa / Samba Pa Ti)',
    notes: [
      { midi: 57, offsetSec: 0, durSec: 0.72, technique: 'vibrato', velocity: 0.9 },
      { midi: 60, offsetSec: 0.72, durSec: 0.42, velocity: 0.88 },
      { midi: 62, offsetSec: 1.14, durSec: 0.56, technique: 'slide', targetMidi: 64, velocity: 0.92 },
      { midi: 64, offsetSec: 1.72, durSec: 0.78, technique: 'vibrato', velocity: 0.95 },
      { midi: 62, offsetSec: 2.52, durSec: 0.34, velocity: 0.86 },
      { midi: 60, offsetSec: 2.86, durSec: 0.38, technique: 'hammer', targetMidi: 62, velocity: 0.88 },
      { midi: 66, offsetSec: 3.26, durSec: 0.74, technique: 'bend', targetMidi: 67, velocity: 0.94 }, // Dorian 6th!
      { midi: 64, offsetSec: 4.02, durSec: 0.42, velocity: 0.9 },
      { midi: 62, offsetSec: 4.44, durSec: 0.38, velocity: 0.88 },
      { midi: 60, offsetSec: 4.82, durSec: 0.42, technique: 'slide', targetMidi: 62, velocity: 0.9 },
      { midi: 69, offsetSec: 5.28, durSec: 1.38, technique: 'vibrato', velocity: 0.96 },
      ...chord([45, 52, 55, 60, 66], 5.28, 1.38, 0.028, 0.78),
    ],
  },

  johnmayer: {
    label: 'Blues soul & double-stops em C#m (estilo Slow Dancing / Gravity)',
    notes: [
      // Velvety Mayer thumb-over C#m chord + sliding lead
      ...chord([49, 56, 61, 64], 0, 0.75, 0.028, 0.86),
      { midi: 61, offsetSec: 0.56, durSec: 0.38, technique: 'slide', targetMidi: 64, velocity: 0.9 },
      { midi: 66, offsetSec: 0.96, durSec: 0.54, technique: 'bend', targetMidi: 68, velocity: 0.94 },
      { midi: 64, offsetSec: 1.54, durSec: 0.42, technique: 'vibrato', velocity: 0.9 },
      // A major7 velvety fill
      ...chord([45, 52, 56, 61], 2.02, 0.78, 0.03, 0.84),
      { midi: 68, offsetSec: 2.58, durSec: 0.32, technique: 'pull', targetMidi: 64, velocity: 0.88 },
      { midi: 61, offsetSec: 2.92, durSec: 0.34, velocity: 0.86 },
      { midi: 64, offsetSec: 3.28, durSec: 0.36, technique: 'hammer', targetMidi: 66, velocity: 0.9 },
      // E major silky double-stops
      ...chord([40, 47, 52, 56], 3.74, 0.72, 0.028, 0.86),
      { midi: 64, offsetSec: 4.3, durSec: 0.34, velocity: 0.88 },
      { midi: 68, offsetSec: 4.3, durSec: 0.34, velocity: 0.86 },
      { midi: 66, offsetSec: 4.66, durSec: 0.4, technique: 'slide', targetMidi: 68, velocity: 0.9 },
      { midi: 71, offsetSec: 4.66, durSec: 0.4, velocity: 0.85 },
      { midi: 73, offsetSec: 5.14, durSec: 1.28, technique: 'vibrato', velocity: 0.95 },
      ...chord([49, 56, 61, 64, 68], 5.14, 1.28, 0.03, 0.82),
    ],
  },

  allanholdsworth: {
    label: 'Legato fluido em intervalos abertos & acordes simétricos (estilo Metal Fatigue)',
    notes: (() => {
      const out: LickNote[] = [];
      // Wide-interval synth-like fusion chordal intro (Emaj7#11 / F#m11 color)
      out.push(...chord([47, 54, 61, 64, 69], 0, 0.95, 0.032, 0.82));
      // Smooth wide-interval legato cascade (4ths, 2nds, tritones — Holdsworth hallmark)
      const cascade = [
        57, 59, 63, 66, 64, 68, 71, 70, 73, 76, 75, 78,
        74, 71, 68, 66, 63, 61, 59, 63, 66, 70, 73, 75,
      ];
      cascade.forEach((m, i) => {
        out.push({
          midi: m,
          offsetSec: 0.88 + i * 0.145,
          durSec: 0.24,
          technique: i % 3 === 0 ? 'hammer' : 'pull',
          velocity: 0.86 + (i % 4 === 0 ? 0.06 : 0),
        });
      });
      const endT = 0.88 + cascade.length * 0.145 + 0.1;
      out.push({ midi: 73, offsetSec: endT, durSec: 0.36, technique: 'slide', targetMidi: 75, velocity: 0.9 });
      out.push({ midi: 76, offsetSec: endT + 0.38, durSec: 1.45, technique: 'vibrato', velocity: 0.94 });
      out.push(...chord([44, 51, 56, 63, 66, 71], endT + 0.38, 1.45, 0.038, 0.82));
      return out;
    })(),
  },
};

const LICK_ARRANGEMENT: Record<string, { shiftB: number; style: 'lead' | 'riff' | 'groove'; leadOctave?: boolean }> = {
  hendrix: { shiftB: 5, style: 'lead' },
  page: { shiftB: 5, style: 'riff' },
  gilmour: { shiftB: 0, style: 'lead', leadOctave: true },
  clapton: { shiftB: 5, style: 'lead' },
  bbking: { shiftB: 5, style: 'lead' },
  srv: { shiftB: 5, style: 'groove' },
  angus: { shiftB: 5, style: 'riff' },
  iommi: { shiftB: 3, style: 'riff' },
  brianmay: { shiftB: 7, style: 'lead' },
  slash: { shiftB: 0, style: 'lead', leadOctave: true },
  evh: { shiftB: 2, style: 'lead' },
  cobain: { shiftB: 5, style: 'riff' },
  frusciante: { shiftB: 5, style: 'groove' },
  knopfler: { shiftB: 5, style: 'lead' },
  vai: { shiftB: 5, style: 'lead', leadOctave: true },
  satriani: { shiftB: 5, style: 'lead' },
  malmsteen: { shiftB: 5, style: 'lead' },
  petrucci: { shiftB: 5, style: 'riff' },
  govan: { shiftB: 5, style: 'groove' },
  henson: { shiftB: 5, style: 'groove' },
  hetfield: { shiftB: 3, style: 'riff' },
  dimebag: { shiftB: 5, style: 'riff' },
  kikoloureiro: { shiftB: 5, style: 'lead' },
  asato: { shiftB: 5, style: 'groove' },
  buckethead: { shiftB: 5, style: 'lead' },
  andreaskisser: { shiftB: 3, style: 'riff' },
  stephencarpenter: { shiftB: 5, style: 'riff' },
  paulgilbert: { shiftB: 5, style: 'lead' },
  santana: { shiftB: 5, style: 'lead' },
  johnmayer: { shiftB: 5, style: 'groove' },
  allanholdsworth: { shiftB: 2, style: 'lead' },
};

function clampMidi(m: number): number {
  return Math.max(36, Math.min(86, m));
}

function buildLongSignatureLick(id: string, def: ExtendedLickDef): ExtendedLickDef {
  const sorted = [...def.notes].sort((a, b) => a.offsetSec - b.offsetSec);
  const baseEnd = Math.max(...sorted.map((n) => n.offsetSec + n.durSec));

  // Target total duration cleanly inside 9.0–13.0 seconds
  if (baseEnd >= 9.0 && baseEnd <= 13.5) {
    return { label: def.label, notes: sorted };
  }

  const arr = LICK_ARRANGEMENT[id] ?? { shiftB: 5, style: 'riff' };
  const result: LickNote[] = sorted.map((n) => ({ ...n }));

  const MAX_TOTAL = 13.5;
  const MAX_B_END = 11.9;

  // Musical gap before Section B (so phrasing breathes naturally)
  const bStart = Math.round((baseEnd + 0.14) * 1000) / 1000;

  if (bStart < MAX_B_END - 0.4) {
    // Pick a rich opening/climax slice from the signature lick that fits cleanly inside the budget
    const bBudget = MAX_B_END - bStart;
    const rawSlice = sorted.filter((n) => n.offsetSec < bBudget - 0.35);
    const bNotes = rawSlice.length > 0 ? rawSlice : sorted.slice(0, 3);

    bNotes.forEach((n) => {
      const start = Math.round((bStart + n.offsetSec) * 1000) / 1000;
      if (start >= MAX_B_END - 0.18) return;
      const clampedDur = Math.round(Math.min(n.durSec, MAX_B_END - start) * 1000) / 1000;
      if (clampedDur < 0.12) return;

      const isBass = n.midi < 52;
      let nextMidi = n.midi;
      if (arr.leadOctave && !isBass && n.midi <= 72) {
        nextMidi = n.midi + 12;
      } else if (arr.shiftB !== 0) {
        // Shift riff/bass up musically (e.g. IV or bIII) while keeping upper lead notes in range
        nextMidi = n.midi + (n.midi > 74 ? arr.shiftB - 12 : arr.shiftB);
      }
      const nextTarget =
        n.targetMidi !== undefined
          ? clampMidi(n.targetMidi + (nextMidi - n.midi))
          : undefined;

      result.push({
        midi: clampMidi(nextMidi),
        offsetSec: start,
        durSec: clampedDur,
        technique: n.technique,
        targetMidi: nextTarget,
        velocity: Math.min(1, (n.velocity ?? 0.9) * (arr.style === 'lead' ? 1.04 : 0.98)),
      });
    });
  }

  // Compute tonic anchor from the opening note of the lick for a clean musical outro resolution
  const bEnd = Math.max(...result.map((n) => n.offsetSec + n.durSec));
  const tonicBass = sorted.find((n) => n.midi <= 55)?.midi ?? sorted[0].midi;
  const tonicLead = sorted[sorted.length - 1]?.midi ?? tonicBass + 12;
  const outroT = Math.round((bEnd + 0.16) * 1000) / 1000;

  if (outroT < MAX_TOTAL - 0.6) {
    // Add a punchy final cadence chord/vibrato so the lick finishes cleanly within 8.5–13.5s
    const outroDur = Math.round(Math.max(0.9, Math.min(2.2, MAX_TOTAL - outroT - 0.08)) * 1000) / 1000;
    const resolutionPitches =
      arr.style === 'lead'
        ? [clampMidi(tonicBass), clampMidi(tonicBass + 7), clampMidi(tonicLead)]
        : [clampMidi(tonicBass), clampMidi(tonicBass + 7), clampMidi(tonicBass + 12)];

    resolutionPitches.forEach((m, idx) => {
      result.push({
        midi: m,
        offsetSec: Math.round((outroT + idx * 0.024) * 1000) / 1000,
        durSec: outroDur,
        technique: idx === resolutionPitches.length - 1 ? 'vibrato' : undefined,
        velocity: idx === 0 ? 0.95 : 0.88,
      });
    });
  }

  return {
    label: def.label,
    notes: result.sort((a, b) => a.offsetSec - b.offsetSec),
  };
}

export const EXTENDED_GUITARIST_LICKS: Record<string, ExtendedLickDef> = Object.fromEntries(
  Object.entries(BASE_GUITARIST_LICKS).map(([id, def]) => [id, buildLongSignatureLick(id, def)])
);
