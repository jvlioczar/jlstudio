import { ChordShape, StudioTab } from '../types/studio';
import { NOTE_NAMES } from './guitarLibrary';

export const EXTENDED_CHORDS: ChordShape[] = [
  // Maiores Cromáticos Completos (complementam C, D, E, F, G, A já existentes)
  { id: 'csharp-maj', name: 'Dó# Maior', symbol: 'C#', category: 'Maior', frets: [-1, 4, 6, 6, 6, 4], fingers: [0, 1, 2, 3, 4, 1], baseFret: 4, barre: { fret: 4, fromString: 1, toString: 5 } },
  { id: 'dsharp-maj', name: 'Ré# Maior (Mib)', symbol: 'D#', category: 'Maior', frets: [-1, 6, 8, 8, 8, 6], fingers: [0, 1, 2, 3, 4, 1], baseFret: 6, barre: { fret: 6, fromString: 1, toString: 5 } },
  { id: 'fsharp-maj', name: 'Fá# Maior', symbol: 'F#', category: 'Maior', frets: [2, 4, 4, 3, 2, 2], fingers: [1, 3, 4, 2, 1, 1], baseFret: 2, barre: { fret: 2, fromString: 0, toString: 5 } },
  { id: 'gsharp-maj', name: 'Sol# Maior (Láb)', symbol: 'G#', category: 'Maior', frets: [4, 6, 6, 5, 4, 4], fingers: [1, 3, 4, 2, 1, 1], baseFret: 4, barre: { fret: 4, fromString: 0, toString: 5 } },
  { id: 'asharp-maj', name: 'Lá# Maior (Sib)', symbol: 'A#', category: 'Maior', frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1], baseFret: 1, barre: { fret: 1, fromString: 1, toString: 5 } },
  { id: 'b-maj', name: 'Si Maior', symbol: 'B', category: 'Maior', frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], baseFret: 2, barre: { fret: 2, fromString: 1, toString: 5 } },

  // Menores Cromáticos Completos (complementam Dm, Em, F#m, Am, Bm já existentes)
  { id: 'cm-min', name: 'Dó Menor', symbol: 'Cm', category: 'Menor', frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], baseFret: 3, barre: { fret: 3, fromString: 1, toString: 5 } },
  { id: 'csharpm-min', name: 'Dó# Menor', symbol: 'C#m', category: 'Menor', frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1], baseFret: 4, barre: { fret: 4, fromString: 1, toString: 5 } },
  { id: 'dsharpm-min', name: 'Ré# Menor (Mib)', symbol: 'D#m', category: 'Menor', frets: [-1, 6, 8, 8, 7, 6], fingers: [0, 1, 3, 4, 2, 1], baseFret: 6, barre: { fret: 6, fromString: 1, toString: 5 } },
  { id: 'fm-min', name: 'Fá Menor', symbol: 'Fm', category: 'Menor', frets: [1, 3, 3, 1, 1, 1], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 1, fromString: 0, toString: 5 } },
  { id: 'gm-min', name: 'Sol Menor', symbol: 'Gm', category: 'Menor', frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], baseFret: 3, barre: { fret: 3, fromString: 0, toString: 5 } },
  { id: 'gsharpm-min', name: 'Sol# Menor (Láb)', symbol: 'G#m', category: 'Menor', frets: [4, 6, 6, 4, 4, 4], fingers: [1, 3, 4, 1, 1, 1], baseFret: 4, barre: { fret: 4, fromString: 0, toString: 5 } },
  { id: 'asharpm-min', name: 'Lá# Menor (Sib)', symbol: 'A#m', category: 'Menor', frets: [-1, 1, 3, 3, 2, 1], fingers: [0, 1, 3, 4, 2, 1], baseFret: 1, barre: { fret: 1, fromString: 1, toString: 5 } },

  // Power Chords Cromáticos Completos (complementam C5, E5, G5, A5)
  { id: 'csharp5-pwr', name: 'Dó# Power Chord', symbol: 'C#5', category: 'Power Chord', frets: [-1, 4, 6, 6, -1, -1], fingers: [0, 1, 3, 4, 0, 0], baseFret: 4 },
  { id: 'd5-pwr', name: 'Ré Power Chord', symbol: 'D5', category: 'Power Chord', frets: [-1, 5, 7, 7, -1, -1], fingers: [0, 1, 3, 4, 0, 0], baseFret: 5 },
  { id: 'dsharp5-pwr', name: 'Ré# Power Chord', symbol: 'D#5', category: 'Power Chord', frets: [-1, 6, 8, 8, -1, -1], fingers: [0, 1, 3, 4, 0, 0], baseFret: 6 },
  { id: 'f5-pwr', name: 'Fá Power Chord', symbol: 'F5', category: 'Power Chord', frets: [1, 3, 3, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0] },
  { id: 'fsharp5-pwr', name: 'Fá# Power Chord', symbol: 'F#5', category: 'Power Chord', frets: [2, 4, 4, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], baseFret: 2 },
  { id: 'gsharp5-pwr', name: 'Sol# Power Chord', symbol: 'G#5', category: 'Power Chord', frets: [4, 6, 6, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], baseFret: 4 },
  { id: 'asharp5-pwr', name: 'Lá# Power Chord', symbol: 'A#5', category: 'Power Chord', frets: [-1, 1, 3, 3, -1, -1], fingers: [0, 1, 3, 4, 0, 0] },
  { id: 'b5-pwr', name: 'Si Power Chord', symbol: 'B5', category: 'Power Chord', frets: [-1, 2, 4, 4, -1, -1], fingers: [0, 1, 3, 4, 0, 0], baseFret: 2 },

  // Sétimas Dominantes Cromáticas Completas (complementam E7, G7, A7, B7)
  { id: 'c7-dom', name: 'Dó com Sétima', symbol: 'C7', category: 'Sétima', frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  { id: 'csharp7-dom', name: 'Dó# com Sétima', symbol: 'C#7', category: 'Sétima', frets: [-1, 4, 6, 4, 6, 4], fingers: [0, 1, 3, 1, 4, 1], baseFret: 4, barre: { fret: 4, fromString: 1, toString: 5 } },
  { id: 'd7-dom', name: 'Ré com Sétima', symbol: 'D7', category: 'Sétima', frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  { id: 'dsharp7-dom', name: 'Ré# com Sétima', symbol: 'D#7', category: 'Sétima', frets: [-1, 6, 8, 6, 8, 6], fingers: [0, 1, 3, 1, 4, 1], baseFret: 6, barre: { fret: 6, fromString: 1, toString: 5 } },
  { id: 'f7-dom', name: 'Fá com Sétima', symbol: 'F7', category: 'Sétima', frets: [1, 3, 1, 2, 1, 1], fingers: [1, 3, 1, 2, 1, 1], barre: { fret: 1, fromString: 0, toString: 5 } },
  { id: 'fsharp7-dom', name: 'Fá# com Sétima', symbol: 'F#7', category: 'Sétima', frets: [2, 4, 2, 3, 2, 2], fingers: [1, 3, 1, 2, 1, 1], baseFret: 2, barre: { fret: 2, fromString: 0, toString: 5 } },
  { id: 'gsharp7-dom', name: 'Sol# com Sétima', symbol: 'G#7', category: 'Sétima', frets: [4, 6, 4, 5, 4, 4], fingers: [1, 3, 1, 2, 1, 1], baseFret: 4, barre: { fret: 4, fromString: 0, toString: 5 } },
  { id: 'asharp7-dom', name: 'Lá# com Sétima', symbol: 'A#7', category: 'Sétima', frets: [-1, 1, 3, 1, 3, 1], fingers: [0, 1, 3, 1, 4, 1], baseFret: 1, barre: { fret: 1, fromString: 1, toString: 5 } },

  // Sétimas Maiores (maj7) Completas (complementam Cmaj7)
  { id: 'csharpmaj7', name: 'Dó# Sétima Maior', symbol: 'C#maj7', category: 'Sus & Extensões', frets: [-1, 4, 6, 5, 6, 4], fingers: [0, 1, 3, 2, 4, 1], baseFret: 4, barre: { fret: 4, fromString: 1, toString: 5 } },
  { id: 'dmaj7', name: 'Ré Sétima Maior', symbol: 'Dmaj7', category: 'Sus & Extensões', frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1], barre: { fret: 2, fromString: 3, toString: 5 } },
  { id: 'dsharpmaj7', name: 'Ré# Sétima Maior', symbol: 'D#maj7', category: 'Sus & Extensões', frets: [-1, 6, 8, 7, 8, 6], fingers: [0, 1, 3, 2, 4, 1], baseFret: 6, barre: { fret: 6, fromString: 1, toString: 5 } },
  { id: 'emaj7', name: 'Mi Sétima Maior', symbol: 'Emaj7', category: 'Sus & Extensões', frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0] },
  { id: 'fmaj7', name: 'Fá Sétima Maior', symbol: 'Fmaj7', category: 'Sus & Extensões', frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
  { id: 'fsharpmaj7', name: 'Fá# Sétima Maior', symbol: 'F#maj7', category: 'Sus & Extensões', frets: [2, -1, 3, 3, 2, -1], fingers: [1, 0, 3, 4, 2, 0], baseFret: 2 },
  { id: 'gmaj7', name: 'Sol Sétima Maior', symbol: 'Gmaj7', category: 'Sus & Extensões', frets: [3, 2, 0, 0, 0, 2], fingers: [3, 1, 0, 0, 0, 2] },
  { id: 'gsharpmaj7', name: 'Sol# Sétima Maior', symbol: 'G#maj7', category: 'Sus & Extensões', frets: [4, -1, 5, 5, 4, -1], fingers: [1, 0, 3, 4, 2, 0], baseFret: 4 },
  { id: 'amaj7', name: 'Lá Sétima Maior', symbol: 'Amaj7', category: 'Sus & Extensões', frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0] },
  { id: 'asharpmaj7', name: 'Lá# Sétima Maior', symbol: 'A#maj7', category: 'Sus & Extensões', frets: [-1, 1, 3, 2, 3, 1], fingers: [0, 1, 3, 2, 4, 1], baseFret: 1, barre: { fret: 1, fromString: 1, toString: 5 } },
  { id: 'bmaj7', name: 'Si Sétima Maior', symbol: 'Bmaj7', category: 'Sus & Extensões', frets: [-1, 2, 4, 3, 4, 2], fingers: [0, 1, 3, 2, 4, 1], baseFret: 2, barre: { fret: 2, fromString: 1, toString: 5 } },

  // Menores com Sétima (m7) Completas (complementam Am7)
  { id: 'cm7', name: 'Dó Menor 7', symbol: 'Cm7', category: 'Sus & Extensões', frets: [-1, 3, 5, 3, 4, 3], fingers: [0, 1, 3, 1, 2, 1], baseFret: 3, barre: { fret: 3, fromString: 1, toString: 5 } },
  { id: 'csharpm7', name: 'Dó# Menor 7', symbol: 'C#m7', category: 'Sus & Extensões', frets: [-1, 4, 6, 4, 5, 4], fingers: [0, 1, 3, 1, 2, 1], baseFret: 4, barre: { fret: 4, fromString: 1, toString: 5 } },
  { id: 'dm7', name: 'Ré Menor 7', symbol: 'Dm7', category: 'Sus & Extensões', frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5 } },
  { id: 'dsharpm7', name: 'Ré# Menor 7', symbol: 'D#m7', category: 'Sus & Extensões', frets: [-1, 6, 8, 6, 7, 6], fingers: [0, 1, 3, 1, 2, 1], baseFret: 6, barre: { fret: 6, fromString: 1, toString: 5 } },
  { id: 'em7', name: 'Mi Menor 7', symbol: 'Em7', category: 'Sus & Extensões', frets: [0, 2, 0, 0, 0, 0], fingers: [0, 1, 0, 0, 0, 0] },
  { id: 'fm7', name: 'Fá Menor 7', symbol: 'Fm7', category: 'Sus & Extensões', frets: [1, 3, 1, 1, 1, 1], fingers: [1, 3, 1, 1, 1, 1], barre: { fret: 1, fromString: 0, toString: 5 } },
  { id: 'fsharpm7', name: 'Fá# Menor 7', symbol: 'F#m7', category: 'Sus & Extensões', frets: [2, 4, 2, 2, 2, 2], fingers: [1, 3, 1, 1, 1, 1], baseFret: 2, barre: { fret: 2, fromString: 0, toString: 5 } },
  { id: 'gm7', name: 'Sol Menor 7', symbol: 'Gm7', category: 'Sus & Extensões', frets: [3, 5, 3, 3, 3, 3], fingers: [1, 3, 1, 1, 1, 1], baseFret: 3, barre: { fret: 3, fromString: 0, toString: 5 } },
  { id: 'gsharpm7', name: 'Sol# Menor 7', symbol: 'G#m7', category: 'Sus & Extensões', frets: [4, 6, 4, 4, 4, 4], fingers: [1, 3, 1, 1, 1, 1], baseFret: 4, barre: { fret: 4, fromString: 0, toString: 5 } },
  { id: 'asharpm7', name: 'Lá# Menor 7', symbol: 'A#m7', category: 'Sus & Extensões', frets: [-1, 1, 3, 1, 2, 1], fingers: [0, 1, 3, 1, 2, 1], baseFret: 1, barre: { fret: 1, fromString: 1, toString: 5 } },
  { id: 'bm7', name: 'Si Menor 7', symbol: 'Bm7', category: 'Sus & Extensões', frets: [-1, 2, 4, 2, 3, 2], fingers: [0, 1, 3, 1, 2, 1], baseFret: 2, barre: { fret: 2, fromString: 1, toString: 5 } },

  // Extensões, 9ª, 6ª e Voicings Adicionais
  { id: 'c-add9', name: 'Dó com 9ª Adicionada', symbol: 'Cadd9', category: 'Extensões & 9ª', frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0] },
  { id: 'g-add9', name: 'Sol com 9ª Adicionada', symbol: 'Gadd9', category: 'Extensões & 9ª', frets: [3, 2, 0, 2, 0, 3], fingers: [2, 1, 0, 3, 0, 4] },
  { id: 'd-add9', name: 'Ré com 9ª Adicionada', symbol: 'Dadd9', category: 'Extensões & 9ª', frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 2, 0] },
  { id: 'a-add9', name: 'Lá com 9ª Adicionada', symbol: 'Aadd9', category: 'Extensões & 9ª', frets: [-1, 0, 2, 4, 2, 0], fingers: [0, 0, 1, 4, 2, 0] },
  { id: 'em-add9', name: 'Mi Menor com 9ª Adic.', symbol: 'Em(add9)', category: 'Extensões & 9ª', frets: [0, 2, 4, 0, 0, 0], fingers: [0, 1, 3, 0, 0, 0] },
  { id: 'c9-dom', name: 'Dó Dominante com 9ª', symbol: 'C9', category: 'Extensões & 9ª', frets: [-1, 3, 2, 3, 3, 3], fingers: [0, 2, 1, 3, 3, 3], barre: { fret: 3, fromString: 3, toString: 5 } },
  { id: 'd9-dom', name: 'Ré Dominante com 9ª', symbol: 'D9', category: 'Extensões & 9ª', frets: [-1, 5, 4, 5, 5, -1], fingers: [0, 2, 1, 3, 4, 0], baseFret: 4 },
  { id: 'e9-dom', name: 'Mi Dominante com 9ª', symbol: 'E9', category: 'Extensões & 9ª', frets: [0, 2, 0, 1, 0, 2], fingers: [0, 2, 0, 1, 0, 3] },
  { id: 'g9-dom', name: 'Sol Dominante com 9ª', symbol: 'G9', category: 'Extensões & 9ª', frets: [3, 2, 0, 2, 0, 1], fingers: [3, 2, 0, 4, 0, 1] },
  { id: 'a9-dom', name: 'Lá Dominante com 9ª', symbol: 'A9', category: 'Extensões & 9ª', frets: [-1, 0, 2, 4, 2, 3], fingers: [0, 0, 1, 4, 1, 3] },
  { id: 'am9-min', name: 'Lá Menor com 9ª', symbol: 'Am9', category: 'Extensões & 9ª', frets: [-1, 0, 2, 4, 1, 0], fingers: [0, 0, 2, 4, 1, 0] },
  { id: 'dm9-min', name: 'Ré Menor com 9ª', symbol: 'Dm9', category: 'Extensões & 9ª', frets: [-1, 5, 3, 5, 5, -1], fingers: [0, 2, 1, 3, 4, 0], baseFret: 3 },
  { id: 'e7sharp9', name: 'Mi 7ª com 9ª Aumentada (Hendrix)', symbol: 'E7#9', category: 'Extensões & 9ª', frets: [-1, 7, 6, 7, 8, -1], fingers: [0, 2, 1, 3, 4, 0], baseFret: 6 },
  { id: 'c6-maj', name: 'Dó Maior com 6ª', symbol: 'C6', category: 'Extensões & 9ª', frets: [-1, 3, 2, 2, 1, 0], fingers: [0, 4, 2, 3, 1, 0] },
  { id: 'g6-maj', name: 'Sol Maior com 6ª', symbol: 'G6', category: 'Extensões & 9ª', frets: [3, 2, 0, 0, 0, 0], fingers: [2, 1, 0, 0, 0, 0] },
  { id: 'cmaj9', name: 'Dó com 7ª Maior e 9ª', symbol: 'Cmaj9', category: 'Extensões & 9ª', frets: [-1, 3, 2, 4, 3, -1], fingers: [0, 2, 1, 4, 3, 0], baseFret: 2 },

  // Diminutos, Aumentados e Meio-Diminutos
  { id: 'c-dim', name: 'Dó Diminuto', symbol: 'Cdim', category: 'Dim / Aug / m7(b5)', frets: [-1, 3, 4, 2, 4, -1], fingers: [0, 2, 3, 1, 4, 0], baseFret: 2 },
  { id: 'csharp-dim7', name: 'Dó# Diminuto com 7ª', symbol: 'C#°7', category: 'Dim / Aug / m7(b5)', frets: [-1, 4, 5, 3, 5, -1], fingers: [0, 2, 3, 1, 4, 0], baseFret: 3 },
  { id: 'b-dim', name: 'Si Diminuto', symbol: 'Bdim', category: 'Dim / Aug / m7(b5)', frets: [-1, 2, 3, 4, 3, -1], fingers: [0, 1, 2, 4, 3, 0], baseFret: 2 },
  { id: 'bm7b5', name: 'Si Meio-Diminuto', symbol: 'Bm7(b5)', category: 'Dim / Aug / m7(b5)', frets: [-1, 2, 3, 2, 3, -1], fingers: [0, 1, 3, 2, 4, 0], baseFret: 2 },
  { id: 'em7b5', name: 'Mi Meio-Diminuto', symbol: 'Em7(b5)', category: 'Dim / Aug / m7(b5)', frets: [0, 1, 2, 0, 3, 0], fingers: [0, 1, 2, 0, 4, 0] },
  { id: 'fsharpm7b5', name: 'Fá# Meio-Diminuto', symbol: 'F#m7(b5)', category: 'Dim / Aug / m7(b5)', frets: [2, -1, 2, 2, 1, -1], fingers: [2, 0, 3, 4, 1, 0] },
  { id: 'am7b5', name: 'Lá Meio-Diminuto', symbol: 'Am7(b5)', category: 'Dim / Aug / m7(b5)', frets: [-1, 0, 1, 0, 1, -1], fingers: [0, 0, 1, 0, 2, 0] },
  { id: 'c-aug', name: 'Dó Aumentado', symbol: 'Caug', category: 'Dim / Aug / m7(b5)', frets: [-1, 3, 2, 1, 1, 0], fingers: [0, 4, 3, 1, 2, 0] },
  { id: 'e-aug', name: 'Mi Aumentado', symbol: 'Eaug', category: 'Dim / Aug / m7(b5)', frets: [0, 3, 2, 1, 1, 0], fingers: [0, 4, 3, 1, 2, 0] },
  { id: 'g-aug', name: 'Sol Aumentado', symbol: 'Gaug', category: 'Dim / Aug / m7(b5)', frets: [3, 2, 1, 0, 0, 3], fingers: [3, 2, 1, 0, 0, 4] },

  // Slash Chords (Baixo Invertido)
  { id: 'c-over-g', name: 'Dó com Baixo em Sol', symbol: 'C/G', category: 'Slash (Baixo)', frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, 0, 1, 0] },
  { id: 'd-over-fsharp', name: 'Ré com Baixo em Fá#', symbol: 'D/F#', category: 'Slash (Baixo)', frets: [2, 0, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3] },
  { id: 'g-over-b', name: 'Sol com Baixo em Si', symbol: 'G/B', category: 'Slash (Baixo)', frets: [-1, 2, 0, 0, 3, 3], fingers: [0, 1, 0, 0, 3, 4] },
  { id: 'a-over-csharp', name: 'Lá com Baixo em Dó#', symbol: 'A/C#', category: 'Slash (Baixo)', frets: [-1, 4, 2, 2, 2, 0], fingers: [0, 4, 1, 1, 1, 0], barre: { fret: 2, fromString: 2, toString: 4 } },
  { id: 'am-over-g', name: 'Lá Menor com Baixo em Sol', symbol: 'Am/G', category: 'Slash (Baixo)', frets: [3, 0, 2, 2, 1, 0], fingers: [3, 0, 2, 4, 1, 0] },
  { id: 'em-over-g', name: 'Mi Menor com Baixo em Sol', symbol: 'Em/G', category: 'Slash (Baixo)', frets: [3, 2, 2, 0, 0, 0], fingers: [3, 1, 2, 0, 0, 0] },
  { id: 'f-over-a', name: 'Fá com Baixo em Lá', symbol: 'F/A', category: 'Slash (Baixo)', frets: [-1, 0, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5 } },
  { id: 'a-over-b', name: 'Lá com Baixo em Si (A11)', symbol: 'A/B', category: 'Slash (Baixo)', frets: [-1, 2, 2, 2, 2, 0], fingers: [0, 1, 1, 1, 1, 0], barre: { fret: 2, fromString: 1, toString: 4 } },
];

