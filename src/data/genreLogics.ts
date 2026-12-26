import { AmpRigSettings, NoteTechnique } from '../types/studio';
import { getGenreSample } from './genreSamples';

export type GenreFamily =
  | 'Todos'
  | 'Raízes & Origens'
  | 'Rock Clássico & Psicodélico'
  | 'Hard Rock, Arena & Southern'
  | 'Punk, Hardcore & Emo'
  | 'Metal Clássico & Extremo'
  | 'Metal Moderno, Prog & Virtuoso'
  | 'Alternativo, Grunge & Indie'
  | 'Post, Shoegaze & Experimental'
  | 'Global & Rock Brasileiro';

export interface GenreSampleNote {
  midi: number;
  offsetSec: number;
  durSec: number;
  technique?: NoteTechnique;
}

export interface GenreLogic {
  id: string;
  name: string;
  year: number;
  family: Exclude<GenreFamily, 'Todos'>;
  parents: string[];
  bpmRange: string;
  tuning: string;
  scales: string[];
  progression: string;
  harmonicLogic: string;
  rhythmLogic: string;
  toneLogic: string;
  keyArtists: string[];
  keyFormula: string;
  rigPatch: Partial<AmpRigSettings>;
  sampleNotes: GenreSampleNote[];
}

export const GENRE_FAMILIES: GenreFamily[] = [
  'Todos',
  'Raízes & Origens',
  'Rock Clássico & Psicodélico',
  'Hard Rock, Arena & Southern',
  'Punk, Hardcore & Emo',
  'Metal Clássico & Extremo',
  'Metal Moderno, Prog & Virtuoso',
  'Alternativo, Grunge & Indie',
  'Post, Shoegaze & Experimental',
  'Global & Rock Brasileiro',
];

interface FamilyPreset {
  bpmRange: string;
  tuning: string;
  scales: string[];
  progression: string;
  harmonicLogic: string;
  rhythmLogic: string;
  toneLogic: string;
  rigPatch: Partial<AmpRigSettings>;
  sampleNotes: GenreSampleNote[];
}

