import { AmpRigSettings } from '../types/studio';
import { GenreFamily, GenreSampleNote } from './genreLogics';

export interface GenreSampleResult {
  notes: GenreSampleNote[];
  rigOverride?: Partial<AmpRigSettings>;
}

/** Musical helper builders producing authentic multi-bar guitar riffs (4–7 seconds) */
const pwr = (root: number, t: number, dur: number, tech?: GenreSampleNote['technique']): GenreSampleNote[] => [
  { midi: root, offsetSec: t, durSec: dur, technique: tech },
  { midi: root + 7, offsetSec: t + 0.006, durSec: dur, technique: tech },
  { midi: root + 12, offsetSec: t + 0.012, durSec: dur, technique: tech },
];

const triad = (midis: number[], t: number, dur: number, strum = 0.018): GenreSampleNote[] =>
  midis.map((m, i) => ({ midi: m, offsetSec: t + i * strum, durSec: dur }));

const arp = (midis: number[], start: number, step: number, dur: number): GenreSampleNote[] =>
  midis.map((m, i) => ({ midi: m, offsetSec: start + i * step, durSec: dur }));

function shiftNotes(notes: GenreSampleNote[], semitones: number, timeScale = 1): GenreSampleNote[] {
  return notes.map((n) => ({
    ...n,
    midi: Math.max(30, Math.min(84, n.midi + semitones)),
    offsetSec: Math.round(n.offsetSec * timeScale * 1000) / 1000,
    durSec: Math.round(n.durSec * timeScale * 1000) / 1000,
  }));
}

/** Exact handcrafted multi-bar sample riffs keyed by genre slug (4–7s each) */
type PatternKey =
  | 'classical'
  | 'blues'
  | 'gospel'
  | 'country'
  | 'folk'
  | 'rnb'
  | 'rocknroll'
  | 'rockabilly'
  | 'surf'
  | 'british'
  | 'garage'
  | 'poprock'
  | 'bluesrock'
  | 'folkrock12'
  | 'psych'
  | 'baroque'
  | 'classicrock'
  | 'artrock'
  | 'spacerock'
  | 'fusion'
  | 'protopunk'
  | 'countryrock'
  | 'funkrock'
  | 'prog78'
  | 'softrock'
  | 'glamrock'
  | 'pubrock'
  | 'powerpop'
  | 'synthpop'
  | 'hardrock'
  | 'southern'
  | 'arena'
  | 'heartland'
  | 'glammetal'
  | 'punk'
  | 'streetpunk'
  | 'hardcore'
  | 'poppunk'
  | 'skatepunk'
  | 'celticpunk'
  | 'crust'
  | 'crossover'
  | 'emo'
  | 'posthardcore'
  | 'skapunk'
  | 'riotgrrrl'
  | 'screamo'
  | 'psychobilly'
  | 'heavymetal'
  | 'nwobhm'
  | 'doom'
  | 'speed'
  | 'thrash'
  | 'black'
  | 'death'
  | 'powermetal'
  | 'grind'
  | 'sludge'
  | 'groove'
  | 'gothicmetal'
  | 'folkmetal'
  | 'melodeath'
  | 'deathcore'
  | 'neoclassical'
  | 'funkmetal'
  | 'progmetal'
  | 'altmetal'
  | 'raprock'
  | 'industrial'
  | 'metalcore'
  | 'symphonic'
  | 'numetal'
  | 'ndh'
  | 'postmetal'
  | 'djent'
  | 'newwave'
  | 'postpunk'
  | 'gothrock'
  | 'dancepunk'
  | 'jangle'
  | 'altrock'
  | 'indie'
  | 'grunge'
  | 'madchester'
  | 'stoner'
  | 'britpop'
  | 'postgrunge'
  | 'ppr'
  | 'indrock'
  | 'nowave'
  | 'neopsych'
  | 'noise'
  | 'shoegaze'
  | 'mathrock'
  | 'slowcore'
  | 'postrock'
  | 'anatolian'
  | 'tropicalia'
  | 'krautrock'
  | 'latinrock'
  | 'brock'
  | 'jrock'
  | 'manguebeat';