export interface CagedShapeDef {
  id: 'C' | 'A' | 'G' | 'E' | 'D';
  label: string;
  rootStringIdx: number; // 0=low E, 1=A, 2=D
  openRootIdx: number; // NOTE_NAMES index when played open
  relativeFrets: number[]; // -1 muted, 0 = barre/nut line
  fingers: number[];
  barreRange?: [number, number]; // [fromString, toString] at barre fret
  tip: string;
}

export const CAGED_SHAPES: CagedShapeDef[] = [
  {
    id: 'C',
    label: 'Forma C',
    rootStringIdx: 1,
    openRootIdx: 0, // C
    relativeFrets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 4, 3, 1, 2, 1],
    barreRange: [3, 5],
    tip: 'Tônica na 5ª corda (dedo 4). Excelente para encadear arpejos e tríades agudas.',
  },
  {
    id: 'A',
    label: 'Forma A',
    rootStringIdx: 1,
    openRootIdx: 9, // A
    relativeFrets: [-1, 0, 2, 2, 2, 0],
    fingers: [0, 1, 3, 3, 3, 1],
    barreRange: [1, 5],
    tip: 'Tônica na 5ª corda (pestana). A pestana mais versátil do rock e pop.',
  },
  {
    id: 'G',
    label: 'Forma G',
    rootStringIdx: 0,
    openRootIdx: 7, // G
    relativeFrets: [3, 2, 0, 0, 0, 3],
    fingers: [4, 3, 1, 1, 1, 4],
    barreRange: [2, 4],
    tip: 'Tônica na 6ª corda (dedo 4). Conectada à pentatônica maior clássica.',
  },
  {
    id: 'E',
    label: 'Forma E',
    rootStringIdx: 0,
    openRootIdx: 4, // E
    relativeFrets: [0, 2, 2, 1, 0, 0],
    fingers: [1, 3, 4, 2, 1, 1],
    barreRange: [0, 5],
    tip: 'Tônica na 6ª corda (pestana). Base de riffs, blues, jazz e solos de rock.',
  },
  {
    id: 'D',
    label: 'Forma D',
    rootStringIdx: 2,
    openRootIdx: 2, // D
    relativeFrets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 1, 2, 4, 3],
    tip: 'Tônica na 4ª corda. Ótima para voicings agudos que abrem espaço para o baixo.',
  },
];

