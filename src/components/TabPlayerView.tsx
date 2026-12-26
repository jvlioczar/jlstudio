import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FolderOpen,
  Guitar,
  LayoutList,
  Mic,
  Music,
  Music2,
  Pause,
  Piano,
  Play,
  Printer,
  Repeat,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Square,
  Star,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Plus,
} from 'lucide-react';
import {
  AmpRigSettings,
  Song,
  SongProgress,
  TabColumn,
} from '../types/studio';
import {
  exportSongToMidi,
  importTabFile,
  parseAsciiTab,
  STANDARD_TUNING_MIDI,
  STRING_LABELS,
} from '../lib/tabParser';
import { guitarEngine } from '../lib/guitarAudioEngine';
import { getAudioBlob, saveAudioBlob } from '../lib/storage';
import { triggerDownload } from '../lib/mp3Encoder';
import { NOTE_NAMES, TUNING_PRESETS } from '../data/guitarLibrary';
import { FretboardView } from './FretboardView';
import { SheetMusicView } from './SheetMusicView';
import { PianoRollView } from './PianoRollView';
import { AmpRigPanel } from './AmpRigPanel';
import { FrettingHandGuide } from './FrettingHandGuide';
import { GuitarRollEditor } from './GuitarRollEditor';
import { DRUM_GROOVES } from '../data/drumGrooves';
import { drumEngine } from '../lib/drumAudioEngine';

const VIEW_PREFS_KEY = 'lrs_player_views_v1';

interface PlayerViewPrefs {
  tab: boolean;
  sheet: boolean;
  piano: boolean;
  fretboard: boolean;
  allNotes: boolean;
}

const DEFAULT_VIEW_PREFS: PlayerViewPrefs = {
  tab: true,
  sheet: false,
  piano: false,
  fretboard: true,
  allNotes: false,
};

interface TabPlayerViewProps {
  songs: Song[];
  activeSongId: string;
  onSelectSong: (songId: string) => void;
  onAddSong: (song: Song) => void;
  onUpdateSong: (song: Song) => void;
  onDeleteSong: (songId: string) => void;
  progressMap: Record<string, SongProgress>;
  onUpdateProgress: (songId: string, updater: (prev: SongProgress) => SongProgress) => void;
  onLogPractice: (minutes: number, category: 'player', bpm: number, songTitle: string) => void;
  onSavePerformanceRecording: (blob: Blob, durationSec: number, songTitle: string, bpm: number) => Promise<void>;
  ampRig: AmpRigSettings;
  onChangeAmpRig: (next: AmpRigSettings) => void;
  metronomeSound: 'wood' | 'digital' | 'rimshot' | 'cowbell';
  globalVolume: number;
  globalMuted: boolean;
  useRealSoundfonts?: boolean;
  onToggleSoundfonts?: (real: boolean) => void;
  sevenString?: boolean;
  onToggleSevenString?: (enabled: boolean) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 0.9, 1.0, 1.15, 1.25, 1.5, 2.0];

