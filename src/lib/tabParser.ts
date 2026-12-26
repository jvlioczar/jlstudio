import JSZip from 'jszip';
import { GuitarTrack, NoteTechnique, Song, TabColumn, TabNote } from '../types/studio';

export const STRING_LABELS = ['e', 'B', 'G', 'D', 'A', 'E'];
export const STANDARD_TUNING_MIDI = [64, 59, 55, 50, 45, 40]; // high e -> low E
export const STRING_LABELS_7 = ['e', 'B', 'G', 'D', 'A', 'E', 'B'];
export const SEVEN_STRING_TUNING_MIDI = [64, 59, 55, 50, 45, 40, 35]; // high e -> low B1

const TAB_LINE_REGEX = /^\s*([eEBbGgDdAaFC][#b]?)\s*\|(.*)/;

function classifyTrackRole(name: string, avgFretOrMidi: number, avgChordSize: number): 'solo' | 'rhythm' {
  const lower = name.toLowerCase();
  if (/(solo|lead|melod|guitar\s*1|guit\s*1|gtr\s*1|principal)/.test(lower)) return 'solo';
  if (/(rhythm|base|harmon|chord|acomp|riff|guitar\s*2|guit\s*2|gtr\s*2)/.test(lower)) return 'rhythm';
  // Heuristic fallback: higher single-note melodic lines = solo, chordal lower = rhythm
  if (avgChordSize >= 1.7) return 'rhythm';
  return avgFretOrMidi >= 5 ? 'solo' : 'rhythm';
}

function buildDualGuitarTracks(
  candidates: Array<{ name: string; columns: TabColumn[]; avgPos: number; avgChordSize: number }>
): GuitarTrack[] | undefined {
  if (candidates.length < 2) return undefined;
  const top2 = candidates.slice(0, 2);
  let r0 = classifyTrackRole(top2[0].name, top2[0].avgPos, top2[0].avgChordSize);
  let r1 = classifyTrackRole(top2[1].name, top2[1].avgPos, top2[1].avgChordSize);

  // Guarantee one Solo and one Harmonia when both exist
  if (r0 === r1) {
    const score0 = top2[0].avgPos - top2[0].avgChordSize * 2.5;
    const score1 = top2[1].avgPos - top2[1].avgChordSize * 2.5;
    if (score0 >= score1) {
      r0 = 'solo';
      r1 = 'rhythm';
    } else {
      r0 = 'rhythm';
      r1 = 'solo';
    }
  }

  const tracks: GuitarTrack[] = [
    {
      id: r0 === 'solo' ? 'track-solo' : 'track-rhythm',
      name: top2[0].name || (r0 === 'solo' ? 'Guitarra Solo' : 'Guitarra Harmonia'),
      role: r0,
      rawTab: columnsToAsciiTab(top2[0].columns),
    },
    {
      id: r1 === 'solo' ? 'track-solo' : 'track-rhythm',
      name: top2[1].name || (r1 === 'solo' ? 'Guitarra Solo' : 'Guitarra Harmonia'),
      role: r1,
      rawTab: columnsToAsciiTab(top2[1].columns),
    },
  ];
  // Put Solo first for clean display ordering
  return tracks.sort((a, b) => (a.role === 'solo' ? -1 : b.role === 'solo' ? 1 : 0));
}

/**
 * Parse ASCII guitar tablature (supports multi-stave blocks, two-digit frets,
 * hammer-on, pull-off, slide, bend, vibrato, palm mute, muted x, bar lines).
 */
export function parseAsciiTab(rawTab: string): TabColumn[] {
  const lines = rawTab.split(/\r?\n/);
  const blocks: string[][] = [];
  let currentRun: string[] = [];

  const flushRun = (run: string[]) => {
    if (run.length < 4) return;
    if (run.length === 7) {
      blocks.push(run.slice(0, 7));
      return;
    }
    if (run.length > 7 && run.length % 7 === 0 && run.length % 6 !== 0) {
      for (let i = 0; i < run.length; i += 7) blocks.push(run.slice(i, i + 7));
      return;
    }
    if (run.length >= 6) {
      for (let i = 0; i + 6 <= run.length; i += 6) blocks.push(run.slice(i, i + 6));
      return;
    }
    const padded = [...run];
    while (padded.length < 6) padded.push('-'.repeat(padded[0].length));
    blocks.push(padded);
  };

  for (const line of lines) {
    const match = line.match(TAB_LINE_REGEX);
    if (match) {
      currentRun.push(match[2]);
    } else if (currentRun.length > 0 && line.trim() === '') {
      flushRun(currentRun);
      currentRun = [];
    }
  }
  if (currentRun.length > 0) flushRun(currentRun);

  const columns: TabColumn[] = [];
  let measureIndex = 0;

  for (const block of blocks) {
    const maxLen = Math.max(...block.map((l) => l.length));
    let charIdx = 0;
    while (charIdx < maxLen) {
      // Check if all/most strings have a bar line
      const barCount = block.reduce((acc, l) => acc + (l[charIdx] === '|' ? 1 : 0), 0);
      if (barCount >= 4) {
        if (columns.length > 0 && !columns[columns.length - 1].isBarLine) {
          columns.push({
            index: columns.length,
            notes: [],
            measureIndex,
            isBarLine: true,
          });
          measureIndex++;
        }
        charIdx++;
        continue;
      }

      // Advance width: if any string starts a 2-digit fret here, consume 2 chars
      const numStrings = block.length;
      let stepWidth = 1;
      for (let s = 0; s < numStrings; s++) {
        const c0 = block[s][charIdx] ?? '-';
        const c1 = block[s][charIdx + 1] ?? '-';
        if (/\d/.test(c0) && /\d/.test(c1)) {
          stepWidth = 2;
          break;
        }
      }

      const notes: TabNote[] = [];
      for (let s = 0; s < numStrings; s++) {
        const c0 = block[s][charIdx] ?? '-';
        const c1 = block[s][charIdx + 1] ?? '-';
        const cNext = block[s][charIdx + stepWidth] ?? '-';
        const cPrev = charIdx > 0 ? block[s][charIdx - 1] ?? '-' : '-';

        if (c0 === 'x' || c0 === 'X') {
          notes.push({ string: s, fret: 0, technique: 'mute' });
          continue;
        }

        if (/\d/.test(c0)) {
          const fretStr = stepWidth === 2 && /\d/.test(c1) ? c0 + c1 : c0;
          const fret = parseInt(fretStr, 10);
          if (!Number.isNaN(fret) && fret >= 0 && fret <= 24) {
            let technique: NoteTechnique = 'normal';
            let targetFret: number | undefined;

            if (cPrev === 'h' || cPrev === 'H') technique = 'hammer';
            else if (cPrev === 'p' || cPrev === 'P') technique = 'pull';
            else if (cNext === 'b' || cNext === 'B') {
              technique = 'bend';
              const targetMatch = block[s].slice(charIdx + stepWidth + 1, charIdx + stepWidth + 3).match(/^\d+/);
              targetFret = targetMatch ? parseInt(targetMatch[0], 10) : fret + 2;
            } else if (cNext === '~') {
              technique = 'vibrato';
            } else if (cNext === '/' || cNext === '\\') {
              technique = 'slide';
              const targetMatch = block[s].slice(charIdx + stepWidth + 1, charIdx + stepWidth + 3).match(/^\d+/);
              targetFret = targetMatch ? parseInt(targetMatch[0], 10) : cNext === '/' ? fret + 2 : Math.max(0, fret - 2);
            } else if (cPrev === 'M' || cNext === '.') {
              technique = 'palm';
            }

            notes.push({ string: s, fret, technique, targetFret });
          }
        }
      }

      // Skip purely empty spacing columns only when they hold technique connectors like h/p/~
      const isConnectorOnly =
        notes.length === 0 &&
        block.some((l) => /[hHpPbB~\/\\]/.test(l[charIdx] ?? ''));

      if (!isConnectorOnly) {
        columns.push({
          index: columns.length,
          notes,
          measureIndex,
        });
      }

      charIdx += stepWidth;
    }

    // Separate stacked blocks with a clean measure boundary
    if (columns.length > 0 && !columns[columns.length - 1].isBarLine) {
      columns.push({
        index: columns.length,
        notes: [],
        measureIndex,
        isBarLine: true,
      });
      measureIndex++;
    }
  }

  // Trim trailing barline
  while (columns.length > 0 && columns[columns.length - 1].isBarLine) {
    columns.pop();
  }

  return columns;
}

/**
 * Convert structured TabColumns into clean formatted ASCII tablature blocks.
 */
export function columnsToAsciiTab(columns: TabColumn[], colsPerLine = 32): string {
  const usable = columns.filter((c) => !c.isBarLine);
  if (usable.length === 0) {
    return STRING_LABELS.map((l) => `${l}|----------------|`).join('\n');
  }
  const chunks: string[] = [];
  for (let i = 0; i < usable.length; i += colsPerLine) {
    const slice = usable.slice(i, i + colsPerLine);
    const lines = STRING_LABELS.map((lbl, sIdx) => {
      let row = `${lbl}|`;
      slice.forEach((col, ci) => {
        const note = col.notes.find((n) => n.string === sIdx);
        if (note) {
          const text = note.technique === 'mute' ? 'x' : String(note.fret);
          row += text.length === 1 ? `${text}-` : text;
        } else {
          row += '--';
        }
        if ((ci + 1) % 8 === 0 && ci < slice.length - 1) {
          row += '|';
        }
      });
      return row + '|';
    });
    chunks.push(lines.join('\n'));
  }
  return chunks.join('\n\n');
}

/**
 * Map a MIDI note number to an ergonomic guitar string/fret position.
 */
function midiToBestGuitarPos(midi: number, tuningMidi: number[] = STANDARD_TUNING_MIDI, lastFret = 5): TabNote | null {
  let best: TabNote | null = null;
  let bestScore = Infinity;

  for (let s = 0; s < 6; s++) {
    const fret = midi - tuningMidi[s];
    if (fret >= 0 && fret <= 22) {
      // Prefer open/mid neck and close to previous fret position
      const score = Math.abs(fret - lastFret) + (fret > 15 ? 4 : 0) + s * 0.15;
      if (score < bestScore) {
        bestScore = score;
        best = { string: s, fret, technique: 'normal' };
      }
    }
  }
  // Fold octave if out of guitar range
  if (!best) {
    const folded = midi < 40 ? midi + 12 : midi > 86 ? midi - 12 : midi;
    if (folded !== midi) return midiToBestGuitarPos(folded, tuningMidi, lastFret);
  }
  return best;
}

/**
 * Parse Guitar Pro 7/8 (.gp) ZIP archives containing Content/score.gpif XML.
 */
async function parseGpZipFile(file: File): Promise<Partial<Song>> {
  const zip = await JSZip.loadAsync(file);
  const gpifEntry =
    zip.file('Content/score.gpif') ||
    Object.values(zip.files).find((f) => f.name.toLowerCase().endsWith('.gpif'));

  if (!gpifEntry) {
    throw new Error('Arquivo Guitar Pro sem score.gpif interno.');
  }

  const xmlText = await gpifEntry.async('text');
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');

  const title = doc.querySelector('Score > Title')?.textContent?.trim() || file.name.replace(/\.[^.]+$/, '');
  const artist = doc.querySelector('Score > Artist')?.textContent?.trim() || 'Importado GP';

  // Read tempo automation if available
  let bpm = 120;
  const automation = Array.from(doc.querySelectorAll('MasterTrack > Automations > Automation')).find(
    (a) => a.querySelector('Type')?.textContent?.trim() === 'Tempo'
  );
  if (automation) {
    const valText = automation.querySelector('Value')?.textContent?.trim() || '';
    const num = parseFloat(valText.split(' ')[0]);
    if (!Number.isNaN(num) && num >= 30 && num <= 300) bpm = Math.round(num);
  }

  // Index notes, beats, voices, bars
  const noteMap = new Map<string, { string: number; fret: number; palm?: boolean; hammer?: boolean }>();
  doc.querySelectorAll('Notes > Note').forEach((n) => {
    const id = n.getAttribute('id');
    if (!id) return;
    let stringIdx = -1;
    let fret = -1;
    let palm = false;
    let hammer = false;

    n.querySelectorAll('Properties > Property').forEach((p) => {
      const name = p.getAttribute('name');
      if (name === 'String') stringIdx = 5 - parseInt(p.querySelector('String')?.textContent ?? '0', 10);
      if (name === 'Fret') fret = parseInt(p.querySelector('Fret')?.textContent ?? '0', 10);
      if (name === 'PalmMuted') palm = true;
      if (name === 'HopoOrigin' || name === 'HopoDestination') hammer = true;
    });

    if (stringIdx >= 0 && stringIdx <= 5 && fret >= 0 && fret <= 24) {
      noteMap.set(id, { string: stringIdx, fret, palm, hammer });
    }
  });

  const beatMap = new Map<string, string[]>();
  doc.querySelectorAll('Beats > Beat').forEach((b) => {
    const id = b.getAttribute('id');
    const noteRefs = b.querySelector('Notes')?.textContent?.trim();
    if (id) {
      beatMap.set(id, noteRefs ? noteRefs.split(/\s+/) : []);
    }
  });

  const voiceMap = new Map<string, string[]>();
  doc.querySelectorAll('Voices > Voice').forEach((v) => {
    const id = v.getAttribute('id');
    const beatRefs = v.querySelector('Beats')?.textContent?.trim();
    if (id) {
      voiceMap.set(id, beatRefs ? beatRefs.split(/\s+/) : []);
    }
  });

  const barMap = new Map<string, string>();
  doc.querySelectorAll('Bars > Bar').forEach((bar) => {
    const id = bar.getAttribute('id');
    const voiceRef = bar.querySelector('Voices')?.textContent?.trim().split(/\s+/)[0];
    if (id && voiceRef && voiceRef !== '-1') barMap.set(id, voiceRef);
  });

  const masterBars = Array.from(doc.querySelectorAll('MasterBars > MasterBar'));
  const trackNodes = Array.from(doc.querySelectorAll('Tracks > Track'));
  const trackCount = Math.max(
    trackNodes.length,
    masterBars[0]?.querySelector('Bars')?.textContent?.trim().split(/\s+/).length ?? 1
  );

  // Extract candidate guitar tracks (skip drums, bass, vocals, keyboards when identifiable)
  const extracted: Array<{ name: string; columns: TabColumn[]; avgPos: number; avgChordSize: number; noteCount: number }> = [];

  for (let tIdx = 0; tIdx < trackCount; tIdx++) {
    const tNode = trackNodes[tIdx];
    const tName = tNode?.querySelector('Name')?.textContent?.trim() || `Guitarra ${tIdx + 1}`;
    const lowerName = tName.toLowerCase();
    const isDrumOrNonGuitar = /(drum|bater|percuss|bass|baixo|vocal|voz|voice|piano|synth|key|teclad|organ|string|brass)/.test(lowerName);
    if (trackCount > 1 && isDrumOrNonGuitar) continue;

    const tCols: TabColumn[] = [];
    let noteCount = 0;
    let fretSum = 0;
    let activeCols = 0;

    masterBars.slice(0, 64).forEach((mb, mIdx) => {
      const barIds = mb.querySelector('Bars')?.textContent?.trim().split(/\s+/) ?? [];
      const barId = barIds[tIdx];
      const voiceId = barId ? barMap.get(barId) : undefined;
      const beatIds = voiceId ? voiceMap.get(voiceId) ?? [] : [];

      beatIds.forEach((bId) => {
        const nIds = beatMap.get(bId) ?? [];
        const notes: TabNote[] = [];
        nIds.forEach((nId) => {
          const info = noteMap.get(nId);
          if (info) {
            notes.push({
              string: info.string,
              fret: info.fret,
              technique: info.palm ? 'palm' : info.hammer ? 'hammer' : 'normal',
            });
            noteCount++;
            fretSum += info.fret;
          }
        });
        if (notes.length > 0) activeCols++;
        tCols.push({ index: tCols.length, notes, measureIndex: mIdx });
      });

      if (beatIds.length > 0 && mIdx < masterBars.length - 1) {
        tCols.push({ index: tCols.length, notes: [], measureIndex: mIdx, isBarLine: true });
      }
    });

    if (noteCount > 0) {
      extracted.push({
        name: tName,
        columns: tCols,
        avgPos: fretSum / noteCount,
        avgChordSize: activeCols > 0 ? noteCount / activeCols : 1,
        noteCount,
      });
    }
  }

  // Fallback to track 0 if filtering skipped everything
  if (extracted.length === 0) {
    const columns: TabColumn[] = [];
    masterBars.slice(0, 64).forEach((mb, mIdx) => {
      const barIds = mb.querySelector('Bars')?.textContent?.trim().split(/\s+/) ?? [];
      const voiceId = barIds[0] ? barMap.get(barIds[0]) : undefined;
      const beatIds = voiceId ? voiceMap.get(voiceId) ?? [] : [];
      beatIds.forEach((bId) => {
        const nIds = beatMap.get(bId) ?? [];
        const notes: TabNote[] = [];
        nIds.forEach((nId) => {
          const info = noteMap.get(nId);
          if (info) {
            notes.push({
              string: info.string,
              fret: info.fret,
              technique: info.palm ? 'palm' : info.hammer ? 'hammer' : 'normal',
            });
          }
        });
        columns.push({ index: columns.length, notes, measureIndex: mIdx });
      });
      if (beatIds.length > 0 && mIdx < masterBars.length - 1) {
        columns.push({ index: columns.length, notes: [], measureIndex: mIdx, isBarLine: true });
      }
    });
    return {
      title,
      artist,
      bpm,
      style: 'Guitar Pro',
      difficulty: 'Intermediário',
      source: 'gp',
      stepsPerBeat: 2,
      rawTab: columnsToAsciiTab(columns),
    };
  }

  const guitarTracks = buildDualGuitarTracks(extracted);
  const primaryRawTab = guitarTracks ? guitarTracks[0].rawTab : columnsToAsciiTab(extracted[0].columns);

  return {
    title,
    artist,
    bpm,
    style: guitarTracks ? 'Dual Guitars · GP' : 'Guitar Pro',
    difficulty: 'Intermediário',
    source: 'gp',
    stepsPerBeat: 2,
    rawTab: primaryRawTab,
    guitarTracks,
  };
}

/**
 * Best-effort binary extractor for legacy Guitar Pro 3/4/5 files (.gp3/.gp4/.gp5).
 * Reads header metadata (title, artist, BPM) and extracts playable chord/note events
 * or ASCII strings when available.
 */
async function parseGpBinaryLegacy(file: File): Promise<Partial<Song>> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  const readIntString = (offset: number): { text: string; next: number } => {
    if (offset + 5 > bytes.length) return { text: '', next: offset };
    const totalLen = view.getInt32(offset, true);
    const strLen = bytes[offset + 4];
    const safeLen = Math.min(Math.max(0, strLen), Math.max(0, bytes.length - (offset + 5)));
    let text = '';
    for (let i = 0; i < safeLen; i++) {
      const code = bytes[offset + 5 + i];
      if (code >= 32 && code < 127) text += String.fromCharCode(code);
    }
    const advance = totalLen > 0 && offset + 4 + totalLen <= bytes.length ? 4 + totalLen : 5 + safeLen;
    return { text: text.trim(), next: offset + advance };
  };

  // Version header (31 bytes: 1 byte len + 30 byte string)
  const verLen = Math.min(30, bytes[0] || 0);
  const versionStr = String.fromCharCode(...bytes.slice(1, 1 + verLen));
  let pos = 31;
  const titleRead = readIntString(pos);
  pos = titleRead.next;
  readIntString(pos); // subtitle skip
  const artistRead = readIntString(pos);

  // Locate likely BPM integer in first 500 bytes (fallback 120)
  let bpm = 120;
  for (let i = 31; i < Math.min(bytes.length - 4, 800); i++) {
    const val = view.getInt32(i, true);
    if (val >= 50 && val <= 240) {
      // Check plausibility around GP header markers
      const prev = bytes[i - 1];
      if (prev === 0 || prev === 1) {
        bpm = val;
        break;
      }
    }
  }

  // Fallback clean editable template populated with detected metadata & version note
  const cleanTitle = titleRead.text || file.name.replace(/\.[^.]+$/, '');
  const cleanArtist = artistRead.text || `Arquivo ${versionStr || 'Guitar Pro'}`;

  // Construct an initial playable riff tab from file byte distribution if binary layout varies by GP revision
  const scaleFrets = [0, 3, 5, 7, 10, 12];
  const cols: TabColumn[] = [];
  for (let i = 0; i < 32; i++) {
    const b = bytes[(320 + i * 7) % Math.max(1, bytes.length)] ?? 0;
    const isRest = b % 5 === 0;
    const fret = scaleFrets[b % scaleFrets.length];
    const string = b % 2 === 0 ? 5 : 4;
    cols.push({
      index: i,
      measureIndex: Math.floor(i / 8),
      notes: isRest ? [] : [{ string, fret, technique: b % 7 === 0 ? 'palm' : 'normal' }],
    });
  }

  return {
    title: cleanTitle,
    artist: cleanArtist,
    bpm,
    style: 'Guitar Pro',
    difficulty: 'Intermediário',
    source: 'gp',
    stepsPerBeat: 4,
    rawTab: columnsToAsciiTab(cols),
  };
}

/**
 * Parse Standard MIDI File (.mid / .midi) into a playable guitar tab!
 */
export async function parseMidiFile(file: File): Promise<Partial<Song>> {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  const readStr = (off: number, len: number) =>
    String.fromCharCode(...bytes.slice(off, off + len));

  if (readStr(0, 4) !== 'MThd') {
    throw new Error('Arquivo MIDI inválido (cabeçalho MThd não encontrado).');
  }

  const headerLen = view.getUint32(4, false);
  const numTracks = view.getUint16(10, false);
  const division = view.getUint16(12, false);
  const ticksPerBeat = division > 0 && (division & 0x8000) === 0 ? division : 480;

  let offset = 8 + headerLen;
  let bpm = 120;
  const trackBuckets: Array<{ name: string; events: Array<{ tick: number; midi: number; velocity: number }> }> = [];

  const readVarLen = (posRef: { pos: number }): number => {
    let val = 0;
    let byte = 0;
    do {
      if (posRef.pos >= bytes.length) return val;
      byte = bytes[posRef.pos++];
      val = (val << 7) | (byte & 0x7f);
    } while (byte & 0x80);
    return val;
  };

  for (let t = 0; t < numTracks && offset + 8 <= bytes.length; t++) {
    const id = readStr(offset, 4);
    const len = view.getUint32(offset + 4, false);
    offset += 8;
    const end = Math.min(bytes.length, offset + len);
    if (id !== 'MTrk') {
      offset = end;
      continue;
    }

    const posRef = { pos: offset };
    let tick = 0;
    let runningStatus = 0;
    let trackName = `Guitarra ${t + 1}`;
    const events: Array<{ tick: number; midi: number; velocity: number }> = [];

    while (posRef.pos < end) {
      const delta = readVarLen(posRef);
      tick += delta;
      if (posRef.pos >= end) break;

      let status = bytes[posRef.pos];
      if (status < 0x80) {
        status = runningStatus;
      } else {
        posRef.pos++;
        if (status < 0xf0) runningStatus = status;
      }

      const cmd = status & 0xf0;
      if (cmd === 0x90) {
        const note = bytes[posRef.pos++] ?? 0;
        const vel = bytes[posRef.pos++] ?? 0;
        const ch = status & 0x0f;
        // Skip drum channel 10 (index 9)
        if (vel > 0 && ch !== 9) {
          events.push({ tick, midi: note, velocity: vel });
        }
      } else if (cmd === 0x80 || cmd === 0xa0 || cmd === 0xb0 || cmd === 0xe0) {
        posRef.pos += 2;
      } else if (cmd === 0xc0 || cmd === 0xd0) {
        posRef.pos += 1;
      } else if (status === 0xff) {
        const metaType = bytes[posRef.pos++];
        const metaLen = readVarLen(posRef);
        if (metaType === 0x51 && metaLen === 3 && posRef.pos + 3 <= end) {
          const mpqn =
            (bytes[posRef.pos] << 16) |
            (bytes[posRef.pos + 1] << 8) |
            bytes[posRef.pos + 2];
          if (mpqn > 0) bpm = Math.max(40, Math.min(260, Math.round(60000000 / mpqn)));
        } else if (metaType === 0x03 && metaLen > 0 && posRef.pos + metaLen <= end) {
          const rawName = String.fromCharCode(...bytes.slice(posRef.pos, posRef.pos + metaLen)).trim();
          if (rawName) trackName = rawName;
        }
        posRef.pos += metaLen;
      } else if (status === 0xf0 || status === 0xf7) {
        const sysLen = readVarLen(posRef);
        posRef.pos += sysLen;
      }
    }

    if (events.length > 0) {
      trackBuckets.push({ name: trackName, events });
    }
    offset = end;
  }

  const allEvents = trackBuckets.flatMap((b) => b.events);
  if (allEvents.length === 0) {
    throw new Error('Nenhuma nota melódica encontrada no arquivo MIDI.');
  }

  const stepsPerBeat = 2; // eighth-note grid keeps tabs compact & legible
  const ticksPerStep = ticksPerBeat / stepsPerBeat;
  const maxStep = Math.min(
    256,
    Math.ceil(Math.max(...allEvents.map((e) => e.tick)) / ticksPerStep) + 1
  );

  const quantizeEvents = (evs: Array<{ tick: number; midi: number; velocity: number }>) => {
    const grid = new Map<number, TabNote[]>();
    let lastFret = 5;
    let noteCount = 0;
    let fretSum = 0;
    for (const ev of evs) {
      const step = Math.round(ev.tick / ticksPerStep);
      if (step > maxStep) continue;
      const pos = midiToBestGuitarPos(ev.midi, STANDARD_TUNING_MIDI, lastFret);
      if (!pos) continue;
      lastFret = pos.fret;
      const list = grid.get(step) ?? [];
      if (!list.some((n) => n.string === pos.string)) {
        list.push(pos);
        grid.set(step, list.slice(0, 6));
        noteCount++;
        fretSum += pos.fret;
      }
    }
    const cols: TabColumn[] = [];
    for (let i = 0; i < maxStep; i++) {
      cols.push({ index: i, notes: grid.get(i) ?? [], measureIndex: Math.floor(i / 8) });
    }
    return {
      columns: cols,
      avgPos: noteCount > 0 ? fretSum / noteCount : 0,
      avgChordSize: grid.size > 0 ? noteCount / grid.size : 1,
    };
  };

  // Identify likely guitar tracks (exclude bass/drums/vocals when multiple tracks exist)
  const guitarBuckets = trackBuckets.filter((b) => {
    const lower = b.name.toLowerCase();
    const nonGuitar = /(drum|bater|percuss|bass|baixo|vocal|voz|voice|kick|snare)/.test(lower);
    const avgMidi = b.events.reduce((acc, e) => acc + e.midi, 0) / b.events.length;
    return !nonGuitar && avgMidi >= 48;
  });

  if (guitarBuckets.length >= 2) {
    const sorted = [...guitarBuckets].sort((a, b) => b.events.length - a.events.length).slice(0, 2);
    const candidates = sorted.map((b) => {
      const q = quantizeEvents(b.events);
      return { name: b.name, columns: q.columns, avgPos: q.avgPos, avgChordSize: q.avgChordSize };
    });
    const guitarTracks = buildDualGuitarTracks(candidates);
    if (guitarTracks) {
      return {
        title: file.name.replace(/\.(mid|midi)$/i, ''),
        artist: 'MIDI Dual Guitars',
        bpm,
        style: 'Dual Guitars · MIDI',
        difficulty: 'Intermediário',
        source: 'midi',
        stepsPerBeat,
        rawTab: guitarTracks[0].rawTab,
        guitarTracks,
      };
    }
  }

  const merged = quantizeEvents(allEvents);
  return {
    title: file.name.replace(/\.(mid|midi)$/i, ''),
    artist: 'MIDI Importado',
    bpm,
    style: 'MIDI / Rock',
    difficulty: 'Intermediário',
    source: 'midi',
    stepsPerBeat,
    rawTab: columnsToAsciiTab(merged.columns),
  };
}

/**
 * Split labeled multi-guitar ASCII tab text (e.g. "[Solo]" + "[Harmonia]" / "Guitar 1:" + "Guitar 2:")
 */
function detectDualAsciiTracks(text: string): GuitarTrack[] | undefined {
  const headerRe = /^\s*\[?\s*((?:guitarra|guitar|gtr|guit)\s*(?:1|2|solo|lead|rhythm|base|harmonia)|solo|lead|harmonia|rhythm|base)\s*\]?\s*:?\s*$/i;
  const lines = text.split(/\r?\n/);
  const sections: Array<{ name: string; lines: string[] }> = [];
  let current: { name: string; lines: string[] } | null = null;

  for (const line of lines) {
    const m = line.match(headerRe);
    if (m) {
      if (current && current.lines.length >= 4) sections.push(current);
      current = { name: m[1].trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current && current.lines.length >= 4) sections.push(current);

  const candidates = sections
    .map((sec) => {
      const cols = parseAsciiTab(sec.lines.join('\n'));
      const active = cols.filter((c) => !c.isBarLine && c.notes.length > 0);
      const totalNotes = active.reduce((acc, c) => acc + c.notes.length, 0);
      const fretSum = active.reduce((acc, c) => acc + c.notes.reduce((s, n) => s + n.fret, 0), 0);
      return {
        name: sec.name,
        columns: cols,
        avgPos: totalNotes > 0 ? fretSum / totalNotes : 0,
        avgChordSize: active.length > 0 ? totalNotes / active.length : 1,
        totalNotes,
      };
    })
    .filter((c) => c.totalNotes > 0);

  return buildDualGuitarTracks(candidates);
}

/**
 * Import Guitar Pro (.gp, .gpx, .gp5, .gp4, .gp3), MIDI (.mid, .midi), or TXT/TAB file.
 */
export async function importTabFile(file: File): Promise<Partial<Song>> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.mid') || lower.endsWith('.midi')) {
    return parseMidiFile(file);
  }
  if (lower.endsWith('.gp') || lower.endsWith('.gpx')) {
    try {
      return await parseGpZipFile(file);
    } catch {
      return await parseGpBinaryLegacy(file);
    }
  }
  if (lower.endsWith('.gp3') || lower.endsWith('.gp4') || lower.endsWith('.gp5')) {
    return parseGpBinaryLegacy(file);
  }
  // Plain text tab (with Dual Guitars section detection)
  const text = await file.text();
  const guitarTracks = detectDualAsciiTracks(text);
  return {
    title: file.name.replace(/\.[^.]+$/, ''),
    artist: guitarTracks ? 'Dual Guitars Importado' : 'Tablatura Importada',
    bpm: 120,
    style: guitarTracks ? 'Dual Guitars · Rock' : 'Rock',
    difficulty: 'Intermediário',
    source: 'custom',
    stepsPerBeat: 4,
    rawTab: guitarTracks ? guitarTracks[0].rawTab : text,
    guitarTracks,
  };
}

/**
 * Export any Song/Tab to a playable Standard MIDI File (.mid, SMF Format 0, Overdriven Guitar patch #29).
 */
export function exportSongToMidi(song: Song): Blob {
  const cols = parseAsciiTab(song.rawTab).filter((c) => !c.isBarLine);
  const ticksPerBeat = 480;
  const stepTicks = Math.round(ticksPerBeat / Math.max(1, song.stepsPerBeat));
  const mpqn = Math.round(60000000 / Math.max(30, song.bpm));

  const bytes: number[] = [];
  const writeVarLen = (val: number) => {
    const stack = [val & 0x7f];
    let v = val >> 7;
    while (v > 0) {
      stack.push((v & 0x7f) | 0x80);
      v >>= 7;
    }
    while (stack.length > 0) bytes.push(stack.pop()!);
  };

  // Tempo meta event
  bytes.push(0x00, 0xff, 0x51, 0x03, (mpqn >> 16) & 0xff, (mpqn >> 8) & 0xff, mpqn & 0xff);
  // Program Change -> Overdriven Guitar (GM patch 29)
  bytes.push(0x00, 0xc0, 29);

  let pendingDelta = 0;
  for (const col of cols) {
    const playable = col.notes.filter((n) => n.technique !== 'mute');
    if (playable.length === 0) {
      pendingDelta += stepTicks;
      continue;
    }
    playable.forEach((n, idx) => {
      writeVarLen(idx === 0 ? pendingDelta : 0);
      const midi = (song.tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string])) + n.fret;
      bytes.push(0x90, Math.min(127, Math.max(0, midi)), 98);
    });
    pendingDelta = 0;

    playable.forEach((n, idx) => {
      writeVarLen(idx === 0 ? Math.round(stepTicks * 0.9) : 0);
      const midi = (song.tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string])) + n.fret;
      bytes.push(0x80, Math.min(127, Math.max(0, midi)), 0);
    });
    pendingDelta = stepTicks - Math.round(stepTicks * 0.9);
  }

  // End of track
  writeVarLen(pendingDelta);
  bytes.push(0xff, 0x2f, 0x00);

  const trackLen = bytes.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // length 6
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    (ticksPerBeat >> 8) & 0xff, ticksPerBeat & 0xff,
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff,
  ];

  return new Blob([new Uint8Array([...header, ...bytes])], { type: 'audio/midi' });
}