const PATTERNS: Record<PatternKey, () => GenreSampleNote[]> = {
  // Baroque Bach-style harmonic minor counterpoint & pedal arpeggio
  classical: () => [
    ...arp([57, 64, 69, 64, 60, 64, 69, 64], 0, 0.22, 0.42),
    ...arp([56, 62, 68, 62, 59, 62, 68, 62], 1.76, 0.22, 0.42),
    ...arp([57, 60, 64, 69, 72, 69, 64, 60], 3.52, 0.22, 0.45),
    { midi: 57, offsetSec: 5.28, durSec: 1.2 },
    { midi: 64, offsetSec: 5.3, durSec: 1.2 },
    { midi: 69, offsetSec: 5.32, durSec: 1.2 },
  ],
  // 12-bar slow delta blues shuffle with turnaround bend
  blues: () => [
    ...triad([45, 52], 0, 0.34), { midi: 54, offsetSec: 0.34, durSec: 0.2 },
    ...triad([45, 52], 0.56, 0.34), { midi: 55, offsetSec: 0.9, durSec: 0.2 },
    ...triad([45, 52], 1.12, 0.3), { midi: 57, offsetSec: 1.46, durSec: 0.34 },
    { midi: 60, offsetSec: 1.84, durSec: 0.45, technique: 'bend' },
    { midi: 57, offsetSec: 2.34, durSec: 0.3 },
    ...triad([50, 57], 2.7, 0.34), { midi: 59, offsetSec: 3.04, durSec: 0.2 },
    ...triad([50, 57], 3.26, 0.34), { midi: 60, offsetSec: 3.6, durSec: 0.2 },
    ...triad([52, 59], 3.84, 0.38), { midi: 62, offsetSec: 4.24, durSec: 0.32, technique: 'bend' },
    { midi: 57, offsetSec: 4.62, durSec: 0.32 },
    { midi: 52, offsetSec: 4.96, durSec: 0.85, technique: 'vibrato' },
    { midi: 45, offsetSec: 4.96, durSec: 0.85 },
  ],
  // Gospel extended 7/9/13 chords with chromatic passing
  gospel: () => [
    ...triad([48, 55, 59, 62, 64], 0, 0.9, 0.03),
    ...triad([50, 57, 60, 64, 65], 0.95, 0.75, 0.03),
    ...triad([51, 57, 61, 63, 66], 1.75, 0.5, 0.02),
    ...triad([52, 59, 62, 66, 67], 2.3, 0.9, 0.03),
    ...triad([45, 52, 55, 59, 64], 3.25, 0.75, 0.025),
    ...triad([50, 56, 60, 62, 67], 4.05, 0.75, 0.025),
    ...triad([48, 55, 59, 62, 69], 4.85, 1.3, 0.04),
  ],
  // Chicken picking country bounce in G with double-stops
  country: () => [
    { midi: 43, offsetSec: 0, durSec: 0.16 },
    { midi: 55, offsetSec: 0.2, durSec: 0.14 },
    { midi: 59, offsetSec: 0.2, durSec: 0.14 },
    { midi: 57, offsetSec: 0.4, durSec: 0.16, technique: 'hammer' },
    { midi: 62, offsetSec: 0.58, durSec: 0.18 },
    { midi: 43, offsetSec: 0.8, durSec: 0.16 },
    { midi: 60, offsetSec: 1.0, durSec: 0.16 },
    { midi: 64, offsetSec: 1.0, durSec: 0.16 },
    { midi: 59, offsetSec: 1.2, durSec: 0.16 },
    { midi: 62, offsetSec: 1.2, durSec: 0.16 },
    { midi: 55, offsetSec: 1.44, durSec: 0.24 },
    { midi: 48, offsetSec: 1.72, durSec: 0.18 },
    { midi: 60, offsetSec: 1.92, durSec: 0.16 },
    { midi: 64, offsetSec: 2.12, durSec: 0.18, technique: 'bend' },
    { midi: 67, offsetSec: 2.34, durSec: 0.2 },
    { midi: 50, offsetSec: 2.6, durSec: 0.18 },
    { midi: 62, offsetSec: 2.8, durSec: 0.16 },
    { midi: 66, offsetSec: 3.0, durSec: 0.18 },
    { midi: 69, offsetSec: 3.2, durSec: 0.22 },
    ...triad([43, 50, 55, 59, 62, 67], 3.55, 1.3, 0.025),
  ],
  // Warm open-string folk Travis picking
  folk: () => [
    ...arp([48, 55, 64, 52, 60, 55, 64, 52], 0, 0.26, 0.72),
    ...arp([43, 55, 62, 50, 59, 55, 62, 50], 2.08, 0.26, 0.72),
    ...arp([45, 57, 64, 52, 60, 57, 64, 52], 4.16, 0.26, 0.72),
    ...triad([48, 52, 55, 60, 64], 6.24, 1.1, 0.04),
  ],
  // R&B groove with dominant 7th stabs & blues licks
  rnb: () => [
    ...triad([45, 52, 55, 61], 0, 0.22),
    ...triad([45, 52, 55, 61], 0.42, 0.18),
    { midi: 64, offsetSec: 0.7, durSec: 0.24 },
    { midi: 62, offsetSec: 0.96, durSec: 0.18 },
    { midi: 60, offsetSec: 1.16, durSec: 0.24, technique: 'bend' },
    { midi: 57, offsetSec: 1.44, durSec: 0.32 },
    ...triad([50, 57, 60, 66], 1.88, 0.26),
    ...triad([50, 57, 60, 66], 2.28, 0.18),
    { midi: 69, offsetSec: 2.58, durSec: 0.32, technique: 'vibrato' },
    ...triad([52, 59, 62, 68], 3.05, 0.35),
    { midi: 67, offsetSec: 3.48, durSec: 0.22 },
    { midi: 64, offsetSec: 3.74, durSec: 0.22 },
    ...triad([45, 52, 55, 61, 64], 4.1, 1.1, 0.03),
  ],
  // Chuck Berry double-stop rock and roll in A
  rocknroll: () => [
    { midi: 60, offsetSec: 0, durSec: 0.18, technique: 'slide' },
    { midi: 64, offsetSec: 0, durSec: 0.18 },
    { midi: 61, offsetSec: 0.2, durSec: 0.18 },
    { midi: 64, offsetSec: 0.2, durSec: 0.18 },
    { midi: 64, offsetSec: 0.4, durSec: 0.2 },
    { midi: 69, offsetSec: 0.4, durSec: 0.2 },
    { midi: 64, offsetSec: 0.64, durSec: 0.2 },
    { midi: 69, offsetSec: 0.64, durSec: 0.2 },
    { midi: 64, offsetSec: 0.88, durSec: 0.22 },
    { midi: 67, offsetSec: 0.88, durSec: 0.22 },
    { midi: 64, offsetSec: 1.14, durSec: 0.2 },
    { midi: 69, offsetSec: 1.14, durSec: 0.2 },
    ...triad([45, 52], 1.44, 0.22), ...triad([45, 54], 1.68, 0.22),
    ...triad([45, 52], 1.92, 0.22), ...triad([45, 54], 2.16, 0.22),
    ...triad([50, 57], 2.4, 0.22), ...triad([50, 59], 2.64, 0.22),
    ...triad([50, 57], 2.88, 0.22), ...triad([50, 59], 3.12, 0.22),
    ...triad([52, 59], 3.36, 0.26), ...triad([52, 61], 3.66, 0.26),
    ...triad([45, 52, 57, 61, 64], 4.02, 1.1, 0.02),
  ],
  // Rockabilly fast walking bass + bright 6th chord slapback
  rockabilly: () => [
    { midi: 40, offsetSec: 0, durSec: 0.16 },
    { midi: 44, offsetSec: 0.18, durSec: 0.16 },
    { midi: 47, offsetSec: 0.36, durSec: 0.16 },
    { midi: 49, offsetSec: 0.54, durSec: 0.16 },
    ...triad([56, 61, 64, 68], 0.72, 0.22),
    { midi: 45, offsetSec: 1.02, durSec: 0.16 },
    { midi: 49, offsetSec: 1.2, durSec: 0.16 },
    { midi: 52, offsetSec: 1.38, durSec: 0.16 },
    { midi: 54, offsetSec: 1.56, durSec: 0.16 },
    ...triad([57, 61, 66, 69], 1.74, 0.22),
    { midi: 47, offsetSec: 2.04, durSec: 0.16 },
    { midi: 51, offsetSec: 2.22, durSec: 0.16 },
    { midi: 54, offsetSec: 2.4, durSec: 0.16 },
    { midi: 56, offsetSec: 2.58, durSec: 0.16 },
    { midi: 52, offsetSec: 2.82, durSec: 0.22, technique: 'slide' },
    { midi: 56, offsetSec: 3.04, durSec: 0.22 },
    { midi: 59, offsetSec: 3.26, durSec: 0.22 },
    ...triad([40, 47, 52, 56, 61, 64], 3.55, 1.2, 0.025),
  ],
  // Surf Rock rapid tremolo picking in E Phrygian Dominant
  surf: () => {
    const line: GenreSampleNote[] = [];
    const seq = [40, 40, 40, 40, 41, 41, 41, 41, 44, 44, 44, 44, 45, 45, 44, 44, 41, 41, 40, 40, 40, 40, 47, 45, 44, 41, 40];
    seq.forEach((m, i) => {
      line.push({ midi: m, offsetSec: i * 0.13, durSec: 0.15 });
    });
    line.push({ midi: 40, offsetSec: seq.length * 0.13, durSec: 1.1 });
    line.push({ midi: 52, offsetSec: seq.length * 0.13 + 0.02, durSec: 1.1 });
    return line;
  },
  // Beat / British Invasion jangly chords + melodic bass line
  british: () => [
    ...triad([43, 50, 55, 59, 62], 0, 0.45),
    ...triad([43, 50, 55, 59, 62], 0.48, 0.35),
    ...triad([40, 47, 52, 55, 59], 0.96, 0.45),
    ...triad([40, 47, 52, 55, 59], 1.44, 0.35),
    ...triad([48, 52, 55, 60, 64], 1.92, 0.45),
    { midi: 62, offsetSec: 2.4, durSec: 0.22 },
    { midi: 60, offsetSec: 2.64, durSec: 0.22 },
    ...triad([50, 57, 62, 66], 2.88, 0.45),
    { midi: 67, offsetSec: 3.38, durSec: 0.25 },
    { midi: 66, offsetSec: 3.64, durSec: 0.25 },
    ...triad([43, 50, 55, 59, 62, 67], 3.96, 1.2, 0.03),
  ],
  // Raw fuzzy garage rock 3-chord stomp
  garage: () => [
    ...pwr(40, 0, 0.26), ...pwr(40, 0.28, 0.18), ...pwr(43, 0.5, 0.22), ...pwr(45, 0.76, 0.36),
    ...pwr(40, 1.24, 0.26), ...pwr(40, 1.52, 0.18), ...pwr(43, 1.74, 0.22), ...pwr(45, 2.0, 0.36),
    ...pwr(47, 2.48, 0.26), ...pwr(45, 2.78, 0.26), ...pwr(43, 3.08, 0.26),
    ...pwr(40, 3.38, 0.22), ...pwr(40, 3.62, 0.22),
    ...pwr(40, 3.9, 0.95),
  ],
  // Pop Rock anthem I - V - vi - IV
  poprock: () => [
    ...triad([48, 55, 60, 64], 0, 0.55), ...triad([48, 55, 60, 64], 0.62, 0.42),
    ...triad([43, 50, 55, 59], 1.15, 0.55), ...triad([43, 50, 55, 59], 1.77, 0.42),
    ...triad([45, 52, 57, 60], 2.3, 0.55), ...triad([45, 52, 57, 60], 2.92, 0.42),
    ...triad([41, 48, 53, 57], 3.45, 0.65),
    ...triad([48, 55, 60, 64, 67], 4.2, 1.2, 0.03),
  ],
  // Stevie-style Blues Rock driving lick + soulful bends
  bluesrock: () => [
    { midi: 40, offsetSec: 0, durSec: 0.28 },
    { midi: 52, offsetSec: 0.22, durSec: 0.2 },
    { midi: 55, offsetSec: 0.42, durSec: 0.22, technique: 'bend' },
    { midi: 57, offsetSec: 0.68, durSec: 0.2 },
    { midi: 58, offsetSec: 0.88, durSec: 0.16, technique: 'slide' },
    { midi: 57, offsetSec: 1.06, durSec: 0.18 },
    { midi: 55, offsetSec: 1.26, durSec: 0.22 },
    { midi: 52, offsetSec: 1.5, durSec: 0.35, technique: 'vibrato' },
    ...pwr(45, 1.98, 0.38),
    { midi: 60, offsetSec: 2.38, durSec: 0.38, technique: 'bend' },
    { midi: 62, offsetSec: 2.8, durSec: 0.3 },
    { midi: 64, offsetSec: 3.12, durSec: 0.45, technique: 'vibrato' },
    { midi: 59, offsetSec: 3.62, durSec: 0.24 },
    { midi: 55, offsetSec: 3.88, durSec: 0.24 },
    ...triad([40, 47, 52, 55, 59], 4.2, 1.15, 0.025),
  ],
  // Folk Rock shimmering 12-string arpeggio
  folkrock12: () => [
    ...arp([50, 57, 62, 66, 62, 57, 64, 62], 0, 0.22, 0.8),
    ...arp([48, 55, 60, 64, 60, 55, 62, 60], 1.76, 0.22, 0.8),
    ...arp([43, 50, 55, 59, 62, 59, 55, 50], 3.52, 0.22, 0.8),
    ...triad([50, 57, 62, 66, 69], 5.28, 1.3, 0.04),
  ],
  // Psychedelic Rock Mixolydian hypnotic drone & bending solo
  psych: () => [
    { midi: 45, offsetSec: 0, durSec: 1.5 },
    { midi: 57, offsetSec: 0.22, durSec: 0.45 },
    { midi: 60, offsetSec: 0.65, durSec: 0.5, technique: 'bend' },
    { midi: 62, offsetSec: 1.18, durSec: 0.42 },
    { midi: 64, offsetSec: 1.62, durSec: 0.6, technique: 'vibrato' },
    { midi: 43, offsetSec: 2.0, durSec: 1.5 },
    { midi: 62, offsetSec: 2.28, durSec: 0.35, technique: 'slide' },
    { midi: 60, offsetSec: 2.66, durSec: 0.35 },
    { midi: 59, offsetSec: 3.04, durSec: 0.45 },
    { midi: 41, offsetSec: 3.6, durSec: 1.2 },
    { midi: 57, offsetSec: 3.9, durSec: 0.45 },
    { midi: 60, offsetSec: 4.38, durSec: 0.55, technique: 'bend' },
    { midi: 64, offsetSec: 5.0, durSec: 1.3, technique: 'vibrato' },
  ],
  // Baroque Pop ascending inversion cadence
  baroque: () => [
    ...triad([48, 52, 55, 60], 0, 0.55),
    ...triad([47, 50, 55, 59], 0.6, 0.55),
    ...triad([45, 52, 57, 60], 1.2, 0.55),
    ...triad([43, 50, 55, 59], 1.8, 0.55),
    ...triad([41, 48, 53, 57], 2.4, 0.55),
    ...triad([40, 48, 52, 55], 3.0, 0.55),
    ...triad([41, 45, 50, 53], 3.6, 0.55),
    ...triad([43, 50, 55, 59, 62], 4.2, 0.65),
    ...triad([48, 55, 60, 64, 67], 4.92, 1.25, 0.04),
  ],
  // Classic Rock iconic pentatonic power riff (Zep/Cream/Who feel)
  classicrock: () => [
    ...pwr(45, 0, 0.32),
    { midi: 57, offsetSec: 0.34, durSec: 0.2 },
    { midi: 60, offsetSec: 0.56, durSec: 0.24 },
    { midi: 62, offsetSec: 0.82, durSec: 0.36, technique: 'bend' },
    ...pwr(43, 1.28, 0.32),
    ...pwr(45, 1.66, 0.45),
    { midi: 64, offsetSec: 2.18, durSec: 0.24 },
    { midi: 62, offsetSec: 2.44, durSec: 0.22 },
    { midi: 60, offsetSec: 2.68, durSec: 0.26, technique: 'bend' },
    { midi: 57, offsetSec: 2.98, durSec: 0.36, technique: 'vibrato' },
    ...pwr(41, 3.44, 0.42),
    ...pwr(43, 3.9, 0.42),
    ...pwr(45, 4.38, 1.15),
  ],
  // Art Rock unexpected maj7/#11 modulation
  artrock: () => [
    ...triad([48, 55, 59, 64], 0, 0.65, 0.03),
    ...triad([49, 56, 60, 65], 0.72, 0.65, 0.03),
    ...triad([45, 52, 57, 63], 1.44, 0.65, 0.03),
    { midi: 66, offsetSec: 2.15, durSec: 0.35 },
    { midi: 64, offsetSec: 2.52, durSec: 0.3 },
    ...triad([47, 54, 59, 66], 2.88, 0.7, 0.03),
    ...triad([40, 47, 55, 62], 3.68, 0.75, 0.03),
    ...triad([48, 55, 59, 66, 71], 4.55, 1.3, 0.04),
  ],
  // Space Rock slow floating Gilmour-like sustain
  spacerock: () => [
    ...triad([40, 47, 52, 55], 0, 1.5, 0.06),
    { midi: 67, offsetSec: 0.8, durSec: 0.9, technique: 'bend' },
    { midi: 69, offsetSec: 1.72, durSec: 0.95, technique: 'vibrato' },
    ...triad([48, 55, 60, 64], 2.4, 1.5, 0.06),
    { midi: 71, offsetSec: 3.1, durSec: 0.85 },
    { midi: 69, offsetSec: 3.98, durSec: 0.7 },
    ...triad([45, 52, 57, 60, 64], 4.55, 1.7, 0.06),
  ],
  // Jazz Rock / Fusion Dorian + Lydian chromatic line
  fusion: () => [
    ...triad([50, 57, 60, 64, 69], 0, 0.45, 0.02),
    { midi: 62, offsetSec: 0.5, durSec: 0.16 },
    { midi: 64, offsetSec: 0.67, durSec: 0.16 },
    { midi: 65, offsetSec: 0.84, durSec: 0.16 },
    { midi: 67, offsetSec: 1.01, durSec: 0.16 },
    { midi: 69, offsetSec: 1.18, durSec: 0.16 },
    { midi: 71, offsetSec: 1.35, durSec: 0.18 },
    { midi: 72, offsetSec: 1.54, durSec: 0.22 },
    { midi: 74, offsetSec: 1.78, durSec: 0.35, technique: 'vibrato' },
    ...triad([43, 50, 53, 59, 64], 2.24, 0.5, 0.02),
    { midi: 71, offsetSec: 2.8, durSec: 0.17 },
    { midi: 68, offsetSec: 2.98, durSec: 0.17 },
    { midi: 65, offsetSec: 3.16, durSec: 0.17 },
    { midi: 64, offsetSec: 3.34, durSec: 0.22, technique: 'bend' },
    ...triad([48, 55, 59, 62, 66], 3.7, 1.25, 0.03),
  ],
  // Proto-Punk raw hypnotic Stooges riff
  protopunk: () => [
    ...pwr(40, 0, 0.24), ...pwr(40, 0.26, 0.24), ...pwr(42, 0.52, 0.24),
    ...pwr(43, 0.78, 0.45), ...pwr(40, 1.26, 0.24), ...pwr(40, 1.52, 0.24),
    ...pwr(42, 1.78, 0.24), ...pwr(43, 2.04, 0.45), ...pwr(45, 2.54, 0.32),
    ...pwr(43, 2.9, 0.32), ...pwr(40, 3.26, 0.95),
  ],
  // Country Rock Eagles-style open twang progression
  countryrock: () => [
    ...triad([43, 50, 55, 59, 62], 0, 0.52),
    { midi: 64, offsetSec: 0.54, durSec: 0.22 },
    { midi: 62, offsetSec: 0.78, durSec: 0.22 },
    ...triad([50, 57, 62, 66], 1.04, 0.52),
    { midi: 69, offsetSec: 1.58, durSec: 0.24 },
    { midi: 66, offsetSec: 1.84, durSec: 0.22 },
    ...triad([48, 55, 60, 64], 2.1, 0.65),
    ...triad([43, 50, 55, 59, 62, 67], 2.86, 1.25, 0.03),
  ],
  // Funk Rock syncopated 16ths + ghost mutes + wah triad pops
  funkrock: () => [
    { midi: 40, offsetSec: 0, durSec: 0.14 },
    { midi: 52, offsetSec: 0.16, durSec: 0.09, technique: 'mute' },
    { midi: 52, offsetSec: 0.3, durSec: 0.09, technique: 'mute' },
    ...triad([55, 59, 64], 0.44, 0.16, 0.008),
    { midi: 52, offsetSec: 0.68, durSec: 0.09, technique: 'mute' },
    ...triad([57, 61, 64], 0.84, 0.16, 0.008),
    { midi: 40, offsetSec: 1.12, durSec: 0.14 },
    { midi: 52, offsetSec: 1.28, durSec: 0.09, technique: 'mute' },
    ...triad([55, 59, 64], 1.44, 0.18, 0.008),
    { midi: 67, offsetSec: 1.72, durSec: 0.18, technique: 'slide' },
    { midi: 64, offsetSec: 1.92, durSec: 0.16 },
    { midi: 62, offsetSec: 2.1, durSec: 0.16 },
    ...triad([55, 59, 64], 2.36, 0.18, 0.008),
    { midi: 52, offsetSec: 2.6, durSec: 0.09, technique: 'mute' },
    { midi: 52, offsetSec: 2.74, durSec: 0.09, technique: 'mute' },
    ...triad([57, 62, 66], 2.9, 0.2, 0.008),
    ...triad([55, 59, 64], 3.24, 0.65, 0.012),
  ],
  // Progressive Rock 7/8 asymmetric riff (2+2+3 feel)
  prog78: () => {
    const out: GenreSampleNote[] = [];
    const bar1 = [45, 52, 57, 52, 60, 57, 55];
    const bar2 = [43, 50, 55, 50, 59, 55, 54];
    const bar3 = [41, 48, 53, 48, 57, 53, 52];
    const step = 0.19;
    [...bar1, ...bar2, ...bar3].forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * step, durSec: 0.24 });
    });
    const endT = 21 * step;
    out.push(...triad([45, 52, 57, 62, 64], endT, 1.35, 0.03));
    return out;
  },
  // Soft Rock warm add9 & maj7 chords
  softrock: () => [
    ...triad([45, 52, 57, 59, 64], 0, 1.05, 0.04),
    ...triad([41, 48, 53, 57, 64], 1.15, 1.05, 0.04),
    ...triad([48, 55, 60, 62, 67], 2.3, 1.05, 0.04),
    ...triad([43, 50, 55, 59, 62], 3.45, 1.05, 0.04),
    ...triad([45, 52, 57, 59, 64], 4.6, 1.4, 0.05),
  ],
  // Glam Rock heavy stomp boogie
  glamrock: () => [
    ...pwr(45, 0, 0.34), ...pwr(45, 0.38, 0.22), ...pwr(48, 0.64, 0.22), ...pwr(49, 0.9, 0.22),
    ...pwr(50, 1.18, 0.34), ...pwr(50, 1.56, 0.22), ...pwr(48, 1.82, 0.22), ...pwr(45, 2.1, 0.34),
    ...pwr(52, 2.52, 0.3), ...pwr(50, 2.86, 0.3), ...pwr(48, 3.2, 0.3),
    ...pwr(45, 3.58, 1.1),
  ],
  // Pub Rock brisk British boogie
  pubrock: () => [
    ...pwr(40, 0, 0.16), ...pwr(40, 0.18, 0.16), { midi: 52, offsetSec: 0.36, durSec: 0.16 }, { midi: 55, offsetSec: 0.52, durSec: 0.16 },
    ...pwr(45, 0.72, 0.16), ...pwr(45, 0.9, 0.16), { midi: 57, offsetSec: 1.08, durSec: 0.16 }, { midi: 60, offsetSec: 1.24, durSec: 0.16 },
    ...pwr(47, 1.44, 0.2), ...pwr(45, 1.66, 0.2), ...pwr(43, 1.88, 0.2), ...pwr(42, 2.1, 0.2),
    ...pwr(40, 2.34, 0.18), ...pwr(40, 2.54, 0.18), ...pwr(40, 2.74, 0.9),
  ],
  // Power Pop crisp octave lead hook over crunchy chords
  powerpop: () => [
    ...pwr(50, 0, 0.24), ...pwr(50, 0.26, 0.24),
    { midi: 62, offsetSec: 0.54, durSec: 0.22 }, { midi: 74, offsetSec: 0.54, durSec: 0.22 },
    { midi: 66, offsetSec: 0.78, durSec: 0.22 }, { midi: 78, offsetSec: 0.78, durSec: 0.22 },
    ...pwr(45, 1.06, 0.24), ...pwr(45, 1.32, 0.24),
    { midi: 64, offsetSec: 1.6, durSec: 0.22 }, { midi: 76, offsetSec: 1.6, durSec: 0.22 },
    ...pwr(47, 1.88, 0.24), ...pwr(43, 2.16, 0.34),
    ...pwr(50, 2.56, 0.95),
  ],
  // Synth-Pop glassy chorus arpeggio texture
  synthpop: () => [
    ...arp([57, 64, 69, 64, 60, 64, 71, 64], 0, 0.22, 0.6),
    ...arp([53, 60, 65, 60, 57, 60, 67, 60], 1.76, 0.22, 0.6),
    ...arp([55, 62, 67, 62, 59, 62, 69, 62], 3.52, 0.22, 0.6),
  ],
  // Hard Rock AC/DC + Zeppelin power riff & soaring solo answer
  hardrock: () => [
    ...pwr(45, 0, 0.34), ...pwr(45, 0.38, 0.18), ...pwr(43, 0.6, 0.26), ...pwr(45, 0.9, 0.34),
    ...pwr(48, 1.3, 0.3), ...pwr(50, 1.64, 0.44),
    { midi: 64, offsetSec: 2.16, durSec: 0.35, technique: 'bend' },
    { midi: 67, offsetSec: 2.54, durSec: 0.32, technique: 'bend' },
    { midi: 69, offsetSec: 2.9, durSec: 0.52, technique: 'vibrato' },
    ...pwr(43, 3.5, 0.28), ...pwr(45, 3.84, 1.15),
  ],
  // Southern Rock twin-lead guitars harmonized in thirds (Skynyrd/Allman feel)
  southern: () => {
    const lead = [64, 67, 69, 67, 64, 62, 64, 67, 69, 71, 72, 71, 69];
    const harm = [60, 64, 66, 64, 60, 59, 60, 64, 66, 67, 69, 67, 66];
    const out: GenreSampleNote[] = [];
    lead.forEach((m, i) => {
      const t = i * 0.24;
      const isLast = i === lead.length - 1;
      out.push({ midi: m, offsetSec: t, durSec: isLast ? 1.1 : 0.26, technique: isLast ? 'vibrato' : undefined });
      out.push({ midi: harm[i], offsetSec: t + 0.008, durSec: isLast ? 1.1 : 0.26 });
    });
    return out;
  },
  // Arena Rock / AOR sweeping anthemic chord stack + melodic hook
  arena: () => [
    ...pwr(45, 0, 0.72), ...pwr(41, 0.78, 0.72), ...pwr(48, 1.56, 0.72), ...pwr(43, 2.34, 0.72),
    { midi: 69, offsetSec: 3.12, durSec: 0.3 },
    { midi: 71, offsetSec: 3.44, durSec: 0.3 },
    { midi: 72, offsetSec: 3.76, durSec: 0.35, technique: 'bend' },
    { midi: 76, offsetSec: 4.16, durSec: 1.1, technique: 'vibrato' },
    ...pwr(45, 4.16, 1.1),
  ],
  // Heartland Rock honest open chords strumming
  heartland: () => [
    ...triad([48, 55, 60, 64, 67], 0, 0.55), ...triad([48, 55, 60, 64, 67], 0.58, 0.3),
    ...triad([41, 48, 53, 57, 60], 0.94, 0.55), ...triad([41, 48, 53, 57, 60], 1.52, 0.3),
    ...triad([45, 52, 57, 60, 64], 1.88, 0.55),
    ...triad([43, 50, 55, 59, 62], 2.5, 0.55),
    ...triad([48, 55, 60, 64, 67], 3.12, 1.2, 0.03),
  ],
  // Glam Metal tapping run + dive power chord (Eb feel)
  glammetal: () => [
    ...pwr(39, 0, 0.4), ...pwr(44, 0.42, 0.32), ...pwr(46, 0.78, 0.32),
    { midi: 75, offsetSec: 1.15, durSec: 0.11, technique: 'hammer' },
    { midi: 68, offsetSec: 1.26, durSec: 0.11, technique: 'pull' },
    { midi: 63, offsetSec: 1.37, durSec: 0.11, technique: 'pull' },
    { midi: 75, offsetSec: 1.48, durSec: 0.11, technique: 'hammer' },
    { midi: 68, offsetSec: 1.59, durSec: 0.11, technique: 'pull' },
    { midi: 63, offsetSec: 1.7, durSec: 0.11, technique: 'pull' },
    { midi: 77, offsetSec: 1.81, durSec: 0.11, technique: 'hammer' },
    { midi: 70, offsetSec: 1.92, durSec: 0.11, technique: 'pull' },
    { midi: 65, offsetSec: 2.03, durSec: 0.11, technique: 'pull' },
    { midi: 79, offsetSec: 2.16, durSec: 0.65, technique: 'bend' },
    ...pwr(39, 2.9, 1.1),
  ],
  // Punk Rock rapid 8th downstrokes (Ramones energy)
  punk: () => {
    const out: GenreSampleNote[] = [];
    const chords = [45, 45, 45, 45, 50, 50, 50, 50, 52, 52, 52, 52, 50, 50, 45, 45];
    chords.forEach((r, i) => out.push(...pwr(r, i * 0.16, 0.17)));
    out.push(...pwr(45, chords.length * 0.16, 0.8));
    return out;
  },
  // Street Punk / Oi! chanting stomp chords
  streetpunk: () => {
    const out: GenreSampleNote[] = [];
    [40, 40, 43, 43, 45, 45, 47, 45, 40, 40, 43, 45, 40].forEach((r, i) => {
      out.push(...pwr(r, i * 0.22, 0.21));
    });
    return out;
  },
  // Hardcore Punk lightning fast jagged stabs
  hardcore: () => {
    const out: GenreSampleNote[] = [];
    [40, 40, 41, 40, 40, 43, 40, 45, 40, 40, 41, 40, 46, 45, 43, 41, 40].forEach((r, i) => {
      out.push(...pwr(r, i * 0.12, 0.12, i % 3 === 0 ? 'palm' : undefined));
    });
    out.push(...pwr(40, 17 * 0.12, 0.6));
    return out;
  },
  // Pop-Punk driving I - V - vi - IV with palm mute verse -> open chorus
  poppunk: () => {
    const out: GenreSampleNote[] = [];
    [48, 48, 43, 43, 45, 45, 41, 41].forEach((r, i) => {
      out.push(...pwr(r, i * 0.22, 0.2, i % 2 === 0 ? 'palm' : undefined));
    });
    [48, 48, 43, 43, 45, 45, 41, 48].forEach((r, i) => {
      out.push(...pwr(r, 1.85 + i * 0.22, i === 7 ? 0.9 : 0.22));
    });
    return out;
  },
  // Skate Punk octaves lead racing over power chords
  skatepunk: () => {
    const out: GenreSampleNote[] = [];
    [52, 55, 57, 59, 60, 59, 57, 55, 52, 55, 59, 62, 64].forEach((m, i) => {
      const t = i * 0.15;
      const isLast = i === 12;
      out.push({ midi: m, offsetSec: t, durSec: isLast ? 0.85 : 0.16 });
      out.push({ midi: m + 12, offsetSec: t + 0.005, durSec: isLast ? 0.85 : 0.16 });
    });
    return out;
  },
  // Celtic / Folk Punk fast Mixolydian reel
  celticpunk: () => {
    const out: GenreSampleNote[] = [];
    [50, 54, 57, 62, 60, 57, 54, 57, 55, 59, 62, 60, 57, 55, 52, 54, 57, 62].forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.15, durSec: i === 17 ? 0.9 : 0.18 });
    });
    return out;
  },
  // Crust Punk low dirty D-beat chug
  crust: () => {
    const out: GenreSampleNote[] = [];
    [38, 38, 38, 39, 38, 38, 41, 38, 38, 38, 39, 38, 44, 43, 41, 39, 38].forEach((r, i) => {
      out.push(...pwr(r, i * 0.15, 0.16, i % 3 === 1 ? 'palm' : undefined));
    });
    return out;
  },
  // Crossover Thrash rapid palm-mute + skate energy
  crossover: () => {
    const out: GenreSampleNote[] = [];
    [40, 40, 40, 45, 40, 40, 40, 46, 45, 43, 40, 40, 40, 47, 46, 45, 43, 40].forEach((r, i) => {
      out.push(...pwr(r, i * 0.14, 0.14, i < 12 && r === 40 ? 'palm' : undefined));
    });
    return out;
  },
  // Emocore bittersweet open arpeggio bursting into chords
  emo: () => [
    ...arp([52, 59, 64, 67, 64, 59, 62, 59], 0, 0.2, 0.65),
    ...arp([48, 55, 60, 64, 60, 55, 59, 55], 1.6, 0.2, 0.65),
    ...pwr(45, 3.25, 0.45), ...pwr(48, 3.75, 0.45), ...pwr(43, 4.25, 0.45), ...pwr(50, 4.75, 1.0),
  ],
  // Post-Hardcore angular dynamics & syncopated octaves
  posthardcore: () => [
    { midi: 52, offsetSec: 0, durSec: 0.18 }, { midi: 64, offsetSec: 0, durSec: 0.18 },
    { midi: 55, offsetSec: 0.22, durSec: 0.18 }, { midi: 67, offsetSec: 0.22, durSec: 0.18 },
    { midi: 58, offsetSec: 0.56, durSec: 0.2 }, { midi: 70, offsetSec: 0.56, durSec: 0.2 },
    { midi: 57, offsetSec: 0.8, durSec: 0.18 }, { midi: 69, offsetSec: 0.8, durSec: 0.18 },
    ...pwr(40, 1.25, 0.18, 'palm'), ...pwr(40, 1.44, 0.18, 'palm'), ...pwr(46, 1.66, 0.35),
    ...pwr(45, 2.08, 0.3), ...pwr(43, 2.44, 0.32), ...pwr(40, 2.84, 0.95),
  ],
  // Ska Punk snappy upbeat skank chords + punk chorus
  skapunk: () => [
    ...triad([55, 59, 62], 0.2, 0.12, 0.006), ...triad([55, 59, 62], 0.6, 0.12, 0.006),
    ...triad([57, 60, 64], 1.0, 0.12, 0.006), ...triad([57, 60, 64], 1.4, 0.12, 0.006),
    ...triad([53, 57, 60], 1.8, 0.12, 0.006), ...triad([55, 59, 62], 2.2, 0.12, 0.006),
    ...pwr(43, 2.55, 0.22), ...pwr(45, 2.8, 0.22), ...pwr(48, 3.05, 0.22), ...pwr(50, 3.3, 0.85),
  ],
  // Riot Grrrl punchy garage attitude
  riotgrrrl: () => [
    ...pwr(45, 0, 0.22), ...pwr(45, 0.24, 0.22), ...pwr(48, 0.5, 0.22), ...pwr(47, 0.74, 0.28),
    ...pwr(45, 1.08, 0.22), ...pwr(45, 1.32, 0.22), ...pwr(50, 1.58, 0.24), ...pwr(48, 1.84, 0.34),
    ...pwr(43, 2.24, 0.26), ...pwr(44, 2.54, 0.26), ...pwr(45, 2.84, 0.9),
  ],
  // Screamo emotive minor tremolo chords with sudden drop
  screamo: () => {
    const out: GenreSampleNote[] = [];
    [60, 60, 60, 60, 62, 62, 62, 62, 64, 64, 64, 64, 67, 67, 64, 64].forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.11, durSec: 0.13 });
    });
    // sudden quiet clean chord
    out.push(...triad([45, 52, 57, 60, 64], 2.2, 1.1, 0.04));
    // final burst
    out.push(...pwr(41, 3.45, 0.55), ...pwr(40, 4.05, 1.0));
    return out;
  },
  // Psychobilly dark minor gallop with slapback feel
  psychobilly: () => [
    { midi: 40, offsetSec: 0, durSec: 0.16 }, { midi: 43, offsetSec: 0.16, durSec: 0.16 },
    { midi: 47, offsetSec: 0.32, durSec: 0.16 }, { midi: 48, offsetSec: 0.48, durSec: 0.16 },
    { midi: 47, offsetSec: 0.64, durSec: 0.16 }, { midi: 43, offsetSec: 0.8, durSec: 0.16 },
    ...triad([52, 55, 59], 0.98, 0.26),
    { midi: 45, offsetSec: 1.32, durSec: 0.16 }, { midi: 48, offsetSec: 1.48, durSec: 0.16 },
    { midi: 52, offsetSec: 1.64, durSec: 0.16 }, { midi: 53, offsetSec: 1.8, durSec: 0.16 },
    ...pwr(47, 2.02, 0.26), ...pwr(46, 2.32, 0.26), ...pwr(45, 2.62, 0.26), ...pwr(40, 2.94, 0.95),
  ],
  // Heavy Metal Sabbath-meets-Priest tritone riff
  heavymetal: () => [
    ...pwr(40, 0, 0.45), ...pwr(46, 0.5, 0.45), ...pwr(45, 1.0, 0.22),
    ...pwr(44, 1.24, 0.22), ...pwr(43, 1.48, 0.42),
    ...pwr(40, 2.0, 0.16, 'palm'), ...pwr(40, 2.16, 0.16, 'palm'), ...pwr(40, 2.32, 0.16, 'palm'),
    ...pwr(43, 2.52, 0.32), ...pwr(45, 2.88, 0.32), ...pwr(47, 3.24, 0.38),
    ...pwr(40, 3.68, 1.1),
  ],
  // NWOBHM Iron Maiden galloping bass + twin harmonies
  nwobhm: () => {
    const out: GenreSampleNote[] = [];
    // Gallup rhythm (E E E G G G A A A G F#)
    const gallop = [
      { r: 40, t: 0 }, { r: 40, t: 0.22 }, { r: 40, t: 0.33 },
      { r: 40, t: 0.46 }, { r: 40, t: 0.68 }, { r: 40, t: 0.79 },
      { r: 43, t: 0.92 }, { r: 43, t: 1.14 }, { r: 43, t: 1.25 },
      { r: 45, t: 1.38 }, { r: 45, t: 1.6 }, { r: 45, t: 1.71 },
    ];
    gallop.forEach((g) => out.push(...pwr(g.r, g.t, 0.16, 'palm')));
    // Twin guitar harmony answer
    const lead = [64, 67, 69, 71, 72, 71, 69, 67, 64];
    const harm = [60, 64, 66, 67, 69, 67, 66, 64, 60];
    lead.forEach((m, i) => {
      out.push({ midi: m, offsetSec: 1.9 + i * 0.2, durSec: i === 8 ? 0.95 : 0.22 });
      out.push({ midi: harm[i], offsetSec: 1.908 + i * 0.2, durSec: i === 8 ? 0.95 : 0.22 });
    });
    return out;
  },
  // Doom Metal massive slow sludge tritone
  doom: () => [
    ...pwr(36, 0, 1.35), ...pwr(42, 1.45, 1.1), ...pwr(41, 2.65, 1.15),
    ...pwr(36, 3.9, 0.8), ...pwr(39, 4.75, 0.75), ...pwr(36, 5.55, 1.6),
  ],
  // Speed Metal blazing continuous alternate picking
  speed: () => {
    const out: GenreSampleNote[] = [];
    const seq = [40, 40, 47, 40, 40, 45, 40, 40, 43, 40, 40, 42, 43, 45, 47, 48, 47, 45, 43, 42, 40];
    seq.forEach((m, i) => out.push({ midi: m, offsetSec: i * 0.12, durSec: 0.13, technique: m === 40 && i < 12 ? 'palm' : undefined }));
    out.push(...pwr(40, seq.length * 0.12, 0.85));
    return out;
  },
  // Thrash Metal precise chromatic palm-mute riff (Master/Angel feel)
  thrash: () => {
    const out: GenreSampleNote[] = [];
    const seq: Array<[number, boolean]> = [
      [40, true], [40, true], [52, false], [40, true], [40, true], [51, false],
      [40, true], [40, true], [50, false], [49, false], [48, false],
      [40, true], [40, true], [46, false], [40, true], [40, true], [45, false],
      [43, false], [42, false], [41, false], [40, false],
    ];
    seq.forEach(([m, pm], i) => {
      const t = i * 0.13;
      if (pm) out.push({ midi: m, offsetSec: t, durSec: 0.12, technique: 'palm' });
      else out.push(...pwr(m, t, i === seq.length - 1 ? 0.9 : 0.16));
    });
    return out;
  },
  // Black Metal icy minor tremolo picking cascade
  black: () => {
    const out: GenreSampleNote[] = [];
    const seq = [
      52, 52, 52, 52, 55, 55, 55, 55,
      54, 54, 54, 54, 51, 51, 51, 51,
      48, 48, 48, 48, 52, 52, 52, 52,
      55, 55, 54, 54, 52, 52,
    ];
    seq.forEach((m, i) => out.push({ midi: m, offsetSec: i * 0.1, durSec: 0.14 }));
    out.push(...triad([40, 47, 52, 55], seq.length * 0.1, 1.3, 0.02));
    return out;
  },
  // Death Metal brutal chromatic diminished low-D riff
  death: () => {
    const out: GenreSampleNote[] = [];
    const seq = [38, 39, 38, 44, 38, 41, 44, 43, 38, 39, 38, 45, 44, 41, 39, 38];
    seq.forEach((m, i) => out.push(...pwr(m, i * 0.15, 0.16, i % 4 === 0 ? 'palm' : undefined)));
    out.push(...pwr(38, 16 * 0.15, 0.85));
    return out;
  },
  // Power Metal heroic soaring harmonic run
  powermetal: () => {
    const out: GenreSampleNote[] = [];
    const run = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72, 74, 76];
    run.forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.13, durSec: 0.18 });
      if (i >= 4) out.push({ midi: m - 4, offsetSec: i * 0.13 + 0.008, durSec: 0.18 });
    });
    out.push(...pwr(45, run.length * 0.13, 0.95));
    out.push({ midi: 69, offsetSec: run.length * 0.13, durSec: 1.0, technique: 'vibrato' });
    return out;
  },
  // Grindcore explosive chaotic short bursts
  grind: () => {
    const out: GenreSampleNote[] = [];
    const seq = [38, 44, 39, 45, 38, 41, 44, 39, 38, 44, 46, 45, 44, 39, 38, 38, 44, 39, 38];
    seq.forEach((m, i) => out.push(...pwr(m, i * 0.095, 0.1)));
    out.push(...pwr(38, seq.length * 0.095, 0.55));
    return out;
  },
  // Sludge Metal filthy slow blues stomp
  sludge: () => [
    ...pwr(36, 0, 0.72), ...pwr(39, 0.78, 0.35), ...pwr(36, 1.18, 0.35),
    ...pwr(42, 1.6, 0.55, 'bend'), ...pwr(41, 2.22, 0.55),
    ...pwr(39, 2.86, 0.36), ...pwr(36, 3.28, 1.35),
  ],
  // Groove Metal heavy syncopated mid-tempo Pantera bounce
  groove: () => [
    ...pwr(38, 0, 0.22, 'palm'), ...pwr(38, 0.24, 0.22, 'palm'),
    { midi: 50, offsetSec: 0.52, durSec: 0.32, technique: 'bend' },
    ...pwr(38, 0.92, 0.22, 'palm'), ...pwr(41, 1.18, 0.26), ...pwr(43, 1.48, 0.28),
    ...pwr(38, 1.84, 0.22, 'palm'), ...pwr(38, 2.08, 0.22, 'palm'),
    { midi: 53, offsetSec: 2.36, durSec: 0.34, technique: 'bend' },
    ...pwr(44, 2.78, 0.32), ...pwr(43, 3.14, 0.32), ...pwr(38, 3.52, 1.0),
  ],
  // Gothic Metal sombre slow arpeggio + crushing chord
  gothicmetal: () => [
    ...arp([40, 47, 52, 55, 59, 55, 52, 47], 0, 0.26, 0.8),
    ...pwr(40, 2.2, 1.1), ...pwr(48, 3.35, 0.95), ...pwr(47, 4.35, 1.25),
  ],
  // Folk Metal lively Dorian jig over heavy power chords
  folkmetal: () => {
    const out: GenreSampleNote[] = [];
    const jig = [50, 52, 53, 57, 55, 53, 52, 50, 57, 59, 60, 62, 60, 57, 55, 57, 62];
    jig.forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.16, durSec: i === 16 ? 0.9 : 0.2 });
      if (i % 4 === 0) out.push(...pwr(38 + (i >= 8 ? 5 : 0), i * 0.16, 0.55, 'palm'));
    });
    return out;
  },
  // Melodic Death Metal Swedish harmonized riffing
  melodeath: () => {
    const out: GenreSampleNote[] = [];
    const riff = [50, 53, 57, 55, 53, 52, 50, 58, 57, 55, 53, 52, 53, 55, 57, 62];
    riff.forEach((m, i) => {
      const t = i * 0.15;
      out.push({ midi: m, offsetSec: t, durSec: i === 15 ? 0.95 : 0.18 });
      if (i % 2 === 1) out.push({ midi: m - 3, offsetSec: t + 0.008, durSec: 0.18 });
      if (i % 4 === 0) out.push({ midi: 38, offsetSec: t, durSec: 0.25, technique: 'palm' });
    });
    return out;
  },
  // Deathcore crushing low breakdown
  deathcore: () => [
    ...pwr(33, 0, 0.24, 'palm'), ...pwr(33, 0.28, 0.24, 'palm'),
    ...pwr(33, 0.72, 0.2), ...pwr(34, 0.96, 0.42),
    ...pwr(33, 1.56, 0.22, 'palm'), ...pwr(33, 1.8, 0.22, 'palm'), ...pwr(33, 2.04, 0.22, 'palm'),
    ...pwr(39, 2.4, 0.5), ...pwr(33, 3.05, 0.2), ...pwr(34, 3.28, 0.85),
  ],
  // Neoclassical Metal Yngwie-style harmonic minor sweep
  neoclassical: () => {
    const out: GenreSampleNote[] = [];
    const sweep1 = [52, 56, 59, 64, 68, 71, 76, 71, 68, 64, 59, 56];
    const sweep2 = [57, 60, 64, 69, 72, 76, 81];
    sweep1.forEach((m, i) => out.push({ midi: m, offsetSec: i * 0.1, durSec: 0.14 }));
    sweep2.forEach((m, i) => out.push({ midi: m, offsetSec: 1.25 + i * 0.11, durSec: i === 6 ? 1.1 : 0.15, technique: i === 6 ? 'vibrato' : undefined }));
    out.push(...pwr(45, 1.91, 1.05));
    return out;
  },
  // Funk Metal heavy slap bounce + distorted stabs
  funkmetal: () => [
    { midi: 40, offsetSec: 0, durSec: 0.14, technique: 'palm' },
    { midi: 55, offsetSec: 0.18, durSec: 0.14 },
    { midi: 52, offsetSec: 0.34, durSec: 0.08, technique: 'mute' },
    ...pwr(40, 0.48, 0.2),
    { midi: 58, offsetSec: 0.72, durSec: 0.2, technique: 'bend' },
    { midi: 57, offsetSec: 0.96, durSec: 0.14 },
    { midi: 40, offsetSec: 1.2, durSec: 0.14, technique: 'palm' },
    { midi: 52, offsetSec: 1.38, durSec: 0.08, technique: 'mute' },
    ...pwr(43, 1.54, 0.22), ...pwr(45, 1.82, 0.22), ...pwr(40, 2.1, 0.85),
  ],
  // Progressive Metal complex 5/8 + 7/8 soaring line
  progmetal: () => {
    const out: GenreSampleNote[] = [];
    const seq = [40, 47, 52, 40, 54, 55, 40, 59, 40, 57, 55, 54, 48, 55, 60, 48, 62, 64, 48, 67, 64];
    seq.forEach((m, i) => out.push({ midi: m, offsetSec: i * 0.15, durSec: m === 40 || m === 48 ? 0.15 : 0.24, technique: m === 40 || m === 48 ? 'palm' : undefined }));
    out.push(...pwr(40, seq.length * 0.15, 0.95));
    return out;
  },
  // Alternative Metal hypnotic Drop-D Tool-like riff
  altmetal: () => [
    ...pwr(38, 0, 0.35), { midi: 50, offsetSec: 0.38, durSec: 0.22 }, { midi: 53, offsetSec: 0.62, durSec: 0.22 },
    { midi: 52, offsetSec: 0.86, durSec: 0.35 }, { midi: 48, offsetSec: 1.26, durSec: 0.25 },
    ...pwr(38, 1.62, 0.35), { midi: 55, offsetSec: 2.0, durSec: 0.26 }, { midi: 53, offsetSec: 2.28, durSec: 0.26 },
    { midi: 50, offsetSec: 2.56, durSec: 0.38 }, ...pwr(38, 3.04, 1.1),
  ],
  // Rap Rock massive Drop-D octave bounce (RATM feel)
  raprock: () => [
    ...pwr(38, 0, 0.22), { midi: 50, offsetSec: 0.26, durSec: 0.2 }, { midi: 53, offsetSec: 0.48, durSec: 0.2 },
    { midi: 55, offsetSec: 0.72, durSec: 0.28 }, { midi: 53, offsetSec: 1.04, durSec: 0.18 }, { midi: 50, offsetSec: 1.24, durSec: 0.22 },
    ...pwr(38, 1.54, 0.22), ...pwr(38, 1.82, 0.22),
    { midi: 62, offsetSec: 2.12, durSec: 0.25 }, { midi: 60, offsetSec: 2.4, durSec: 0.22 },
    { midi: 58, offsetSec: 2.66, durSec: 0.22 }, ...pwr(38, 2.98, 0.9),
  ],
  // Industrial Metal mechanical chug machine pulse
  industrial: () => {
    const out: GenreSampleNote[] = [];
    for (let i = 0; i < 8; i++) out.push(...pwr(40, i * 0.24, 0.18, 'palm'));
    out.push(...pwr(41, 1.92, 0.38), ...pwr(40, 2.36, 0.22, 'palm'), ...pwr(43, 2.62, 0.38), ...pwr(40, 3.1, 0.9));
    return out;
  },
  // Metalcore Drop-C chugs + soaring melodic chorus
  metalcore: () => [
    ...pwr(36, 0, 0.15, 'palm'), ...pwr(36, 0.16, 0.15, 'palm'), { midi: 53, offsetSec: 0.34, durSec: 0.22 },
    ...pwr(36, 0.6, 0.15, 'palm'), { midi: 55, offsetSec: 0.78, durSec: 0.22 },
    ...pwr(36, 1.04, 0.15, 'palm'), { midi: 58, offsetSec: 1.22, durSec: 0.28 }, { midi: 57, offsetSec: 1.54, durSec: 0.22 },
    ...pwr(44, 1.86, 0.65), ...pwr(46, 2.58, 0.65), ...pwr(36, 3.3, 1.1),
  ],
  // Symphonic Metal sweeping dramatic minor progression
  symphonic: () => [
    ...pwr(45, 0, 0.72), ...triad([57, 60, 64, 69], 0.18, 0.6, 0.03),
    ...pwr(41, 0.85, 0.72), ...triad([53, 57, 60, 65], 1.02, 0.6, 0.03),
    ...pwr(43, 1.7, 0.72), ...triad([55, 59, 62, 67], 1.88, 0.6, 0.03),
    ...pwr(40, 2.55, 0.72), ...triad([52, 56, 59, 64], 2.72, 0.6, 0.03),
    ...pwr(45, 3.4, 1.25),
  ],
  // Nu Metal bouncy low-tuned syncopated groove
  numetal: () => [
    ...pwr(33, 0, 0.22), { midi: 46, offsetSec: 0.28, durSec: 0.22, technique: 'bend' },
    ...pwr(33, 0.6, 0.2), ...pwr(33, 0.86, 0.2), { midi: 45, offsetSec: 1.12, durSec: 0.3 },
    ...pwr(33, 1.52, 0.22), ...pwr(34, 1.82, 0.28), ...pwr(33, 2.18, 0.24),
    ...pwr(39, 2.52, 0.36), ...pwr(33, 2.98, 1.0),
  ],
  // Neue Deutsche Härte marching Rammstein 4/4 block riff
  ndh: () => [
    ...pwr(38, 0, 0.38, 'palm'), ...pwr(38, 0.42, 0.38, 'palm'),
    ...pwr(39, 0.86, 0.38), ...pwr(38, 1.28, 0.38, 'palm'),
    ...pwr(38, 1.7, 0.38, 'palm'), ...pwr(41, 2.14, 0.4), ...pwr(39, 2.58, 0.4),
    ...pwr(38, 3.04, 1.1),
  ],
  // Post-Metal slow monolithic crescendo wall
  postmetal: () => [
    ...triad([40, 47, 52, 59], 0, 1.3, 0.05),
    ...triad([45, 52, 57, 64], 1.38, 1.3, 0.05),
    ...pwr(40, 2.8, 0.7), ...pwr(43, 3.55, 0.7), ...pwr(48, 4.3, 1.35),
  ],
  // Djent ultra-tight polyrhythmic 8-string bounce
  djent: () => {
    const out: GenreSampleNote[] = [];
    const hits = [0, 0.14, 0.34, 0.48, 0.62, 0.86, 1.0, 1.24, 1.38, 1.52, 1.76, 1.9, 2.1, 2.34];
    hits.forEach((t, i) => {
      if (i % 5 === 2) out.push({ midi: 35, offsetSec: t, durSec: 0.22, technique: 'bend' });
      else if (i % 7 === 4) out.push(...pwr(31, t, 0.22));
      else out.push({ midi: 30, offsetSec: t, durSec: 0.13, technique: 'palm' });
    });
    out.push(...pwr(30, 2.6, 1.0));
    return out;
  },
  // New Wave Andy Summers sus2 chorus chords
  newwave: () => [
    ...arp([52, 59, 66, 64, 59, 66, 64, 59], 0, 0.2, 0.68),
    ...arp([48, 55, 62, 60, 55, 62, 60, 55], 1.6, 0.2, 0.68),
    ...arp([50, 57, 64, 62, 57, 64, 62, 57], 3.2, 0.2, 0.68),
  ],
  // Post-Punk angular cold bass-like high line
  postpunk: () => [
    { midi: 57, offsetSec: 0, durSec: 0.22 }, { midi: 57, offsetSec: 0.26, durSec: 0.18 },
    { midi: 60, offsetSec: 0.48, durSec: 0.22 }, { midi: 64, offsetSec: 0.72, durSec: 0.28 },
    { midi: 59, offsetSec: 1.06, durSec: 0.22 }, { midi: 59, offsetSec: 1.32, durSec: 0.18 },
    { midi: 62, offsetSec: 1.54, durSec: 0.22 }, { midi: 65, offsetSec: 1.78, durSec: 0.28 },
    { midi: 64, offsetSec: 2.12, durSec: 0.35 }, { midi: 60, offsetSec: 2.52, durSec: 0.28 },
    { midi: 57, offsetSec: 2.86, durSec: 0.95 },
  ],
  // Gothic Rock chorus/flanger minor arpeggio
  gothrock: () => [
    ...arp([45, 52, 57, 60, 57, 52, 64, 52], 0, 0.24, 0.85),
    ...arp([41, 48, 53, 57, 53, 48, 60, 48], 1.92, 0.24, 0.85),
    ...arp([43, 50, 55, 59, 55, 50, 62, 50], 3.84, 0.24, 0.85),
  ],
  // Dance-Punk dry razor-sharp staccato groove
  dancepunk: () => [
    { midi: 55, offsetSec: 0, durSec: 0.12 }, { midi: 55, offsetSec: 0.22, durSec: 0.12 },
    { midi: 58, offsetSec: 0.44, durSec: 0.12 }, { midi: 60, offsetSec: 0.66, durSec: 0.12 },
    { midi: 62, offsetSec: 0.96, durSec: 0.12 }, { midi: 60, offsetSec: 1.18, durSec: 0.12 },
    { midi: 58, offsetSec: 1.4, durSec: 0.12 }, { midi: 55, offsetSec: 1.62, durSec: 0.12 },
    { midi: 52, offsetSec: 1.92, durSec: 0.14 }, { midi: 55, offsetSec: 2.14, durSec: 0.14 },
    { midi: 58, offsetSec: 2.36, durSec: 0.14 }, { midi: 62, offsetSec: 2.58, durSec: 0.65 },
  ],
  // Jangle Pop Rickenbacker open chime arpeggio
  jangle: () => [
    ...arp([55, 59, 62, 67, 62, 59, 64, 59], 0, 0.19, 0.72),
    ...arp([52, 55, 59, 64, 59, 55, 62, 55], 1.52, 0.19, 0.72),
    ...arp([48, 52, 55, 60, 55, 52, 59, 52], 3.04, 0.19, 0.72),
    ...triad([50, 57, 62, 66, 69], 4.56, 1.0, 0.03),
  ],
  // Alternative Rock Pixies-inspired quiet-loud dynamic shift
  altrock: () => [
    ...arp([45, 57, 60, 64], 0, 0.25, 0.55),
    ...arp([43, 55, 59, 62], 1.05, 0.25, 0.55),
    ...pwr(45, 2.2, 0.35), ...pwr(48, 2.6, 0.35), ...pwr(50, 3.0, 0.35), ...pwr(43, 3.4, 0.35), ...pwr(45, 3.82, 1.05),
  ],
  // Indie Rock dual-guitar bright melodic hook
  indie: () => [
    ...triad([55, 59, 62, 66], 0, 0.25), { midi: 67, offsetSec: 0.3, durSec: 0.2 }, { midi: 66, offsetSec: 0.52, durSec: 0.2 },
    ...triad([52, 55, 59, 62], 0.8, 0.25), { midi: 64, offsetSec: 1.1, durSec: 0.2 }, { midi: 62, offsetSec: 1.32, durSec: 0.2 },
    ...triad([48, 52, 55, 59], 1.6, 0.35), { midi: 67, offsetSec: 2.02, durSec: 0.22 }, { midi: 69, offsetSec: 2.26, durSec: 0.22 },
    ...triad([50, 57, 62, 66], 2.56, 1.05, 0.025),
  ],
  // Grunge heavy raw Eb/Drop-D Nirvana/AIC riff
  grunge: () => [
    ...pwr(41, 0, 0.34), ...pwr(41, 0.38, 0.2), { midi: 53, offsetSec: 0.62, durSec: 0.14, technique: 'mute' },
    ...pwr(46, 0.82, 0.34), ...pwr(46, 1.2, 0.2),
    ...pwr(44, 1.48, 0.34), ...pwr(49, 1.88, 0.38),
    ...pwr(41, 2.38, 0.34), ...pwr(44, 2.78, 0.32), ...pwr(41, 3.16, 1.05),
  ],
  // Madchester funky wah psychedelic shimmer
  madchester: () => [
    ...arp([57, 60, 64, 67, 64, 60], 0, 0.18, 0.32),
    ...triad([55, 59, 62, 67], 1.12, 0.22),
    { midi: 64, offsetSec: 1.42, durSec: 0.2 }, { midi: 67, offsetSec: 1.64, durSec: 0.2 },
    ...arp([50, 53, 57, 60, 57, 53], 1.92, 0.18, 0.32),
    ...triad([52, 55, 59, 64], 3.04, 1.05, 0.02),
  ],
  // Stoner Rock thick fuzzy desert C-standard groove
  stoner: () => [
    ...pwr(36, 0, 0.48), { midi: 48, offsetSec: 0.52, durSec: 0.28, technique: 'bend' },
    { midi: 46, offsetSec: 0.84, durSec: 0.26 }, ...pwr(36, 1.14, 0.34),
    ...pwr(41, 1.54, 0.44), ...pwr(39, 2.02, 0.38),
    ...pwr(36, 2.48, 0.36), { midi: 51, offsetSec: 2.88, durSec: 0.36, technique: 'bend' },
    ...pwr(36, 3.32, 1.15),
  ],
  // Britpop huge Oasis-style open add9 strumming
  britpop: () => [
    ...triad([43, 50, 55, 59, 62, 67], 0, 0.65, 0.025),
    ...triad([42, 50, 54, 57, 62, 67], 0.72, 0.65, 0.025),
    ...triad([40, 47, 52, 55, 62, 67], 1.44, 0.65, 0.025),
    ...triad([48, 52, 55, 62, 67], 2.16, 0.75, 0.025),
    ...triad([43, 50, 55, 59, 62, 67], 3.0, 1.35, 0.03),
  ],
  // Post-Grunge polished Drop-D anthem
  postgrunge: () => [
    ...pwr(38, 0, 0.42), ...pwr(38, 0.46, 0.24), ...pwr(46, 0.74, 0.42),
    ...pwr(43, 1.22, 0.42), ...pwr(45, 1.68, 0.44),
    ...pwr(38, 2.2, 0.42), ...pwr(46, 2.66, 0.42), ...pwr(48, 3.12, 0.42), ...pwr(38, 3.6, 1.05),
  ],
  // Post-Punk Revival Strokes-like tight interlocking riff
  ppr: () => [
    { midi: 64, offsetSec: 0, durSec: 0.16 }, { midi: 67, offsetSec: 0.17, durSec: 0.16 },
    { midi: 64, offsetSec: 0.34, durSec: 0.16 }, { midi: 67, offsetSec: 0.51, durSec: 0.16 },
    { midi: 69, offsetSec: 0.68, durSec: 0.16 }, { midi: 67, offsetSec: 0.85, durSec: 0.16 },
    { midi: 64, offsetSec: 1.02, durSec: 0.16 }, { midi: 62, offsetSec: 1.19, durSec: 0.16 },
    ...pwr(45, 1.44, 0.2), ...pwr(45, 1.66, 0.2), ...pwr(43, 1.88, 0.2), ...pwr(43, 2.1, 0.2),
    ...pwr(48, 2.34, 0.22), ...pwr(50, 2.6, 0.22), ...pwr(45, 2.86, 0.9),
  ],
  // Industrial Rock harsh electronic-sync pulse
  indrock: () => [
    ...pwr(40, 0, 0.2, 'palm'), ...pwr(40, 0.24, 0.2, 'palm'), ...pwr(46, 0.48, 0.35),
    ...pwr(40, 0.96, 0.2, 'palm'), ...pwr(40, 1.2, 0.2, 'palm'), ...pwr(43, 1.44, 0.35),
    ...pwr(41, 1.92, 0.28), ...pwr(46, 2.24, 0.28), ...pwr(40, 2.6, 1.0),
  ],
  // No Wave dissonant Sonic-Youth-like scraping intervals
  nowave: () => [
    ...triad([45, 51, 58], 0, 0.35), ...triad([46, 52, 59], 0.42, 0.35),
    ...triad([44, 50, 56], 0.84, 0.4), { midi: 63, offsetSec: 1.32, durSec: 0.25 },
    { midi: 69, offsetSec: 1.6, durSec: 0.25 }, { midi: 64, offsetSec: 1.88, durSec: 0.35 },
    ...triad([45, 51, 57, 63], 2.35, 1.25, 0.04),
  ],
  // Neo-Psychedelia dreamy phaser maj7 drift
  neopsych: () => [
    ...triad([48, 55, 59, 64, 67], 0, 1.25, 0.05),
    ...triad([45, 52, 57, 60, 64], 1.35, 1.25, 0.05),
    ...triad([41, 48, 53, 57, 64], 2.7, 1.25, 0.05),
    ...triad([43, 50, 55, 59, 62], 4.05, 1.45, 0.05),
  ],
  // Noise Rock fuzzed-out melodic feedback drone
  noise: () => [
    ...pwr(40, 0, 0.65), { midi: 64, offsetSec: 0.35, durSec: 0.65, technique: 'bend' },
    ...pwr(43, 0.9, 0.65), { midi: 67, offsetSec: 1.2, durSec: 0.6, technique: 'vibrato' },
    ...pwr(45, 1.75, 0.65), { midi: 68, offsetSec: 2.05, durSec: 0.6, technique: 'bend' },
    ...pwr(40, 2.65, 1.4),
  ],
  // Shoegaze massive glide wall of shimmering chords
  shoegaze: () => [
    ...triad([48, 55, 60, 64, 67], 0, 1.75, 0.05),
    ...triad([45, 52, 57, 64, 69], 1.55, 1.75, 0.05),
    ...triad([41, 48, 53, 60, 64], 3.1, 1.75, 0.05),
    ...triad([43, 50, 55, 62, 67], 4.65, 1.9, 0.06),
  ],
  // Math Rock clean twinkling FACGCE tapping
  mathrock: () => [
    { midi: 53, offsetSec: 0, durSec: 0.3 }, { midi: 60, offsetSec: 0.16, durSec: 0.3 },
    { midi: 67, offsetSec: 0.32, durSec: 0.3, technique: 'hammer' }, { midi: 72, offsetSec: 0.48, durSec: 0.3, technique: 'hammer' },
    { midi: 64, offsetSec: 0.64, durSec: 0.3 }, { midi: 69, offsetSec: 0.8, durSec: 0.3, technique: 'pull' },
    { midi: 55, offsetSec: 0.98, durSec: 0.3 }, { midi: 64, offsetSec: 1.14, durSec: 0.3 },
    { midi: 71, offsetSec: 1.3, durSec: 0.3, technique: 'hammer' }, { midi: 76, offsetSec: 1.46, durSec: 0.3 },
    { midi: 67, offsetSec: 1.62, durSec: 0.3 }, { midi: 72, offsetSec: 1.78, durSec: 0.35 },
    { midi: 57, offsetSec: 1.98, durSec: 0.35 }, { midi: 64, offsetSec: 2.16, durSec: 0.35 },
    { midi: 69, offsetSec: 2.34, durSec: 0.35 }, { midi: 76, offsetSec: 2.54, durSec: 1.1 },
  ],
  // Slowcore sparse melancholic chords with wide breathing room
  slowcore: () => [
    ...triad([45, 52, 57, 60], 0, 2.0, 0.08),
    ...triad([41, 48, 53, 57], 2.15, 2.0, 0.08),
    ...triad([43, 50, 55, 59], 4.3, 2.2, 0.08),
  ],
  // Post-Rock cinematic tremolo crescendo
  postrock: () => {
    const out: GenreSampleNote[] = [];
    const seq = [64, 64, 64, 64, 67, 67, 67, 67, 69, 69, 69, 69, 71, 71, 72, 72, 74, 74, 76, 76];
    seq.forEach((m, i) => out.push({ midi: m, offsetSec: i * 0.16, durSec: 0.32 }));
    out.push(...triad([48, 55, 60, 64, 72, 76], seq.length * 0.16, 1.8, 0.04));
    return out;
  },
  // Anatolian Rock Phrygian Dominant Turkish fuzzy melody
  anatolian: () => [
    { midi: 52, offsetSec: 0, durSec: 0.35 }, { midi: 53, offsetSec: 0.36, durSec: 0.25 },
    { midi: 56, offsetSec: 0.62, durSec: 0.32, technique: 'slide' }, { midi: 57, offsetSec: 0.96, durSec: 0.28 },
    { midi: 59, offsetSec: 1.26, durSec: 0.28 }, { midi: 60, offsetSec: 1.56, durSec: 0.35, technique: 'bend' },
    { midi: 59, offsetSec: 1.94, durSec: 0.25 }, { midi: 57, offsetSec: 2.22, durSec: 0.25 },
    { midi: 56, offsetSec: 2.5, durSec: 0.36, technique: 'vibrato' }, { midi: 53, offsetSec: 2.9, durSec: 0.28 },
    { midi: 52, offsetSec: 3.22, durSec: 1.2, technique: 'vibrato' },
    { midi: 40, offsetSec: 3.22, durSec: 1.2 },
  ],
  // Tropicália Brazilian baião-psych fuzz groove (Mutantes feel)
  tropicalia: () => [
    ...triad([48, 55, 58, 64], 0, 0.26), { midi: 62, offsetSec: 0.32, durSec: 0.2 },
    { midi: 64, offsetSec: 0.56, durSec: 0.24 }, { midi: 67, offsetSec: 0.84, durSec: 0.22 },
    ...triad([45, 52, 55, 62], 1.12, 0.26), { midi: 60, offsetSec: 1.44, durSec: 0.2 },
    { midi: 63, offsetSec: 1.68, durSec: 0.22, technique: 'slide' }, { midi: 64, offsetSec: 1.94, durSec: 0.28 },
    ...triad([41, 48, 53, 57], 2.28, 0.34), ...triad([43, 50, 55, 59], 2.68, 0.34),
    ...triad([48, 55, 58, 64, 67], 3.12, 1.1, 0.03),
  ],
  // Krautrock hypnotic motorik 4/4 repeating pulse
  krautrock: () => {
    const out: GenreSampleNote[] = [];
    const bass = [45, 45, 45, 45, 43, 43, 45, 45, 45, 45, 48, 48, 45, 45, 45, 45];
    bass.forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.22, durSec: 0.2 });
      if (i % 4 === 2) out.push({ midi: m + 19, offsetSec: i * 0.22 + 0.02, durSec: 0.35 });
    });
    return out;
  },
  // Latin Rock Santana singing Dorian sustain melody
  latinrock: () => [
    ...triad([45, 52, 57, 60], 0, 0.45),
    { midi: 64, offsetSec: 0.48, durSec: 0.45, technique: 'bend' },
    { midi: 67, offsetSec: 0.98, durSec: 0.32 },
    { midi: 69, offsetSec: 1.34, durSec: 0.65, technique: 'vibrato' },
    ...triad([50, 57, 62, 66], 2.04, 0.45),
    { midi: 71, offsetSec: 2.54, durSec: 0.35 },
    { midi: 69, offsetSec: 2.94, durSec: 0.28 },
    { midi: 66, offsetSec: 3.26, durSec: 0.38 },
    { midi: 64, offsetSec: 3.68, durSec: 1.25, technique: 'vibrato' },
  ],
  // BRock 80s lush chorus Legião/Paralamas anthem riff
  brock: () => [
    ...arp([50, 57, 62, 66, 62, 57, 64, 57], 0, 0.2, 0.72),
    ...arp([45, 52, 57, 61, 57, 52, 59, 52], 1.6, 0.2, 0.72),
    ...arp([47, 54, 59, 62, 59, 54, 62, 54], 3.2, 0.2, 0.72),
    ...triad([43, 50, 55, 59, 62, 67], 4.8, 1.3, 0.03),
  ],
  // Visual Kei / J-Rock dramatic soaring harmonic climb
  jrock: () => {
    const out: GenreSampleNote[] = [];
    const melody = [64, 66, 67, 71, 69, 67, 66, 67, 71, 74, 72, 71, 69, 71, 76];
    melody.forEach((m, i) => {
      out.push({ midi: m, offsetSec: i * 0.17, durSec: i === 14 ? 1.1 : 0.24, technique: i === 14 ? 'vibrato' : undefined });
      if (i % 4 === 0) out.push(...pwr(40 + [0, 3, 5, 7][Math.floor(i / 4) % 4], i * 0.17, 0.65));
    });
    return out;
  },
  // Manguebeat heavy Chico Science maracatu syncopated groove
  manguebeat: () => [
    ...pwr(40, 0, 0.24), ...pwr(40, 0.28, 0.18), { midi: 55, offsetSec: 0.52, durSec: 0.22 },
    ...pwr(43, 0.78, 0.24), ...pwr(40, 1.06, 0.18), { midi: 52, offsetSec: 1.28, durSec: 0.22 },
    ...pwr(45, 1.56, 0.24), { midi: 57, offsetSec: 1.84, durSec: 0.2 }, { midi: 55, offsetSec: 2.08, durSec: 0.2 },
    ...pwr(43, 2.34, 0.24), ...pwr(40, 2.64, 0.22), ...pwr(40, 2.9, 1.0),
  ],
};