export const TabPlayerView: React.FC<TabPlayerViewProps> = ({
  songs,
  activeSongId,
  onSelectSong,
  onAddSong,
  onUpdateSong,
  onDeleteSong,
  progressMap,
  onUpdateProgress,
  onLogPractice,
  onSavePerformanceRecording,
  ampRig,
  onChangeAmpRig,
  metronomeSound,
  globalVolume,
  globalMuted,
  useRealSoundfonts,
  onToggleSoundfonts,
  sevenString,
  onToggleSevenString,
}) => {
  const song = useMemo(
    () => songs.find((s) => s.id === activeSongId) ?? songs[0],
    [songs, activeSongId]
  );

  // Dual Guitars (Solo + Harmonia) detection & track parsing
  const hasDualGuitars = Boolean(song.guitarTracks && song.guitarTracks.length >= 2);
  const soloTrack = useMemo(
    () => song.guitarTracks?.find((t) => t.role === 'solo') ?? song.guitarTracks?.[0] ?? null,
    [song.guitarTracks]
  );
  const rhythmTrack = useMemo(
    () => song.guitarTracks?.find((t) => t.role === 'rhythm') ?? song.guitarTracks?.[1] ?? null,
    [song.guitarTracks]
  );

  const [dualViewMode, setDualViewMode] = useState<'both' | 'solo' | 'rhythm'>('both');
  const [soloMuted, setSoloMuted] = useState(false);
  const [rhythmMuted, setRhythmMuted] = useState(false);

  const soloPlayableCols = useMemo(
    () => (soloTrack ? parseAsciiTab(soloTrack.rawTab).filter((c) => !c.isBarLine) : []),
    [soloTrack]
  );
  const rhythmPlayableCols = useMemo(
    () => (rhythmTrack ? parseAsciiTab(rhythmTrack.rawTab).filter((c) => !c.isBarLine) : []),
    [rhythmTrack]
  );

  const primaryRawTab = useMemo(() => {
    if (hasDualGuitars && dualViewMode === 'rhythm' && rhythmTrack) return rhythmTrack.rawTab;
    if (hasDualGuitars && soloTrack) return soloTrack.rawTab;
    return song.rawTab;
  }, [hasDualGuitars, dualViewMode, rhythmTrack, soloTrack, song.rawTab]);

  const columns: TabColumn[] = useMemo(() => parseAsciiTab(primaryRawTab), [primaryRawTab]);
  const rawPlayableColumns = useMemo(() => columns.filter((c) => !c.isBarLine), [columns]);
  const { playableColumns, effectiveStepsPerBeat, isCompacted } = useMemo(() => {
    const isExercise = song.id.startsWith('exsong-');
    const canCompact =
      isExercise &&
      song.stepsPerBeat >= 2 &&
      song.stepsPerBeat % 2 === 0 &&
      rawPlayableColumns.length >= 2 &&
      rawPlayableColumns.length % 2 === 0 &&
      rawPlayableColumns.every((c, i) => (i % 2 === 0 ? c.notes.length > 0 : c.notes.length === 0));

    if (!canCompact) {
      return {
        playableColumns: rawPlayableColumns,
        effectiveStepsPerBeat: song.stepsPerBeat,
        isCompacted: false,
      };
    }

    const compactCols = rawPlayableColumns
      .filter((_, i) => i % 2 === 0)
      .map((c, idx) => ({ ...c, index: idx }));
    return {
      playableColumns: compactCols,
      effectiveStepsPerBeat: Math.max(1, song.stepsPerBeat / 2),
      isCompacted: true,
    };
  }, [rawPlayableColumns, song.id, song.stepsPerBeat]);
  const colInMeasureList = useMemo(() => {
    const list: number[] = [];
    let prevMeasure = -1;
    let offset = 0;
    for (const c of playableColumns) {
      if (c.measureIndex !== prevMeasure) {
        prevMeasure = c.measureIndex;
        offset = 0;
      } else {
        offset++;
      }
      list.push(offset);
    }
    return list;
  }, [playableColumns]);
  const songProgress = progressMap[song.id];

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentColIdx, setCurrentColIdx] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const [bpm, setBpm] = useState(song.bpm);
  const [activeTuningMidi, setActiveTuningMidi] = useState<number[]>(song.tuningMidi);
  const [activeTuningLabel, setActiveTuningLabel] = useState<string>(song.tuning);
  const isSevenStringSong = useMemo(() => {
    if (song.tuningMidi.length >= 7) return true;
    if (playableColumns.some((c) => c.notes.some((n) => n.string === 6))) return true;
    if (hasDualGuitars) {
      if (soloPlayableCols.some((c) => c.notes.some((n) => n.string === 6))) return true;
      if (rhythmPlayableCols.some((c) => c.notes.some((n) => n.string === 6))) return true;
    }
    return false;
  }, [song.tuningMidi.length, playableColumns, hasDualGuitars, soloPlayableCols, rhythmPlayableCols]);
  const availableTuningPresets = useMemo(
    () => TUNING_PRESETS.filter((t) => (isSevenStringSong ? t.midi.length === 7 : t.midi.length === 6)),
    [isSevenStringSong]
  );
  const [metronomeOn, setMetronomeOn] = useState(true);
  const [rhythmMode, setRhythmMode] = useState<'click' | 'drums'>('click');
  const [selectedDrumGrooveId, setSelectedDrumGrooveId] = useState<string>(DRUM_GROOVES[0].id);
  const [drumFillOn, setDrumFillOn] = useState<boolean>(true);
  const [guitarAudioOn, setGuitarAudioOn] = useState(true);
  const [countInOn, setCountInOn] = useState(false);
  const [countInLeft, setCountInLeft] = useState<number | null>(null);
  const [beatFlash, setBeatFlash] = useState<number>(0);

  // Loop A-B (Opt in / Opt out) & Speed Trainer
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [loopStart, setLoopStart] = useState<number | null>(songProgress?.loopStartCol ?? null);
  const [loopEnd, setLoopEnd] = useState<number | null>(songProgress?.loopEndCol ?? null);
  const [loopSelectionMode, setLoopSelectionMode] = useState<'none' | 'in' | 'out'>('none');
  const [speedTrainerOn, setSpeedTrainerOn] = useState(false);
  const [transposeSemi, setTransposeSemi] = useState(0); // -6..+6 semitones / capo
  const loopTrainerCountRef = useRef(0);

  // Song Library Search, Filter, Favorites & Setlists (localStorage)
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<'all' | 'fav' | 'classic' | 'blues' | 'rock' | 'folk'>('all');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('jl_fav_songs_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [setlists, setSetlists] = useState<Array<{ id: string; name: string; songIds: string[] }>>(() => {
    try {
      const raw = localStorage.getItem('jl_setlists_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeSetlistId, setActiveSetlistId] = useState<string | null>(null);
  const [newSetlistName, setNewSetlistName] = useState('');

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('jl_fav_songs_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const createSetlist = () => {
    const clean = newSetlistName.trim();
    if (!clean) return;
    const item = { id: `sl-${Date.now()}`, name: clean, songIds: [song.id] };
    const next = [...setlists, item];
    setSetlists(next);
    setActiveSetlistId(item.id);
    setNewSetlistName('');
    try {
      localStorage.setItem('jl_setlists_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleSongInSetlist = (setlistId: string, songId: string) => {
    setSetlists((prev) => {
      const next = prev.map((sl) =>
        sl.id !== setlistId
          ? sl
          : {
              ...sl,
              songIds: sl.songIds.includes(songId)
                ? sl.songIds.filter((x) => x !== songId)
                : [...sl.songIds, songId],
            }
      );
      try {
        localStorage.setItem('jl_setlists_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredLibrarySongs = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    const activeSl = activeSetlistId ? setlists.find((x) => x.id === activeSetlistId) : null;
    return songs.filter((item) => {
      if (activeSl && !activeSl.songIds.includes(item.id)) return false;
      if (libFilter === 'fav' && !favorites.includes(item.id)) return false;
      const st = item.style.toLowerCase();
      if (libFilter === 'classic' && !/(clássico|classico|choro)/.test(st)) return false;
      if (libFilter === 'blues' && !/(blues|ragtime)/.test(st)) return false;
      if (libFilter === 'folk' && !/(folk|tradicional|bluegrass|creative)/.test(st)) return false;
      if (libFilter === 'rock' && !/(rock|metal|hard|shred|pop)/.test(st)) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.artist.toLowerCase().includes(q) ||
          st.includes(q)
        );
      }
      return true;
    });
  }, [songs, libQuery, libFilter, favorites, activeSetlistId, setlists]);

  // Audio Sync (Backing track)
  const [synthVolume, setSynthVolume] = useState(100);
  const [backingVolume, setBackingVolume] = useState(80);
  const [backingOffsetMs, setBackingOffsetMs] = useState(song.backingTrackOffsetMs ?? 0);
  const [backingUrl, setBackingUrl] = useState<string | null>(null);
  const backingAudioRef = useRef<HTMLAudioElement | null>(null);

  // Panels & Synchronized Practice Visualization Modes
  const [viewPrefs, setViewPrefs] = useState<PlayerViewPrefs>(() => {
    try {
      const raw = localStorage.getItem(VIEW_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PlayerViewPrefs>;
        return {
          tab: parsed.tab ?? DEFAULT_VIEW_PREFS.tab,
          sheet: parsed.sheet ?? DEFAULT_VIEW_PREFS.sheet,
          piano: parsed.piano ?? DEFAULT_VIEW_PREFS.piano,
          fretboard: parsed.fretboard ?? DEFAULT_VIEW_PREFS.fretboard,
          allNotes: parsed.allNotes ?? DEFAULT_VIEW_PREFS.allNotes,
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_VIEW_PREFS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_PREFS_KEY, JSON.stringify(viewPrefs));
    } catch {
      // ignore
    }
  }, [viewPrefs]);

  const toggleView = (key: 'tab' | 'sheet' | 'piano' | 'fretboard') => {
    setViewPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.tab && !next.sheet && !next.piano && !next.fretboard) {
        return prev; // keep at least one visualization active
      }
      return next;
    });
  };

  const [showAmpPanel, setShowAmpPanel] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [showGuitarRoll, setShowGuitarRoll] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [draftTitle, setDraftTitle] = useState(song.title);
  const [draftArtist, setDraftArtist] = useState(song.artist);
  const [draftTab, setDraftTab] = useState(song.rawTab);
  const [draftBpm, setDraftBpm] = useState(song.bpm);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);
  const showStatus = (msg: string, durationMs = 3200) => {
    setStatusMsg(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMsg(null);
      statusTimerRef.current = null;
    }, durationMs);
  };

  // Performance recording while playing
  const [isRecPerf, setIsRecPerf] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recStartRef = useRef<number>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backingInputRef = useRef<HTMLInputElement | null>(null);
  const tabScrollRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const playReqRef = useRef<number>(0);

  // Sync song state when song changes
  useEffect(() => {
    playReqRef.current += 1;
    setIsPlaying(false);
    setCurrentColIdx(0);
    setBpm(song.bpm);
    setActiveTuningMidi(song.tuningMidi);
    setActiveTuningLabel(song.tuning);
    stateRef.current.tuningMidi = song.tuningMidi;
    setDraftTitle(song.title);
    setDraftArtist(song.artist);
    setDraftTab(song.rawTab);
    setDraftBpm(song.bpm);
    setBackingOffsetMs(song.backingTrackOffsetMs ?? 0);
    setDualViewMode('both');
    setSoloMuted(false);
    setRhythmMuted(false);
    if (song.id.startsWith('exsong-')) {
      setViewPrefs((prev) => ({
        ...prev,
        tab: true,
        sheet: false,
        piano: false,
        fretboard: true,
      }));
    }
    const saved = progressMap[song.id];
    const maxCol = Math.max(0, playableColumns.length - 1);
    const savedStart = saved?.loopStartCol != null && saved.loopStartCol <= maxCol ? saved.loopStartCol : null;
    const savedEnd = saved?.loopEndCol != null && saved.loopEndCol <= maxCol ? saved.loopEndCol : null;
    setLoopStart(savedStart);
    setLoopEnd(savedEnd);
    setLoopEnabled(savedStart != null && savedEnd != null);
    // Keep user's global guitar tone & amp rig active across all songs and modules!
    guitarEngine.applyRigSettings(ampRig);
    // Load persisted backing track blob from IndexedDB
    let revokedUrl: string | null = null;
    if (song.backingTrackId) {
      getAudioBlob(song.backingTrackId)
        .then((blob) => {
          if (blob) {
            revokedUrl = URL.createObjectURL(blob);
            setBackingUrl(revokedUrl);
          } else {
            setBackingUrl(null);
          }
        })
        .catch(() => setBackingUrl(null));
    } else {
      setBackingUrl(null);
    }

    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song.id]);

  // Keep refs updated for accurate playback loop
  const stateRef = useRef({
    bpm,
    speed,
    metronomeOn,
    rhythmMode,
    selectedDrumGrooveId,
    drumFillOn,
    guitarAudioOn,
    speedTrainerOn,
    transposeSemi,
    loopEnabled,
    loopStart,
    loopEnd,
    synthVolume,
    backingVolume,
    backingOffsetMs,
    metronomeSound,
    stepsPerBeat: effectiveStepsPerBeat,
    isCompacted,
    tuningMidi: activeTuningMidi,
    playableColumns,
    colInMeasureList,
    hasDualGuitars,
    soloPlayableCols,
    rhythmPlayableCols,
    soloMuted,
    rhythmMuted,
    dualViewMode,
    songId: song.id,
    songTitle: song.title,
  });
  useEffect(() => {
    stateRef.current = {
      bpm,
      speed,
      metronomeOn,
      rhythmMode,
      selectedDrumGrooveId,
      drumFillOn,
      guitarAudioOn,
      speedTrainerOn,
      transposeSemi,
      loopEnabled,
      loopStart,
      loopEnd,
      synthVolume,
      backingVolume,
      backingOffsetMs,
      metronomeSound,
      stepsPerBeat: effectiveStepsPerBeat,
      isCompacted,
      tuningMidi: activeTuningMidi,
      playableColumns,
      colInMeasureList,
      hasDualGuitars,
      soloPlayableCols,
      rhythmPlayableCols,
      soloMuted,
      rhythmMuted,
      dualViewMode,
      songId: song.id,
      songTitle: song.title,
    };
  }, [
    bpm,
    speed,
    metronomeOn,
    rhythmMode,
    selectedDrumGrooveId,
    drumFillOn,
    guitarAudioOn,
    speedTrainerOn,
    transposeSemi,
    loopEnabled,
    loopStart,
    loopEnd,
    synthVolume,
    backingVolume,
    backingOffsetMs,
    metronomeSound,
    effectiveStepsPerBeat,
    isCompacted,
    activeTuningMidi,
    playableColumns,
    colInMeasureList,
    hasDualGuitars,
    soloPlayableCols,
    rhythmPlayableCols,
    soloMuted,
    rhythmMuted,
    dualViewMode,
    song.id,
    song.title,
  ]);

  // Keep backing audio rate & volume synced (including global master volume)
  useEffect(() => {
    if (backingAudioRef.current) {
      backingAudioRef.current.playbackRate = Math.max(0.25, Math.min(2.0, speed));
      const globalFactor = globalMuted ? 0 : Math.min(1, Math.max(0, globalVolume / 100));
      backingAudioRef.current.volume = Math.max(0, Math.min(1, (backingVolume / 100) * globalFactor));
    }
  }, [speed, backingVolume, backingUrl, globalVolume, globalMuted]);

  const stopPlayback = () => {
    playReqRef.current += 1;
    setIsPlaying(false);
    setCountInLeft(null);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (backingAudioRef.current) {
      backingAudioRef.current.pause();
    }
    if (sessionStartRef.current !== null) {
      const elapsedMin = Math.max(0.5, (Date.now() - sessionStartRef.current) / 60000);
      if (elapsedMin >= 0.5) {
        onLogPractice(Math.round(elapsedMin * 10) / 10, 'player', Math.round(bpm * speed), song.title);
      }
      sessionStartRef.current = null;
    }
  };

  const triggerColumn = (colIdx: number) => {
    const s = stateRef.current;
    const col = s.playableColumns[colIdx];
    if (!col) return;

    const effectiveBpm = Math.max(25, s.bpm * s.speed);
    const stepMs = (60000 / effectiveBpm) / Math.max(1, s.stepsPerBeat);
    const noteDurSec = Math.max(0.22, (stepMs / 1000) * (s.isCompacted ? 1.05 : 1.9));

    // Visual & audible beat metronome OR synchronized drum groove (resets cleanly on each barline/shape)
    const spb = Math.max(1, s.stepsPerBeat);
    const colInMeasure = s.colInMeasureList[colIdx] ?? colIdx;
    const beatPos = colInMeasure % spb;
    if (beatPos === 0) {
      const beatInBar = Math.floor(colInMeasure / spb) % 4;
      setBeatFlash(beatInBar + 1);
      if (s.metronomeOn && s.rhythmMode === 'click') {
        guitarEngine.playMetronomeClick(beatInBar === 0, false, s.metronomeSound);
      }
    }

    if (s.metronomeOn && s.rhythmMode === 'drums') {
      const groove = DRUM_GROOVES.find((g) => g.id === s.selectedDrumGrooveId) ?? DRUM_GROOVES[0];
      const isFillBar = s.drumFillOn && col.measureIndex % 4 === 3;
      const mat = isFillBar ? groove.fill : groove.pattern;
      const quarterSec = 60 / effectiveBpm;
      const sixteenthSec = quarterSec / 4;
      const startSixteenth = Math.floor(((colInMeasure % (spb * 4)) / spb) * 4 + 1e-6);
      const colSixteenths = 4 / spb;
      const { ctx } = guitarEngine.getOutputBus();

      if (colSixteenths >= 1) {
        const count = Math.round(colSixteenths);
        for (let k = 0; k < count; k++) {
          const st = (startSixteenth + k) % 16;
          const swingOffset =
            groove.swing > 0 && st % 2 === 1 ? sixteenthSec * groove.swing : 0;
          drumEngine.playStep(mat, st, {
            time: ctx.currentTime + k * sixteenthSec + swingOffset,
            volume: 0.72,
            humanize: 0.4,
          });
        }
      } else {
        // Fine grid (e.g. >4 steps/beat): trigger only when crossing a 16th boundary
        const prevSixteenth = Math.floor((((colInMeasure - 1) % (spb * 4)) / spb) * 4 + 1e-6);
        if (colInMeasure === 0 || startSixteenth !== prevSixteenth) {
          drumEngine.playStep(mat, startSixteenth % 16, {
            time: ctx.currentTime,
            volume: 0.72,
            humanize: 0.4,
          });
        }
      }
    }

    // Play realistic guitar notes through global SoundFont / Amp / Distortion Rig
    // Supports simultaneous Dual Guitars (Solo + Harmonia) with independent mute
    if (s.guitarAudioOn && s.synthVolume > 0) {
      const playNotes = (notes: typeof col.notes, gainMult: number, durMult = 1) => {
        if (!notes.length) return;
        const volScale = (s.synthVolume / 100) * gainMult * (notes.length > 2 ? 0.85 : 1.0);
        notes.forEach((n, i) => {
          const openBase = s.tuningMidi[n.string] ?? (n.string === 6 ? 35 : STANDARD_TUNING_MIDI[n.string]);
          const midi = openBase + n.fret + s.transposeSemi;
          const targetMidi =
            n.targetFret !== undefined ? openBase + n.targetFret + s.transposeSemi : undefined;
          guitarEngine.playGuitarNote(midi, {
            durationSec: noteDurSec * durMult,
            technique: n.technique,
            targetMidi,
            startTimeOffset: notes.length > 2 ? i * 0.015 : 0,
            volumeScale: volScale,
          });
        });
      };

      if (s.hasDualGuitars) {
        const soloNotes = s.soloPlayableCols[colIdx]?.notes ?? [];
        const rhythmNotes = s.rhythmPlayableCols[colIdx]?.notes ?? [];
        const playSolo = (s.dualViewMode === 'both' || s.dualViewMode === 'solo') && !s.soloMuted;
        const playRhythm = (s.dualViewMode === 'both' || s.dualViewMode === 'rhythm') && !s.rhythmMuted;
        if (playSolo) playNotes(soloNotes, playRhythm ? 0.92 : 1.0, 1.05);
        if (playRhythm) playNotes(rhythmNotes, playSolo ? 0.62 : 1.0, 0.95);
      } else if (col.notes.length > 0) {
        playNotes(col.notes, 1.0, 1.0);
      }
    }
  };

  const runLoopFrom = (startIdx: number) => {
    let idx = startIdx;
    let expectedNext = performance.now();
    const tick = () => {
      const s = stateRef.current;
      if (s.playableColumns.length === 0) {
        stopPlayback();
        return;
      }

      setCurrentColIdx(idx);
      triggerColumn(idx);

      // Auto-scroll active column into view
      const colEl = tabScrollRef.current?.querySelector(`[data-col-idx="${idx}"]`) as HTMLElement | null;
      if (colEl && tabScrollRef.current) {
        const container = tabScrollRef.current;
        const targetLeft = colEl.offsetLeft - container.clientWidth * 0.35;
        container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }

      const effectiveBpm = Math.max(25, s.bpm * s.speed);
      const stepMs = (60000 / effectiveBpm) / Math.max(1, s.stepsPerBeat);

      const hasLoop =
        s.loopEnabled &&
        s.loopStart !== null &&
        s.loopEnd !== null &&
        s.loopEnd > s.loopStart;

      const nextIdx = hasLoop && idx >= s.loopEnd! ? s.loopStart! : idx + 1;

      if (hasLoop && idx >= s.loopEnd!) {
        // Record completed loop & sync backing track position
        onUpdateProgress(s.songId, (prev) => ({
          ...prev,
          loopsCompleted: prev.loopsCompleted + 1,
          bestSpeed: Math.max(prev.bestSpeed, s.speed),
          bestBpm: Math.max(prev.bestBpm, Math.round(s.bpm * s.speed)),
          masteryPercent: Math.min(100, prev.masteryPercent + (s.speed >= 1 ? 4 : 2)),
          lastPracticedAt: Date.now(),
        }));
        if (s.speedTrainerOn && s.speed < 1.0) {
          loopTrainerCountRef.current += 1;
          if (loopTrainerCountRef.current % 2 === 0) {
            const nextSpeed = Math.min(1.0, Math.round((s.speed + 0.05) * 100) / 100);
            setSpeed(nextSpeed);
          }
        }
        if (backingAudioRef.current && backingUrl) {
          const beatSec = 60 / Math.max(25, s.bpm);
          const loopStartSec = (s.loopStart! / Math.max(1, s.stepsPerBeat)) * beatSec + s.backingOffsetMs / 1000;
          backingAudioRef.current.currentTime = Math.max(0, loopStartSec);
        }
      }

      if (!hasLoop && nextIdx >= s.playableColumns.length) {
        // Loop back to start seamlessly
        idx = 0;
        if (backingAudioRef.current && backingUrl) {
          backingAudioRef.current.currentTime = Math.max(0, s.backingOffsetMs / 1000);
        }
        onUpdateProgress(s.songId, (prev) => ({
          ...prev,
          practiceCount: prev.practiceCount + 1,
          bestSpeed: Math.max(prev.bestSpeed, s.speed),
          bestBpm: Math.max(prev.bestBpm, Math.round(s.bpm * s.speed)),
          masteryPercent: Math.min(100, prev.masteryPercent + (s.speed >= 1 ? 6 : 3)),
          lastPracticedAt: Date.now(),
        }));
      } else {
        idx = nextIdx;
      }

      // Drift-corrected monotonic scheduling using performance.now()
      expectedNext += stepMs;
      const now = performance.now();
      if (now - expectedNext > stepMs * 2) {
        expectedNext = now + stepMs;
      }
      const delay = Math.max(0, expectedNext - now);
      timerRef.current = window.setTimeout(tick, delay);
    };

    tick();
  };

  const togglePlay = async () => {
    if (isPlaying || countInLeft !== null) {
      stopPlayback();
      return;
    }

    if (playableColumns.length === 0) {
      setStatusMsg('Esta tablatura não possui notas válidas para tocar. Edite ou importe outra.');
      setTimeout(() => setStatusMsg(null), 4000);
      return;
    }

    const reqId = ++playReqRef.current;
    const needsMuted = playableColumns.some((col) =>
      col.notes.some((n) => n.technique === 'palm')
    );
    await guitarEngine.prepareRigAndSoundfont(ampRig, { includeMuted: needsMuted });
    if (playReqRef.current !== reqId) return;

    guitarEngine.applyRigSettings(ampRig, true);

    const startFrom =
      loopEnabled && loopStart !== null && loopEnd !== null && loopEnd > loopStart
        ? loopStart
        : currentColIdx >= playableColumns.length
          ? 0
          : currentColIdx;

    sessionStartRef.current = Date.now();
    onUpdateProgress(song.id, (prev) => ({
      ...prev,
      lastPracticedAt: Date.now(),
    }));

    const startBacking = () => {
      if (backingAudioRef.current && backingUrl) {
        const beatSec = 60 / Math.max(25, bpm);
        const startSec = (startFrom / Math.max(1, effectiveStepsPerBeat)) * beatSec + backingOffsetMs / 1000;
        const globalFactor = globalMuted ? 0 : Math.min(1, Math.max(0, globalVolume / 100));
        backingAudioRef.current.currentTime = Math.max(0, startSec);
        backingAudioRef.current.playbackRate = speed;
        backingAudioRef.current.volume = Math.max(0, Math.min(1, (backingVolume / 100) * globalFactor));
        void backingAudioRef.current.play().catch(() => {});
      }
    };

    if (countInOn) {
      let c = 4;
      setCountInLeft(c);
      const beatMs = 60000 / Math.max(25, bpm * speed);
      const stepCount = () => {
        if (c > 0) {
          setCountInLeft(c);
          setBeatFlash(5 - c);
          guitarEngine.playMetronomeClick(c === 4, false, metronomeSound);
          c--;
          timerRef.current = window.setTimeout(stepCount, beatMs);
        } else {
          setCountInLeft(null);
          setIsPlaying(true);
          startBacking();
          runLoopFrom(startFrom);
        }
      };
      stepCount();
    } else {
      setIsPlaying(true);
      startBacking();
      runLoopFrom(startFrom);
    }
  };

  const togglePlayRef = useRef(togglePlay);
  const stopPlaybackRef = useRef(stopPlayback);
  togglePlayRef.current = togglePlay;
  stopPlaybackRef.current = stopPlayback;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayRef.current();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        stopPlaybackRef.current();
        const s = stateRef.current;
        setCurrentColIdx(s.loopEnabled && s.loopStart !== null ? s.loopStart : 0);
      } else if (e.code === 'KeyL') {
        const s = stateRef.current;
        if (s.loopStart !== null && s.loopEnd !== null) {
          e.preventDefault();
          setLoopEnabled((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  // Performance recording (records mic while user plays along)
  const togglePerformanceRecording = async () => {
    if (isRecPerf) {
      mediaRecRef.current?.stop();
      setIsRecPerf(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) recChunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const dur = Math.max(1, (Date.now() - recStartRef.current) / 1000);
        await onSavePerformanceRecording(blob, dur, song.title, Math.round(bpm * speed));
        setStatusMsg('Performance salva no Gravador (pronta para exportar em MP3).');
        setTimeout(() => setStatusMsg(null), 4500);
      };
      mediaRecRef.current = mr;
      recStartRef.current = Date.now();
      mr.start();
      setIsRecPerf(true);
      if (!isPlaying) togglePlay();
    } catch {
      setStatusMsg('Permissão de microfone necessária para gravar sua performance.');
      setTimeout(() => setStatusMsg(null), 4000);
    }
  };

  // Column click handler (seek OR set Opt-In / Opt-Out loop points)
  const handleColClick = (colIdx: number) => {
    if (loopSelectionMode === 'in') {
      setLoopStart(colIdx);
      const nextEnd = loopEnd !== null && loopEnd > colIdx ? loopEnd : Math.min(playableColumns.length - 1, colIdx + 7);
      setLoopEnd(nextEnd);
      setLoopEnabled(true);
      setLoopSelectionMode('none');
      onUpdateProgress(song.id, (prev) => ({
        ...prev,
        loopStartCol: colIdx,
        loopEndCol: nextEnd,
      }));
      return;
    }
    if (loopSelectionMode === 'out') {
      const start = loopStart !== null && loopStart < colIdx ? loopStart : Math.max(0, colIdx - 7);
      setLoopStart(start);
      setLoopEnd(colIdx);
      setLoopEnabled(true);
      setLoopSelectionMode('none');
      onUpdateProgress(song.id, (prev) => ({
        ...prev,
        loopStartCol: start,
        loopEndCol: colIdx,
      }));
      return;
    }
    setCurrentColIdx(colIdx);
    triggerColumn(colIdx);
  };

  const handleSetOptInHere = () => {
    setLoopStart(currentColIdx);
    const nextEnd = loopEnd !== null && loopEnd > currentColIdx ? loopEnd : Math.min(playableColumns.length - 1, currentColIdx + 7);
    setLoopEnd(nextEnd);
    setLoopEnabled(true);
    onUpdateProgress(song.id, (prev) => ({ ...prev, loopStartCol: currentColIdx, loopEndCol: nextEnd }));
  };

  const handleSetOptOutHere = () => {
    const start = loopStart !== null && loopStart < currentColIdx ? loopStart : 0;
    setLoopStart(start);
    setLoopEnd(Math.max(start + 1, currentColIdx));
    setLoopEnabled(true);
    onUpdateProgress(song.id, (prev) => ({ ...prev, loopStartCol: start, loopEndCol: Math.max(start + 1, currentColIdx) }));
  };

  const clearLoop = () => {
    setLoopEnabled(false);
    setLoopStart(null);
    setLoopEnd(null);
    setLoopSelectionMode('none');
    onUpdateProgress(song.id, (prev) => ({ ...prev, loopStartCol: null, loopEndCol: null }));
  };

  // Import Guitar Pro (.gp, .gpx, .gp3, .gp4, .gp5), MIDI (.mid), or TXT/TAB
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await importTabFile(file);
      const newSong: Song = {
        id: `song-${Date.now()}`,
        title: parsed.title || file.name.replace(/\.[^.]+$/, ''),
        artist: parsed.artist || 'Arquivo Importado',
        style: parsed.style || 'Rock',
        difficulty: parsed.difficulty || 'Intermediário',
        bpm: parsed.bpm || 120,
        timeSignature: '4/4',
        tuning: 'E A D G B E',
        tuningMidi: STANDARD_TUNING_MIDI,
        stepsPerBeat: parsed.stepsPerBeat || 2,
        rawTab: parsed.rawTab || '',
        guitarTracks: parsed.guitarTracks,
        source: parsed.source || 'custom',
        recommendedAmp: 'british-classic',
        createdAt: Date.now(),
      };
      onAddSong(newSong);
      onSelectSong(newSong.id);
      setStatusMsg(
        newSong.guitarTracks && newSong.guitarTracks.length >= 2
          ? `Dual Guitars detectadas em "${file.name}" (Solo + Harmonia · ${newSong.bpm} BPM).`
          : `Arquivo "${file.name}" importado com sucesso (${newSong.bpm} BPM).`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Não foi possível ler o arquivo.');
    }
    e.target.value = '';
    setTimeout(() => setStatusMsg(null), 5000);
  };

  // Upload backing track audio & save offline in IndexedDB
  const handleBackingUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobId = `backing-${song.id}-${Date.now()}`;
    try {
      await saveAudioBlob(blobId, file);
      const updated: Song = {
        ...song,
        backingTrackId: blobId,
        backingTrackName: file.name,
        backingTrackOffsetMs: backingOffsetMs,
      };
      onUpdateSong(updated);
      const url = URL.createObjectURL(file);
      setBackingUrl(url);
      setStatusMsg(`Áudio de acompanhamento "${file.name}" salvo offline.`);
    } catch {
      setStatusMsg('Erro ao salvar áudio no armazenamento offline.');
    }
    e.target.value = '';
    setTimeout(() => setStatusMsg(null), 4500);
  };

  const handleSaveTabEdit = () => {
    const updated: Song = {
      ...song,
      title: draftTitle.trim() || song.title,
      artist: draftArtist.trim() || song.artist,
      bpm: Math.max(40, Math.min(260, draftBpm)),
      rawTab: draftTab,
    };
    if (song.source === 'builtin') {
      // Save as custom copy to keep builtin intact
      const copy: Song = {
        ...updated,
        id: `song-${Date.now()}`,
        source: 'custom',
        createdAt: Date.now(),
      };
      onAddSong(copy);
      onSelectSong(copy.id);
    } else {
      onUpdateSong(updated);
    }
    setBpm(updated.bpm);
    setShowEditor(false);
    setStatusMsg('Tablatura salva automaticamente.');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleNewEmptySong = () => {
    setDraftTitle('Minha Nova Tablatura');
    setDraftArtist('Autoral');
    setDraftBpm(120);
    setDraftTab(`e|----------------|----------------|
B|----------------|----------------|
G|----------------|----------------|
D|----2---5---7---|--5---2---------|
A|--2---2---5---7-|--3---2-5-2-----|
E|0---------------|--------3-0-----|`);
    setShowEditor(true);
  };

  const handleExportMidi = () => {
    const blob = exportSongToMidi({
      ...song,
      bpm,
      tuning: activeTuningLabel,
      tuningMidi: activeTuningMidi,
    });
    const safeName = song.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(blob, `${safeName}.mid`);
    showStatus('Arquivo MIDI exportado com timbre Overdriven Guitar.');
  };

  const activeNotes = useMemo(() => {
    if (!hasDualGuitars) return playableColumns[currentColIdx]?.notes ?? [];
    const out: TabColumn['notes'] = [];
    if ((dualViewMode === 'both' || dualViewMode === 'solo') && !soloMuted) {
      out.push(...(soloPlayableCols[currentColIdx]?.notes ?? []));
    }
    if ((dualViewMode === 'both' || dualViewMode === 'rhythm') && !rhythmMuted) {
      out.push(...(rhythmPlayableCols[currentColIdx]?.notes ?? []));
    }
    return out;
  }, [hasDualGuitars, dualViewMode, soloMuted, rhythmMuted, soloPlayableCols, rhythmPlayableCols, playableColumns, currentColIdx]);
  const mastery = songProgress?.masteryPercent ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {backingUrl && (
        <audio ref={backingAudioRef} src={backingUrl} preload="auto" className="hidden" />
      )}

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".gp,.gpx,.gp3,.gp4,.gp5,.mid,.midi,.txt,.tab"
        onChange={handleFileUpload}
        className="hidden"
      />
      <input
        ref={backingInputRef}
        type="file"
        accept="audio/*"
        onChange={handleBackingUpload}
        className="hidden"
      />

      {/* Song Header + Quick Actions */}
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>{song.style}</span>
              <span aria-hidden="true">·</span>
              <span>{song.difficulty}</span>
              <span aria-hidden="true">·</span>
              <label className="inline-flex items-center gap-1.5">
                <span className="sr-only">Afinação da guitarra</span>
                <select
                  value={
                    availableTuningPresets.find((t) => t.midi.join(',') === activeTuningMidi.join(','))?.id ?? 'custom'
                  }
                  onChange={(e) => {
                    const preset = availableTuningPresets.find((t) => t.id === e.target.value);
                    if (!preset) return;
                    const prevMidi = activeTuningMidi;
                    setActiveTuningMidi(preset.midi);
                    setActiveTuningLabel(preset.label);
                    // Update playback ref immediately so Play/click reflects the new tuning with zero delay
                    stateRef.current.tuningMidi = preset.midi;
                    if (song.source !== 'builtin') {
                      onUpdateSong({ ...song, tuning: preset.label, tuningMidi: preset.midi });
                    }

                    const changedIndices: number[] = [];
                    preset.midi.forEach((m, idx) => {
                      if (prevMidi[idx] !== m) changedIndices.push(idx);
                    });

                    const allCols = hasDualGuitars
                      ? [...soloPlayableCols, ...rhythmPlayableCols]
                      : playableColumns;
                    const affectedNotes = changedIndices.length
                      ? allCols.reduce(
                          (acc, col) =>
                            acc + col.notes.filter((n) => changedIndices.includes(n.string)).length,
                          0
                        )
                      : 0;

                    if (changedIndices.length > 0 && affectedNotes === 0) {
                      const changedLabels = changedIndices
                        .map((i) => {
                          const base = prevMidi[i] ?? (i === 6 ? 35 : STANDARD_TUNING_MIDI[i]);
                          return NOTE_NAMES[((base % 12) + 12) % 12] ?? `${i + 1}ª`;
                        })
                        .join(', ');
                      showStatus(
                        `Afinação alterada para ${preset.name} (${preset.label}), mas este exercício não usa a(s) corda(s) alterada(s) (${changedLabels}) — por isso as notas soam iguais. Teste outra afinação que mude as cordas usadas.`,
                        5500
                      );
                    } else if (changedIndices.length > 0) {
                      showStatus(
                        `Afinação alterada para ${preset.name} (${preset.label}) · ${affectedNotes} nota(s) ajustada(s).`,
                        3600
                      );
                    } else {
                      showStatus(`Afinação: ${preset.name} (${preset.label}).`, 2800);
                    }

                    // Play a quick audible preview of the changed open string(s) when paused
                    if (!isPlaying && guitarAudioOn) {
                      const previewIndices =
                        changedIndices.length > 0
                          ? [...changedIndices].sort((a, b) => b - a).slice(0, 4)
                          : [preset.midi.length - 1, preset.midi.length - 2, preset.midi.length - 3].filter(
                              (i) => i >= 0
                            );
                      void guitarEngine.prepareRigAndSoundfont(ampRig).then(() => {
                        guitarEngine.applyRigSettings(ampRig, true);
                        previewIndices.forEach((sIdx, i) => {
                          const midi = preset.midi[sIdx];
                          if (midi !== undefined) {
                            guitarEngine.playGuitarNote(midi, {
                              durationSec: 0.95,
                              startTimeOffset: i * 0.09,
                              volumeScale: 0.78,
                            });
                          }
                        });
                      });
                    }
                  }}
                  aria-label="Selecionar afinação da guitarra"
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-tab text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {availableTuningPresets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} · {t.label}
                    </option>
                  ))}
                  {!availableTuningPresets.some((t) => t.midi.join(',') === activeTuningMidi.join(',')) && (
                    <option value="custom">Personalizada · {activeTuningLabel}</option>
                  )}
                </select>
              </label>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tab">{mastery}% dominado</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] truncate">
              {song.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{song.artist}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLibrary((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Repertório ({songs.length})
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Abrir GP / MIDI
            </button>
            <button
              type="button"
              onClick={() => {
                setShowGuitarRoll((v) => !v);
                setShowEditor(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                showGuitarRoll
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
              }`}
            >
              <Guitar className="h-3.5 w-3.5" />
              Guitar Roll
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEditor((v) => !v);
                setShowGuitarRoll(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Colar / Editar Tab
            </button>
            <button
              type="button"
              onClick={handleExportMidi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar MIDI
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${mastery}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-fg)]">
            {statusMsg}
          </div>
        )}

        {/* Collapsible Song Library with Search, Filters, Favorites & Setlists */}
        {showLibrary && (
          <div className="border-t border-[var(--border-hairline)] pt-4 flex flex-col gap-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Biblioteca de Músicas ({filteredLibrarySongs.length}/{songs.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
                  title="Imprimir ou salvar tablatura em PDF"
                >
                  <Printer className="h-3 w-3" /> PDF
                </button>
                <button
                  type="button"
                  onClick={handleNewEmptySong}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  <Plus className="h-3 w-3" />
                  Nova Tab
                </button>
              </div>
            </div>

            {/* Search + Category chips */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder="Buscar música, compositor ou estilo..."
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'Todas' },
                    { id: 'fav', label: 'Favoritas' },
                    { id: 'classic', label: 'Clássico' },
                    { id: 'blues', label: 'Blues' },
                    { id: 'folk', label: 'Folk/CC' },
                    { id: 'rock', label: 'Rock' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setLibFilter(f.id);
                      setActiveSetlistId(null);
                    }}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                      libFilter === f.id && !activeSetlistId
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Setlists row */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Setlists:</span>
              {setlists.map((sl) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => setActiveSetlistId(activeSetlistId === sl.id ? null : sl.id)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    activeSetlistId === sl.id
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                  }`}
                >
                  {sl.name} ({sl.songIds.length})
                </button>
              ))}
              <div className="inline-flex items-center gap-1">
                <input
                  value={newSetlistName}
                  onChange={(e) => setNewSetlistName(e.target.value)}
                  placeholder="Nova lista..."
                  className="w-28 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={createSetlist}
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  + Lista
                </button>
              </div>
            </div>

            <div className="grid max-h-[340px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLibrarySongs.map((item) => {
                const p = progressMap[item.id];
                const isSelected = item.id === song.id;
                const isFav = favorites.includes(item.id);
                const inActiveSl = activeSetlistId
                  ? setlists.find((x) => x.id === activeSetlistId)?.songIds.includes(item.id)
                  : false;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-2)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      className={`shrink-0 p-1 ${isFav ? 'text-amber-400' : 'text-[var(--text-muted)] hover:text-amber-400'}`}
                      title={isFav ? 'Remover dos favoritos' : 'Favoritar música'}
                    >
                      <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSong(item.id);
                        setShowLibrary(false);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                        {item.artist} · <span className="font-mono-tab">{item.bpm} BPM</span> ·{' '}
                        <span className="font-mono-tab">{p?.masteryPercent ?? 0}%</span>
                      </div>
                    </button>
                    {activeSetlistId && (
                      <button
                        type="button"
                        onClick={() => toggleSongInSetlist(activeSetlistId, item.id)}
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-fg)] hover:bg-[var(--bg-surface-2)]"
                        title={inActiveSl ? 'Remover da setlist' : 'Adicionar à setlist'}
                      >
                        {inActiveSl ? '✓' : '+'}
                      </button>
                    )}
                    {item.source !== 'builtin' && (
                      <button
                        type="button"
                        onClick={() => onDeleteSong(item.id)}
                        className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-red-500"
                        title="Excluir música"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Visual Guitar Roll Editor */}
        {showGuitarRoll && (
          <GuitarRollEditor
            tuningMidi={activeTuningMidi}
            tuningLabel={activeTuningLabel}
            initialBpm={song.bpm}
            onSaveSong={(newSong) => {
              onAddSong(newSong);
              showStatus(`Riff "${newSong.title}" salvo na biblioteca!`);
            }}
            onClose={() => setShowGuitarRoll(false)}
          />
        )}

        {/* Collapsible ASCII Tab Editor */}
        {showEditor && (
          <div className="border-t border-[var(--border-hairline)] pt-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Título</label>
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Artista / Banda</label>
                <input
                  value={draftArtist}
                  onChange={(e) => setDraftArtist(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">BPM Original</label>
                <input
                  type="number"
                  min={40}
                  max={260}
                  value={draftBpm}
                  onChange={(e) => setDraftBpm(Number(e.target.value))}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tab text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>
            <div className="mt-3">
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Cole sua tablatura (suporta h, p, /, \, b, ~, x)
              </label>
              <textarea
                rows={7}
                value={draftTab}
                onChange={(e) => setDraftTab(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono-tab text-xs leading-relaxed text-[var(--text-primary)]"
              />
            </div>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveTabEdit}
                className="rounded-lg px-4 py-2 text-xs font-semibold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                Salvar e Tocar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Transport + Visual Metronome + Loop A-B */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Play Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {countInLeft !== null
                ? `Contando ${countInLeft}...`
                : isPlaying
                  ? 'Pausar'
                  : 'Tocar'}
            </button>
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                setCurrentColIdx(loopEnabled && loopStart !== null ? loopStart : 0);
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
              title="Reiniciar"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={togglePerformanceRecording}
              className={`inline-flex h-11 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isRecPerf
                  ? 'border-red-500 bg-red-500/15 text-red-500'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
              }`}
              title="Gravar minha performance enquanto toco"
            >
              {isRecPerf ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-3.5 w-3.5" />}
              {isRecPerf ? 'Parar Gravação' : 'Gravar Performance'}
            </button>
          </div>

          {/* Visual 4-Beat Indicator + Click / Drum Groove Selector */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5" aria-label="Metrônomo visual">
              {[1, 2, 3, 4].map((beat) => {
                const active = (isPlaying || countInLeft !== null) && beatFlash === beat;
                return (
                  <div
                    key={beat}
                    className={`flex h-8 w-8 items-center justify-center rounded-md border font-mono-tab text-xs font-bold ${
                      active
                        ? 'border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                    style={active ? { backgroundColor: 'var(--accent)' } : undefined}
                  >
                    {beat}
                  </div>
                );
              })}
            </div>
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMetronomeOn(true);
                  setRhythmMode('click');
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  metronomeOn && rhythmMode === 'click'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Click
              </button>
              <button
                type="button"
                onClick={() => {
                  setMetronomeOn(true);
                  setRhythmMode('drums');
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  metronomeOn && rhythmMode === 'drums'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Bateria
              </button>
              <button
                type="button"
                onClick={() => setMetronomeOn(false)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  !metronomeOn
                    ? 'bg-[var(--bg-surface-2)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Mudo
              </button>
            </div>
            {metronomeOn && rhythmMode === 'drums' && (
              <>
                <select
                  value={selectedDrumGrooveId}
                  onChange={(e) => setSelectedDrumGrooveId(e.target.value)}
                  aria-label="Escolher levada de bateria"
                  className="max-w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  {DRUM_GROOVES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.genre})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setDrumFillOn((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    drumFillOn
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                  }`}
                  title="Executa uma virada automática no final de cada 4 compassos"
                >
                  Viradas {drumFillOn ? 'ON' : 'OFF'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setGuitarAudioOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                guitarAudioOn
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
              title="Ativar ou silenciar o som da guitarra que acompanha a tablatura"
            >
              {guitarAudioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              Guitarra {guitarAudioOn ? 'Ligada' : 'Muda'}
            </button>
            <button
              type="button"
              onClick={() => setCountInOn((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                countInOn
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
            >
              Contagem 1-4
            </button>
          </div>
        </div>

        {/* Second Row: Speed, BPM, Loop Opt-in / Opt-out */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
          {/* Speed Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Velocidade</span>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-canvas)] p-1">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`rounded-md px-2 py-1 font-mono-tab text-[11px] font-semibold transition-colors ${
                    speed === sp
                      ? 'text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={speed === sp ? { backgroundColor: 'var(--accent)' } : undefined}
                >
                  {sp}x
                </button>
              ))}
            </div>
            <div className="ml-2 flex items-center gap-2">
              <span className="font-mono-tab text-xs font-semibold text-[var(--text-primary)]">
                {Math.round(bpm * speed)} BPM
              </span>
              <input
                type="range"
                min={40}
                max={220}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="studio-slider w-24"
                aria-label="BPM Base"
              />
            </div>
          </div>

          {/* Loop A-B (Opt In / Opt Out) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSetOptInHere}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
              title="Definir início do loop na coluna atual"
            >
              Opt In (A): <span className="font-mono-tab">{loopStart !== null ? loopStart + 1 : '-'}</span>
            </button>
            <button
              type="button"
              onClick={handleSetOptOutHere}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
              title="Definir fim do loop na coluna atual"
            >
              Opt Out (B): <span className="font-mono-tab">{loopEnd !== null ? loopEnd + 1 : '-'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLoopSelectionMode(loopSelectionMode === 'in' ? 'none' : 'in')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                loopSelectionMode === 'in'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
              }`}
            >
              {loopSelectionMode === 'in' ? 'Clique Início...' : 'Marcar A'}
            </button>
            <button
              type="button"
              onClick={() => setLoopSelectionMode(loopSelectionMode === 'out' ? 'none' : 'out')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                loopSelectionMode === 'out'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
              }`}
            >
              {loopSelectionMode === 'out' ? 'Clique Fim...' : 'Marcar B'}
            </button>
            <button
              type="button"
              onClick={() => setLoopEnabled((v) => !v)}
              disabled={loopStart === null || loopEnd === null}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40 whitespace-nowrap shrink-0 ${
                loopEnabled
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
              Loop {loopEnabled ? 'Ativo' : 'Off'}
            </button>
            {(loopStart !== null || loopEnd !== null) && (
              <button
                type="button"
                onClick={clearLoop}
                className="rounded-lg px-2 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Limpar
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                loopTrainerCountRef.current = 0;
                setSpeedTrainerOn((v) => !v);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                speedTrainerOn
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
              }`}
              title="Aumenta +5% de velocidade a cada 2 voltas no Loop A–B até 1.0x"
            >
              Speed Trainer {speedTrainerOn ? 'ON' : 'OFF'}
            </button>
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-xs">
              <span className="text-[var(--text-muted)]">Capo/Tom:</span>
              <button
                type="button"
                onClick={() => setTransposeSemi((v) => Math.max(-6, v - 1))}
                className="px-1 font-bold text-[var(--text-primary)] hover:text-[var(--accent-fg)]"
              >
                −
              </button>
              <span className="min-w-[2.2rem] text-center font-mono-tab font-semibold text-[var(--text-primary)]">
                {transposeSemi > 0 ? `+${transposeSemi}` : transposeSemi}
              </span>
              <button
                type="button"
                onClick={() => setTransposeSemi((v) => Math.min(6, v + 1))}
                className="px-1 font-bold text-[var(--text-primary)] hover:text-[var(--accent-fg)]"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0 no-print"
              title="Imprimir tablatura ou salvar em PDF"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-hairline)]/60 pt-2.5 text-[11px] text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">Atalhos:</span>
          <span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">Espaço</kbd> Tocar/Pausar
          </span>
          <span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">R</kbd> Reiniciar
          </span>
          <span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">L</kbd> Loop A–B
          </span>
          <span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">M</kbd> Mudo Geral
          </span>
          <span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">[</kbd>{' '}
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] text-[var(--text-primary)]">]</kbd> Volume ±5%
          </span>
        </div>
      </div>

      {/* Synchronized Visualization Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Eye className="h-4 w-4 text-[var(--accent-fg)]" />
          <span>Visualização de Prática</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'tab', label: 'Tablatura', icon: LayoutList },
              { key: 'sheet', label: 'Partitura', icon: Music },
              { key: 'piano', label: 'Piano Lateral', icon: Piano },
              { key: 'fretboard', label: 'Braço da Guitarra', icon: Guitar },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = viewPrefs[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleView(key)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[var(--accent)] text-[var(--accent-text)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50'
                }`}
                style={active ? { backgroundColor: 'var(--accent)' } : undefined}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              setViewPrefs((prev) => ({
                ...prev,
                tab: true,
                sheet: true,
                piano: true,
                fretboard: true,
              }))
            }
            className="inline-flex h-8 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            Mostrar todos
          </button>
        </div>
      </div>

      {/* Real-Time Interactive Tablature Timeline + Dual Guitars + Fretting Hand Guide */}
      {viewPrefs.tab && (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <div className="min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {activeTuningMidi.length >= 7
                    ? 'Tablatura 7 Cordas (B–E–A–D–G–B–e) · Clique para saltar'
                    : 'Tablatura em Tempo Real · Clique em qualquer coluna para pular ou marcar Loop A-B'}
                </span>
                {hasDualGuitars && (
                  <span
                    className="rounded-md px-2 py-0.5 text-[10.5px] font-semibold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                  >
                    Dual Guitars · Solo + Harmonia
                  </span>
                )}
              </div>
              <span className="font-mono-tab">
                Posição {playableColumns.length > 0 ? currentColIdx + 1 : 0}/{playableColumns.length}
                {songProgress?.loopsCompleted ? ` · ${songProgress.loopsCompleted} loops` : ''}
              </span>
            </div>

            {/* Dual Guitars Track Switcher & Mute Controls */}
            {hasDualGuitars && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
                <div className="flex flex-wrap items-center gap-1">
                  {([
                    { id: 'both', label: 'Ambas (Dual)' },
                    { id: 'solo', label: `Solo: ${soloTrack?.name ?? 'Guitarra 1'}` },
                    { id: 'rhythm', label: `Harmonia: ${rhythmTrack?.name ?? 'Guitarra 2'}` },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDualViewMode(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        dualViewMode === opt.id
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={dualViewMode === opt.id ? { backgroundColor: 'var(--accent)' } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSoloMuted((v) => !v)}
                    className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap ${
                      !soloMuted
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)] line-through'
                    }`}
                  >
                    Solo {soloMuted ? 'Mudo' : 'On'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRhythmMuted((v) => !v)}
                    className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap ${
                      !rhythmMuted
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)] line-through'
                    }`}
                  >
                    Harmonia {rhythmMuted ? 'Muda' : 'On'}
                  </button>
                </div>
              </div>
            )}

            <div
              ref={tabScrollRef}
              className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-4"
            >
              {(hasDualGuitars && dualViewMode === 'both'
                ? [
                    { key: 'solo', label: `SOLO · ${soloTrack?.name ?? 'Guitarra 1'}`, cols: soloPlayableCols, muted: soloMuted },
                    { key: 'rhythm', label: `HARMONIA · ${rhythmTrack?.name ?? 'Guitarra 2'}`, cols: rhythmPlayableCols, muted: rhythmMuted },
                  ]
                : [{ key: 'single', label: null, cols: playableColumns, muted: false }]
              ).map((lane, laneIdx) => (
                <div key={lane.key} className={laneIdx > 0 ? 'mt-5 border-t border-dashed border-[var(--border-hairline)] pt-4' : ''}>
                  {lane.label && (
                    <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold tracking-wide text-[var(--accent-fg)]">
                      <span>{lane.label}</span>
                      {lane.muted && <span className="text-[var(--text-muted)]">(Silenciada)</span>}
                    </div>
                  )}
                  <div className="inline-flex min-w-full items-stretch">
                    {/* Fixed string names (6 or 7 strings dynamically) */}
                    <div className="sticky left-0 z-20 flex flex-col justify-between bg-[var(--bg-canvas)] pr-2 font-mono-tab text-xs font-bold text-[var(--text-secondary)] border-r border-[var(--border-hairline)]">
                      {(activeTuningMidi.length >= 7
                        ? ['e', 'B', 'G', 'D', 'A', 'E', 'B']
                        : STRING_LABELS
                      ).map((fallback, idx) => {
                        const midi = activeTuningMidi[idx] ?? (idx === 6 ? 35 : STANDARD_TUNING_MIDI[idx]);
                        const rawName = NOTE_NAMES[((midi % 12) + 12) % 12] ?? fallback;
                        const label = idx === 0 ? rawName.toLowerCase() : rawName;
                        const isLowB = idx === 6;
                        return (
                          <div
                            key={idx}
                            className={`flex h-7 items-center justify-center w-7 ${
                              isLowB ? 'text-[var(--accent-fg)]' : ''
                            }`}
                          >
                            {label}
                          </div>
                        );
                      })}
                    </div>

                    {/* Columns */}
                    <div className="flex items-stretch pl-1">
                      {lane.cols.map((col, idx) => {
                        const isCurrent = idx === currentColIdx;
                        const inLoop =
                          loopStart !== null &&
                          loopEnd !== null &&
                          idx >= loopStart &&
                          idx <= loopEnd;
                        const isBarBoundary = idx > 0 && col.measureIndex !== lane.cols[idx - 1].measureIndex;
                        const isLoopEdge = laneIdx === 0 && (idx === loopStart || idx === loopEnd);

                        return (
                          <button
                            key={idx}
                            type="button"
                            data-col-idx={laneIdx === 0 ? idx : undefined}
                            onClick={() => handleColClick(idx)}
                            className={`group relative flex w-9 shrink-0 flex-col justify-between py-0.5 ${
                              isBarBoundary ? 'border-l-2 border-l-[var(--text-muted)]/40 pl-0.5' : ''
                            } ${
                              isCurrent
                                ? 'bg-[var(--accent-soft)]'
                                : inLoop
                                  ? 'bg-[var(--accent-soft)]/45 hover:bg-[var(--accent-soft)]/70'
                                  : 'hover:bg-[var(--bg-surface-2)]/70'
                            } ${lane.muted ? 'opacity-45' : ''}`}
                          >
                            {isLoopEdge && (
                              <span
                                className="absolute -top-3.5 left-1/2 -translate-x-1/2 font-mono-tab text-[9px] font-bold"
                                style={{ color: 'var(--accent-fg)' }}
                              >
                                {idx === loopStart ? 'A' : 'B'}
                              </span>
                            )}
                            {(activeTuningMidi.length >= 7
                              ? ['e', 'B', 'G', 'D', 'A', 'E', 'B']
                              : STRING_LABELS
                            ).map((_, sIdx) => {
                              const note = col.notes.find((n) => n.string === sIdx);
                              const isLowB = sIdx === 6;
                              return (
                                <div
                                  key={sIdx}
                                  className="relative flex h-7 w-full items-center justify-center"
                                >
                                  {/* String line */}
                                  <div
                                    className={`pointer-events-none absolute left-0 right-0 ${
                                      isLowB
                                        ? 'h-[1.5px] bg-[var(--accent)]/40'
                                        : 'h-[1px] bg-[var(--border-hairline)]'
                                    }`}
                                  />
                                  {note && (
                                    <span
                                      className={`relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded px-1 font-mono-tab text-xs font-bold ${
                                        isCurrent
                                          ? 'text-[var(--accent-text)]'
                                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                      }`}
                                      style={isCurrent ? { backgroundColor: 'var(--accent)' } : undefined}
                                    >
                                      {note.technique === 'mute'
                                        ? 'x'
                                        : note.technique === 'bend'
                                          ? `${note.fret}b`
                                          : note.technique === 'hammer'
                                            ? `h${note.fret}`
                                            : note.technique === 'pull'
                                              ? `p${note.fret}`
                                              : note.technique === 'slide'
                                                ? `${note.fret}/`
                                                : note.fret}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <FrettingHandGuide
            columns={playableColumns}
            currentColIdx={currentColIdx}
            songId={song.id}
            tuningMidi={activeTuningMidi}
          />
        </div>
      )}

      {/* Real-Time Sheet Music (Standard Treble Clef 8vb Notation) */}
      {viewPrefs.sheet && (
        <SheetMusicView
          columns={playableColumns}
          tuningMidi={activeTuningMidi}
          currentColIdx={currentColIdx}
          loopStart={loopStart}
          loopEnd={loopEnd}
          onColClick={handleColClick}
          loopsCompleted={songProgress?.loopsCompleted}
          sevenString={activeTuningMidi.length >= 7}
        />
      )}

      {/* Real-Time Sideways Piano Roll */}
      {viewPrefs.piano && (
        <PianoRollView
          columns={playableColumns}
          tuningMidi={activeTuningMidi}
          currentColIdx={currentColIdx}
          loopStart={loopStart}
          loopEnd={loopEnd}
          onColClick={handleColClick}
          loopsCompleted={songProgress?.loopsCompleted}
          onPianoKeyClick={(midi) => {
            void guitarEngine.prepareRigAndSoundfont(ampRig).then(() => {
              guitarEngine.applyRigSettings(ampRig, true);
              guitarEngine.playGuitarNote(midi, { durationSec: 1.3 });
            });
          }}
        />
      )}

      {/* Real-Time Interactive Fretboard */}
      {viewPrefs.fretboard && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Braço da Guitarra em Tempo Real
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewPrefs((prev) => ({ ...prev, allNotes: !prev.allNotes }))}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  viewPrefs.allNotes
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {viewPrefs.allNotes ? 'Ocultar nomes das notas' : 'Mostrar todas as notas'}
              </button>
              <span className="text-xs text-[var(--text-secondary)]">
                Clique nas casas para ouvir a nota através do amplificador atual
              </span>
            </div>
          </div>
          <FretboardView
            activeNotes={activeNotes}
            tuningMidi={activeTuningMidi}
            showAllNotes={viewPrefs.allNotes}
            onNoteClick={(_, __, midi) => {
              void guitarEngine.prepareRigAndSoundfont(ampRig).then(() => {
                guitarEngine.applyRigSettings(ampRig, true);
                guitarEngine.playGuitarNote(midi, { durationSec: 1.5 });
              });
            }}
          />
        </div>
      )}

      {/* Audio Sync (Backing Track) + Amp Rig Toggle */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 text-[var(--accent-fg)]" />
            <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Sincronização de Áudio (Backing Track)
            </span>
            {song.backingTrackName && (
              <span className="text-xs text-[var(--text-secondary)]">· {song.backingTrackName}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => backingInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              {backingUrl ? 'Trocar Áudio' : 'Subir MP3 / WAV'}
            </button>
            <button
              type="button"
              onClick={() => setShowAmpPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                showAmpPanel
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Amp & Distorções
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                <Volume2 className="h-3.5 w-3.5" /> Guitarra MIDI / Sintetizada
              </span>
              <span className="font-mono-tab text-[var(--text-primary)]">{synthVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={synthVolume}
              onChange={(e) => setSynthVolume(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Volume Backing Track</span>
              <span className="font-mono-tab text-[var(--text-primary)]">{backingVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={backingVolume}
              onChange={(e) => setBackingVolume(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Offset de Sincronia</span>
              <span className="font-mono-tab text-[var(--text-primary)]">
                {backingOffsetMs >= 0 ? `+${backingOffsetMs}` : backingOffsetMs} ms
              </span>
            </div>
            <input
              type="range"
              min={-2000}
              max={2000}
              step={25}
              value={backingOffsetMs}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBackingOffsetMs(v);
                onUpdateSong({ ...song, backingTrackOffsetMs: v });
              }}
              className="studio-slider"
            />
          </div>
        </div>
      </div>

      {/* Realistic Amp, Distortion & FX Rack */}
      {showAmpPanel && (
        <AmpRigPanel
          rig={ampRig}
          onChange={onChangeAmpRig}
          compact
          useRealSoundfonts={useRealSoundfonts}
          onToggleSoundfonts={onToggleSoundfonts}
          sevenString={sevenString}
          onToggleSevenString={onToggleSevenString}
        />
      )}
    </div>
  );
};