export function transposeCagedShape(shape: CagedShapeDef, rootIdx: number): ChordShape {
  const shift = (rootIdx - shape.openRootIdx + 12) % 12;
  const frets = shape.relativeFrets.map((f) => (f === -1 ? -1 : f + shift));
  const usedFrets = frets.filter((f) => f > 0);
  const minPos = usedFrets.length > 0 ? Math.min(...usedFrets) : 1;
  const baseFret = shift === 0 ? 1 : Math.max(1, shift);
  const hasBarre = shift > 0 && shape.barreRange !== undefined;
  return {
    id: `caged-${shape.id}-${rootIdx}`,
    name: `${NOTE_NAMES[rootIdx]} Maior · ${shape.label}`,
    symbol: NOTE_NAMES[rootIdx],
    category: `CAGED (${shape.id})`,
    frets,
    fingers: shift === 0 ? shape.fingers.map((fn) => (fn === 1 && shape.id !== 'C' ? 0 : fn)) : shape.fingers,
    baseFret: minPos > 3 ? minPos : baseFret,
    barre: hasBarre && shape.barreRange
      ? { fret: shift, fromString: shape.barreRange[0], toString: shape.barreRange[1] }
      : undefined,
  };
}

export interface GlossaryEntry {
  symbol: string;
  name: string;
  formula: string;
  meaning: string;
  exampleMidis: number[];
}

