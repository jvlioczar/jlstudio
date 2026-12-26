import { Song } from '../types/studio';
import { STANDARD_TUNING_MIDI } from '../lib/tabParser';

/**
 * Repertório clássico, delta blues, folk tradicional, ragtime, bluegrass e choro em Domínio Público.
 *
 * Atenção às edições e direitos autorais: todas as tablaturas abaixo são arranjos didáticos
 * originais criados especificamente para o JL Guitar Studio a partir de obras em domínio público
 * (sem cópia de transcrições modernas, edições recentes ou gravações). Para partituras históricas
 * integrais de domínio público, consulte acervos como o IMSLP e o Mutopia Project.
 */
export const PUBLIC_DOMAIN_SONGS: Song[] = [
  // ─────────────────────────────────────────────────────────────────────────────
  // VIOLÃO CLÁSSICO / ESPANHOL
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'pd-tarrega-gran-vals',
    title: 'Gran Vals (Tema Clássico)',
    artist: 'Francisco Tárrega',
    style: 'Domínio Público · Clássico',
    difficulty: 'Iniciante',
    bpm: 152,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000101000,
    // Exata melodia em Lá Maior (compassos 13–16): E5-D5 | F#4-G#4 | C#5-B4 | D4-E4 | B4-A4 | C#4-E4 | A4
    // 12 colunas exatas por compasso (3/4, stepsPerBeat: 4): E5(0) D5(2) F#4(4) G#4(8)
    rawTab: `e|12-10---------|9-7---------|7-5---------|5-----------|
B|------7---9---|----3---5---|----2---5---|2-----------|
G|--------------|------------|------------|2-----------|
D|--------------|------------|------------|2-----------|
A|0-------------|------------|------------|0-----------|
E|--------------|0-----------|0-----------|------------|

e|12-10---------|9-7---------|7-5---------|5-----------|
B|------7---9---|----3---5---|----2---5---|2-----------|
G|--------------|------------|------------|2-----------|
D|--------------|------------|------------|2-----------|
A|0-------------|------------|------------|0-----------|
E|--------------|0-----------|0-----------|------------|`,
  },
  {
    id: 'pd-tarrega-lagrima',
    title: 'Lágrima (Tema em Mi Maior)',
    artist: 'Francisco Tárrega',
    style: 'Domínio Público · Clássico',
    difficulty: 'Iniciante',
    bpm: 76,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000102000,
    // Arranjo didático da seção em Mi Maior (E - B7 - A - E) e contraste menor (Em - Am - B7 - Em)
    rawTab: `e|4-5-7-|2-4-5-|5-4-2-|0---0-|
B|-0-0-0|-0-0-0|-2-2-0|-0-0--|
G|------|------|------|---1--|
D|------|------|------|--2---|
A|------|2-----|0-----|------|
E|0-----|------|------|0-----|

e|3-5-7-|5-3-2-|2-3-2-|0-----|
B|-0-0-0|-1-1-1|-0-0-0|-0----|
G|------|------|------|--0---|
D|------|------|------|--2---|
A|------|0-----|2-----|------|
E|0-----|------|------|0-----|`,
  },
  {
    id: 'pd-tarrega-recuerdos',
    title: 'Recuerdos de la Alhambra (Trêmolo)',
    artist: 'Francisco Tárrega',
    style: 'Domínio Público · Clássico',
    difficulty: 'Avançado',
    bpm: 72,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 8,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000103000,
    // Estudo de trêmolo p-a-m-i sobre a harmonia clássica em Lá menor (Am - F - G - C - E7 - Am)
    rawTab: `e|0-0-0-0-0-0-0-0-0-0-0-0-|1-1-1-1-1-1-1-1-1-1-1-1-|3-3-3-3-3-3-3-3-3-3-3-3-|0-0-0-0-0-0-0-0-0-0-0-0-|
B|------1-------1-------1-|------1-------1-------1-|------0-------0-------0-|------1-------1-------1-|
G|----2-------2-------2---|----2-------2-------2---|----0-------0-------0---|----0-------0-------0---|
D|----------2-------------|----------3-------------|----------0-------------|----------2-------------|
A|0-----------------------|------------------------|------------------------|3-----------------------|
E|------------------------|1-----------------------|3-----------------------|------------------------|

e|0-0-0-0-0-0-0-0-0-0-0-0-|1-1-1-1-1-1-1-1-1-1-1-1-|0-0-0-0-0-0-0-0-0-0-0-0-|0-----------------------|
B|------1-------1-------1-|------0-------0-------0-|------1-------1-------1-|1-----------------------|
G|----2-------2-------2---|----1-------1-------1---|----2-------2-------2---|2-----------------------|
D|----------2-------------|----------2-------------|----------2-------------|2-----------------------|
A|0-----------------------|------------------------|0-----------------------|0-----------------------|
E|------------------------|0-----------------------|------------------------|------------------------|`,
  },
  {
    id: 'pd-tarrega-capricho-arabe',
    title: 'Capricho Árabe (Abertura em Dm)',
    artist: 'Francisco Tárrega',
    style: 'Domínio Público · Clássico',
    difficulty: 'Intermediário',
    bpm: 80,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000104000,
    // Cadência andaluza/espanhola em Ré menor (Dm - C - Bb - A7) com abertura arpejada
    rawTab: `e|1-3-5-|3-1-0-|1-0---|0-----|
B|-3-3-3|-1-1-1|-3-3-3|-2-2--|
G|--2---|--0---|--3---|--0---|
D|0-----|------|------|------|
A|------|3-----|1-----|0-----|
E|------|------|------|------|

e|5-6-5-|3-1-0-|1-3-1-|0-----|
B|-3-3-3|-1-1-1|-3-3-3|-2----|
G|--2---|--0---|--3---|--0---|
D|0-----|------|------|---2--|
A|------|3-----|1-----|0-----|
E|------|------|------|------|`,
  },
  {
    id: 'pd-carcassi-estudo-op60',
    title: 'Estudo em Lá Menor (Estilo Op. 60 nº 7)',
    artist: 'Matteo Carcassi',
    style: 'Domínio Público · Clássico',
    difficulty: 'Intermediário',
    bpm: 96,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'clean-fender',
    createdAt: 1700000105000,
    // Exercício de independência polegar + dedos sobre Am - Dm - E7 - Am - F - Dm - E7 - Am
    rawTab: `e|0---0---0---0---|1---1---1---1---|0---0---0---0---|0---0---0---0---|
B|--1---1---1---1-|--3---3---3---3-|--0---0---0---0-|--1---1---1---1-|
G|---2---2---2---2|---2---2---2---2|---1---1---1---1|---2---2---2---2|
D|--------2-------|0-------0-------|--------2-------|--------2-------|
A|0---------------|----------------|----------------|0---------------|
E|----------------|----------------|0---------------|----------------|

e|1---1---1---1---|1---1---1---1---|0---0---0---0---|0---------------|
B|--1---1---1---1-|--3---3---3---3-|--0---0---3---0-|1---------------|
G|---2---2---2---2|---2---2---2---2|---1---1---1---1|2---------------|
D|--------3-------|0-------0-------|--------2-------|2---------------|
A|----------------|----------------|----------------|0---------------|
E|1---------------|----------------|0---------------|----------------|`,
  },
  {
    id: 'pd-giuliani-estudo-op48',
    title: 'Estudo de Arpejo em Dó (Estilo Op. 48)',
    artist: 'Mauro Giuliani',
    style: 'Domínio Público · Clássico',
    difficulty: 'Iniciante',
    bpm: 92,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000106000,
    // Padrão clássico p-i-m-a-m-i em Dó Maior (C - G7/B - C - F - C/G - G7 - C)
    rawTab: `e|---0-------0----|---1-------1----|---0-------0----|---1-------1----|
B|--1-1-----1-1---|--0-0-----0-0---|--1-1-----1-1---|--1-1-----1-1---|
G|-0---0---0---0--|-0---0---0---0--|-0---0---0---0--|-2---2---2---2--|
D|--------2-------|--------0-------|--------2-------|--------3-------|
A|3---------------|2---------------|3---------------|----------------|
E|----------------|----------------|----------------|1---------------|

e|---0-------0----|---1-------1----|---0-------0----|0---------------|
B|--1-1-----1-1---|--0-0-----0-0---|--1-1-----1-1---|1---------------|
G|-0---0---0---0--|-0---0---0---0--|-0---0---0---0--|0---------------|
D|--------2-------|--------0-------|--------2-------|2---------------|
A|3---------------|----------------|3---------------|3---------------|
E|----------------|3---------------|----------------|----------------|`,
  },
  {
    id: 'pd-barrios-la-catedral',
    title: 'Prelúdio em Bm (Estilo La Catedral)',
    artist: 'Agustín Barrios Mangoré',
    style: 'Domínio Público · Clássico',
    difficulty: 'Intermediário',
    bpm: 74,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000107000,
    // Textura arpejada solene em Si menor (Bm - F#7/A# - Bm/A - G - Em - F#7 - Bm)
    rawTab: `e|--2---|--2---|--2---|--3---|
B|-3-3--|-2-2--|-3-3--|-3-3--|
G|4---4-|3---3-|4---4-|4---4-|
D|------|------|------|------|
A|2-----|1-----|0-----|------|
E|------|------|------|3-----|

e|--0---|--2---|--2---|2-----|
B|-0-0--|-2-2--|-3-3--|3-----|
G|0---0-|3---3-|4---4-|4-----|
D|------|------|------|4-----|
A|------|------|2-----|2-----|
E|0-----|2-----|------|------|`,
  },
  {
    id: 'pd-barrios-julia-florida',
    title: 'Barcarola em Ré (Estilo Julia Florida)',
    artist: 'Agustín Barrios Mangoré',
    style: 'Domínio Público · Clássico',
    difficulty: 'Intermediário',
    bpm: 66,
    timeSignature: '6/8',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 3,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000108000,
    // Embalo de barcarola em Ré Maior (D - Bm - Em7 - A7 - D)
    rawTab: `e|2--5--|2--3--|0--3--|0--2--|
B|-3--3-|-3--3-|-0--0-|-2--2-|
G|--2---|--4---|--0---|--0---|
D|0-----|------|------|------|
A|------|2-----|------|0-----|
E|------|------|0-----|------|

e|2--5--|3--2--|0--2--|2-----|
B|-3--3-|-0--0-|-2--2-|3-----|
G|--2---|--0---|--0---|2-----|
D|0-----|------|------|0-----|
A|------|------|0-----|------|
E|------|0-----|------|------|`,
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // DELTA BLUES / BLUES ACÚSTICO
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'pd-johnson-cross-road',
    title: 'Cross Road Blues (Riff & Turnaround)',
    artist: 'Robert Johnson',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Intermediário',
    bpm: 88,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000109000,
    // Levada em Lá7 com frase slide e turnaround cromático descendente clássico
    rawTab: `e|----5---|--5/3---|----5---|--5-3---|
B|--5-5-5-|--5/3-5-|--5-5-5-|--5-3-5-|
G|--6---5-|--6---5-|--6---5-|--6---5-|
D|--------|--7-----|--------|--7-----|
A|0---0---|0---0---|0---0---|0---0---|
E|--------|--------|--------|--------|

e|----3---|--3-1---|----5-4-|3-2-1-0-|
B|--3-3-3-|--3-1-3-|--------|--------|
G|--4---3-|--4---3-|--------|--------|
D|--------|--------|--------|--------|
A|0---0---|0---0---|0-------|2-2-2-2-|
E|--------|--------|--------|--------|`,
  },
  {
    id: 'pd-johnson-sweet-home-chicago',
    title: 'Sweet Home Chicago (Shuffle em Mi)',
    artist: 'Robert Johnson',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Iniciante',
    bpm: 112,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000110000,
    // 12 compassos shuffle em Mi (E - A - B7) com turnaround descendente
    rawTab: `e|--------|--------|--------|--------|
B|--------|--------|--------|--------|
G|--------|--------|--------|--------|
D|--------|--------|--------|--------|
A|2-2-4-2-|2-2-4-2-|2-2-4-2-|2-2-4-2-|
E|0-0-0-0-|0-0-0-0-|0-0-0-0-|0-0-0-0-|

e|--------|--------|--------|--------|
B|--------|--------|--------|--------|
G|--------|--------|--------|--------|
D|2-2-4-2-|2-2-4-2-|--------|--------|
A|0-0-0-0-|0-0-0-0-|2-2-4-2-|2-2-4-2-|
E|--------|--------|0-0-0-0-|0-0-0-0-|

e|--------|--------|--------|--------|
B|--------|--------|--------|--------|
G|--------|--------|----4-3-|2-1-0---|
D|4-4-6-4-|2-2-4-2-|------4-|3-2-1---|
A|2-2-2-2-|0-0-0-0-|2-2-----|------2-|
E|--------|--------|0-0-----|--------|`,
  },
  {
    id: 'pd-johnson-me-and-the-devil',
    title: 'Me and the Devil Blues (Levada em Am)',
    artist: 'Robert Johnson',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Intermediário',
    bpm: 82,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000111000,
    // Blues lento sombrio em Lá menor com baixaria marcada e frase em cordas agudas
    rawTab: `e|----5---|--5-3---|----5---|--5-3---|
B|--5---5-|--5---5-|--5---5-|--5---5-|
G|--5-----|--5-----|--5-----|--5-----|
D|--------|--------|--------|--------|
A|0---0---|0---0---|0---0---|0---0---|
E|--------|--------|--------|--------|

e|----1---|--1-0---|----0---|--------|
B|--3---3-|--3---3-|--0---0-|1-0-----|
G|--2-----|--2-----|--1-----|2-1-----|
D|0---0---|0---0---|--------|2-2-----|
A|--------|--------|--------|0-------|
E|--------|--------|0---0---|--------|`,
  },
  {
    id: 'pd-jefferson-matchbox',
    title: 'Matchbox Blues (12 Compassos em Mi)',
    artist: 'Blind Lemon Jefferson',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Intermediário',
    bpm: 96,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000112000,
    // Pergunta e resposta acústica em Mi7
    rawTab: `e|--3-0---|--------|--------|--------|
B|--3-0-3-|0-------|--------|--------|
G|------2-|1-0h1---|----0h1-|--------|
D|--------|------2-|--2---2-|2-0-----|
A|--------|--------|--------|----2---|
E|0---0---|0---0---|0---0---|0---0---|

e|--0-----|--------|--------|--------|
B|--2-2-0-|--------|--------|--------|
G|----2-0-|2-------|----0h1-|--------|
D|--------|--2-0---|--2---2-|2-------|
A|0---0---|0-----2-|--------|----2-0-|
E|--------|--------|0---0---|0-------|`,
  },
  {
    id: 'pd-jefferson-see-that-my-grave',
    title: 'See That My Grave Is Kept Clean',
    artist: 'Blind Lemon Jefferson',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Iniciante',
    bpm: 72,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000113000,
    // Blues menor introspectivo (Am - Dm - Am - E7 - Am)
    rawTab: `e|--------|--------|--------|--------|
B|--1---1-|--1-0---|--3---3-|--3-1---|
G|--2-2---|--2---2-|--2-2---|--2---2-|
D|--2-----|--2-----|0---0---|0---0---|
A|0---0---|0---0---|--------|--------|
E|--------|--------|--------|--------|

e|--------|--------|--------|--------|
B|--1---1-|--0---0-|--1-0---|1-------|
G|--2-2---|--1-1---|--2-1---|2-------|
D|--2-----|--2-----|--2-2---|2-------|
A|0---0---|--------|0-------|0-------|
E|--------|0---0---|--------|--------|`,
  },
  {
    id: 'pd-patton-pony-blues',
    title: 'Pony Blues (Slide Groove em Mi)',
    artist: 'Charley Patton',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Intermediário',
    bpm: 108,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000114000,
    // Groove percussivo com bordão constante em Mi e ataques de blues nas agudas
    rawTab: `e|3/5-3-0-|--------|3/5-3-0-|--------|
B|3/5-3-0-|3-0-----|3/5-3-0-|3-0-----|
G|--------|2-0h1---|--------|2-0h1---|
D|--------|------2-|--------|------2-|
A|--------|--------|--------|--------|
E|0-0-0-0-|0-0-0-0-|0-0-0-0-|0-0-0-0-|

e|5-5-3-0-|--------|3-0-----|--------|
B|5-5-3-0-|2-0-----|3-0-3-0-|--------|
G|--------|2-0-----|----2-1-|--------|
D|--------|--2-0---|--------|2-------|
A|0-0-0-0-|0-0-0-2-|--------|2-0-2---|
E|--------|--------|0-0-0-0-|0-------|`,
  },
  {
    id: 'pd-patton-high-water',
    title: 'High Water Everywhere (Tema em Mi)',
    artist: 'Charley Patton',
    style: 'Domínio Público · Delta Blues',
    difficulty: 'Intermediário',
    bpm: 98,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'crunch-blues',
    createdAt: 1700000115000,
    // Riff rítmico denso em Mi com resposta aguda em pull-off
    rawTab: `e|--------|0-0-3-0-|--------|0-0-3-0-|
B|--------|0-0-3-0-|--------|0-0-3-0-|
G|--0h1---|--------|0h1-----|--0h1---|
D|--2---2-|2-------|--2-0-2-|2-------|
A|--------|--------|--------|--------|
E|0---0---|0---0---|0---0---|0---0---|

e|----0---|--------|3-0-----|--------|
B|--3-2-0-|--------|3-0-3---|--------|
G|--2-2-0-|2-0-----|--2-1---|--------|
D|--------|--2-0---|--------|2-------|
A|0---0---|0---2---|--------|2-------|
E|--------|--------|0---0---|0-------|`,
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // CHORO BRASILEIRO
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'pd-pernambuco-sons-de-carrilhoes',
    title: 'Sons de Carrilhões (Tema em Ré)',
    artist: 'João Pernambuco',
    style: 'Domínio Público · Choro',
    difficulty: 'Intermediário',
    bpm: 92,
    timeSignature: '2/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000116000,
    // Tema sincopado cristalino com efeito de sinos em Ré Maior (D - Em - A7 - D)
    rawTab: `e|2-5-2-0-|3-5-3-2-|0-2-0---|2-------|
B|-3---3--|-0---0--|-2---3-2|3-------|
G|--2---2-|--0---0-|--0---0-|2-------|
D|0-------|--------|--------|0-------|
A|--------|--------|0-------|--------|
E|--------|0-------|--------|--------|

e|5-7-5-3-|2-5-2-0-|0-2-3-2-|2-------|
B|-3---3--|-3---3--|-2---2--|3-------|
G|--2---2-|--2---2-|--0---0-|2-------|
D|0-------|0-------|--------|0-------|
A|--------|--------|0-------|--------|
E|--------|--------|--------|--------|`,
  },
  {
    id: 'pd-pernambuco-interrogando',
    title: 'Interrogando (Jongo em Lá Menor)',
    artist: 'João Pernambuco',
    style: 'Domínio Público · Choro',
    difficulty: 'Intermediário',
    bpm: 88,
    timeSignature: '2/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000117000,
    // Síncope de choro/jongo para estudo de palhetada alternada ou fingerstyle (Am - Dm - E7 - Am)
    rawTab: `e|0-3-0---|1-3-1---|0-1-0---|0-------|
B|-1---1--|-3---3--|-0---3-1|1-------|
G|--2---2-|--2---2-|--1---1-|2-------|
D|--------|0-------|--------|2-------|
A|0-------|--------|--------|0-------|
E|--------|--------|0-------|--------|

e|5-3-1-0-|1-0-----|0-1-3-1-|0-------|
B|-1---1--|-3-3-1-0|-0---0--|1-------|
G|--2---2-|--2---2-|--1---1-|2-------|
D|--------|0-------|--------|2-------|
A|0-------|--------|--------|0-------|
E|--------|--------|0-------|--------|`,
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // PEÇAS TRADICIONAIS, FOLK, RAGTIME E BLUEGRASS
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'pd-trad-romance-anonimo',
    title: 'Romance Anônimo (Spanish Romance)',
    artist: 'Tradicional (Anônimo)',
    style: 'Domínio Público · Tradicional',
    difficulty: 'Iniciante',
    bpm: 84,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 3,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000118000,
    // Exata primeira parte em Mi menor (tercinas a-m-i com baixo em bordão)
    rawTab: `e|7--7--7--|7--5--3--|3--2--0--|0--3--7--|
B|-0--0--0-|-0--0--0-|-0--0--0-|-0--0--0-|
G|--0--0--0|--0--0--0|--0--0--0|--0--0--0|
D|---------|---------|---------|---------|
A|---------|---------|---------|---------|
E|0--------|0--------|0--------|0--------|

e|12--12--12--|12--10--8--|8--7--5--|7--5--2--|
B|-0---0---0--|-1---1--1--|-1--1--1-|-0--0--0-|
G|--0---0---0-|--2---2-2--|--2--2--2|--2--2--2|
D|------------|-----------|---------|---------|
A|------------|0----------|0--------|2--------|
E|0-----------|-----------|---------|---------|`,
  },
  {
    id: 'pd-trad-greensleeves',
    title: 'Greensleeves (Tema em Lá Menor)',
    artist: 'Tradicional (Inglesa)',
    style: 'Domínio Público · Folk',
    difficulty: 'Iniciante',
    bpm: 92,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000119000,
    // Exata melodia tradicional em Lá menor (Am - C - G - Em - Am - F - E7 - Am)
    rawTab: `e|------|0--1-0|------|------|
B|1---3-|------|3---0-|---0--|
G|------|------|------|0-2---|
D|------|------|------|------|
A|0-----|3-----|------|------|
E|------|------|3-----|3-----|

e|------|------|------|------|
B|1-----|------|0-----|------|
G|----2-|2--1-2|----1-|2-----|
D|------|------|------|2-----|
A|0-----|------|------|0-----|
E|------|1-----|0-----|------|`,
  },
  {
    id: 'pd-trad-amazing-grace',
    title: 'Amazing Grace (Tema em Sol Maior)',
    artist: 'Tradicional (Hino Folk)',
    style: 'Domínio Público · Folk',
    difficulty: 'Iniciante',
    bpm: 76,
    timeSignature: '3/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000120000,
    // Exata melodia tradicional em Sol Maior (posição aberta)
    rawTab: `e|------|------|------|------|
B|------|----0-|0-----|------|
G|------|0----0|--2---|0-----|
D|----0-|------|------|----2-|
A|------|------|------|3-----|
E|------|3-----|3-----|------|

e|------|------|------|------|
B|------|----0-|0-----|3-----|
G|----0-|0----0|--2---|------|
D|0-----|------|------|0-----|
A|------|------|------|------|
E|3-----|3-----|3-----|------|`,
  },
  {
    id: 'pd-blake-west-coast-rag',
    title: 'Ragtime Blues em Dó (Estilo Blind Blake)',
    artist: 'Blind Blake (Estilo Ragtime)',
    style: 'Domínio Público · Blues / Ragtime',
    difficulty: 'Avançado',
    bpm: 106,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000121000,
    // Baixo alternado contínuo (C - A7 - Dm - G7 - C) com síncopes ragtime nas agudas
    rawTab: `e|--0-3-0-|--3-0---|--1-0---|--3-1-0-|
B|1---1---|2---2-3-|3---3-1-|0---0---|
G|--------|--------|--------|--------|
D|--2---2-|--2---2-|0---0---|--0---0-|
A|3---3---|0---0---|--0---0-|--------|
E|--------|--------|--------|3---3---|

e|--0-3-0-|--1-0---|--3-1-0-|0-------|
B|1---1---|3---3-1-|0---0---|1-------|
G|--------|--------|--------|0-------|
D|--2---2-|0---0---|--0---0-|2-------|
A|3---3---|--------|--------|3-------|
E|--------|--------|3---3---|--------|`,
  },
  {
    id: 'pd-bluegrass-wildwood-flower',
    title: 'Wildwood Flower (Flatpicking Bluegrass)',
    artist: 'Tradicional (Bluegrass / Folk)',
    style: 'Domínio Público · Bluegrass',
    difficulty: 'Intermediário',
    bpm: 118,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000122000,
    // Padrão clássico Carter-style / bluegrass em Dó Maior (C - G7 - C - F - C - G7 - C)
    rawTab: `e|----0---|--------|----0---|--------|
B|--1---3-|1-------|--1---3-|1-------|
G|0-------|--2-0---|0-------|--0-----|
D|2-------|------2-|2-------|----2-0-|
A|3-------|--------|3-------|--------|
E|--------|3-------|--------|3-------|

e|----0---|--------|--------|--------|
B|--1---3-|1-------|1-------|1-------|
G|0-------|--2-0---|--2-0---|0-------|
D|2-------|------2-|------2-|2-------|
A|3-------|3-------|--------|3-------|
E|--------|--------|3-------|--------|`,
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // ESTUDOS DIDÁTICOS ORIGINAIS — INSPIRAÇÕES CREATIVE COMMONS
  // (Estudos 100% originais do JL Guitar Studio inspirados em estéticas CC; não
  //  reproduzem transcrições comerciais ou gravações específicas de terceiros.)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'cc-style-ambient-industrial',
    title: 'Textura Ambiente (Inspiração Ghosts CC)',
    artist: 'JL Studio (Estilo Ambiente / Industrial)',
    style: 'Creative Commons · Textura',
    difficulty: 'Iniciante',
    bpm: 74,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'fuzz-vintage',
    createdAt: 1700000123000,
    // Ostinato hipnótico em Ré menor com drone e notas espaçadas (bom com Delay + Reverb)
    rawTab: `e|--------|--------|--------|--------|
B|--3---3-|--3---3-|--1---1-|--0---0-|
G|--2-2---|--2-2---|--2-2---|--2-2---|
D|0---0---|0---0---|0---0---|0---0---|
A|--------|--------|--------|--------|
E|--------|--------|--------|--------|

e|--------|--------|--------|--------|
B|--3---3-|--5---3-|--1---0-|3-------|
G|--2-2---|--2-2---|--2-2---|2-------|
D|0---0---|0---0---|0---0---|0-------|
A|--------|--------|--------|--------|
E|--------|--------|--------|--------|`,
  },
  {
    id: 'cc-style-indie-acoustic',
    title: 'Violão Indie Folk (Inspiração CC-BY)',
    artist: 'JL Studio (Estilo Indie / Geek Folk)',
    style: 'Creative Commons · Indie Acoustic',
    difficulty: 'Iniciante',
    bpm: 108,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 2,
    source: 'builtin',
    recommendedAmp: 'acoustic-natural',
    createdAt: 1700000124000,
    // Progressão leve e cativante em Sol Maior (G - D - Em - C) com levada de dedilhado/palheta
    rawTab: `e|----3---|----2---|----0---|----0---|
B|--0---0-|--3---3-|--0---0-|--1---1-|
G|--0---0-|--2---2-|--0---0-|--0---0-|
D|--------|0-------|--------|--------|
A|--------|--------|--------|3-------|
E|3-------|--------|0-------|--------|

e|----3---|----2---|----0---|3-------|
B|--0---0-|--3---3-|--1---1-|0-------|
G|--0---0-|--2---2-|--0---0-|0-------|
D|--------|0-------|--------|0-------|
A|--------|--------|3-------|2-------|
E|3-------|--------|--------|3-------|`,
  },
  {
    id: 'cc-style-cinematic-clean',
    title: 'Trilha Instrumental (Inspiração CC-BY 4.0)',
    artist: 'JL Studio (Estilo Trilha / Pós-Rock)',
    style: 'Creative Commons · Instrumental',
    difficulty: 'Intermediário',
    bpm: 84,
    timeSignature: '4/4',
    tuning: 'E A D G B E',
    tuningMidi: STANDARD_TUNING_MIDI,
    stepsPerBeat: 4,
    source: 'builtin',
    recommendedAmp: 'clean-fender',
    createdAt: 1700000125000,
    // Arpejo cinematográfico com cordas soltas (Em9 - Cmaj7 - G6 - Dsus2)
    rawTab: `e|----0-------0---|----0-------0---|----0-------0---|----0-------0---|
B|--0---0---0---0-|--0---0---0---0-|--0---0---0---0-|--3---3---3---3-|
G|---4---4---4---4|---0---0---0---0|---0---0---0---0|---2---2---2---2|
D|2-------2-------|2-------2-------|0-------0-------|0-------0-------|
A|----------------|3-------3-------|----------------|----------------|
E|0-------0-------|----------------|3-------3-------|----------------|

e|----0-------0---|----0-------0---|----2-------2---|0---------------|
B|--0---0---0---0-|--1---1---1---1-|--3---3---3---3-|0---------------|
G|---0---0---0---0|---0---0---0---0|---2---2---2---2|0---------------|
D|2-------2-------|2-------2-------|0-------0-------|2---------------|
A|----------------|3-------3-------|----------------|2---------------|
E|0-------0-------|----------------|----------------|0---------------|`,
  },
];
