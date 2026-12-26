import { ChordShape, ExerciseItem } from '../types/studio';
import { buildAlternating1234Tab } from './guitarLibrary';

/**
 * Dedicated 7-string guitar library (standard tuning B-E-A-D-G-B-e).
 * Tab order is high->low: e, B, G, D, A, E, B (index 0 = high e4, index 6 = low B1).
 * Chord fret/finger arrays are low->high: [B1, E2, A2, D3, G3, B3, e4].
 * Kept strictly separated from 6-string exercises & chords when 7-string mode is active.
 */
export const SEVEN_STRING_EXERCISES: ExerciseItem[] = [
  {
    id: 'ex7-alt-1234-4321',
    title: 'Alternado 1234 / 4321 — Braço Todo (7 Cordas)',
    category: 'Palhetada Alternada',
    style: 'Técnica 7 Cordas',
    difficulty: 'Iniciante',
    bpm: 68,
    targetBpm: 120,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description:
      'Começa na casa 1 na 7ª corda (Si grave / B1) fazendo 1-2-3-4, 4-3-2-1 na próxima corda, indo até a 1ª (e). Depois avança 1 casa e volta subindo e descendo por todo o braço (casas 1–15).',
    tip: 'Use o polegar bem apoiado no centro do braço mais largo para alcançar confortavelmente a 7ª corda (B) com os dedos 1–4.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    instrumentMode: '7',
    rawTab: buildAlternating1234Tab(['e', 'B', 'G', 'D', 'A', 'E', 'B'], 1, 12),
  },
  {
    id: 'ex7-chug-b-palm',
    title: 'Palm Mute & Gallops na 7ª Corda (Si Grave)',
    category: 'Palhetada Alternada',
    style: 'Metal Moderno / Djent',
    difficulty: 'Iniciante',
    bpm: 92,
    targetBpm: 140,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description:
      'Desenvolve ataque seco e preciso na corda B1 solta combinada com power chords graves em B5, C5 e D5.',
    tip: 'Apoie a borda da mão direita exatamente nos saddles da ponte para evitar que a 7ª corda sobre em graves.',
    pickPattern: ['↓', '↓', '↑', '↓'],
    recommendedAmp: 'high-gain-modern',
    instrumentMode: '7',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|------------2---|------------3---|------------5---|------------2---|
B|0-0-0-0-0-0-0---|0-0-0-0-0-0-1---|0-0-0-0-0-0-3---|0-0-0-0-0-0-0---|`,
  },
  {
    id: 'ex7-heavy-riff-bm',
    title: 'Riff Sincopado em B1 (7 Cordas)',
    category: 'Riffs',
    style: 'Prog Metal / Heavy',
    difficulty: 'Intermediário',
    bpm: 100,
    targetBpm: 136,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description:
      'Riff moderno alternando o pedal grave em Si (corda 7 solta) com saltos rápidos para a 6ª e 5ª cordas.',
    tip: 'Silencie as cordas sobrando com a mão esquerda após cada acento para manter o som bem definido no alto ganho.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    instrumentMode: '7',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----2-0---------|----------------|----5-4-2-------|
E|----2---3---2---|--------3-2-----|----2---5---3---|----------3-2---|
B|0-0---0---0---0-|0-0---------3-1-|0-0---0---0---0-|0-0-----------0-|`,
  },
  {
    id: 'ex7-scale-bm-7',
    title: 'Escala Menor de Si (Bm) — 7 Cordas Completas',
    category: 'Escalas',
    style: 'Shred / Prog 7 Cordas',
    difficulty: 'Intermediário',
    bpm: 76,
    targetBpm: 124,
    timeSignature: '4/4',
    stepsPerBeat: 4,
    description:
      'Padrão estendido da escala de Si menor natural cruzando todas as 7 cordas, partindo da nota mais grave (B1).',
    tip: 'Mantenha palhetada estritamente alternada e note como a mesma digitação continua da 6ª para a 7ª corda.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'british-classic',
    instrumentMode: '7',
    rawTab: `e|----------------|----------------|----------------|2-3-5-3-2-------|
B|----------------|----------------|----------2-3-5-|----------5-3-2-|
G|----------------|----------------|----2-4-5-------|----------------|
D|----------------|----------2-4-5-|----------------|----------------|
A|----------------|----2-4-5-------|----------------|----------------|
E|----------0-2-3-|5---------------|----------------|----------------|
B|0-2-3-5-7-------|----------------|----------------|----------------|`,
  },
  {
    id: 'ex7-scale-em-penta-7',
    title: 'Pentatônica Estendida de Mi Menor (7 Cordas)',
    category: 'Escalas',
    style: 'Rock / Metal / Fusion',
    difficulty: 'Iniciante',
    bpm: 78,
    targetBpm: 126,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description:
      'Usa a 7ª corda (B) para alcançar a quinta grave logo abaixo do Mi padrão, abrindo novas frases de blues e metal.',
    tip: 'Ouça o peso extra das notas B1 e D2 (casas 0 e 3 da 7ª corda) ao resolver suas frases em E2.',
    pickPattern: ['↓', '↑', '↓', '↑'],
    recommendedAmp: 'crunch-blues',
    instrumentMode: '7',
    rawTab: `e|----------------|--------0-3-0---|----------------|----------------|
B|----------------|----0-3-------3-|0---------------|----------------|
G|------------0-2-|----------------|----2-0---------|----------------|
D|--------0-2-----|----------------|--------2-0-----|----------------|
A|----0-2---------|----------------|------------2-0-|----------------|
E|0-3-------------|----------------|----------------|3-0-------------|
B|--0-3-5---------|----------------|----------------|----5-3-0-------|`,
  },
  {
    id: 'ex7-arp-bm-7',
    title: 'Arpejo Ampliado em Bm7 (7 Cordas)',
    category: 'Arpejos',
    style: 'Prog / Jazz Fusion',
    difficulty: 'Avançado',
    bpm: 72,
    targetBpm: 112,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description:
      'Conecta graves de Si (B1) até as agudas em um único arpejo contínuo de Si menor 7 atravessando as 7 cordas.',
    tip: 'Deixe cada nota soar limpa no clean/crunch antes de tentar com drive; controle a sobra de cordas graves com a palma.',
    pickPattern: ['↓', '↓', '↓', '↑'],
    recommendedAmp: 'clean-fender',
    instrumentMode: '7',
    rawTab: `e|------------2---|------------2---|----------------|----------------|
B|----------3---3-|----------3---3-|----------------|----------------|
G|--------2-------|--------4-------|4-2-------------|----------------|
D|------4---------|------4---------|----4-----------|----------------|
A|----2-----------|----2-----------|------2---------|----------------|
E|--2-------------|--2-------------|--------2-------|----------------|
B|0---------------|0---------------|----------0-----|0---------------|`,
  },
  {
    id: 'ex7-prog-heavy-7',
    title: 'Progressão Power Chords Graves (B5 – D5 – C5 – G5)',
    category: 'Levadas e Progressões',
    style: 'Metal / Hard Rock 7 Cordas',
    difficulty: 'Iniciante',
    bpm: 96,
    targetBpm: 132,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description:
      'Usa a 7ª corda para tocar acordes B5, D5 e C5 mais graves que qualquer guitarra de 6 cordas em afinação padrão.',
    tip: 'Segure a tônica na 7ª corda com o indicador e monte a quinta/oitava com os dedos 3 e 4.',
    pickPattern: ['↓', '-', '↓', '↑', '↓', '-', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    instrumentMode: '7',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|4-4-4-4-4-4-4-4-|7-7-7-7-7-7-7-7-|5-5-5-5-5-5-5-5-|----------------|
E|2-2-2-2-2-2-2-2-|5-5-5-5-5-5-5-5-|3-3-3-3-3-3-3-3-|5-5-5-5-5-5-5-5-|
B|0-0-0-0-0-0-0-0-|3-3-3-3-3-3-3-3-|1-1-1-1-1-1-1-1-|----------------|`,
  },
  {
    id: 'ex7-prog-phrygian-dark',
    title: 'Progressão Frígia Dark (i – bII – bIII – bII · 7 Cordas)',
    category: 'Levadas e Progressões',
    style: 'Metal Moderno / Modal',
    difficulty: 'Iniciante',
    bpm: 100,
    targetBpm: 136,
    timeSignature: '4/4',
    stepsPerBeat: 2,
    description:
      'Explora a sonoridade tensa do modo Frígio usando a 7ª corda (B5 – C5 – D5 – C5), inspirada em progressões modais abertas.',
    tip: 'Use palm mute leve nos dois primeiros ataques de cada compasso e solte o acorde completo no terceiro tempo.',
    pickPattern: ['↓', '↓', '↓', '↑'],
    recommendedAmp: 'high-gain-modern',
    instrumentMode: '7',
    rawTab: `e|----------------|----------------|----------------|----------------|
B|----------------|----------------|----------------|----------------|
G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|2-2-2-2-2-2-2-2-|3-3-3-3-3-3-3-3-|5-5-5-5-5-5-5-5-|3-3-3-3-3-3-3-3-|
B|0-0-0-0-0-0-0-0-|1-1-1-1-1-1-1-1-|3-3-3-3-3-3-3-3-|1-1-1-1-1-1-1-1-|`,
  },
];

/**
 * Dedicated 7-string chord dictionary (low->high: B1, E2, A2, D3, G3, B3, e4).
 * All shapes contain 7 entries and are strictly tagged `instrumentMode: '7'`.
 */
export const SEVEN_STRING_CHORDS: ChordShape[] = [
  // Power Chords graves (aproveitando a 7ª corda B1)
  { id: 'c7-b5', name: 'Si5 Grave (B1)', symbol: 'B5', category: 'Power Chord', frets: [0, 2, 2, -1, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-c5', name: 'Dó5 Grave (7c)', symbol: 'C5', category: 'Power Chord', frets: [1, 3, 3, -1, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-d5', name: 'Ré5 Grave (7c)', symbol: 'D5', category: 'Power Chord', frets: [3, 5, 5, -1, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-eb5', name: 'Mi♭5 Grave (7c)', symbol: 'Eb5', category: 'Power Chord', frets: [4, 6, 6, -1, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0, 0], baseFret: 4, instrumentMode: '7' },
  { id: 'c7-e5', name: 'Mi5 Encorpado (7c)', symbol: 'E5', category: 'Power Chord', frets: [-1, 0, 2, 2, -1, -1, -1], fingers: [0, 0, 1, 2, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-g5', name: 'Sol5 / B (7c)', symbol: 'G5', category: 'Power Chord', frets: [-1, 3, 5, 5, -1, -1, -1], fingers: [0, 1, 3, 4, 0, 0, 0], baseFret: 3, instrumentMode: '7' },

  // Maiores
  { id: 'c7-b', name: 'Si Maior (7c)', symbol: 'B', category: 'Maior', frets: [0, -1, 2, 4, 4, 4, 2], fingers: [0, 0, 1, 2, 3, 4, 1], instrumentMode: '7' },
  { id: 'c7-e', name: 'Mi Maior (7c)', symbol: 'E', category: 'Maior', frets: [-1, 0, 2, 2, 1, 0, 0], fingers: [0, 0, 2, 3, 1, 0, 0], instrumentMode: '7' },
  { id: 'c7-a', name: 'Lá Maior (7c)', symbol: 'A', category: 'Maior', frets: [-1, -1, 0, 2, 2, 2, 0], fingers: [0, 0, 0, 1, 2, 3, 0], instrumentMode: '7' },
  { id: 'c7-g', name: 'Sol Maior (7c)', symbol: 'G', category: 'Maior', frets: [-1, 3, 2, 0, 0, 3, 3], fingers: [0, 2, 1, 0, 0, 3, 4], instrumentMode: '7' },
  { id: 'c7-d', name: 'Ré Maior (7c)', symbol: 'D', category: 'Maior', frets: [-1, -1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 0, 1, 3, 2], instrumentMode: '7' },
  { id: 'c7-c', name: 'Dó Maior (7c)', symbol: 'C', category: 'Maior', frets: [1, -1, 3, 2, 0, 1, 0], fingers: [1, 0, 3, 2, 0, 1, 0], instrumentMode: '7' },

  // Menores
  { id: 'c7-bm', name: 'Si Menor Grave (7c)', symbol: 'Bm', category: 'Menor', frets: [0, 2, 2, 0, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-bm-full', name: 'Si Menor Aberto (7c)', symbol: 'Bm', category: 'Menor', frets: [0, -1, 2, 4, 4, 3, 2], fingers: [0, 0, 1, 3, 4, 2, 1], instrumentMode: '7' },
  { id: 'c7-em', name: 'Mi Menor c/ Baixo B (7c)', symbol: 'Em/B', category: 'Menor', frets: [0, 0, 2, 2, 0, 0, 0], fingers: [0, 0, 2, 3, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-am', name: 'Lá Menor (7c)', symbol: 'Am', category: 'Menor', frets: [-1, -1, 0, 2, 2, 1, 0], fingers: [0, 0, 0, 2, 3, 1, 0], instrumentMode: '7' },
  { id: 'c7-dm', name: 'Ré Menor (7c)', symbol: 'Dm', category: 'Menor', frets: [-1, -1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 0, 2, 3, 1], instrumentMode: '7' },

  // Sétima
  { id: 'c7-bm7', name: 'Si Menor 7 (7c)', symbol: 'Bm7', category: 'Sétima', frets: [0, 2, 2, 0, 2, 0, 2], fingers: [0, 1, 2, 0, 3, 0, 4], instrumentMode: '7' },
  { id: 'c7-b7', name: 'Si 7 Grave (7c)', symbol: 'B7', category: 'Sétima', frets: [0, -1, 2, 1, 2, 0, 2], fingers: [0, 0, 2, 1, 3, 0, 4], instrumentMode: '7' },
  { id: 'c7-em7', name: 'Mi Menor 7 / B (7c)', symbol: 'Em7', category: 'Sétima', frets: [0, 0, 2, 0, 0, 0, 0], fingers: [0, 0, 2, 0, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-am7', name: 'Lá Menor 7 (7c)', symbol: 'Am7', category: 'Sétima', frets: [-1, -1, 0, 2, 0, 1, 0], fingers: [0, 0, 0, 2, 0, 1, 0], instrumentMode: '7' },
  { id: 'c7-e7', name: 'Mi 7 / B (7c)', symbol: 'E7', category: 'Sétima', frets: [0, 0, 2, 0, 1, 0, 0], fingers: [0, 0, 2, 0, 1, 0, 0], instrumentMode: '7' },

  // Sus & Extensões
  { id: 'c7-bsus2', name: 'Si Sus2 Aberto (7c)', symbol: 'Bsus2', category: 'Sus & Extensões', frets: [0, 2, 4, 4, -1, -1, -1], fingers: [0, 1, 3, 4, 0, 0, 0], instrumentMode: '7' },
  { id: 'c7-badd9', name: 'Si add9 Largo (7c)', symbol: 'Badd9', category: 'Sus & Extensões', frets: [0, -1, 2, 4, 4, 2, 2], fingers: [0, 0, 1, 3, 4, 1, 1], instrumentMode: '7' },
  { id: 'c7-em9', name: 'Mi Menor 9 / B (7c)', symbol: 'Em9', category: 'Sus & Extensões', frets: [0, 0, 2, 0, 0, 0, 2], fingers: [0, 0, 1, 0, 0, 0, 2], instrumentMode: '7' },
  { id: 'c7-bm11', name: 'Si Menor 11 (7c)', symbol: 'Bm11', category: 'Sus & Extensões', frets: [0, -1, 2, 0, 2, 3, 0], fingers: [0, 0, 1, 0, 2, 3, 0], instrumentMode: '7' },
];