export const CHORD_SYMBOL_GLOSSARY: GlossaryEntry[] = [
  { symbol: '5', name: 'Power Chord (Quinta)', formula: '1 · 5', meaning: 'Sem terça (neutro, nem maior nem menor). Base de rock e metal.', exampleMidis: [40, 47, 52] },
  { symbol: 'm', name: 'Menor', formula: '1 · b3 · 5', meaning: 'Terça menor traz caráter introspectivo ou dramático.', exampleMidis: [45, 52, 57, 60, 64] },
  { symbol: '7', name: 'Dominante (Sétima Menor)', formula: '1 · 3 · 5 · b7', meaning: 'Cria tensão para resolver na tônica; marca registrada do blues.', exampleMidis: [45, 52, 55, 61, 64] },
  { symbol: 'maj7 / 7M', name: 'Sétima Maior', formula: '1 · 3 · 5 · 7', meaning: 'Sonoridade aberta, doce e sofisticada (MPB, jazz, indie).', exampleMidis: [48, 52, 55, 59, 64] },
  { symbol: 'm7', name: 'Menor com Sétima', formula: '1 · b3 · 5 · b7', meaning: 'Suave e equilibrado, comum em jazz, funk, soul e pop.', exampleMidis: [45, 52, 55, 60, 64] },
  { symbol: 'm7(b5) / ø', name: 'Meio-Diminuto', formula: '1 · b3 · b5 · b7', meaning: 'Grau vii° em maior ou ii° em menor; prepara cadências menores.', exampleMidis: [47, 53, 57, 62] },
  { symbol: 'dim / °', name: 'Diminuto', formula: '1 · b3 · b5 (· bb7)', meaning: 'Simétrico e muito tenso; ótimo como acorde de passagem.', exampleMidis: [48, 51, 54, 57] },
  { symbol: 'aug / +', name: 'Aumentado', formula: '1 · 3 · #5', meaning: 'Quinta elevada gera suspense e movimento ascendente.', exampleMidis: [48, 52, 56, 60] },
  { symbol: 'sus2 / sus4', name: 'Suspenso', formula: '1 · 2 · 5 / 1 · 4 · 5', meaning: 'Substitui a 3ª pela 2ª ou 4ª, criando movimento aéreo.', exampleMidis: [50, 57, 62, 67] },
  { symbol: 'add9', name: 'Com Nona Adicionada', formula: '1 · 3 · 5 · 9', meaning: 'Brilho moderno sem incluir a sétima.', exampleMidis: [48, 52, 55, 62] },
  { symbol: '9', name: 'Dominante com Nona', formula: '1 · 3 · 5 · b7 · 9', meaning: 'Acorde de funk, blues moderno e neo-soul.', exampleMidis: [48, 52, 58, 62, 67] },
  { symbol: '6', name: 'Com Sexta', formula: '1 · 3 · 5 · 6', meaning: 'Cor vintage de swing, rockabilly e MPB.', exampleMidis: [48, 52, 57, 60, 64] },
  { symbol: '7#9', name: 'Alterado (Hendrix)', formula: '1 · 3 · 5 · b7 · #9', meaning: 'Mistura 3ª maior com b3 (#9) — peso elétrico icônico.', exampleMidis: [40, 56, 62, 67] },
  { symbol: 'C/G · D/F#', name: 'Slash Chord (Baixo)', formula: 'Acorde / Baixo', meaning: 'Toca o acorde à esquerda com a nota da direita no baixo.', exampleMidis: [42, 50, 57, 62, 66] },
];