const FAMILY_PRESETS: Record<Exclude<GenreFamily, 'Todos'>, FamilyPreset> = {
  'Raízes & Origens': {
    bpmRange: '80–150 BPM',
    tuning: 'Padrão (E A D G B E)',
    scales: ['Pentatônica Menor/Maior', 'Blues (b5)', 'Mixolídio'],
    progression: 'I7 – IV7 – V7 (12 compassos)',
    harmonicLogic: 'Baseado em acordes dominantes com sétima menor, bends de microtom e resolução direta na tônica.',
    rhythmLogic: 'Shuffle, boogie ou backbeat marcando forte os tempos 2 e 4.',
    toneLogic: 'Guitarra single-coil ou semi-acústica + amp valvulado limpo/crunch + reverb de mola.',
    rigPatch: {
      ampModel: 'crunch-blues',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 34,
      drivePedal: false,
      driveAmount: 0,
      bass: 52,
      mid: 62,
      treble: 60,
      presence: 50,
      delayOn: false,
      reverbMix: 28,
    },
    sampleNotes: [
      { midi: 45, offsetSec: 0, durSec: 0.45 },
      { midi: 52, offsetSec: 0, durSec: 0.45 },
      { midi: 54, offsetSec: 0.25, durSec: 0.35 },
      { midi: 45, offsetSec: 0.55, durSec: 0.4 },
      { midi: 52, offsetSec: 0.55, durSec: 0.4 },
      { midi: 55, offsetSec: 0.8, durSec: 0.45 },
      { midi: 57, offsetSec: 1.15, durSec: 0.65, technique: 'vibrato' },
    ],
  },
  'Rock Clássico & Psicodélico': {
    bpmRange: '72–135 BPM',
    tuning: 'Padrão (E A D G B E)',
    scales: ['Pentatônica Menor', 'Mixolídio', 'Dórico', 'Jônio'],
    progression: 'I – bVII – IV – I',
    harmonicLogic: 'Combina acordes abertos de rock, empréstimo modal (bVII e bIII) e riffs memoráveis em posição aberta.',
    rhythmLogic: 'Balanço orgânico em colcheias com espaço para guitarra, baixo e bateria respirarem.',
    toneLogic: 'Stratocaster ou Les Paul em Marshall/Vox valvulado, fuzz suave, wah-wah e delay de fita.',
    rigPatch: {
      ampModel: 'british-classic',
      pickup: 'single-coil',
      cab: '4x12-closed',
      gain: 52,
      drivePedal: true,
      driveAmount: 26,
      bass: 54,
      mid: 66,
      treble: 58,
      presence: 52,
      chorusOn: true,
      chorusMix: 16,
      delayOn: true,
      delayTimeMs: 360,
      delayFeedback: 24,
      delayMix: 18,
      reverbMix: 26,
    },
    sampleNotes: [
      { midi: 52, offsetSec: 0, durSec: 0.5 },
      { midi: 59, offsetSec: 0.02, durSec: 0.5 },
      { midi: 50, offsetSec: 0.5, durSec: 0.45 },
      { midi: 57, offsetSec: 0.52, durSec: 0.45 },
      { midi: 45, offsetSec: 0.98, durSec: 0.6 },
      { midi: 52, offsetSec: 1.0, durSec: 0.6 },
      { midi: 55, offsetSec: 1.38, durSec: 0.65, technique: 'vibrato' },
    ],
  },
  'Hard Rock, Arena & Southern': {
    bpmRange: '90–145 BPM',
    tuning: 'Padrão / Eb (1/2 tom abaixo)',
    scales: ['Pentatônica Menor/Maior', 'Blues', 'Mixolídio', 'Eólio'],
    progression: 'I – bIII – IV – V / I – bVI – bVII',
    harmonicLogic: 'Power chords gigantes e acordes abertos combinados a solos de alto impacto com bends afinados.',
    rhythmLogic: 'Ataque firme na mão direita, riffs sincopados e refrãos amplos feitos para arenas.',
    toneLogic: 'Les Paul/SG/Humbuckers em Marshall JCM800 ou Plexi com médios presentes e delay curto.',
    rigPatch: {
      ampModel: 'british-classic',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 60,
      drivePedal: true,
      driveAmount: 30,
      bass: 54,
      mid: 70,
      treble: 58,
      presence: 54,
      delayOn: true,
      delayTimeMs: 300,
      delayFeedback: 18,
      delayMix: 15,
      reverbMix: 20,
    },
    sampleNotes: [
      { midi: 45, offsetSec: 0, durSec: 0.35 },
      { midi: 52, offsetSec: 0, durSec: 0.35 },
      { midi: 48, offsetSec: 0.38, durSec: 0.35 },
      { midi: 55, offsetSec: 0.38, durSec: 0.35 },
      { midi: 50, offsetSec: 0.72, durSec: 0.5 },
      { midi: 57, offsetSec: 0.72, durSec: 0.5 },
      { midi: 64, offsetSec: 1.2, durSec: 0.65, technique: 'bend' },
    ],
  },
  'Punk, Hardcore & Emo': {
    bpmRange: '140–210 BPM',
    tuning: 'Padrão / Drop D / Eb',
    scales: ['Maior (Jônio)', 'Menor Natural', 'Pentatônica Menor'],
    progression: 'I – V – vi – IV / i – bVI – bIII – bVII',
    harmonicLogic: 'Direto e sem rodeios: power chords de 2 ou 3 cordas, oitavas abertas e linhas melódicas urgentes.',
    rhythmLogic: 'Downstrokes frenéticos ou colcheias retas constantes guiadas por caixa e chimbal acelerados.',
    toneLogic: 'Guitarra com humbucker ou P-90 na ponte direto em amp britânico saturado e pouco reverb.',
    rigPatch: {
      ampModel: 'british-classic',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 62,
      drivePedal: true,
      driveAmount: 34,
      bass: 50,
      mid: 68,
      treble: 64,
      presence: 58,
      delayOn: false,
      reverbMix: 10,
    },
    sampleNotes: [
      { midi: 40, offsetSec: 0, durSec: 0.16 },
      { midi: 47, offsetSec: 0, durSec: 0.16 },
      { midi: 40, offsetSec: 0.14, durSec: 0.16 },
      { midi: 45, offsetSec: 0.3, durSec: 0.16 },
      { midi: 52, offsetSec: 0.3, durSec: 0.16 },
      { midi: 43, offsetSec: 0.52, durSec: 0.16 },
      { midi: 50, offsetSec: 0.52, durSec: 0.16 },
      { midi: 42, offsetSec: 0.72, durSec: 0.36 },
      { midi: 49, offsetSec: 0.72, durSec: 0.36 },
    ],
  },
  'Metal Clássico & Extremo': {
    bpmRange: '85–230 BPM',
    tuning: 'Eb / D / C# / C Padrão',
    scales: ['Frígio', 'Eólio', 'Menor Harmônica', 'Trítono (b5)', 'Cromática'],
    progression: 'i – bII – i / i – bVI – bVII – i',
    harmonicLogic: 'Riffs construídos sobre semitons sombrios (Frígio), trítonos, cordas graves soltas como pedal e tremolo picking.',
    rhythmLogic: 'Palm mute fechado, galopes (colcheia + 2 semicolcheias), blast beats e downpicking agressivo.',
    toneLogic: 'Humbuckers de alto ganho + amp High Gain + Overdrive de empurrar médios + noise gate firme.',
    rigPatch: {
      ampModel: 'high-gain-modern',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 74,
      drivePedal: true,
      driveAmount: 42,
      bass: 60,
      mid: 46,
      treble: 64,
      presence: 60,
      delayOn: false,
      reverbMix: 12,
    },
    sampleNotes: [
      { midi: 40, offsetSec: 0, durSec: 0.14, technique: 'palm' },
      { midi: 40, offsetSec: 0.12, durSec: 0.14, technique: 'palm' },
      { midi: 41, offsetSec: 0.24, durSec: 0.24 },
      { midi: 40, offsetSec: 0.44, durSec: 0.14, technique: 'palm' },
      { midi: 46, offsetSec: 0.58, durSec: 0.3 },
      { midi: 40, offsetSec: 0.88, durSec: 0.14, technique: 'palm' },
      { midi: 43, offsetSec: 1.02, durSec: 0.45 },
    ],
  },
  'Metal Moderno, Prog & Virtuoso': {
    bpmRange: '80–190 BPM',
    tuning: 'Drop C / Drop A / 7 ou 8 cordas',
    scales: ['Menor Harmônica', 'Lídio', 'Dórico', 'Frígio Dominante', 'Diminuta'],
    progression: 'Modulações constantes e compassos 5/8, 7/8, 11/8',
    harmonicLogic: 'Funde técnica extrema (sweep, tapping, polyrhythm) com acordes suspensos, dissonâncias intencionais e escalas modais.',
    rhythmLogic: 'Polirritmia (ex: riff em 7 sobre bateria em 4/4), staccato cirúrgico e quebras de tempo.',
    toneLogic: 'Guitarra superstrat/multiscale + amp high-gain ultra definido + delay estéreo limpo nos solos.',
    rigPatch: {
      ampModel: 'high-gain-modern',
      pickup: 'humbucker',
      cab: '4x12-closed',
      gain: 68,
      drivePedal: true,
      driveAmount: 34,
      bass: 56,
      mid: 60,
      treble: 64,
      presence: 60,
      delayOn: true,
      delayTimeMs: 340,
      delayFeedback: 24,
      delayMix: 18,
      reverbMix: 20,
    },
    sampleNotes: [
      { midi: 40, offsetSec: 0, durSec: 0.14, technique: 'palm' },
      { midi: 47, offsetSec: 0.14, durSec: 0.18 },
      { midi: 52, offsetSec: 0.28, durSec: 0.18 },
      { midi: 55, offsetSec: 0.42, durSec: 0.18 },
      { midi: 54, offsetSec: 0.56, durSec: 0.22 },
      { midi: 59, offsetSec: 0.72, durSec: 0.24 },
      { midi: 64, offsetSec: 0.92, durSec: 0.65, technique: 'vibrato' },
    ],
  },
  'Alternativo, Grunge & Indie': {
    bpmRange: '88–142 BPM',
    tuning: 'Padrão / Drop D / Eb',
    scales: ['Jônio', 'Eólio', 'Dórico', 'Pentatônica Menor'],
    progression: 'I – bIII – bVI – IV / i – III – VII – IV',
    harmonicLogic: 'Alterna acordes limpos com cordas soltas ressoando (add9, sus2) e refrãos saturados com cromatismos expressivos.',
    rhythmLogic: 'Contraste forte de dinâmica: versos calmos/abertos explodindo em refrãos densos.',
    toneLogic: 'Jaguar, Jazzmaster ou Telecaster + chorus/delay + fuzz ou distorção média.',
    rigPatch: {
      ampModel: 'fuzz-vintage',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 52,
      drivePedal: true,
      driveAmount: 30,
      bass: 52,
      mid: 58,
      treble: 62,
      presence: 52,
      chorusOn: true,
      chorusMix: 24,
      delayOn: false,
      reverbMix: 26,
    },
    sampleNotes: [
      { midi: 45, offsetSec: 0, durSec: 0.45 },
      { midi: 52, offsetSec: 0.04, durSec: 0.45 },
      { midi: 59, offsetSec: 0.08, durSec: 0.5 },
      { midi: 41, offsetSec: 0.58, durSec: 0.45 },
      { midi: 48, offsetSec: 0.62, durSec: 0.45 },
      { midi: 55, offsetSec: 0.66, durSec: 0.55 },
    ],
  },
  'Post, Shoegaze & Experimental': {
    bpmRange: '60–125 BPM',
    tuning: 'Padrão / DADGAD / Afinações alternativas',
    scales: ['Lídio', 'Jônio', 'Dórico', 'Harmonia quartal/drones'],
    progression: 'Crescendos longos sobre pedais (I – IVmaj7 – vi – V)',
    harmonicLogic: 'Prioriza textura, sobretons e camadas de guitarra em vez de riffs tradicionais; acordes suspensos criam paredes sonoras.',
    rhythmLogic: 'Construção cinematográfica em ondas — vai do sussurro atmosférico ao clímax avassalador.',
    toneLogic: 'Jazzmaster/Strat + muito reverb, delay estéreo, chorus, volume swell e fuzz antes do reverb.',
    rigPatch: {
      ampModel: 'clean-fender',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 30,
      drivePedal: false,
      driveAmount: 0,
      bass: 54,
      mid: 52,
      treble: 60,
      presence: 48,
      chorusOn: true,
      chorusMix: 34,
      delayOn: true,
      delayTimeMs: 460,
      delayFeedback: 44,
      delayMix: 34,
      reverbMix: 52,
    },
    sampleNotes: [
      { midi: 48, offsetSec: 0, durSec: 0.9 },
      { midi: 55, offsetSec: 0.12, durSec: 0.9 },
      { midi: 59, offsetSec: 0.24, durSec: 0.9 },
      { midi: 62, offsetSec: 0.36, durSec: 0.95 },
      { midi: 64, offsetSec: 0.68, durSec: 1.0 },
    ],
  },
  'Global & Rock Brasileiro': {
    bpmRange: '85–145 BPM',
    tuning: 'Padrão (E A D G B E)',
    scales: ['Mixolídio', 'Dórico', 'Jônio', 'Escalas regionais / Baião / Árabe'],
    progression: 'Mistura I–bVII–IV com síncopes locais (samba, baião, salsa)',
    harmonicLogic: 'Cruza a linguagem universal da guitarra elétrica com harmonias, escalas e percussões folclóricas de cada país.',
    rhythmLogic: 'Acentos deslocados e balanço cultural próprio (ex: maracatu no Manguebeat, polirritmia latina).',
    toneLogic: 'Timbre versátil entre clean cristalino e overdrive médio orgânico, preservando a clareza da batida.',
    rigPatch: {
      ampModel: 'british-classic',
      pickup: 'single-coil',
      cab: '1x12-open',
      gain: 46,
      drivePedal: false,
      driveAmount: 20,
      bass: 52,
      mid: 64,
      treble: 60,
      presence: 52,
      chorusOn: false,
      delayOn: true,
      delayTimeMs: 290,
      delayFeedback: 20,
      delayMix: 16,
      reverbMix: 24,
    },
    sampleNotes: [
      { midi: 45, offsetSec: 0, durSec: 0.28 },
      { midi: 52, offsetSec: 0.18, durSec: 0.24 },
      { midi: 55, offsetSec: 0.34, durSec: 0.24 },
      { midi: 57, offsetSec: 0.56, durSec: 0.26 },
      { midi: 55, offsetSec: 0.78, durSec: 0.24 },
      { midi: 52, offsetSec: 0.96, durSec: 0.48 },
    ],
  },
};