interface GenreSampleConfig {
  pattern: PatternKey;
  transpose?: number;
  timeScale?: number;
  rigOverride?: Partial<AmpRigSettings>;
}

/** Unique musical mapping for EVERY genre so no two genres play identical riffs */
const GENRE_CONFIG_BY_SLUG: Record<string, GenreSampleConfig> = {
  // Raízes & Origens
  'classical-music': { pattern: 'classical', rigOverride: { ampModel: 'clean-fender', pickup: 'acoustic', gain: 10, drivePedal: false, reverbMix: 34 } },
  'blues': { pattern: 'blues', transpose: 0, rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 32, reverbMix: 30 } },
  'gospel': { pattern: 'gospel', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 18, chorusOn: true, chorusMix: 20, reverbMix: 32 } },
  'country': { pattern: 'country', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 22, delayOn: true, delayTimeMs: 140, delayMix: 18 } },
  'folk': { pattern: 'folk', rigOverride: { ampModel: 'clean-fender', pickup: 'acoustic', gain: 10, drivePedal: false, reverbMix: 30 } },
  'rhythm-and-blues': { pattern: 'rnb', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 34, reverbMix: 26 } },
  'rock-and-roll': { pattern: 'rocknroll', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 42, drivePedal: false, reverbMix: 22 } },
  'rockabilly': { pattern: 'rockabilly', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 36, delayOn: true, delayTimeMs: 125, delayFeedback: 14, delayMix: 26, reverbMix: 24 } },
  'surf-rock': { pattern: 'surf', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 28, reverbMix: 58 } },

  // Rock Clássico & Psicodélico
  'beat-british-invasion': { pattern: 'british', rigOverride: { ampModel: 'crunch-blues', gain: 40, drivePedal: false } },
  'garage-rock': { pattern: 'garage', rigOverride: { ampModel: 'british-classic', gain: 68, drivePedal: true, driveAmount: 42, reverbMix: 18 } },
  'pop-rock': { pattern: 'poprock', rigOverride: { ampModel: 'crunch-blues', gain: 32, chorusOn: true, chorusMix: 14 } },
  'blues-rock': { pattern: 'bluesrock', rigOverride: { ampModel: 'crunch-blues', gain: 54, drivePedal: true, driveAmount: 30 } },
  'folk-rock': { pattern: 'folkrock12', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 20, chorusOn: true, chorusMix: 26, reverbMix: 30 } },
  'psychedelic-rock': { pattern: 'psych', rigOverride: { ampModel: 'british-classic', gain: 58, drivePedal: true, driveAmount: 36, delayOn: true, delayTimeMs: 420, delayFeedback: 36, delayMix: 28, chorusOn: true, chorusMix: 24 } },
  'baroque-pop': { pattern: 'baroque', rigOverride: { ampModel: 'clean-fender', gain: 16, reverbMix: 34 } },
  'classic-rock': { pattern: 'classicrock', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 56, drivePedal: true, driveAmount: 24 } },
  'art-rock': { pattern: 'artrock', rigOverride: { ampModel: 'british-classic', gain: 44, chorusOn: true, chorusMix: 22, delayOn: true, delayTimeMs: 360, delayMix: 22 } },
  'space-rock': { pattern: 'spacerock', rigOverride: { ampModel: 'british-classic', gain: 48, delayOn: true, delayTimeMs: 520, delayFeedback: 44, delayMix: 36, reverbMix: 46 } },
  'jazz-rock-fusion': { pattern: 'fusion', rigOverride: { ampModel: 'crunch-blues', pickup: 'humbucker', gain: 46, delayOn: true, delayTimeMs: 300, delayMix: 18 } },
  'proto-punk': { pattern: 'protopunk', rigOverride: { ampModel: 'british-classic', gain: 64, drivePedal: true, driveAmount: 38, reverbMix: 12 } },
  'country-rock': { pattern: 'countryrock', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 32, reverbMix: 26 } },
  'funk-rock': { pattern: 'funkrock', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 34, reverbMix: 20 } },
  'progressive-rock': { pattern: 'prog78', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 50, delayOn: true, delayTimeMs: 320, delayMix: 22 } },
  'soft-rock': { pattern: 'softrock', rigOverride: { ampModel: 'clean-fender', gain: 16, chorusOn: true, chorusMix: 24, reverbMix: 36 } },
  'glam-rock': { pattern: 'glamrock', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 58 } },
  'pub-rock': { pattern: 'pubrock', rigOverride: { ampModel: 'crunch-blues', gain: 48 } },
  'power-pop': { pattern: 'powerpop', rigOverride: { ampModel: 'british-classic', gain: 52 } },
  'synth-pop': { pattern: 'synthpop', rigOverride: { ampModel: 'clean-fender', gain: 14, chorusOn: true, chorusMix: 40, delayOn: true, delayTimeMs: 340, delayMix: 28 } },

  // Hard Rock, Arena & Southern
  'hard-rock': { pattern: 'hardrock', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 62, drivePedal: true, driveAmount: 32 } },
  'southern-rock': { pattern: 'southern', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 54, delayOn: true, delayTimeMs: 280, delayMix: 18 } },
  'arena-rock-aor': { pattern: 'arena', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 60, chorusOn: true, chorusMix: 20, delayOn: true, delayTimeMs: 380, delayMix: 28, reverbMix: 34 } },
  'heartland-rock': { pattern: 'heartland', rigOverride: { ampModel: 'crunch-blues', gain: 42, reverbMix: 24 } },
  'glam-metal': { pattern: 'glammetal', rigOverride: { ampModel: 'high-gain-modern', pickup: 'humbucker', gain: 68, chorusOn: true, chorusMix: 22, delayOn: true, delayTimeMs: 320, delayMix: 24 } },

  // Punk, Hardcore & Emo
  'punk-rock': { pattern: 'punk', rigOverride: { ampModel: 'british-classic', gain: 62, reverbMix: 10 } },
  'oi-street-punk': { pattern: 'streetpunk', transpose: 2, rigOverride: { ampModel: 'british-classic', gain: 64, reverbMix: 12 } },
  'hardcore-punk': { pattern: 'hardcore', rigOverride: { ampModel: 'high-gain-modern', gain: 70, reverbMix: 8 } },
  'pop-punk': { pattern: 'poppunk', transpose: -1, rigOverride: { ampModel: 'british-classic', gain: 60, reverbMix: 14 } },
  'skate-punk': { pattern: 'skatepunk', rigOverride: { ampModel: 'british-classic', gain: 66, reverbMix: 10 } },
  'folk-punk-celtic-punk': { pattern: 'celticpunk', rigOverride: { ampModel: 'british-classic', gain: 56 } },
  'crust-punk': { pattern: 'crust', rigOverride: { ampModel: 'high-gain-modern', gain: 76, bass: 66, mid: 42 } },
  'crossover-thrash': { pattern: 'crossover', rigOverride: { ampModel: 'high-gain-modern', gain: 74, mid: 48 } },
  'emocore': { pattern: 'emo', rigOverride: { ampModel: 'crunch-blues', gain: 46, reverbMix: 28 } },
  'post-hardcore': { pattern: 'posthardcore', rigOverride: { ampModel: 'british-classic', gain: 64, delayOn: true, delayTimeMs: 260, delayMix: 16 } },
  'ska-punk': { pattern: 'skapunk', rigOverride: { ampModel: 'crunch-blues', gain: 38, reverbMix: 18 } },
  'riot-grrrl': { pattern: 'riotgrrrl', rigOverride: { ampModel: 'british-classic', gain: 66, drivePedal: true, driveAmount: 36 } },
  'screamo': { pattern: 'screamo', rigOverride: { ampModel: 'high-gain-modern', gain: 68, reverbMix: 26 } },
  'psychobilly': { pattern: 'psychobilly', rigOverride: { ampModel: 'crunch-blues', gain: 48, delayOn: true, delayTimeMs: 130, delayMix: 26, reverbMix: 26 } },

  // Metal Clássico & Extremo
  'heavy-metal': { pattern: 'heavymetal', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 70, drivePedal: true, driveAmount: 36 } },
  'new-wave-of-british-heavy-metal': { pattern: 'nwobhm', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 68, drivePedal: true, driveAmount: 32 } },
  'doom-metal': { pattern: 'doom', rigOverride: { ampModel: 'high-gain-modern', gain: 78, bass: 72, treble: 48, reverbMix: 28 } },
  'speed-metal': { pattern: 'speed', rigOverride: { ampModel: 'british-classic', gain: 72, drivePedal: true, driveAmount: 38 } },
  'thrash-metal': { pattern: 'thrash', rigOverride: { ampModel: 'high-gain-modern', gain: 76, mid: 42, treble: 68, reverbMix: 8 } },
  'black-metal': { pattern: 'black', rigOverride: { ampModel: 'high-gain-modern', gain: 78, bass: 38, mid: 60, treble: 76, reverbMix: 40 } },
  'death-metal': { pattern: 'death', rigOverride: { ampModel: 'high-gain-modern', gain: 82, bass: 62, mid: 40, treble: 66, reverbMix: 10 } },
  'power-metal': { pattern: 'powermetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, delayOn: true, delayTimeMs: 320, delayMix: 20, reverbMix: 24 } },
  'grindcore': { pattern: 'grind', rigOverride: { ampModel: 'high-gain-modern', gain: 84, reverbMix: 6 } },
  'sludge-metal': { pattern: 'sludge', rigOverride: { ampModel: 'high-gain-modern', gain: 80, bass: 70, mid: 52, treble: 50, reverbMix: 22 } },
  'groove-metal': { pattern: 'groove', rigOverride: { ampModel: 'high-gain-modern', gain: 74, mid: 46, presence: 66, reverbMix: 10 } },
  'gothic-metal': { pattern: 'gothicmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, chorusOn: true, chorusMix: 24, reverbMix: 38 } },
  'folk-metal': { pattern: 'folkmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, reverbMix: 22 } },
  'melodic-death-metal': { pattern: 'melodeath', rigOverride: { ampModel: 'high-gain-modern', gain: 74, mid: 54, treble: 66, reverbMix: 14 } },
  'deathcore': { pattern: 'deathcore', rigOverride: { ampModel: 'high-gain-modern', gain: 82, bass: 66, mid: 44, treble: 68, reverbMix: 8 } },

  // Metal Moderno, Prog & Virtuoso
  'neoclassical-metal': { pattern: 'neoclassical', rigOverride: { ampModel: 'high-gain-modern', gain: 72, delayOn: true, delayTimeMs: 320, delayMix: 22, reverbMix: 24 } },
  'funk-metal': { pattern: 'funkmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 64, mid: 62 } },
  'progressive-metal': { pattern: 'progmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, delayOn: true, delayTimeMs: 340, delayMix: 20 } },
  'alternative-metal': { pattern: 'altmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, bass: 62, reverbMix: 20 } },
  'rap-rock-rap-metal': { pattern: 'raprock', rigOverride: { ampModel: 'british-classic', gain: 66, reverbMix: 10 } },
  'industrial-metal': { pattern: 'industrial', rigOverride: { ampModel: 'high-gain-modern', gain: 76, mid: 46, reverbMix: 12 } },
  'metalcore': { pattern: 'metalcore', rigOverride: { ampModel: 'high-gain-modern', gain: 76, mid: 48, reverbMix: 14 } },
  'symphonic-metal': { pattern: 'symphonic', rigOverride: { ampModel: 'high-gain-modern', gain: 70, reverbMix: 34 } },
  'nu-metal': { pattern: 'numetal', rigOverride: { ampModel: 'high-gain-modern', gain: 74, bass: 68, mid: 42, reverbMix: 12 } },
  'neue-deutsche-harte': { pattern: 'ndh', rigOverride: { ampModel: 'high-gain-modern', gain: 76, bass: 64, mid: 48, reverbMix: 16 } },
  'post-metal': { pattern: 'postmetal', rigOverride: { ampModel: 'high-gain-modern', gain: 68, delayOn: true, delayTimeMs: 440, delayMix: 28, reverbMix: 40 } },
  'djent': { pattern: 'djent', rigOverride: { ampModel: 'high-gain-modern', gain: 70, bass: 46, mid: 68, treble: 70, presence: 66, reverbMix: 10 } },

  // Alternativo, Grunge & Indie
  'new-wave': { pattern: 'newwave', rigOverride: { ampModel: 'clean-fender', gain: 18, chorusOn: true, chorusMix: 38, delayOn: true, delayTimeMs: 320, delayMix: 24 } },
  'post-punk': { pattern: 'postpunk', rigOverride: { ampModel: 'crunch-blues', gain: 36, chorusOn: true, chorusMix: 30, reverbMix: 28 } },
  'gothic-rock': { pattern: 'gothrock', rigOverride: { ampModel: 'clean-fender', gain: 22, chorusOn: true, chorusMix: 42, delayOn: true, delayTimeMs: 380, delayMix: 28, reverbMix: 38 } },
  'dance-punk': { pattern: 'dancepunk', rigOverride: { ampModel: 'crunch-blues', gain: 34, treble: 68, reverbMix: 10 } },
  'jangle-pop': { pattern: 'jangle', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 20, chorusOn: true, chorusMix: 28, reverbMix: 28 } },
  'alternative-rock': { pattern: 'altrock', rigOverride: { ampModel: 'british-classic', gain: 54, reverbMix: 22 } },
  'indie-rock': { pattern: 'indie', rigOverride: { ampModel: 'crunch-blues', pickup: 'single-coil', gain: 34, reverbMix: 24 } },
  'grunge': { pattern: 'grunge', rigOverride: { ampModel: 'british-classic', gain: 68, drivePedal: true, driveAmount: 42, reverbMix: 20 } },
  'madchester-baggy': { pattern: 'madchester', rigOverride: { ampModel: 'crunch-blues', gain: 38, chorusOn: true, chorusMix: 28, delayOn: true, delayTimeMs: 280, delayMix: 24 } },
  'stoner-rock': { pattern: 'stoner', rigOverride: { ampModel: 'high-gain-modern', gain: 74, bass: 72, mid: 56, treble: 48, reverbMix: 26 } },
  'britpop': { pattern: 'britpop', rigOverride: { ampModel: 'british-classic', gain: 52, reverbMix: 28 } },
  'post-grunge': { pattern: 'postgrunge', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 64, reverbMix: 22 } },
  'post-punk-revival': { pattern: 'ppr', rigOverride: { ampModel: 'crunch-blues', gain: 44, treble: 66, reverbMix: 16 } },

  // Post, Shoegaze & Experimental
  'industrial-rock': { pattern: 'indrock', rigOverride: { ampModel: 'high-gain-modern', gain: 72, mid: 48, reverbMix: 14 } },
  'no-wave': { pattern: 'nowave', rigOverride: { ampModel: 'british-classic', gain: 64, treble: 72, reverbMix: 18 } },
  'neo-psychedelia': { pattern: 'neopsych', rigOverride: { ampModel: 'clean-fender', gain: 26, chorusOn: true, chorusMix: 40, delayOn: true, delayTimeMs: 420, delayFeedback: 36, delayMix: 30, reverbMix: 42 } },
  'noise-rock': { pattern: 'noise', rigOverride: { ampModel: 'high-gain-modern', gain: 78, drivePedal: true, driveAmount: 44, reverbMix: 32 } },
  'shoegaze-dream-pop': { pattern: 'shoegaze', rigOverride: { ampModel: 'british-classic', gain: 54, chorusOn: true, chorusMix: 44, delayOn: true, delayTimeMs: 460, delayFeedback: 44, delayMix: 36, reverbMix: 62 } },
  'math-rock': { pattern: 'mathrock', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 18, reverbMix: 24 } },
  'slowcore': { pattern: 'slowcore', rigOverride: { ampModel: 'clean-fender', gain: 16, reverbMix: 48 } },
  'post-rock': { pattern: 'postrock', rigOverride: { ampModel: 'clean-fender', gain: 28, delayOn: true, delayTimeMs: 440, delayFeedback: 42, delayMix: 34, reverbMix: 52 } },

  // Global & Rock Brasileiro
  'anatolian-rock': { pattern: 'anatolian', rigOverride: { ampModel: 'british-classic', gain: 58, drivePedal: true, driveAmount: 34, delayOn: true, delayTimeMs: 360, delayMix: 26 } },
  'tropicalia': { pattern: 'tropicalia', rigOverride: { ampModel: 'crunch-blues', gain: 42, drivePedal: true, driveAmount: 24, reverbMix: 26 } },
  'krautrock': { pattern: 'krautrock', rigOverride: { ampModel: 'crunch-blues', gain: 38, delayOn: true, delayTimeMs: 380, delayFeedback: 38, delayMix: 28 } },
  'latin-rock': { pattern: 'latinrock', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 58, reverbMix: 30 } },
  'brazilian-rock-brock': { pattern: 'brock', rigOverride: { ampModel: 'clean-fender', pickup: 'single-coil', gain: 26, chorusOn: true, chorusMix: 36, delayOn: true, delayTimeMs: 320, delayMix: 22, reverbMix: 32 } },
  'visual-kei-j-rock': { pattern: 'jrock', rigOverride: { ampModel: 'high-gain-modern', gain: 68, delayOn: true, delayTimeMs: 320, delayMix: 22, reverbMix: 26 } },
  'manguebeat': { pattern: 'manguebeat', rigOverride: { ampModel: 'british-classic', pickup: 'humbucker', gain: 62, reverbMix: 16 } },
};

const FAMILY_FALLBACK_PATTERN: Record<Exclude<GenreFamily, 'Todos'>, PatternKey> = {
  'Raízes & Origens': 'blues',
  'Rock Clássico & Psicodélico': 'classicrock',
  'Hard Rock, Arena & Southern': 'hardrock',
  'Punk, Hardcore & Emo': 'punk',
  'Metal Clássico & Extremo': 'heavymetal',
  'Metal Moderno, Prog & Virtuoso': 'progmetal',
  'Alternativo, Grunge & Indie': 'altrock',
  'Post, Shoegaze & Experimental': 'shoegaze',
  'Global & Rock Brasileiro': 'brock',
};

const FAMILY_VARIATION_SHIFT: Record<Exclude<GenreFamily, 'Todos'>, number> = {
  'Raízes & Origens': 5,             // I -> IV classic blues/rock'n'roll progression
  'Rock Clássico & Psicodélico': 5,  // I -> IV classic lift
  'Hard Rock, Arena & Southern': -2, // I -> bVII arena rock push
  'Punk, Hardcore & Emo': 5,         // I -> IV chorus energy
  'Metal Clássico & Extremo': 3,     // i -> bIII heavy shift
  'Metal Moderno, Prog & Virtuoso': 2, // chromatic/modal step-up
  'Alternativo, Grunge & Indie': 5,  // quiet-loud IV turn
  'Post, Shoegaze & Experimental': 7, // atmospheric V swell
  'Global & Rock Brasileiro': 5,     // rhythmic IV response
};

function clampGenreMidi(m: number): number {
  return Math.max(34, Math.min(84, m));
}

function extendGenreExcerpt(
  base: GenreSampleNote[],
  family: Exclude<GenreFamily, 'Todos'>
): GenreSampleNote[] {
  const sorted = [...base].sort((a, b) => a.offsetSec - b.offsetSec);
  if (sorted.length === 0) return sorted;

  const baseEnd = Math.max(...sorted.map((n) => n.offsetSec + n.durSec));
  if (baseEnd >= 8.8 && baseEnd <= 13.5) return sorted;

  const out: GenreSampleNote[] = sorted.map((n) => ({ ...n }));
  const shift = FAMILY_VARIATION_SHIFT[family];
  let cursor = baseEnd + 0.14;

  // Section B: Harmonic variation (IV / bIII / bVII / V lift)
  const bLen = Math.min(baseEnd, Math.max(2.6, 10.6 - cursor));
  const bSlice = sorted.filter((n) => n.offsetSec < bLen - 0.15);
  const sectionB = bSlice.length >= 4 ? bSlice : sorted;

  sectionB.forEach((n) => {
    const shifted = n.midi > 73 ? n.midi + shift - 12 : n.midi + shift;
    out.push({
      midi: clampGenreMidi(shifted),
      offsetSec: Math.round((cursor + n.offsetSec) * 1000) / 1000,
      durSec: n.durSec,
      technique: n.technique,
    });
  });

  cursor = Math.max(...out.map((n) => n.offsetSec + n.durSec)) + 0.14;

  // If still short (e.g. fast punk/grind/thrash riffs), add Section C (signature hook return)
  if (cursor < 8.4) {
    const remaining = Math.max(1.8, Math.min(baseEnd, 11.4 - cursor));
    const cSlice = sorted.filter((n) => n.offsetSec < remaining);
    cSlice.forEach((n) => {
      out.push({
        midi: clampGenreMidi(n.midi),
        offsetSec: Math.round((cursor + n.offsetSec) * 1000) / 1000,
        durSec: n.durSec,
        technique: n.technique,
      });
    });
    cursor = Math.max(...out.map((n) => n.offsetSec + n.durSec)) + 0.14;
  }

  // Final ringing tonic cadence ending cleanly around 9.2–13.0s
  const tonicBass = sorted.find((n) => n.midi <= 54)?.midi ?? sorted[0].midi;
  const finalDur = Math.max(1.15, Math.min(2.1, 12.2 - cursor));
  const isCleanFamily =
    family === 'Post, Shoegaze & Experimental' ||
    family === 'Raízes & Origens' ||
    family === 'Global & Rock Brasileiro';
  const finalChord = isCleanFamily
    ? [tonicBass, tonicBass + 7, tonicBass + 12, tonicBass + 16]
    : [tonicBass, tonicBass + 7, tonicBass + 12];

  finalChord.forEach((m, i) => {
    out.push({
      midi: clampGenreMidi(m),
      offsetSec: Math.round((cursor + i * 0.022) * 1000) / 1000,
      durSec: finalDur,
      technique: i === finalChord.length - 1 ? 'vibrato' : undefined,
    });
  });

  return out.sort((a, b) => a.offsetSec - b.offsetSec);
}

export function getGenreSample(slug: string, family: Exclude<GenreFamily, 'Todos'>): GenreSampleResult {
  const cfg = GENRE_CONFIG_BY_SLUG[slug];
  const patternKey = cfg?.pattern ?? FAMILY_FALLBACK_PATTERN[family];
  const baseNotes = PATTERNS[patternKey]();
  const transpose = cfg?.transpose ?? 0;
  const timeScale = cfg?.timeScale ?? 1;
  const shaped = transpose === 0 && timeScale === 1 ? baseNotes : shiftNotes(baseNotes, transpose, timeScale);
  return {
    notes: extendGenreExcerpt(shaped, family),
    rigOverride: cfg?.rigOverride,
  };
}