export interface ExtendedFieldChord {
  degree: string;
  symbol: string;
  rootNote: string;
  quality: string;
  riemannFn: string;
  schoenbergFn: string;
  midis: number[];
}

export type FieldMode = 'major' | 'minor' | 'harmonic-minor' | 'melodic-major';

export function buildExtendedHarmonicField(rootIndex: number, mode: FieldMode): ExtendedFieldChord[] {
  const configs: Record<FieldMode, {
    steps: number[];
    quals: string[];
    degs: string[];
    names: string[];
    riemann: string[];
    schoenberg: string[];
    ints: number[][];
  }> = {
    major: {
      steps: [0, 2, 4, 5, 7, 9, 11],
      quals: ['7M', 'm7', 'm7', '7M', '7', 'm7', 'm7(b5)'],
      degs: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'viiø'],
      names: ['Maior 7M', 'Menor 7', 'Menor 7', 'Maior 7M', 'Dominante 7', 'Menor 7', 'Meio-Diminuto'],
      riemann: ['Tônica (T)', 'Relativa de S (Sr)', 'Antirrelativa de T (Ta)', 'Subdominante (S)', 'Dominante (D)', 'Relativa de T (Tr)', 'Dominante s/ raiz (Ð)'],
      schoenberg: ['Tônica (repouso)', 'Pré-dominante', 'Substituto de T', 'Subdominante', 'Dominante principal', 'Substituto de T', 'Dominante de passagem'],
      ints: [[0, 4, 7, 11], [0, 3, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 10], [0, 3, 7, 10], [0, 3, 6, 10]],
    },
    minor: {
      steps: [0, 2, 3, 5, 7, 8, 10],
      quals: ['m7', 'm7(b5)', '7M', 'm7', 'm7', '7M', '7'],
      degs: ['i', 'iiø', 'III', 'iv', 'v', 'VI', 'VII'],
      names: ['Menor 7', 'Meio-Diminuto', 'Maior 7M', 'Menor 7', 'Menor 7', 'Maior 7M', 'Dominante 7'],
      riemann: ['Tônica (t)', 'Subdominante (sø)', 'Relativa (tR)', 'Subdominante (s)', 'Dominante menor (d)', 'Subdominante alt.', 'Subtônica'],
      schoenberg: ['Tônica menor', 'Pré-dominante', 'Mediante (cor)', 'Subdominante menor', 'Dominante modal', 'Substituto de t', 'Dominante de III'],
      ints: [[0, 3, 7, 10], [0, 3, 6, 10], [0, 4, 7, 11], [0, 3, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 10]],
    },
    'harmonic-minor': {
      steps: [0, 2, 3, 5, 7, 8, 11],
      quals: ['m(7M)', 'm7(b5)', '7M(#5)', 'm7', '7', '7M', '°7'],
      degs: ['i', 'iiø', 'III+', 'iv', 'V7', 'VI', 'vii°7'],
      names: ['Menor 7M', 'Meio-Diminuto', 'Aumentado 7M', 'Menor 7', 'Dominante 7', 'Maior 7M', 'Diminuto 7'],
      riemann: ['Tônica (t)', 'Subdominante (sø)', 'Mediante aumentada', 'Subdominante (s)', 'Dominante (D)', 'Relativa menor (tR)', 'Sensível dim (Ð7)'],
      schoenberg: ['Tônica dramática', 'Pré-dominante', 'Tensão cromática', 'Subdominante', 'Dominante forte', 'Decepção / cadência', 'Dominante simétrico'],
      ints: [[0, 3, 7, 11], [0, 3, 6, 10], [0, 4, 8, 11], [0, 3, 7, 10], [0, 4, 7, 10], [0, 4, 7, 11], [0, 3, 6, 9]],
    },
    'melodic-major': {
      steps: [0, 2, 4, 5, 7, 8, 10],
      quals: ['7', 'm7(b5)', 'm7(b5)', 'm(7M)', 'm7', '7M(#5)', '7M'],
      degs: ['I7', 'iiø', 'iiiø', 'iv(7M)', 'v7', 'bVI+', 'bVII'],
      names: ['Dominante 7', 'Meio-Diminuto', 'Meio-Diminuto', 'Menor 7M', 'Menor 7', 'Aumentado 7M', 'Maior 7M'],
      riemann: ['Tônica mixo (T)', 'Subdominante (sø)', 'Sensível modal', 'Subdominante menor (s)', 'Dominante menor', 'Subdom. b6', 'Subtônica'],
      schoenberg: ['Tônica/Dominante', 'Empréstimo b6', 'Mediante tensa', 'Empréstimo menor', 'Quinto modal', 'Cor aumentada', 'Resolução modal'],
      ints: [[0, 4, 7, 10], [0, 3, 6, 10], [0, 3, 6, 10], [0, 3, 7, 11], [0, 3, 7, 10], [0, 4, 8, 11], [0, 4, 7, 11]],
    },
  };

  const c = configs[mode];
  return c.steps.map((semi, idx) => {
    const r = (rootIndex + semi) % 12;
    const baseMidi = 48 + r;
    return {
      degree: c.degs[idx],
      symbol: `${NOTE_NAMES[r]}${c.quals[idx]}`,
      rootNote: NOTE_NAMES[r],
      quality: c.names[idx],
      riemannFn: c.riemann[idx],
      schoenbergFn: c.schoenberg[idx],
      midis: c.ints[idx].map((iv) => baseMidi + iv),
    };
  });
}