type RawGenreTuple = [
  name: string,
  year: number,
  family: Exclude<GenreFamily, 'Todos'>,
  parents: string[],
  keyArtists: string[],
  keyFormula: string,
  custom?: Partial<Pick<GenreLogic, 'bpmRange' | 'tuning' | 'scales' | 'progression' | 'harmonicLogic' | 'rhythmLogic' | 'toneLogic'>>
];

/**
 * Full 97-genre evolutionary taxonomy inspired by https://typesofrock.biblioverse.org/genres.html
 */
const RAW_GENRES: RawGenreTuple[] = [
  // Raízes & Origens
  ['Classical Music', 1600, 'Raízes & Origens', [], ['J.S. Bach', 'Niccolò Paganini', 'Antonio Vivaldi'], 'Contraponto, arpejos e menor harmônica que moldaram o metal neoclássico.', { bpmRange: '60–160 BPM', scales: ['Maior/Menor', 'Menor Harmônica', 'Diminuta'] }],
  ['Blues', 1900, 'Raízes & Origens', [], ['Robert Johnson', 'B.B. King', 'Muddy Waters'], '12 compassos I7–IV7–V7 com b3/3M e bends expressivos como linguagem emocional.', { bpmRange: '55–125 BPM' }],
  ['Gospel', 1920, 'Raízes & Origens', ['Blues'], ['Sister Rosetta Tharpe', 'Kirk Franklin'], 'Acordes com extensões (7, 9, 13), dominantes secundários e dinâmica coral.', { bpmRange: '70–130 BPM' }],
  ['Country', 1922, 'Raízes & Origens', ['Folk', 'Blues'], ['Chet Atkins', 'Merle Haggard', 'Brad Paisley'], 'Chicken picking, hybrid picking e double-stops em terças/sextas limpos.', { bpmRange: '95–155 BPM', scales: ['Pentatônica Maior', 'Mixolídio'] }],
  ['Folk', 1930, 'Raízes & Origens', [], ['Woody Guthrie', 'Bob Dylan'], 'Violão de aço com acordes abertos, capo e foco absoluto na letra/melodia.', { bpmRange: '75–125 BPM' }],
  ['Rhythm and Blues', 1945, 'Raízes & Origens', ['Blues', 'Gospel'], ['T-Bone Walker', 'Chuck Berry'], 'Groove dançante com acordes dominantes, staccato e riffs de resposta.', { bpmRange: '85–135 BPM' }],
  ['Rock and Roll', 1951, 'Raízes & Origens', ['Blues', 'Rhythm and Blues', 'Country'], ['Chuck Berry', 'Little Richard', 'Elvis Presley'], 'Double-stops em colcheias e backbeat elétrico direto em 4/4.', { bpmRange: '125–175 BPM' }],
  ['Rockabilly', 1954, 'Raízes & Origens', ['Rock and Roll', 'Country'], ['Carl Perkins', 'Scotty Moore', 'Brian Setzer'], 'Slapback delay rápido + guitarra semi-acústica + acordes com 6ª.', { bpmRange: '130–185 BPM' }],
  ['Surf Rock', 1960, 'Raízes & Origens', ['Rock and Roll', 'Rockabilly'], ['Dick Dale', 'The Ventures'], 'Reverb de mola molhado + tremolo picking rápido em menor natural/frígio.', { bpmRange: '135–180 BPM', scales: ['Menor Natural', 'Frígio Dominante'] }],

  // Rock Clássico & Psicodélico
  ['Beat / British Invasion', 1962, 'Rock Clássico & Psicodélico', ['Rock and Roll', 'Rhythm and Blues'], ['The Beatles', 'The Rolling Stones', 'The Kinks'], 'Harmonias vocais ricas com acordes maiores/menores diretos e Vox AC30.', { bpmRange: '110–150 BPM' }],
  ['Garage Rock', 1963, 'Rock Clássico & Psicodélico', ['Rock and Roll', 'Beat / British Invasion'], ['The Sonics', 'The Stooges'], 'Riffs de 3 acordes com fuzz cru e energia lo-fi gravada ao vivo.', { bpmRange: '125–165 BPM' }],
  ['Pop Rock', 1963, 'Rock Clássico & Psicodélico', ['Beat / British Invasion'], ['The Beatles', 'Fleetwood Mac', 'Coldplay'], 'Refrão cativante I–V–vi–IV com arranjo limpo e melodias memoráveis.', { bpmRange: '95–135 BPM' }],
  ['Blues Rock', 1964, 'Rock Clássico & Psicodélico', ['Blues', 'Rock and Roll'], ['Eric Clapton', 'Stevie Ray Vaughan', 'Jeff Beck'], 'Blues de 12 compassos turbinado com amps valvulados saturados.', { bpmRange: '68–135 BPM' }],
  ['Folk Rock', 1965, 'Rock Clássico & Psicodélico', ['Folk', 'Beat / British Invasion'], ['The Byrds', 'Bob Dylan', 'Crosby, Stills & Nash'], 'Guitarra elétrica de 12 cordas brilhante unida à harmonia folk.', { bpmRange: '95–132 BPM' }],
  ['Psychedelic Rock', 1965, 'Rock Clássico & Psicodélico', ['Blues Rock', 'Folk Rock'], ['Jimi Hendrix', 'Jefferson Airplane', 'Pink Floyd'], 'Fuzz, Uni-Vibe, delay de fita, improviso modal e pedais hipnóticos.', { bpmRange: '70–125 BPM' }],
  ['Baroque Pop', 1965, 'Rock Clássico & Psicodélico', ['Pop Rock', 'Classical Music'], ['The Beach Boys', 'The Zombies'], 'Cordas, cravo e progressões sofisticadas com inversões clássicas.', { bpmRange: '85–128 BPM' }],
  ['Classic Rock', 1967, 'Rock Clássico & Psicodélico', ['Blues Rock', 'Psychedelic Rock'], ['Led Zeppelin', 'The Who', 'Cream'], 'O cânone da guitarra: riffs pentatônicos em Marshall com dinâmica humana.', { bpmRange: '80–138 BPM' }],
  ['Art Rock', 1967, 'Rock Clássico & Psicodélico', ['Psychedelic Rock', 'Classical Music'], ['David Bowie', 'Roxy Music', 'Genesis'], 'Arranjos teatrais, timbres inesperados e estética conceitual.', { bpmRange: '75–135 BPM' }],
  ['Space Rock', 1967, 'Rock Clássico & Psicodélico', ['Psychedelic Rock'], ['Pink Floyd', 'Hawkwind'], 'Acordes lentos e infinitos em delay/reverb criando sensação cósmica.', { bpmRange: '65–118 BPM' }],
  ['Jazz Rock / Fusion', 1967, 'Rock Clássico & Psicodélico', ['Blues Rock', 'Psychedelic Rock'], ['Mahavishnu Orchestra', 'Weather Report', 'Guthrie Govan'], 'Acordes alterados, modo Dórico/Lídio e improvisação veloz com groove.', { bpmRange: '95–175 BPM', scales: ['Dórico', 'Lídio Dominante', 'Menor Melódica'] }],
  ['Proto-Punk', 1967, 'Rock Clássico & Psicodélico', ['Garage Rock'], ['The Stooges', 'MC5', 'The Velvet Underground'], 'Atitude crua e repetição hipnótica antes do punk formal existir.', { bpmRange: '120–168 BPM' }],
  ['Country Rock', 1968, 'Rock Clássico & Psicodélico', ['Country', 'Folk Rock'], ['Eagles', 'Creedence Clearwater Revival'], 'Harmonias vocais limpas + Telecaster twang + progressões I–IV–V.', { bpmRange: '95–135 BPM' }],
  ['Funk Rock', 1968, 'Rock Clássico & Psicodélico', ['Blues Rock', 'Rhythm and Blues'], ['Funkadelic', 'Red Hot Chili Peppers'], 'Ghost notes em semicolcheia + Wah + tríades secas abafadas.', { bpmRange: '92–125 BPM' }],
  ['Progressive Rock', 1968, 'Rock Clássico & Psicodélico', ['Psychedelic Rock', 'Art Rock', 'Classical Music'], ['Pink Floyd', 'Yes', 'Rush', 'King Crimson'], 'Compassos ímpares (5/4, 7/8), suítes longas e virtuosismo orquestral.', { bpmRange: '68–160 BPM' }],
  ['Soft Rock', 1970, 'Rock Clássico & Psicodélico', ['Pop Rock', 'Folk Rock'], ['Fleetwood Mac', 'Toto', 'Eagles'], 'Timbre polido, acordes com 9ª/maj7 e solos melódicos econômicos.', { bpmRange: '72–118 BPM' }],
  ['Glam Rock', 1971, 'Rock Clássico & Psicodélico', ['Classic Rock', 'Art Rock'], ['T. Rex', 'David Bowie', 'Queen'], 'Riffs stomp em colcheias, refrãos brilhantes e produção teatral.', { bpmRange: '105–138 BPM' }],
  ['Pub Rock', 1971, 'Rock Clássico & Psicodélico', ['Rhythm and Blues', 'Classic Rock'], ['Dr. Feelgood', 'Brinsley Schwarz'], 'Volta ao básico: guitarras diretas e energia de bar inglês.', { bpmRange: '115–155 BPM' }],
  ['Power Pop', 1972, 'Rock Clássico & Psicodélico', ['Beat / British Invasion', 'Pop Rock'], ['Big Star', 'Cheap Trick', 'Weezer'], 'Riffs crocantes de guitarra dobrada + ganchos pop irresistíveis.', { bpmRange: '118–152 BPM' }],
  ['Synth-Pop', 1978, 'Rock Clássico & Psicodélico', ['Art Rock', 'New Wave'], ['Depeche Mode', 'Tears for Fears'], 'Guitarra minimalista com chorus/delay servindo como textura para synths.', { bpmRange: '102–132 BPM' }],

  // Hard Rock, Arena & Southern
  ['Hard Rock', 1967, 'Hard Rock, Arena & Southern', ['Blues Rock', 'Garage Rock'], ['Led Zeppelin', 'AC/DC', 'Deep Purple'], 'Riff central matador + Marshall saturado + solo pentatônico explosivo.', { bpmRange: '92–140 BPM' }],
  ['Southern Rock', 1969, 'Hard Rock, Arena & Southern', ['Blues Rock', 'Country Rock'], ['Lynyrd Skynyrd', 'Allman Brothers Band'], 'Guitarras gêmeas em terças (twin leads) + mixolídio ensolarado.', { bpmRange: '82–132 BPM' }],
  ['Arena Rock / AOR', 1975, 'Hard Rock, Arena & Southern', ['Hard Rock', 'Pop Rock'], ['Journey', 'Boston', 'Foreigner'], 'Refrãos épicos, harmonias de guitarra e delay estéreo cinematográfico.', { bpmRange: '92–135 BPM' }],
  ['Heartland Rock', 1975, 'Hard Rock, Arena & Southern', ['Classic Rock', 'Country Rock'], ['Bruce Springsteen', 'Tom Petty'], 'Acordes abertos honestos com foco narrativo e refrão aberto.', { bpmRange: '98–132 BPM' }],
  ['Glam Metal', 1981, 'Hard Rock, Arena & Southern', ['Hard Rock', 'Arena Rock / AOR'], ['Van Halen', "Mötley Crüe", 'Def Leppard'], 'Tapping, chorus brilhante, refrão de coro e solo pirotécnico.', { bpmRange: '108–150 BPM', tuning: 'Eb (1/2 tom abaixo)' }],

  // Punk, Hardcore & Emo
  ['Punk Rock', 1974, 'Punk, Hardcore & Emo', ['Proto-Punk', 'Garage Rock'], ['Ramones', 'Sex Pistols', 'The Clash'], '3 ou 4 power chords velozes em downstrokes sem solos longos.', { bpmRange: '148–195 BPM' }],
  ['Oi! / Street Punk', 1977, 'Punk, Hardcore & Emo', ['Punk Rock'], ['Sham 69', 'Cock Sparrer'], 'Guitarras cruas com coros coletivos de estádio.', { bpmRange: '145–185 BPM' }],
  ['Hardcore Punk', 1979, 'Punk, Hardcore & Emo', ['Punk Rock'], ['Black Flag', 'Dead Kennedys', 'Bad Brains'], 'Velocidade extrema, riffs curtos cortantes e mudanças bruscas.', { bpmRange: '170–225 BPM' }],
  ['Pop-Punk', 1978, 'Punk, Hardcore & Emo', ['Punk Rock', 'Power Pop'], ['Buzzcocks', 'Green Day', 'Blink-182'], 'Progressão I–V–vi–IV em alta velocidade com palm mute nos versos.', { bpmRange: '150–192 BPM' }],
  ['Skate Punk', 1981, 'Punk, Hardcore & Emo', ['Hardcore Punk', 'Pop-Punk'], ['NOFX', 'Bad Religion', 'Pennywise'], 'Bateria D-beat rápida + riffs melódicos em oitavas.', { bpmRange: '170–215 BPM' }],
  ['Folk Punk / Celtic Punk', 1982, 'Punk, Hardcore & Emo', ['Punk Rock', 'Folk'], ['The Pogues', 'Dropkick Murphys'], 'Velocidade punk misturada a melodias folclóricas e modo Mixolídio.', { bpmRange: '140–185 BPM' }],
  ['Crust Punk', 1984, 'Punk, Hardcore & Emo', ['Hardcore Punk', 'Heavy Metal'], ['Amebix', 'Discharge'], 'Afinação baixa, distorção suja e batida D-beat incessante.', { bpmRange: '150–205 BPM' }],
  ['Crossover Thrash', 1985, 'Punk, Hardcore & Emo', ['Hardcore Punk', 'Thrash Metal'], ['Suicidal Tendencies', 'D.R.I.'], 'Riffs afiados de thrash com energia curta e direta do hardcore.', { bpmRange: '165–220 BPM' }],
  ['Emocore', 1985, 'Punk, Hardcore & Emo', ['Hardcore Punk'], ['Rites of Spring', 'Fugazi', 'Sunny Day Real Estate'], 'Acordes abertos melancólicos alternando com explosões de energia.', { bpmRange: '118–165 BPM' }],
  ['Post-Hardcore', 1985, 'Punk, Hardcore & Emo', ['Hardcore Punk', 'Post-Punk'], ['Fugazi', 'At the Drive-In'], 'Riffs angulosos, dinâmicas contrastantes e compassos quebrados.', { bpmRange: '125–180 BPM' }],
  ['Ska Punk', 1985, 'Punk, Hardcore & Emo', ['Punk Rock'], ['Operation Ivy', 'Rancid', 'Sublime'], 'Levada upbeat no contratempo (skank) alternada com power chords.', { bpmRange: '138–180 BPM' }],
  ['Riot Grrrl', 1991, 'Punk, Hardcore & Emo', ['Punk Rock', 'Indie Rock'], ['Bikini Kill', 'Sleater-Kinney'], 'Riffs dissonantes e urgentes com atitude direta de garagem.', { bpmRange: '128–175 BPM' }],
  ['Screamo', 1991, 'Punk, Hardcore & Emo', ['Emocore', 'Hardcore Punk'], ['Orchid', 'Saetia', 'Thursday'], 'Tremolo emocional em acordes menores com quedas abruptas para silêncio.', { bpmRange: '135–190 BPM' }],
  ['Psychobilly', 1978, 'Punk, Hardcore & Emo', ['Rockabilly', 'Punk Rock'], ['The Cramps', 'The Meteors'], 'Slapback + ritmo acelerado com acordes menores sombrios.', { bpmRange: '145–195 BPM' }],

  // Metal Clássico & Extremo
  ['Heavy Metal', 1969, 'Metal Clássico & Extremo', ['Hard Rock', 'Blues Rock'], ['Black Sabbath', 'Judas Priest', 'Iron Maiden'], 'Power chords pesados, palm mute, trítonos e harmonias de guitarra dupla.', { bpmRange: '90–155 BPM' }],
  ['New Wave of British Heavy Metal', 1977, 'Metal Clássico & Extremo', ['Heavy Metal', 'Punk Rock'], ['Iron Maiden', 'Judas Priest', 'Motorhead'], 'Riffs em galope + linhas gêmeas em terças (twin guitars).', { bpmRange: '128–175 BPM' }],
  ['Doom Metal', 1978, 'Metal Clássico & Extremo', ['Heavy Metal'], ['Black Sabbath', 'Candlemass', 'Electric Wizard'], 'Tempos lentíssimos, fuzz denso e afinações muito graves (C/B).', { bpmRange: '48–85 BPM', tuning: 'C# / C Padrão' }],
  ['Speed Metal', 1979, 'Metal Clássico & Extremo', ['New Wave of British Heavy Metal', 'Hardcore Punk'], ['Motörhead', 'Helloween', 'Venom'], 'Semicolcheias contínuas com pegada rock direta e solos rápidos.', { bpmRange: '165–205 BPM' }],
  ['Thrash Metal', 1981, 'Metal Clássico & Extremo', ['Speed Metal', 'Hardcore Punk'], ['Metallica', 'Slayer', 'Megadeth', 'Anthrax'], 'Downpicking preciso, riffs cromáticos/frígios e solos velozes.', { bpmRange: '155–220 BPM' }],
  ['Black Metal', 1982, 'Metal Clássico & Extremo', ['Thrash Metal', 'Heavy Metal'], ['Bathory', 'Mayhem', 'Emperor'], 'Tremolo picking contínuo em acordes menores frios e reverb gélido.', { bpmRange: '130–230 BPM' }],
  ['Death Metal', 1984, 'Metal Clássico & Extremo', ['Thrash Metal'], ['Death', 'Morbid Angel', 'Cannibal Corpse'], 'Cromatismo intenso, blast beats, afinação D/C e alternância de tempo.', { bpmRange: '135–230 BPM', tuning: 'D / C Padrão' }],
  ['Power Metal', 1984, 'Metal Clássico & Extremo', ['Speed Metal', 'Neoclassical Metal'], ['Helloween', 'Blind Guardian', 'Angra'], 'Melodias épicas maiores/menores com bumbo duplo e solos em terças.', { bpmRange: '145–195 BPM' }],
  ['Grindcore', 1985, 'Metal Clássico & Extremo', ['Crust Punk', 'Death Metal'], ['Napalm Death', 'Carcass'], 'Explosões curtíssimas em altíssima velocidade e micro-riffs extremos.', { bpmRange: '190–260 BPM' }],
  ['Sludge Metal', 1985, 'Metal Clássico & Extremo', ['Doom Metal', 'Hardcore Punk'], ['Melvins', 'Mastodon', 'Down'], 'Peso lento do doom com feedback cru e riffs blues/stomp sujos.', { bpmRange: '60–115 BPM', tuning: 'Drop C / B' }],
  ['Groove Metal', 1990, 'Metal Clássico & Extremo', ['Thrash Metal'], ['Pantera', 'Sepultura', 'Lamb of God'], 'Tempo médio avassalador, síncopes e harmônicos artificiais.', { bpmRange: '88–138 BPM', tuning: 'D / Drop D' }],
  ['Gothic Metal', 1990, 'Metal Clássico & Extremo', ['Doom Metal', 'Gothic Rock'], ['Paradise Lost', 'Type O Negative'], 'Riffs lentos sombrios contrastados com teclados e arpejos etéreos.', { bpmRange: '68–125 BPM' }],
  ['Folk Metal', 1990, 'Metal Clássico & Extremo', ['Heavy Metal', 'Folk'], ['Eluveitie', 'Korpiklaani', 'Finntroll'], 'Riffs pesados acompanhando melodias modais Dórico/Eólio de dança.', { bpmRange: '115–175 BPM' }],
  ['Melodic Death Metal', 1991, 'Metal Clássico & Extremo', ['Death Metal', 'New Wave of British Heavy Metal'], ['In Flames', 'At the Gates', 'Arch Enemy'], 'Guitarras gêmeas melódicas suecas sobre bateria agressiva.', { bpmRange: '130–188 BPM', tuning: 'C Padrão / Drop C' }],
  ['Deathcore', 2003, 'Metal Clássico & Extremo', ['Death Metal', 'Metalcore'], ['Suicide Silence', 'Lorna Shore'], 'Breakdowns ultra-graves sincopados em afinações baixíssimas.', { bpmRange: '115–220 BPM', tuning: 'Drop A / Drop G' }],

  // Metal Moderno, Prog & Virtuoso
  ['Neoclassical Metal', 1984, 'Metal Moderno, Prog & Virtuoso', ['Heavy Metal', 'Classical Music'], ['Yngwie Malmsteen', 'Jason Becker', 'Symphony X'], 'Menor harmônica, arpejos diminutos em sweep e fraseado barroco.', { bpmRange: '125–185 BPM', scales: ['Menor Harmônica', 'Diminuta', 'Frígio Dominante'] }],
  ['Funk Metal', 1984, 'Metal Moderno, Prog & Virtuoso', ['Funk Rock', 'Heavy Metal'], ['Faith No More', 'Living Colour', 'Primus'], 'Slap/percussão funk encontrando distorção pesada e riffs elásticos.', { bpmRange: '95–145 BPM' }],
  ['Progressive Metal', 1985, 'Metal Moderno, Prog & Virtuoso', ['Progressive Rock', 'Heavy Metal'], ['Dream Theater', 'Tool', 'Opeth', 'Angra'], 'Estruturas épicas, compassos compostos e virtuosismo melódico.', { bpmRange: '75–180 BPM' }],
  ['Alternative Metal', 1986, 'Metal Moderno, Prog & Virtuoso', ['Alternative Rock', 'Heavy Metal'], ['Tool', 'Deftones', 'System of a Down'], 'Afinações Drop, texturas atmosféricas e grooves fora do comum.', { bpmRange: '85–145 BPM', tuning: 'Drop D / Drop C' }],
  ['Rap Rock / Rap Metal', 1986, 'Metal Moderno, Prog & Virtuoso', ['Funk Rock', 'Hard Rock'], ['Rage Against the Machine', 'Run-DMC'], 'Riff simples de alto impacto com oitavas e efeitos de wah/whammy.', { bpmRange: '85–118 BPM', tuning: 'Drop D / Padrão' }],
  ['Industrial Metal', 1988, 'Metal Moderno, Prog & Virtuoso', ['Industrial Rock', 'Thrash Metal'], ['Ministry', 'Nine Inch Nails', 'Fear Factory'], 'Riffs mecânicos e repetitivos sincronizados com baterias eletrônicas.', { bpmRange: '105–155 BPM' }],
  ['Metalcore', 1990, 'Metal Moderno, Prog & Virtuoso', ['Hardcore Punk', 'Thrash Metal'], ['Killswitch Engage', 'Architects', 'Trivium'], 'Versos agressivos com pedais graves + refrãos melódicos abertos.', { bpmRange: '120–185 BPM', tuning: 'Drop C / Drop B' }],
  ['Symphonic Metal', 1992, 'Metal Moderno, Prog & Virtuoso', ['Power Metal', 'Gothic Metal'], ['Nightwish', 'Epica', 'Within Temptation'], 'Guitarra rítmica de parede sustentando orquestrações e corais.', { bpmRange: '95–160 BPM' }],
  ['Nu Metal', 1994, 'Metal Moderno, Prog & Virtuoso', ['Alternative Metal', 'Rap Rock / Rap Metal'], ['Korn', 'Linkin Park', 'Deftones'], 'Guitarras 7 cordas/Drop, riffs rítmicos simples e dinâmica hip-hop.', { bpmRange: '80–128 BPM', tuning: 'Drop C / Drop A' }],
  ['Neue Deutsche Härte', 1994, 'Metal Moderno, Prog & Virtuoso', ['Industrial Metal', 'Groove Metal'], ['Rammstein', 'Oomph!'], 'Marcha alemã quadrada e precisa com palm mute pesado em 4/4.', { bpmRange: '95–132 BPM', tuning: 'Drop D / Drop C' }],
  ['Post-Metal', 1996, 'Metal Moderno, Prog & Virtuoso', ['Post-Rock', 'Sludge Metal'], ['Neurosis', 'Isis', 'Cult of Luna'], 'Construções atmosféricas lentas que crescem até muros de distorção.', { bpmRange: '58–112 BPM' }],
  ['Djent', 2005, 'Metal Moderno, Prog & Virtuoso', ['Progressive Metal'], ['Meshuggah', 'Periphery', 'Animals as Leaders'], 'Polirritmia percussiva nas cordas mais graves (7/8 cordas) com gate extremo.', { bpmRange: '95–165 BPM', tuning: 'Drop Ab / 8 cordas' }],

  // Alternativo, Grunge & Indie
  ['New Wave', 1977, 'Alternativo, Grunge & Indie', ['Punk Rock', 'Synth-Pop'], ['The Police', 'Talking Heads', 'Blondie'], 'Acordes suspensos com chorus/delay (Andy Summers) e pulso ágil.', { bpmRange: '112–148 BPM' }],
  ['Post-Punk', 1977, 'Alternativo, Grunge & Indie', ['Punk Rock', 'Art Rock'], ['Joy Division', 'Gang of Four', 'The Cure'], 'Baixo condutor + guitarra angular aguda com chorus e reverb frio.', { bpmRange: '108–145 BPM' }],
  ['Gothic Rock', 1979, 'Alternativo, Grunge & Indie', ['Post-Punk'], ['The Cure', 'Siouxsie and the Banshees', 'Bauhaus'], 'Arpejos menores melancólicos encharcados de flanger, chorus e delay.', { bpmRange: '95–138 BPM' }],
  ['Dance-Punk', 1979, 'Alternativo, Grunge & Indie', ['Post-Punk', 'Funk Rock'], ['Gang of Four', 'LCD Soundsystem'], 'Riff seco e pontudo de guitarra servindo à pista de dança.', { bpmRange: '118–138 BPM' }],
  ['Jangle Pop', 1980, 'Alternativo, Grunge & Indie', ['Folk Rock', 'Post-Punk'], ['R.E.M.', 'The Smiths'], 'Rickenbacker/Strat brilhante com arpejos contínuos de cordas soltas.', { bpmRange: '115–148 BPM' }],
  ['Alternative Rock', 1981, 'Alternativo, Grunge & Indie', ['Post-Punk', 'Indie Rock'], ['R.E.M.', 'Pixies', 'Radiohead'], 'Estrutura livre: dinâmicas calmo-alto e harmonia fora do óbvio.', { bpmRange: '95–138 BPM' }],
  ['Indie Rock', 1983, 'Alternativo, Grunge & Indie', ['Post-Punk', 'Jangle Pop'], ['The Smiths', 'The Strokes', 'Arctic Monkeys'], 'Linhas melódicas de duas guitarras conversando com timbre limpo/crunch.', { bpmRange: '102–142 BPM' }],
  ['Grunge', 1986, 'Alternativo, Grunge & Indie', ['Punk Rock', 'Heavy Metal'], ['Nirvana', 'Pearl Jam', 'Soundgarden', 'Alice in Chains'], 'Mistura peso Sabbath com simplicidade punk e versos sombrios.', { bpmRange: '82–135 BPM', tuning: 'Eb / Drop D' }],
  ['Madchester / Baggy', 1987, 'Alternativo, Grunge & Indie', ['Indie Rock', 'Funk Rock'], ['The Stone Roses', 'Happy Mondays'], 'Groove psicodélico dançante com wah e arpejos brilhantes.', { bpmRange: '108–126 BPM' }],
  ['Stoner Rock', 1990, 'Alternativo, Grunge & Indie', ['Doom Metal', 'Psychedelic Rock'], ['Kyuss', 'Queens of the Stone Age'], 'Fuzz grosso em afinação C com riffs blues/desérticos hipnóticos.', { bpmRange: '78–125 BPM', tuning: 'C Padrão / Drop D' }],
  ['Britpop', 1992, 'Alternativo, Grunge & Indie', ['Indie Rock', 'Beat / British Invasion'], ['Oasis', 'Blur', 'Pulp'], 'Acordes abertos gigantes (add9), refrão de estádio e atitude britânica.', { bpmRange: '95–136 BPM' }],
  ['Post-Grunge', 1994, 'Alternativo, Grunge & Indie', ['Grunge', 'Alternative Rock'], ['Foo Fighters', 'Creed', 'Audioslave'], 'Riffs encorpados com produção polida e refrãos melódicos abertos.', { bpmRange: '90–138 BPM', tuning: 'Drop D / Eb' }],
  ['Post-Punk Revival', 2000, 'Alternativo, Grunge & Indie', ['Post-Punk', 'Indie Rock'], ['The Strokes', 'Interpol', 'Franz Ferdinand'], 'Riffs cortantes em staccato e interação rítmica precisa entre duas guitarras.', { bpmRange: '115–152 BPM' }],

  // Post, Shoegaze & Experimental
  ['Industrial Rock', 1977, 'Post, Shoegaze & Experimental', ['Post-Punk', 'Art Rock'], ['Throbbing Gristle', 'Killing Joke', 'Nine Inch Nails'], 'Guitarras ásperas processadas junto a loops e texturas eletrônicas.', { bpmRange: '95–138 BPM' }],
  ['No Wave', 1978, 'Post, Shoegaze & Experimental', ['Punk Rock', 'Art Rock'], ['Sonic Youth', 'DNA'], 'Desconstrução total com afinações exóticas e ruído rítmico.', { bpmRange: '100–150 BPM' }],
  ['Neo-Psychedelia', 1979, 'Post, Shoegaze & Experimental', ['Psychedelic Rock', 'Post-Punk'], ['The Flaming Lips', 'Tame Impala'], 'Phaser/flanger espesso, acordes maj7 flutuantes e delay envolvente.', { bpmRange: '85–128 BPM' }],
  ['Noise Rock', 1981, 'Post, Shoegaze & Experimental', ['No Wave', 'Punk Rock'], ['Sonic Youth', 'Dinosaur Jr.'], 'Feedback controlado e fuzz extremo como elemento melódico.', { bpmRange: '95–155 BPM' }],
  ['Shoegaze / Dream Pop', 1985, 'Post, Shoegaze & Experimental', ['Post-Punk', 'Neo-Psychedelia'], ['My Bloody Valentine', 'Slowdive', 'Cocteau Twins'], 'Parede de som: fuzz + alavanca glide + reverb reverso e chorus.', { bpmRange: '72–125 BPM' }],
  ['Math Rock', 1988, 'Post, Shoegaze & Experimental', ['Post-Hardcore', 'Progressive Rock'], ['American Football', 'TTNG', 'Polyphia'], 'Tapping limpo, afinações abertas (FACGCE) e compassos ímpares ágeis.', { bpmRange: '95–160 BPM', tuning: 'FACGCE / Padrão' }],
  ['Slowcore', 1989, 'Post, Shoegaze & Experimental', ['Indie Rock', 'Dream Pop'], ['Low', 'Codeine', 'Red House Painters'], 'Mínimo de notas, máximo silêncio e acordes lentos melancólicos.', { bpmRange: '48–78 BPM' }],
  ['Post-Rock', 1991, 'Post, Shoegaze & Experimental', ['Space Rock', 'Progressive Rock', 'Ambient'], ['Explosions in the Sky', 'Mogwai', 'Sigur Rós'], 'Instrumental cinematográfico com tremolo picking em crescendo.', { bpmRange: '64–120 BPM' }],

  // Global & Rock Brasileiro
  ['Anatolian Rock', 1965, 'Global & Rock Brasileiro', ['Psychedelic Rock', 'Folk'], ['Erkin Koray', 'Barış Manço', 'Altın Gün'], 'Escala Frígio Dominante / modos turcos tocados com fuzz e delay.', { bpmRange: '90–132 BPM', scales: ['Frígio Dominante', 'Menor Harmônica'] }],
  ['Tropicália', 1967, 'Global & Rock Brasileiro', ['Psychedelic Rock', 'Folk Rock'], ['Os Mutantes', 'Caetano Veloso', 'Gilberto Gil'], 'Guitarra elétrica psicodélica e fuzz fundidos a samba, baião e bossa.', { bpmRange: '95–138 BPM' }],
  ['Krautrock', 1968, 'Global & Rock Brasileiro', ['Psychedelic Rock', 'Art Rock'], ['Can', 'Neu!', 'Kraftwerk'], 'Pulso "Motorik" hipnótico 4/4 constante com improvisos livres.', { bpmRange: '112–136 BPM' }],
  ['Latin Rock', 1969, 'Global & Rock Brasileiro', ['Psychedelic Rock', 'Blues Rock'], ['Santana', 'Maná', 'Soda Stereo'], 'Modo Dórico cantado (sustained bends) sobre percussão latina.', { bpmRange: '88–132 BPM', scales: ['Dórico', 'Pentatônica Menor'] }],
  ['Brazilian Rock (BRock)', 1982, 'Global & Rock Brasileiro', ['Post-Punk', 'Pop Rock', 'New Wave'], ['Legião Urbana', 'Paralamas do Sucesso', 'Titãs', 'Barão Vermelho'], 'Riffs limpos com chorus/reverb (anos 80), batida direta e letras marcantes.', { bpmRange: '105–145 BPM' }],
  ['Visual Kei / J-Rock', 1982, 'Global & Rock Brasileiro', ['Glam Metal', 'Power Metal'], ['X Japan', 'L’Arc-en-Ciel', 'Dir En Grey'], 'Drama melódico japonês unindo solos virtuosos e progressões emocionais.', { bpmRange: '118–185 BPM' }],
  ['Manguebeat', 1991, 'Global & Rock Brasileiro', ['Brazilian Rock (BRock)', 'Funk Rock'], ['Chico Science & Nação Zumbi', 'Mundo Livre S/A'], 'Riff pesado de guitarra sincronizado às alfaias do maracatu pernambucano.', { bpmRange: '92–128 BPM' }],
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const GENRE_LOGICS: GenreLogic[] = RAW_GENRES.map(
  ([name, year, family, parents, keyArtists, keyFormula, custom]) => {
    const base = FAMILY_PRESETS[family];
    const id = slugify(name);
    const sample = getGenreSample(id, family);
    return {
      id,
      name,
      year,
      family,
      parents,
      bpmRange: custom?.bpmRange ?? base.bpmRange,
      tuning: custom?.tuning ?? base.tuning,
      scales: custom?.scales ?? base.scales,
      progression: custom?.progression ?? base.progression,
      harmonicLogic: custom?.harmonicLogic ?? base.harmonicLogic,
      rhythmLogic: custom?.rhythmLogic ?? base.rhythmLogic,
      toneLogic: custom?.toneLogic ?? base.toneLogic,
      keyArtists,
      keyFormula,
      rigPatch: {
        ...base.rigPatch,
        ...(sample.rigOverride ?? {}),
      },
      sampleNotes: sample.notes,
    };
  }
);
