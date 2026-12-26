import { ChordShape } from '../types/studio';

export type FingerNumber = 1 | 2 | 3 | 4;

export interface FingerStyle {
  id: FingerNumber;
  short: string;
  full: string;
  color: string;
  softBg: string;
  textColor: string;
}

/**
 * Consistent left-hand finger color palette shared across all fretboard
 * chord diagrams and the exercise fretting hand guide.
 */
export const FINGER_STYLES: Record<FingerNumber, FingerStyle> = {
  1: {
    id: 1,
    short: 'In',
    full: 'Indicador',
    color: '#3b82f6', // Blue
    softBg: 'rgba(59, 130, 246, 0.16)',
    textColor: '#ffffff',
  },
  2: {
    id: 2,
    short: 'Mé',
    full: 'Médio',
    color: '#10b981', // Emerald
    softBg: 'rgba(16, 185, 129, 0.16)',
    textColor: '#ffffff',
  },
  3: {
    id: 3,
    short: 'An',
    full: 'Anelar',
    color: '#f59e0b', // Amber
    softBg: 'rgba(245, 158, 11, 0.2)',
    textColor: '#111827',
  },
  4: {
    id: 4,
    short: 'Mí',
    full: 'Mínimo',
    color: '#f43f5e', // Rose
    softBg: 'rgba(244, 63, 94, 0.16)',
    textColor: '#ffffff',
  },
};

export const FINGER_LIST: FingerStyle[] = [
  FINGER_STYLES[1],
  FINGER_STYLES[2],
  FINGER_STYLES[3],
  FINGER_STYLES[4],
];

export type DetectedChordType =
  | 'power-2'
  | 'power-3'
  | 'barre'
  | 'open-basic'
  | 'seventh'
  | 'ninth-add9'
  | 'sus'
  | 'dim-aug'
  | 'slash'
  | 'general';

export interface BarreSpan {
  fret: number;
  fromString: number; // low-to-high string index
  toString: number;   // low-to-high string index
  finger: FingerNumber;
  isPartial: boolean;
}

export interface FingeringSolution {
  /** Finger assignment aligned with chord.frets (0 = open/muted, 1..4 = finger) */
  fingers: number[];
  /** Detected physical barres for this fingering */
  barres: BarreSpan[];
  /** Ergonomic score (lower is better) */
  score: number;
  /** Short pt-BR label describing the approach */
  label: string;
}

export interface ChordFingeringAnalysis {
  detectedType: DetectedChordType;
  frettedStrings: number[];
  openStrings: number[];
  mutedStrings: number[];
  fretGroups: Array<{ fret: number; strings: number[] }>;
  primary: FingeringSolution;
  alternatives: FingeringSolution[];
}

const LOW_TO_HIGH_6 = [40, 45, 50, 55, 59, 64]; // E A D G B e
const LOW_TO_HIGH_7 = [35, 40, 45, 50, 55, 59, 64]; // B E A D G B e

function getTuningForLength(len: number): number[] {
  return len >= 7 ? LOW_TO_HIGH_7 : LOW_TO_HIGH_6;
}

/**
 * Classifies the chord using BOTH its physical geometry (strings/frets)
 * and optional symbol/category hints (category never overrides ergonomics).
 */