export interface TheoryDemoAction {
  label: string;
  type: 'notes' | 'chord' | 'metronome-sync' | 'metronome-triple';
  midis?: number[];
  stepSec?: number;
}

export interface TheoryTopic {
  id: string;
  badge: string;
  title: string;
  summary: string;
  points: string[];
  demos: TheoryDemoAction[];
}

export const THEORY_TOPICS: TheoryTopic[] = [
  {
    id: 'sound-harmonics',
    badge: 'Acústica & Braço',
    title: 'Propriedades do Som e Série Harmônica na Guitarra',
    summary:
      'Todo som musical tem altura (frequência), duração, intensidade e timbre. Na guitarra, encostar o dedo de leve sobre a corda nos nós naturais revela os harmônicos puros da série harmônica.',
    points: [
      'Casa 12 (1/2 da corda): 1 oitava acima — fundamental dobrada (2× frequência).',
      'Casa 7 (1/3 da corda): 1 oitava + quinta justa (3× frequência).',
      'Casa 5 (1/4 da corda): 2 oitavas acima (4× frequência).',
      'Casa 4 (1/5 da corda): 2 oitavas + terça maior (5× frequência).',
    ],
    demos: [
      { label: 'Ouvir Harmônicos em E (12 · 7 · 5 · 4)', type: 'notes', midis: [52, 59, 64, 68], stepSec: 0.55 },
      { label: 'Fundamental vs Oitava', type: 'notes', midis: [40, 52], stepSec: 0.5 },
    ],
  },
  {
    id: 'rhythm-syncopation',
    badge: 'Rítmica',
    title: 'Compassos, Quiálteras, Síncopa e Dinâmica',
    summary:
      'Entender tempo forte vs. tempo fraco transforma riffs simples em grooves profissionais. A síncopa desloca o acento para o contratempo; as quiálteras (como tercinas) dividem o tempo de forma diferente do pulso padrão.',
    points: [
      'Compassos simples (2/4, 3/4, 4/4) subdividem cada tempo em 2 partes iguais.',
      'Compassos compostos (6/8, 9/8, 12/8) subdividem cada tempo em 3 partes (base do blues lento e baladas).',
      'Síncopa e contratempo criam impulso no rock, funk e música brasileira.',
      'Dinâmica (pp, p, mf, f, ff) controla a força da palhetada — tão importante quanto a distorção.',
    ],
    demos: [
      { label: 'Ouvir Pulso 4/4 com Contratempo', type: 'metronome-sync' },
      { label: 'Ouvir Subdivisão Ternária (6/8)', type: 'metronome-triple' },
    ],
  },
  {
    id: 'harmonic-functions',
    badge: 'Harmonia',
    title: 'Funções Harmônicas: Riemann vs. Schoenberg/Sechter',
    summary:
      'Todo acorde de um campo harmônico cumpre um papel de repouso, afastamento ou tensão. Conhecer os dois jeitos clássicos de enxergar funções acelera a leitura de qualquer música.',
    points: [
      'Hugo Riemann agrupa tudo em 3 famílias: Tônica (repouso: I, vi, iii), Subdominante (movimento: IV, ii) e Dominante (tensão: V, vii°).',
      'Arnold Schoenberg / Sechter analisa a força do movimento das fundamentais (ex.: salto de 4ª acima / 5ª abaixo como em ii → V → I).',
      'Na escala Maior Melódica surgem cores únicas (I7, iv(7M), bVI+) muito usadas em jazz, fusion e arranjos modernos.',
    ],
    demos: [
      { label: 'T → S → D → T (C · F · G7 · C)', type: 'notes', midis: [48, 53, 55, 48], stepSec: 0.6 },
      { label: 'Cor da Maior Melódica (C7 → Fm7M)', type: 'chord', midis: [48, 52, 58, 60] },
    ],
  },
  {
    id: 'melody-motifs',
    badge: 'Melodia & Improviso',
    title: 'Motivos Melódicos e Notas Estranhas ao Acorde',
    summary:
      'Solos memoráveis nascem de motivos curtos (2 a 5 notas) repetidos e variados, usando notas de passagem e aproximações cromáticas para ligar notas-alvo do acorde.',
    points: [
      'Motivo: pequena ideia rítmica/melódica que você repete, transporta ou inverte.',
      'Nota de passagem: liga duas notas do acorde em movimento conjunto.',
      'Bordadura: sai uma segunda acima/abaixo de uma nota do acorde e volta a ela.',
      'Apojatura: nota estranha que cai no tempo forte e resolve suavemente no acorde.',
    ],
    demos: [
      { label: 'Frase com Nota de Passagem (Em)', type: 'notes', midis: [52, 54, 55, 57, 59, 55], stepSec: 0.34 },
      { label: 'Apojatura Resolvendo na 3ª', type: 'notes', midis: [54, 52, 48], stepSec: 0.5 },
    ],
  },
];

export type StudyLevel = 'iniciante' | 'intermediario' | 'avancado';
export type StudyDuration = 20 | 30 | 60;

export interface StudyBlock {
  id: string;
  label: string;
  minutes: number;
  focus: string;
  targetTab: StudioTab;
}

export const STUDY_LEVEL_LABELS: Record<StudyLevel, { name: string; subtitle: string }> = {
  iniciante: { name: 'Iniciante', subtitle: 'Postura, afinação, acordes abertos e pulso' },
  intermediario: { name: 'Intermediário', subtitle: 'CAGED, pestanas, escalas, bends e improvisação' },
  avancado: { name: 'Avançado', subtitle: 'Modos, frases motívicas, ouvido, velocidade e gravação' },
};

export function getStudyPlanBlocks(level: StudyLevel, dailyMinutes: StudyDuration): StudyBlock[] {
  const ratio = dailyMinutes / 30;
  const scale = (base: number) => Math.max(3, Math.round(base * ratio));

  if (level === 'iniciante') {
    return [
      { id: 'ini-1', label: 'Afinação & Pulso', minutes: scale(4), focus: 'Afine as 6 cordas e aqueça com o metrônomo em 70 BPM.', targetTab: 'tools' },
      { id: 'ini-2', label: 'Coordenação & Palhetada', minutes: scale(8), focus: 'Exercícios 1-2-3-4 lentos, priorizando som limpo sem trastejar.', targetTab: 'exercises' },
      { id: 'ini-3', label: 'Acordes Abertos & Trocas', minutes: scale(8), focus: 'Alterne C · G · D · Em · Am ouvindo cada diagrama.', targetTab: 'harmony' },
      { id: 'ini-4', label: 'Primeiro Riff / Tab', minutes: scale(7), focus: 'Toque com Loop A-B a 70% da velocidade no Tab Player.', targetTab: 'player' },
      { id: 'ini-5', label: 'Ouvido Inicial', minutes: scale(3), focus: 'Reconheça notas naturais e acordes maiores vs. menores.', targetTab: 'ear' },
    ];
  }

  if (level === 'intermediario') {
    return [
      { id: 'int-1', label: 'Aquecimento Técnico', minutes: scale(5), focus: 'Palhetada alternada, legato e string skipping no metrônomo.', targetTab: 'exercises' },
      { id: 'int-2', label: 'CAGED & Acordes Estendidos', minutes: scale(7), focus: 'Conecte as 5 formas de um mesmo acorde e teste add9/slash.', targetTab: 'harmony' },
      { id: 'int-3', label: 'Repertório & Tablatura', minutes: scale(8), focus: 'Estude uma música no Tab Player aumentando +5% de BPM por rodada.', targetTab: 'player' },
      { id: 'int-4', label: 'Linguagem de Guitarristas', minutes: scale(6), focus: 'Analise um guitarrista por semana (escala, timbre e lick).', targetTab: 'guitarists' },
      { id: 'int-5', label: 'Percepção Musical', minutes: scale(4), focus: 'Treine intervalos e graus dentro do campo harmônico.', targetTab: 'ear' },
    ];
  }

  return [
    { id: 'adv-1', label: 'Precisão & Velocidade', minutes: scale(6), focus: 'Gallop, sweep ou saltos de cordas em semicolcheias/tercinas.', targetTab: 'exercises' },
    { id: 'adv-2', label: 'Teoria, Modos & Maior Melódica', minutes: scale(7), focus: 'Compare funções harmônicas (Riemann/Schoenberg) e crie motivos.', targetTab: 'harmony' },
    { id: 'adv-3', label: 'Estilo & Repertório Complexo', minutes: scale(7), focus: 'Explore gêneros e afinações alternativas no Tab Player.', targetTab: 'genres' },
    { id: 'adv-4', label: 'Ouvido Avançado', minutes: scale(4), focus: 'Progressões completas e acordes com tensões/inversões.', targetTab: 'ear' },
    { id: 'adv-5', label: 'Gravação & Autocrítica', minutes: scale(6), focus: 'Grave seu solo/riff, ouça com atenção e exporte em MP3.', targetTab: 'recorder' },
  ];
}