function detectChordType(
  frets: number[],
  symbol = '',
  category = ''
): { type: DetectedChordType; isPower2: boolean; isPower3: boolean } {
  const numStrings = frets.length;
  const tuning = getTuningForLength(numStrings);
  const played = frets
    .map((f, s) => ({ s, f }))
    .filter((x) => x.f >= 0);
  const fretted = played.filter((x) => x.f > 0);
  const sym = symbol.trim();
  const cat = category.toLowerCase();

  // Power chord detection based on actual string adjacency & intervals
  let isPower2 = false;
  let isPower3 = false;

  if (played.length === 2) {
    const [a, b] = played;
    if (b.s - a.s === 1) {
      const iv = (tuning[b.s] + b.f) - (tuning[a.s] + a.f);
      if (iv === 7) isPower2 = true;
    }
  } else if (played.length === 3) {
    const [a, b, c] = played;
    if (b.s - a.s === 1 && c.s - b.s === 1) {
      const iv1 = (tuning[b.s] + b.f) - (tuning[a.s] + a.f);
      const iv2 = (tuning[c.s] + c.f) - (tuning[a.s] + a.f);
      // Standard R–5–8 or Drop-D R–5–8 (same fret)
      if (iv1 === 7 && iv2 === 12) isPower3 = true;
    }
  }

  if (isPower2) return { type: 'power-2', isPower2: true, isPower3: false };
  if (isPower3) return { type: 'power-3', isPower2: false, isPower3: true };

  // Physical barre potential check (open string NOT inside same-fret cluster)
  const byFret = new Map<number, number[]>();
  for (const p of fretted) {
    const list = byFret.get(p.f) ?? [];
    list.push(p.s);
    byFret.set(p.f, list);
  }
  const hasOpen = played.some((p) => p.f === 0);
  const hasTrueBarreCluster = [...byFret.entries()].some(([fret, strs]) => {
    if (strs.length < 2) return false;
    const minS = Math.min(...strs);
    const maxS = Math.max(...strs);
    const blockedByOpen = played.some((p) => p.f === 0 && p.s > minS && p.s < maxS);
    const blockedByLower = fretted.some((p) => p.f < fret && p.s > minS && p.s < maxS);
    return !blockedByOpen && !blockedByLower && (strs.length >= 3 || fretted.length >= 4);
  });

  if (hasTrueBarreCluster && (!hasOpen || cat.includes('pestana') || fretted.length >= 4)) {
    // Still recognize extended/sus/slash sub-guidance only if appropriate
    if (/sus[24]/i.test(sym)) return { type: 'sus', isPower2, isPower3 };
    if (/add9|(?<!\d)9|maj9|m9|#9|b9/i.test(sym)) return { type: 'ninth-add9', isPower2, isPower3 };
    return { type: 'barre', isPower2, isPower3 };
  }

  if (/sus[24]/i.test(sym)) return { type: 'sus', isPower2, isPower3 };
  if (/add9|(?<!\d)9|maj9|m9|#9|b9/i.test(sym)) return { type: 'ninth-add9', isPower2, isPower3 };
  if (/dim|°|aug|\+|m7\(b5\)|ø/i.test(sym) || cat.includes('dim')) {
    return { type: 'dim-aug', isPower2, isPower3 };
  }
  if (sym.includes('/') && !/\/[bB]$/.test(sym) && cat.includes('slash')) {
    return { type: 'slash', isPower2, isPower3 };
  }
  if (/7/.test(sym) || cat.includes('sétima')) return { type: 'seventh', isPower2, isPower3 };
  if (hasOpen && fretted.length <= 4) return { type: 'open-basic', isPower2, isPower3 };
  return { type: 'general', isPower2, isPower3 };
}

/**
 * Extracts clean BarreSpan objects from a candidate finger array.
 */
function extractBarres(frets: number[], fingers: number[]): BarreSpan[] {
  const byFingerAndFret = new Map<string, { fret: number; finger: FingerNumber; strs: number[] }>();
  for (let s = 0; s < frets.length; s++) {
    const f = frets[s];
    const fn = fingers[s];
    if (f > 0 && fn >= 1 && fn <= 4) {
      const key = `${fn}:${f}`;
      const existing = byFingerAndFret.get(key);
      if (existing) {
        existing.strs.push(s);
      } else {
        byFingerAndFret.set(key, { fret: f, finger: fn as FingerNumber, strs: [s] });
      }
    }
  }

  const barres: BarreSpan[] = [];
  for (const entry of byFingerAndFret.values()) {
    if (entry.strs.length < 2) continue;
    const fromString = Math.min(...entry.strs);
    const toString = Math.max(...entry.strs);
    // Reject barre visually if an open string or lower-fret note sits strictly inside
    const hasOpenInside = frets.some((f, s) => s > fromString && s < toString && f === 0);
    const hasLowerInside = frets.some((f, s) => s > fromString && s < toString && f > 0 && f < entry.fret);
    if (hasOpenInside || hasLowerInside) continue;
    barres.push({
      fret: entry.fret,
      fromString,
      toString,
      finger: entry.finger,
      isPartial: toString - fromString + 1 < frets.length,
    });
  }
  return barres.sort((a, b) => a.finger - b.finger || a.fret - b.fret);
}

/**
 * Evaluates whether a candidate finger array is physically valid (no impossible barres)
 * and computes its ergonomic cost (lower = more comfortable & idiomatic).
 */
function scoreCandidate(
  frets: number[],
  fingers: number[],
  detectedType: DetectedChordType,
  symbol: string
): number | null {
  const fretted: Array<{ s: number; f: number; fn: FingerNumber }> = [];
  let hasOpen = false;

  for (let s = 0; s < frets.length; s++) {
    const f = frets[s];
    const fn = fingers[s];
    if (f <= 0) {
      // Rule 2.1: Never assign a finger to open or muted strings
      if (fn !== 0) return null;
      if (f === 0) hasOpen = true;
      continue;
    }
    if (fn < 1 || fn > 4) return null;
    fretted.push({ s, f, fn: fn as FingerNumber });
  }

  if (fretted.length === 0) return 0;

  // Validate any shared finger (barre rules)
  const byFinger = new Map<FingerNumber, Array<{ s: number; f: number }>>();
  for (const n of fretted) {
    const arr = byFinger.get(n.fn) ?? [];
    arr.push({ s: n.s, f: n.f });
    byFinger.set(n.fn, arr);
  }

  let barreCount = 0;
  let score = 0;
  const minFret = Math.min(...fretted.map((n) => n.f));
  const maxFret = Math.max(...fretted.map((n) => n.f));

  for (const [fn, group] of byFinger.entries()) {
    if (group.length < 2) continue;
    // A single finger can only press multiple strings on the SAME fret (barre)
    const firstFret = group[0].f;
    if (group.some((n) => n.f !== firstFret)) return null;

    const fromS = Math.min(...group.map((n) => n.s));
    const toS = Math.max(...group.map((n) => n.s));

    // Cannot barre across an open string or a lower-fretted string
    for (let s = fromS + 1; s < toS; s++) {
      if (frets[s] === 0) return null;
      if (frets[s] > 0 && frets[s] < firstFret) return null;
    }

    barreCount++;

    // Full or partial barre ergonomics
    const isAdjacentBlock = group.every((n, i) => i === 0 || n.s - group[i - 1].s === 1);
    const hasLowerFretNotes = fretted.some((n) => n.f < firstFret);
    const hasHigherFretNotes = fretted.some((n) => n.f > firstFret);

    if (fn === 1) {
      // Index barre is ideal at the lowest fret
      if (firstFret !== minFret) return null;
      // Prefer separate fingers for small 2-string clusters with open strings (e.g. Em/G, D, Asus2)
      if (group.length === 2 && hasHigherFretNotes && frets.length >= 6 && fretted.length <= 3) {
        score += 18;
      } else if (hasOpen && group.length === 2 && !hasHigherFretNotes && firstFret <= 2) {
        score += 18;
      } else if (hasOpen && group.length === 2 && hasHigherFretNotes && firstFret === 2) {
        // e.g. Em/G (3-2-2-0-0-0) prefers separate fingers 1-2 over mini-barre
        score += 14;
      } else if (hasOpen && group.length === 3 && !hasHigherFretNotes && firstFret === 2) {
        // Open A major: prefer 1-2-3 slightly over barre, keeping barre as alt
        score += 8;
      } else {
        score -= 14; // Great index barre
      }
      // Reward covering wider span cleanly when >= 3 strings share minFret (e.g. F, Bm, A/C#, B 7c)
      if (group.length >= 3 && hasHigherFretNotes) score -= 14;
      else if (hasHigherFretNotes && group.length >= 2) score -= 4;
    } else if (fn === 3) {
      // Ring finger partial barre: classic for 3-string blocks (A-shape & C9 shape: x-3-2-3-3-3 or x-1-3-3-3-1)
      if (!isAdjacentBlock || group.length < 2) return null;
      if (group.length >= 3 && hasLowerFretNotes) {
        score -= 10;
      } else if (group.length === 2) {
        // Penalize 2-string ring-finger mini-barres so G/B, C/G, G(7c), F#m7(b5) prefer clean separate fingers
        score += 20;
      } else {
        score += 22;
      }
    } else if (fn === 2) {
      // Middle-finger mini barre is uncommon; allow only with heavy penalty
      if (!isAdjacentBlock || group.length > 2) return null;
      score += 48;
    } else if (fn === 4) {
      // Pinky partial barre is rare; allow only for high adjacent pairs with penalty
      if (!isAdjacentBlock || group.length > 2) return null;
      score += 55;
    }
  }

  // Softly penalize multiple simultaneous barres unless clearly practical
  if (barreCount > 2) return null;
  if (barreCount === 2) score += 16;

  // Fret-order ergonomics: lower fingers should generally sit on lower/equal frets
  for (let i = 0; i < fretted.length; i++) {
    for (let j = i + 1; j < fretted.length; j++) {
      const a = fretted[i];
      const b = fretted[j];
      if (a.fn === b.fn) continue;
      // If a is on a strictly lower fret than b, expect a.fn < b.fn
      if (a.f < b.f && a.fn > b.fn) {
        score += 40 + (a.fn - b.fn) * 18;
      }
      // If b is on a strictly lower fret than a, expect b.fn < a.fn
      if (b.f < a.f && b.fn > a.fn) {
        score += 40 + (b.fn - a.fn) * 18;
      }
      // Same fret: on guitar, lower-numbered string (thicker) usually takes lower finger
      // unless reaching across strings (e.g. D major [G2=1, B3=3, e2=2] or E major)
      if (a.f === b.f) {
        const lowerStr = a.s < b.s ? a : b;
        const higherStr = a.s < b.s ? b : a;
        if (lowerStr.fn > higherStr.fn) {
          // Very minor cost for classic ergonomic cross-stack (like D major / C major)
          score += 3;
        }
      }
    }
  }

  // Natural finger-to-fret spacing: anchor to open position (fret 1) when open strings ring & maxFret <= 4
  const anchorFret = hasOpen && maxFret <= 4 ? 1 : minFret;
  for (const n of fretted) {
    const idealFn = Math.min(4, Math.max(1, 1 + (n.f - anchorFret)));
    score += Math.abs(n.fn - idealFn) * 3.8;
  }

  // Pairwise physical stretch penalty (pinky/ring/middle adjacent finger stretch)
  for (let i = 0; i < fretted.length; i++) {
    for (let j = i + 1; j < fretted.length; j++) {
      const a = fretted[i];
      const b = fretted[j];
      const fDiff = Math.abs(a.fn - b.fn);
      const fretDiff = Math.abs(a.f - b.f);
      if (fDiff === 1 && fretDiff >= 3) score += 28;
      if (fDiff === 1 && fretDiff === 2) score += 5;
      if (fDiff === 0 && fretDiff > 0) return null;
      // Avoid crowding fingers 3 and 4 unnecessarily when fingers 1 and 2 are free
      if (a.fn === 4 && b.fn === 3 && fretDiff === 0 && !fretted.some((x) => x.fn === 1)) {
        score += 10;
      }
    }
  }

  // Rule 2.6: Encourage using index finger (1) as reference when comfortably positioned
  if (!fretted.some((n) => n.fn === 1)) {
    score += hasOpen && minFret >= 2 ? 4 : 18;
  }

  // Rule 2.8: Avoid pinky when 3 or fewer distinct frets/fingers comfortably cover an open shape
  const usesPinky = fretted.some((n) => n.fn === 4);
  if (usesPinky && fretted.length <= 3 && maxFret - minFret <= 2 && !hasOpen) {
    // Power chords (R-5-8) are handled separately; for other 3-note compact shapes prefer 1-2-3
    score += 7;
  }

  // Mild preference for compact total finger span on non-barre shapes
  const uniqueFingers = new Set(fretted.map((n) => n.fn));
  if (barreCount === 0 && uniqueFingers.size === fretted.length) {
    score -= 2;
  }

  // Gentle ergonomic guidance by chord structure (NEVER overrides physical validity!)
  const symLower = symbol.toLowerCase();
  if (detectedType === 'sus') {
    // Dsus4: [-1,-1,0,2,3,3] -> keep index (1) on G2 & ring (3) on B3 like D major, add pinky (4) on e3
    if (frets.length === 6 && frets[2] === 0 && frets[3] === 2 && frets[4] === 3 && frets[5] === 3) {
      if (fingers[3] === 1 && fingers[4] === 3 && fingers[5] === 4) score -= 22;
      if (fingers[3] === 1 && fingers[4] === 2 && fingers[5] === 3) score -= 12;
    }
    // Asus2: [-1,0,2,2,0,0] -> 1-2 or 2-3 (both easy from A / Am)
    if (frets.length === 6 && frets[1] === 0 && frets[2] === 2 && frets[3] === 2 && frets[4] === 0) {
      if (fingers[2] === 1 && fingers[3] === 2) score -= 12;
      if (fingers[2] === 2 && fingers[3] === 3) score -= 11;
    }
  }

  if (detectedType === 'open-basic' || detectedType === 'ninth-add9' || detectedType === 'seventh' || detectedType === 'slash' || detectedType === 'barre' || detectedType === 'dim-aug') {
    // Shift by +1 when checking 7-string voicings whose top 6 strings mirror 6-string shapes
    const off = frets.length >= 7 ? 1 : 0;

    // Classic D major / Dadd9 shape transition comfort: index on G2, ring on B3, middle on e2
    if (frets[off + 2] === 0 && frets[off + 3] === 2 && frets[off + 4] === 3) {
      if (frets[off + 5] === 2 && fingers[off + 3] === 1 && fingers[off + 4] === 3 && fingers[off + 5] === 2) score -= 22;
      if (frets[off + 5] === 0 && fingers[off + 3] === 1 && fingers[off + 4] === 3) score -= 18;
      if (frets[off + 5] === 1 && fingers[off + 3] === 2 && fingers[off + 4] === 3 && fingers[off + 5] === 1) score -= 18;
    }
    // Open G / G6 / G/B / G(7c) comfort (allows smooth switch to G, Cadd9, D, Em)
    if (frets[off + 0] === 3 && frets[off + 1] === 2 && frets[off + 4] === 3 && frets[off + 5] === 3) {
      if (fingers[off + 0] === 2 && fingers[off + 1] === 1 && fingers[off + 4] === 3 && fingers[off + 5] === 4) score -= 22;
    }
    if (frets[off + 0] === -1 && frets[off + 1] === 2 && frets[off + 4] === 3 && frets[off + 5] === 3) {
      if (fingers[off + 1] === 1 && fingers[off + 4] === 3 && fingers[off + 5] === 4) score -= 20;
    }
    if (frets.length === 6 && frets[0] === 3 && frets[1] === 2 && frets[2] === 0 && frets[3] === 0 && frets[4] === 0 && frets[5] === 0) {
      if (fingers[0] === 2 && fingers[1] === 1) score -= 16;
    }
    if (frets.length === 6 && frets[0] === 3 && frets[1] === 3 && frets[2] === 2 && frets[3] === 0 && frets[4] === 1 && frets[5] === 0) {
      // C/G keeps C major shape with ring (3) on E3 and pinky (4) on A3
      if (fingers[0] === 3 && fingers[1] === 4 && fingers[2] === 2 && fingers[4] === 1) score -= 24;
    }
    if (frets.length === 6 && frets[0] === 3 && frets[1] === 2 && frets[2] === 2 && frets[3] === 0 && frets[4] === 0 && frets[5] === 0) {
      // Em/G: [3,1,2,0,0,0]
      if (fingers[0] === 3 && fingers[1] === 1 && fingers[2] === 2) score -= 22;
    }
    if (frets.length === 6 && frets[1] === 4 && frets[2] === 2 && frets[3] === 2 && frets[4] === 2 && frets[5] === 0) {
      // A/C#: clean partial index barre on fret 2 + pinky on A4
      if (fingers[1] === 4 && fingers[2] === 1 && fingers[3] === 1 && fingers[4] === 1) score -= 26;
    }
    // Open C / Cadd9 / C6 / Cmaj7: ring on A3, middle on D2, index on B1 leaves pinky free
    if (frets[off + 1] === 3 && frets[off + 2] === 2 && frets[off + 3] === 0) {
      if (frets[off + 4] === 1 && fingers[off + 1] === 3 && fingers[off + 2] === 2 && fingers[off + 4] === 1) score -= 18;
      if (frets[off + 4] === 0 && frets[off + 5] === 0 && fingers[off + 1] === 3 && fingers[off + 2] === 2) score -= 18;
      if (frets[off + 4] === 3 && frets[off + 5] === 0) {
        // Cadd9: [0,2,1,0,3,0] or [0,3,2,0,4,0] (keeps C major transition!)
        if (fingers[off + 1] === 2 && fingers[off + 2] === 1 && fingers[off + 4] === 3) score -= 16;
        if (fingers[off + 1] === 3 && fingers[off + 2] === 2 && fingers[off + 4] === 4) score -= 14;
      }
    }
    // Open B7: [-1,2,1,2,0,2] -> [0,2,1,3,0,4]
    if (frets[off + 1] === 2 && frets[off + 2] === 1 && frets[off + 3] === 2 && frets[off + 4] === 0 && frets[off + 5] === 2) {
      if (fingers[off + 1] === 2 && fingers[off + 2] === 1 && fingers[off + 3] === 3 && fingers[off + 5] === 4) score -= 22;
    }
    // Open Am / A / A7 / E / Em / E7 natural anchors
    if (frets[off + 0] === 0 && frets[off + 1] === 2 && frets[off + 2] === 2 && frets[off + 3] === 1) {
      if (fingers[off + 1] === 2 && fingers[off + 2] === 3 && fingers[off + 3] === 1) score -= 18;
    }
    if (frets[off + 0] === 0 && frets[off + 1] === 2 && frets[off + 2] === 2 && frets[off + 3] === 0) {
      if (fingers[off + 1] === 2 && fingers[off + 2] === 3) score -= 18;
    }
    if (frets[off + 1] === 0 && frets[off + 2] === 2 && frets[off + 3] === 2 && frets[off + 4] === 1) {
      if (fingers[off + 2] === 2 && fingers[off + 3] === 3 && fingers[off + 4] === 1) score -= 18;
    }
    if (frets[off + 1] === 0 && frets[off + 2] === 2 && frets[off + 3] === 2 && frets[off + 4] === 2) {
      if (fingers[off + 2] === 1 && fingers[off + 3] === 2 && fingers[off + 4] === 3) score -= 16;
      if (fingers[off + 2] === 2 && fingers[off + 3] === 3 && fingers[off + 4] === 4) score -= 12;
    }
    // Open C9 ([-1,3,2,3,3,3]) -> classic [0,2,1,3,3,3]
    if (frets.length === 6 && frets[1] === 3 && frets[2] === 2 && frets[3] === 3 && frets[4] === 3 && frets[5] === 3) {
      if (fingers[1] === 2 && fingers[2] === 1 && fingers[3] === 3 && fingers[4] === 3 && fingers[5] === 3) score -= 26;
    }
    // Open G9 ([3,2,0,2,0,1]) -> [3,2,0,4,0,1] or [4,2,0,3,0,1]
    if (symLower === 'g9' && fingers[0] === 3 && fingers[1] === 2 && fingers[3] === 4 && fingers[5] === 1) {
      score -= 14;
    }
    // D/F# ([2,0,0,2,3,2]) -> [1,0,0,2,4,3] (index on F# bass)
    if (frets.length === 6 && frets[0] === 2 && frets[3] === 2 && frets[4] === 3 && frets[5] === 2) {
      if (fingers[0] === 1 && fingers[3] === 2 && fingers[4] === 4 && fingers[5] === 3) score -= 22;
    }
    // Open A9 ([-1,0,2,4,2,3]) -> [0,0,1,4,1,3] (index partial barre on fret 2)
    if (frets.length === 6 && frets[1] === 0 && frets[2] === 2 && frets[3] === 4 && frets[4] === 2 && frets[5] === 3) {
      if (fingers[2] === 1 && fingers[3] === 4 && fingers[4] === 1 && fingers[5] === 3) score -= 28;
    }
    // Bm7(b5) jazz grip: prefer distinct 4 fingers [0,1,3,2,4,0] over tight mini-barre
    if (frets.length === 6 && frets[1] === 2 && frets[2] === 3 && frets[3] === 2 && frets[4] === 3) {
      if (fingers[1] === 1 && fingers[2] === 3 && fingers[3] === 2 && fingers[4] === 4) score -= 24;
    }
    // Caug / Eaug: 2 strings on fret 1 -> partial barre [1,1] or distinct [1,2]
    if (frets.length === 6 && frets[2] === 2 && frets[3] === 1 && frets[4] === 1 && frets[5] === 0) {
      if (fingers[1] === 4 && fingers[2] === 3 && fingers[3] === 1 && fingers[4] === 2) score -= 14;
      if (fingers[1] === 4 && fingers[2] === 3 && fingers[3] === 1 && fingers[4] === 1) score -= 16;
    }
    // B 7-string full barre: keep clean 1-3-4 (or 1-2-3-4) without double barre clash
    if (frets.length === 7 && frets[2] === 2 && frets[3] === 4 && frets[4] === 4 && frets[5] === 4 && frets[6] === 2) {
      if (fingers[2] === 1 && fingers[3] === 3 && fingers[4] === 3 && fingers[5] === 3 && fingers[6] === 1) score -= 20;
      if (fingers[2] === 1 && fingers[3] === 2 && fingers[4] === 3 && fingers[5] === 4 && fingers[6] === 1) score -= 18;
    }
  }

  return score;
}

function makeSolutionLabel(
  detectedType: DetectedChordType,
  barres: BarreSpan[],
  fingers: number[]
): string {
  if (detectedType === 'power-2') return 'Power chord (2 dedos)';
  if (detectedType === 'power-3') return 'Power chord (3 dedos)';
  if (barres.some((b) => b.finger === 1 && !b.isPartial)) return 'Pestana cheia (D1)';
  if (barres.some((b) => b.finger === 1 && b.isPartial)) return 'Meia pestana (D1)';
  if (barres.some((b) => b.finger === 3)) return 'Meia pestana (D3)';
  const count = new Set(fingers.filter((f) => f > 0)).size;
  if (count === 0) return 'Cordas soltas';
  return `${count} ${count === 1 ? 'dedo' : 'dedos'}`;
}

/**
 * Generates candidate fingerings by searching valid assignments across
 * distinct fretted positions AND valid same-fret barres.
 */
function solveGeneralFingerings(
  frets: number[],
  detectedType: DetectedChordType,
  symbol: string,
  hintFingers?: number[]
): FingeringSolution[] {
  const numStrings = frets.length;
  const frettedStrings: number[] = [];
  for (let s = 0; s < numStrings; s++) {
    if (frets[s] > 0) frettedStrings.push(s);
  }

  if (frettedStrings.length === 0) {
    return [
      {
        fingers: frets.map(() => 0),
        barres: [],
        score: 0,
        label: 'Cordas soltas',
      },
    ];
  }

  const byFret = new Map<number, number[]>();
  for (const s of frettedStrings) {
    const f = frets[s];
    const arr = byFret.get(f) ?? [];
    arr.push(s);
    byFret.set(f, arr);
  }

  const distinctFrets = [...byFret.keys()].sort((a, b) => a - b);
  const candidatesMap = new Map<string, FingeringSolution>();

  const registerCandidate = (fingers: number[]) => {
    const key = fingers.join(',');
    if (candidatesMap.has(key)) return;
    const score = scoreCandidate(frets, fingers, detectedType, symbol);
    if (score === null) return;
    const barres = extractBarres(frets, fingers);
    candidatesMap.set(key, {
      fingers: [...fingers],
      barres,
      score,
      label: makeSolutionLabel(detectedType, barres, fingers),
    });
  };

  // Seed with hint fingers (validated strictly — invalid hints like open-string finger get rejected!)
  if (hintFingers && hintFingers.length === numStrings) {
    const sanitized = hintFingers.map((fn, s) => (frets[s] <= 0 ? 0 : fn));
    registerCandidate(sanitized);
  }

  // Build search units: either individual strings OR valid same-fret barre groups
  // For performance on 6/7-string chords (max 7 notes), recurse over fretted strings ordered by fret then string
  const ordered = [...frettedStrings].sort((a, b) => frets[a] - frets[b] || a - b);
  const working = frets.map(() => 0);

  // Determine which (fret -> finger) pairs are allowed to share a finger as a barre
  const minFret = distinctFrets[0];
  const canShareFret = (fret: number, finger: FingerNumber): boolean => {
    const strs = byFret.get(fret);
    if (!strs || strs.length < 2) return false;
    if (finger === 1) return fret === minFret;
    if (finger === 3) return fret > minFret || strs.length >= 2;
    return false;
  };

  let visited = 0;
  const maxNodes = 6500;

  const backtrack = (idx: number) => {
    if (visited > maxNodes) return;
    if (idx === ordered.length) {
      visited++;
      registerCandidate(working);
      return;
    }

    const s = ordered[idx];
    const f = frets[s];

    // Prune: try fingers 1..4 in natural order
    for (let fn = 1 as FingerNumber; fn <= 4; fn = (fn + 1) as FingerNumber) {
      // Check compatibility with already-assigned notes
      let conflict = false;
      for (let prevIdx = 0; prevIdx < idx; prevIdx++) {
        const ps = ordered[prevIdx];
        const pf = frets[ps];
        const pfn = working[ps] as FingerNumber;

        if (pfn === fn) {
          // Can only share finger on the same fret if valid barre (no open/lower fret between ps and s)
          if (pf !== f || !canShareFret(f, fn)) {
            conflict = true;
            break;
          }
          const lo = Math.min(ps, s);
          const hi = Math.max(ps, s);
          for (let mid = lo + 1; mid < hi; mid++) {
            if (frets[mid] === 0 || (frets[mid] > 0 && frets[mid] < f)) {
              conflict = true;
              break;
            }
          }
          if (conflict) break;
        } else if (pf < f && pfn > fn) {
          // Avoid hard crossing during backtracking unless it's a very rare wide-span voicing
          conflict = true;
          break;
        }
      }
      if (conflict) continue;

      working[s] = fn;
      backtrack(idx + 1);
      working[s] = 0;
    }
  };

  backtrack(0);

  // Relaxed fallback (for rare ergonomic shapes like wide 7-string voicings where crossing occurs)
  if (candidatesMap.size === 0) {
    const fallback = frets.map(() => 0);
    let nextFinger: FingerNumber = 1;
    const fretToFinger = new Map<number, FingerNumber>();
    for (const f of distinctFrets) {
      fretToFinger.set(f, nextFinger);
      nextFinger = Math.min(4, nextFinger + 1) as FingerNumber;
    }
    ordered.forEach((s, i) => {
      const f = frets[s];
      const base = fretToFinger.get(f) ?? 1;
      // Assign distinct fingers when few notes, else share on minFret
      if (ordered.length <= 4) {
        fallback[s] = Math.min(4, Math.max(1, i + 1));
      } else {
        fallback[s] = base;
      }
    });
    const barres = extractBarres(frets, fallback);
    candidatesMap.set(fallback.join(','), {
      fingers: fallback,
      barres,
      score: 100,
      label: makeSolutionLabel(detectedType, barres, fallback),
    });
  }

  // Sort by lowest ergonomic score, keep top 3 meaningfully distinct solutions
  const sorted = [...candidatesMap.values()].sort((a, b) => a.score - b.score);
  const best = sorted[0];
  const kept: FingeringSolution[] = [best];
  for (let i = 1; i < sorted.length && kept.length < 3; i++) {
    const cand = sorted[i];
    // Only keep realistic alternatives within reasonable ergonomic margin
    if (cand.score - best.score <= 22) {
      kept.push(cand);
    }
  }
  return kept;
}

/**
 * Main intelligent chord fingering analyzer.
 * Never mutates the input chord object.
 */
export function analyzeChordFingering(
  chord: Pick<ChordShape, 'frets'> & Partial<Pick<ChordShape, 'symbol' | 'category' | 'fingers'>>
): ChordFingeringAnalysis {
  const frets = chord.frets;
  const symbol = chord.symbol ?? '';
  const category = chord.category ?? '';

  const frettedStrings: number[] = [];
  const openStrings: number[] = [];
  const mutedStrings: number[] = [];
  const groupMap = new Map<number, number[]>();

  frets.forEach((f, s) => {
    if (f === -1) mutedStrings.push(s);
    else if (f === 0) openStrings.push(s);
    else {
      frettedStrings.push(s);
      const list = groupMap.get(f) ?? [];
      list.push(s);
      groupMap.set(f, list);
    }
  });

  const fretGroups = [...groupMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([fret, strings]) => ({ fret, strings }));

  const { type: detectedType, isPower2, isPower3 } = detectChordType(frets, symbol, category);

  let solutions: FingeringSolution[] = [];

  // Rules 3 & 4: Power Chords (2-note and 3-note)
  if (isPower2) {
    const played = frettedStrings.map((s) => ({ s, f: frets[s] }));
    if (played.length === 1) {
      // Open root + fretted fifth (e.g. E5 0-2)
      const f = frets.map(() => 0);
      f[played[0].s] = played[0].f <= 2 ? 1 : 2;
      solutions = [
        {
          fingers: f,
          barres: [],
          score: 0,
          label: 'Power chord aberto',
        },
      ];
    } else if (played.length === 2) {
      const [a, b] = played;
      const f1 = frets.map(() => 0);
      if (a.f === b.f) {
        // Drop-tuning 2-string power chord on same fret
        f1[a.s] = 1;
        f1[b.s] = 1;
        const fAlt = frets.map(() => 0);
        fAlt[a.s] = 1;
        fAlt[b.s] = 2;
        solutions = [
          { fingers: f1, barres: extractBarres(frets, f1), score: 0, label: 'Pestana Drop (D1)' },
          { fingers: fAlt, barres: [], score: 6, label: '2 dedos (1-2)' },
        ];
      } else {
        // Standard 2-finger power chord: Finger 1 root, Finger 3 fifth
        f1[a.s] = 1;
        f1[b.s] = 3;
        const fAlt = frets.map(() => 0);
        fAlt[a.s] = 1;
        fAlt[b.s] = 4;
        solutions = [
          { fingers: f1, barres: [], score: 0, label: 'Power chord (1-3)' },
          { fingers: fAlt, barres: [], score: 10, label: 'Alternativa (1-4)' },
        ];
      }
    }
  } else if (isPower3) {
    const played = frets
      .map((f, s) => ({ s, f }))
      .filter((x) => x.f >= 0);
    const [a, b, c] = played;
    if (a.f === 0) {
      // Open root + 5th + octave (e.g. E5 [0,2,2], B5 7c [0,2,2])
      const primary = frets.map(() => 0);
      primary[b.s] = 1;
      primary[c.s] = 2;
      const alt = frets.map(() => 0);
      alt[b.s] = 1;
      alt[c.s] = 1;
      solutions = [
        { fingers: primary, barres: [], score: 0, label: 'Power chord aberto (1-2)' },
        { fingers: alt, barres: extractBarres(frets, alt), score: 4, label: 'Meia pestana (D1)' },
      ];
    } else if (a.f === b.f && b.f === c.f) {
      // Drop-D style 3-string power chord on same fret
      const primary = frets.map(() => 0);
      primary[a.s] = 1;
      primary[b.s] = 1;
      primary[c.s] = 1;
      const alt = frets.map(() => 0);
      alt[a.s] = 1;
      alt[b.s] = 2;
      alt[c.s] = 3;
      solutions = [
        { fingers: primary, barres: extractBarres(frets, primary), score: 0, label: 'Pestana Drop (D1)' },
        { fingers: alt, barres: [], score: 8, label: '3 dedos (1-2-3)' },
      ];
    } else {
      // Rule 4: Standard 3-finger power chord: Finger 1 root, Finger 3 fifth, Finger 4 octave
      const primary = frets.map(() => 0);
      primary[a.s] = 1;
      primary[b.s] = 3;
      primary[c.s] = 4;
      const alt = frets.map(() => 0);
      alt[a.s] = 1;
      alt[b.s] = 3;
      alt[c.s] = 3;
      solutions = [
        { fingers: primary, barres: [], score: 0, label: 'Power chord (1-3-4)' },
        { fingers: alt, barres: extractBarres(frets, alt), score: 12, label: 'Meia pestana (D3)' },
      ];
    }
  } else {
    solutions = solveGeneralFingerings(frets, detectedType, symbol, chord.fingers);
  }

  return {
    detectedType,
    frettedStrings,
    openStrings,
    mutedStrings,
    fretGroups,
    primary: solutions[0],
    alternatives: solutions,
  };
}
