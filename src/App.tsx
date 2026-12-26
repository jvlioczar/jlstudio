import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Ear,
  FlipHorizontal2,
  GitBranch,
  GraduationCap,
  Guitar,
  Headphones,
  Info,
  Menu,
  Mic,
  Moon,
  Music,
  Palette,
  Search,
  SlidersHorizontal,
  Sun,
  Users,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AccentTheme,
  AmpRigSettings,
  ExerciseItem,
  LearningStep,
  PracticeSession,
  RecordingMeta,
  Song,
  SongProgress,
  StudioSettings,
  StudioTab,
} from './types/studio';
import { BUILTIN_SONGS, CHORD_DICTIONARY } from './data/guitarLibrary';
import { PUBLIC_DOMAIN_SONGS } from './data/publicDomainSongs';
import { EXTENDED_CHORDS } from './data/theoryAndStudy';
import { GUITAR_STYLES } from './data/guitarShowcase';
import { CommandPalette } from './components/CommandPalette';
import {
  deleteAudioBlob,
  saveAudioBlob,
  studioStorage,
} from './lib/storage';
import { AMP_PRESETS, guitarEngine } from './lib/guitarAudioEngine';
import { SEVEN_STRING_TUNING_MIDI, STANDARD_TUNING_MIDI } from './lib/tabParser';
import { StudioPrefsProvider } from './context/StudioPrefsContext';
import { GuitaristProfile } from './data/guitaristLogics';
import { RigStudioView } from './components/RigStudioView';
import { TabPlayerView } from './components/TabPlayerView';
import { ExercisesView } from './components/ExercisesView';
import { HarmonyView } from './components/HarmonyView';
import { EarTrainerView } from './components/EarTrainerView';
import { GuitarsView } from './components/GuitarsView';
import { GuitaristLogicsView } from './components/GuitaristLogicsView';
import { GenreLogicsView } from './components/GenreLogicsView';
import { AboutView } from './components/AboutView';
import { ToolsView } from './components/ToolsView';
import { RecorderView } from './components/RecorderView';
import { StatsView } from './components/StatsView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { APP_TOUR_STEPS, AppTourOverlay } from './components/AppTourOverlay';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

import studioHeroImg from './assets/images/studio_hero_guitar_1798202080709.jpg';

const STUDIO_HERO_IMG = studioHeroImg;
const GUITAR_STYLE_KEY = 'lrs_selected_guitar_style_v1';
const WELCOME_SEEN_KEY = 'lrs_welcome_seen_v1';

const ACCENT_THEMES: Array<{ id: AccentTheme; label: string; swatch: string }> = [
  { id: 'aurora', label: 'Azul Marinho / Aurora', swatch: '#2563eb' },
  { id: 'amber', label: 'Âmbar Valvulado', swatch: '#f59e0b' },
  { id: 'crimson', label: 'Vermelho Marshall', swatch: '#ef4444' },
  { id: 'cobalt', label: 'Azul Strat', swatch: '#3b82f6' },
  { id: 'emerald', label: 'Verde Overdrive', swatch: '#10b981' },
  { id: 'gold', label: 'Dourado Les Paul', swatch: '#eab308' },
];

interface NavGroup {
  label: string;
  items: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Estúdio',
    items: [
      { id: 'rig', label: 'Timbre & Amp', icon: SlidersHorizontal },
      { id: 'player', label: 'Tab Player', icon: Music },
      { id: 'recorder', label: 'Gravador MP3', icon: Mic },
    ],
  },
  {
    label: 'Estudar',
    items: [
      { id: 'stats', label: 'Aprender Sozinho', icon: GraduationCap },
      { id: 'exercises', label: 'Exercícios', icon: BookOpen },
      { id: 'harmony', label: 'Acordes & Escalas', icon: Headphones },
      { id: 'ear', label: 'Ouvido Musical', icon: Ear },
      { id: 'guitars', label: 'Guitarras', icon: Guitar },
      { id: 'guitarists', label: 'Guitarristas', icon: Users },
      { id: 'genres', label: 'Gêneros', icon: GitBranch },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { id: 'tools', label: 'Metrônomo & Afinador', icon: Activity },
      { id: 'about', label: 'Sobre', icon: Info },
    ],
  },
];

const TAB_TITLES: Record<StudioTab, { group: string; title: string }> = {
  rig: { group: 'Estúdio', title: 'Timbre & Amplificadores' },
  player: { group: 'Estúdio', title: 'Player de Tablatura' },
  recorder: { group: 'Estúdio', title: 'Gravador & Exportador MP3' },
  exercises: { group: 'Estudar', title: 'Biblioteca de Exercícios' },
  harmony: { group: 'Estudar', title: 'Acordes, Escalas & Harmonia' },
  ear: { group: 'Estudar', title: 'Treinador de Ouvido' },
  guitars: { group: 'Estudar', title: 'Guitarras' },
  guitarists: { group: 'Estudar', title: 'Guitarristas' },
  genres: { group: 'Estudar', title: 'Gêneros' },
  tools: { group: 'Ferramentas', title: 'Metrônomo & Afinador' },
  stats: { group: 'Estudar', title: 'Aprender Sozinho & Avanço' },
  about: { group: 'Ferramentas', title: 'Sobre o Estúdio' },
};

function createEmptyProgress(songId: string): SongProgress {
  return {
    songId,
    masteryPercent: 0,
    bestSpeed: 0,
    bestBpm: 0,
    practiceCount: 0,
    totalMinutes: 0,
    loopsCompleted: 0,
    lastPracticedAt: Date.now(),
    loopStartCol: null,
    loopEndCol: null,
  };
}

/**
 * Convert a guitarist's sampleLick (MIDI + time offsets) into clean 6-string ASCII tablature
 * so any guitarist's signature lick can be slowed down, looped A-B, and studied on all 4 views.
 */
function convertLickToAsciiTab(profile: GuitaristProfile): string {
  const notes = profile.sampleLick.notes;
  if (!notes.length) {
    return `e|--------|\nB|--------|\nG|--------|\nD|--------|\nA|--------|\nE|--------|`;
  }

  // Pick a comfortable grid step (~eighth/sixteenth feel)
  const sortedOffsets = Array.from(new Set(notes.map((n) => Math.round(n.offsetSec * 1000) / 1000))).sort(
    (a, b) => a - b
  );
  let stepSec = 0.16;
  if (sortedOffsets.length > 1) {
    const diffs: number[] = [];
    for (let i = 1; i < sortedOffsets.length; i++) {
      const d = sortedOffsets[i] - sortedOffsets[i - 1];
      if (d >= 0.05) diffs.push(d);
    }
    if (diffs.length > 0) {
      diffs.sort((a, b) => a - b);
      stepSec = Math.max(0.08, Math.min(0.32, diffs[0]));
    }
  }

  const maxOffset = Math.max(...notes.map((n) => n.offsetSec));
  const totalSlots = Math.min(112, Math.max(8, Math.round(maxOffset / stepSec) + 2));

  // Build 6 strings (0 = high e, 5 = low E)
  const grid: string[][] = Array.from({ length: 6 }, () => Array.from({ length: totalSlots }, () => '---'));
  let lastFret = 7;

  notes.forEach((n) => {
    const slot = Math.max(0, Math.min(totalSlots - 1, Math.round(n.offsetSec / stepSec)));
    // Choose string & fret minimizing position jump while staying in playable 0..22 fret range
    let bestStr = 2;
    let bestFret = 5;
    let bestScore = Infinity;

    for (let s = 0; s < 6; s++) {
      const fret = n.midi - STANDARD_TUNING_MIDI[s];
      if (fret < 0 || fret > 22) continue;
      // Slight preference for mid strings (G/B/D) for expressive lead lines
      const stringPref = s === 1 || s === 2 ? -1.5 : s === 0 || s === 3 ? 0 : 2.2;
      const score = Math.abs(fret - lastFret) + stringPref;
      if (score < bestScore) {
        bestScore = score;
        bestStr = s;
        bestFret = fret;
      }
    }
    lastFret = bestFret;

    let token = String(bestFret);
    if (n.technique === 'mute') token = 'x';
    else if (n.technique === 'bend') token = `${bestFret}b`;
    else if (n.technique === 'hammer') token = `h${bestFret}`;
    else if (n.technique === 'pull') token = `p${bestFret}`;
    else if (n.technique === 'slide') token = `${bestFret}/`;

    grid[bestStr][slot] = token.padEnd(3, '-');
  });

  const labels = ['e', 'B', 'G', 'D', 'A', 'E'];
  return labels
    .map((lbl, sIdx) => {
      const chunks: string[] = [];
      for (let i = 0; i < totalSlots; i++) {
        if (i > 0 && i % 8 === 0) chunks.push('|');
        chunks.push(grid[sIdx][i]);
      }
      return `${lbl}|${chunks.join('')}|`;
    })
    .join('\n');
}

export default function App() {
  const [settings, setSettings] = useState<StudioSettings>(() => studioStorage.loadSettings());
  const [activeTab, setActiveTab] = useState<StudioTab>('rig');
  const [selectedGuitarId, setSelectedGuitarId] = useState<string>(() => {
    try {
      return localStorage.getItem(GUITAR_STYLE_KEY) || 'lespaul';
    } catch {
      return 'lespaul';
    }
  });
  const [customSongs, setCustomSongs] = useState<Song[]>(() => studioStorage.loadCustomSongs());
  const [activeSongId, setActiveSongId] = useState<string>(BUILTIN_SONGS[0].id);
  const [progressMap, setProgressMap] = useState<Record<string, SongProgress>>(() =>
    studioStorage.loadSongProgress()
  );
  const [completedExercises, setCompletedExercises] = useState<string[]>(() =>
    studioStorage.loadCompletedExercises()
  );
  const [completedLearning, setCompletedLearning] = useState<string[]>(() =>
    studioStorage.loadCompletedLearning()
  );
  const [sessions, setSessions] = useState<PracticeSession[]>(() => studioStorage.loadSessions());
  const [recordings, setRecordings] = useState<RecordingMeta[]>(() =>
    studioStorage.loadRecordingsMeta()
  );
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WELCOME_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  const allSongs = useMemo(
    () => [...BUILTIN_SONGS, ...PUBLIC_DOMAIN_SONGS, ...customSongs],
    [customSongs]
  );
  const allSearchChords = useMemo(
    () => [...CHORD_DICTIONARY, ...EXTENDED_CHORDS],
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Apply Dark/Light theme & customizable accent theme to <html>
  useEffect(() => {
    const html = document.documentElement;
    if (settings.darkMode) html.classList.add('dark');
    else html.classList.remove('dark');
    html.setAttribute('data-accent', settings.accent);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', settings.darkMode ? '#050507' : '#f5f5f7');
    studioStorage.saveSettings(settings);
    guitarEngine.applyRigSettings(settings.ampRig);
    guitarEngine.setGlobalVolume(settings.globalVolume, settings.globalMuted);
    guitarEngine.setUseRealSoundfonts(settings.useRealSoundfonts);
    guitarEngine.setSevenString(settings.sevenString);
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(GUITAR_STYLE_KEY, selectedGuitarId);
    } catch {
      // ignore
    }
  }, [selectedGuitarId]);

  useEffect(() => studioStorage.saveCustomSongs(customSongs), [customSongs]);
  useEffect(() => studioStorage.saveSongProgress(progressMap), [progressMap]);
  useEffect(() => studioStorage.saveCompletedExercises(completedExercises), [completedExercises]);
  useEffect(() => studioStorage.saveCompletedLearning(completedLearning), [completedLearning]);
  useEffect(() => studioStorage.saveSessions(sessions), [sessions]);
  useEffect(() => studioStorage.saveRecordingsMeta(recordings), [recordings]);

  const activeGuitar =
    GUITAR_STYLES.find((g) => g.id === selectedGuitarId) ?? GUITAR_STYLES[1];
  const activeAmp =
    AMP_PRESETS.find((p) => p.id === settings.ampRig.ampModel) ?? AMP_PRESETS[2];

  const handleQuickAudition = async () => {
    guitarEngine.setGlobalVolume(settings.globalVolume, settings.globalMuted);
    await guitarEngine.prepareRigAndSoundfont(settings.ampRig);
    guitarEngine.applyRigSettings(settings.ampRig, true);
    guitarEngine.playChord([40, 47, 52, 56], true, 1.4, 0.88);
  };

  const handleGlobalVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(150, Math.round(nextVol)));
    const nextMuted = clamped === 0 ? true : false;
    guitarEngine.setGlobalVolume(clamped, nextMuted);
    setSettings((s) => ({ ...s, globalVolume: clamped, globalMuted: nextMuted }));
  };

  const handleToggleGlobalMute = () => {
    setSettings((s) => {
      const nextMuted = !s.globalMuted;
      const nextVol = !nextMuted && s.globalVolume === 0 ? 100 : s.globalVolume;
      guitarEngine.setGlobalVolume(nextVol, nextMuted);
      return { ...s, globalVolume: nextVol, globalMuted: nextMuted };
    });
  };

  const handleToggleLeftHanded = () => {
    setSettings((s) => ({ ...s, leftHanded: !s.leftHanded }));
  };

  const handleToggleSevenString = (enabled: boolean) => {
    guitarEngine.setSevenString(enabled);
    if (enabled) {
      setSelectedGuitarId('seven-string');
      setSettings((s) => {
        const nextRig: AmpRigSettings = {
          ...s.ampRig,
          ampModel: 'high-gain-modern',
          pickup: 'humbucker',
          cab: '4x12-closed',
          gain: 64,
          drivePedal: true,
          driveAmount: 34,
          bass: 52,
          mid: 56,
          treble: 64,
          presence: 58,
          chorusOn: false,
          delayOn: false,
          reverbMix: 14,
        };
        guitarEngine.applyRigSettings(nextRig, true);
        void guitarEngine.prepareRigAndSoundfont(nextRig);
        return { ...s, sevenString: true, ampRig: nextRig };
      });
      return;
    }
    setSettings((s) => ({ ...s, sevenString: false }));
  };

  const handleToggleSoundfonts = (real: boolean) => {
    guitarEngine.setUseRealSoundfonts(real);
    if (real) void guitarEngine.loadActiveSoundfont();
    setSettings((s) => ({ ...s, useRealSoundfonts: real }));
  };

  // Global keyboard shortcuts: M (mute), [ (vol -5%), ] (vol +5%)
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'KeyM') {
        e.preventDefault();
        setSettings((s) => {
          const nextMuted = !s.globalMuted;
          const nextVol = !nextMuted && s.globalVolume === 0 ? 100 : s.globalVolume;
          guitarEngine.setGlobalVolume(nextVol, nextMuted);
          return { ...s, globalVolume: nextVol, globalMuted: nextMuted };
        });
      } else if (e.code === 'BracketLeft') {
        e.preventDefault();
        setSettings((s) => {
          const nextVol = Math.max(0, s.globalVolume - 5);
          const nextMuted = nextVol === 0;
          guitarEngine.setGlobalVolume(nextVol, nextMuted);
          return { ...s, globalVolume: nextVol, globalMuted: nextMuted };
        });
      } else if (e.code === 'BracketRight') {
        e.preventDefault();
        setSettings((s) => {
          const nextVol = Math.min(150, s.globalVolume + 5);
          guitarEngine.setGlobalVolume(nextVol, false);
          return { ...s, globalVolume: nextVol, globalMuted: false };
        });
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const handleApplyGuitarStyle = (id: string, patch: Partial<AmpRigSettings>) => {
    setSelectedGuitarId(id);
    setSettings((prev) => {
      const nextRig = { ...prev.ampRig, ...patch };
      const nextSeven = id === 'seven-string';
      guitarEngine.applyRigSettings(nextRig, true);
      guitarEngine.setSevenString(nextSeven);
      void guitarEngine.prepareRigAndSoundfont(nextRig);
      return { ...prev, ampRig: nextRig, sevenString: nextSeven };
    });
  };

  const handleApplyRigPatch = (patch: Partial<AmpRigSettings>) => {
    setSettings((prev) => {
      const nextRig = { ...prev.ampRig, ...patch };
      guitarEngine.applyRigSettings(nextRig, true);
      void guitarEngine.prepareRigAndSoundfont(nextRig);
      return { ...prev, ampRig: nextRig };
    });
  };

  const handleLogPractice = (
    minutes: number,
    category: PracticeSession['category'],
    bpm?: number,
    songTitle?: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setSessions((prev) => [
      ...prev.slice(-200),
      {
        id: `sess-${Date.now()}`,
        date: today,
        minutes,
        category,
        bpm,
        songTitle,
      },
    ]);
  };

  const handleUpdateProgress = (songId: string, updater: (prev: SongProgress) => SongProgress) => {
    setProgressMap((prev) => {
      const current = prev[songId] ?? createEmptyProgress(songId);
      return { ...prev, [songId]: updater(current) };
    });
  };

  const handleAddSong = (song: Song) => {
    setCustomSongs((prev) => [song, ...prev]);
  };

  const handleUpdateSong = (updated: Song) => {
    setCustomSongs((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      if (exists) return prev.map((s) => (s.id === updated.id ? updated : s));
      return [updated, ...prev];
    });
  };

  const handleDeleteSong = (songId: string) => {
    setCustomSongs((prev) => prev.filter((s) => s.id !== songId));
    if (activeSongId === songId) setActiveSongId(BUILTIN_SONGS[0].id);
  };

  const handleOpenExerciseInPlayer = (exercise: ExerciseItem) => {
    const exSongId = `exsong-${exercise.id}`;
    const existing = customSongs.find((s) => s.id === exSongId);
    const isSeven = exercise.instrumentMode === '7';
    const exTuning = isSeven ? 'B E A D G B e' : 'E A D G B E';
    const exTuningMidi = isSeven ? SEVEN_STRING_TUNING_MIDI : STANDARD_TUNING_MIDI;
    if (!existing) {
      const newSong: Song = {
        id: exSongId,
        title: exercise.title,
        artist: `${exercise.category} · ${exercise.style}`,
        style: exercise.style,
        difficulty: exercise.difficulty,
        bpm: exercise.bpm,
        timeSignature: exercise.timeSignature,
        tuning: exTuning,
        tuningMidi: exTuningMidi,
        stepsPerBeat: exercise.stepsPerBeat,
        rawTab: exercise.rawTab,
        source: 'custom',
        recommendedAmp: exercise.recommendedAmp,
        createdAt: Date.now(),
      };
      setCustomSongs((prev) => [newSong, ...prev]);
    } else {
      const tuningMismatch = existing.tuningMidi.length !== exTuningMidi.length;
      if (
        existing.rawTab !== exercise.rawTab ||
        existing.stepsPerBeat !== exercise.stepsPerBeat ||
        existing.title !== exercise.title ||
        existing.bpm !== exercise.bpm ||
        tuningMismatch
      ) {
        setCustomSongs((prev) =>
          prev.map((s) =>
            s.id === exSongId
              ? {
                  ...s,
                  title: exercise.title,
                  artist: `${exercise.category} · ${exercise.style}`,
                  style: exercise.style,
                  difficulty: exercise.difficulty,
                  bpm: exercise.bpm,
                  timeSignature: exercise.timeSignature,
                  tuning: tuningMismatch ? exTuning : s.tuning,
                  tuningMidi: tuningMismatch ? exTuningMidi : s.tuningMidi,
                  stepsPerBeat: exercise.stepsPerBeat,
                  rawTab: exercise.rawTab,
                  recommendedAmp: exercise.recommendedAmp,
                }
              : s
          )
        );
      }
    }
    setActiveSongId(exSongId);
    setActiveTab('player');
  };

  const handleOpenLickInPlayer = (profile: GuitaristProfile) => {
    const songId = `lick-full-${profile.id}`;
    const existing = customSongs.find((s) => s.id === songId);
    if (!existing) {
      const newSong: Song = {
        id: songId,
        title: `Lick: ${profile.sampleLick.label}`,
        artist: `${profile.name} (${profile.band})`,
        style: profile.category,
        difficulty: 'Intermediário',
        bpm: 112,
        timeSignature: '4/4',
        tuning: profile.tuning || 'E A D G B E',
        tuningMidi: STANDARD_TUNING_MIDI,
        stepsPerBeat: 2,
        rawTab: convertLickToAsciiTab(profile),
        source: 'custom',
        recommendedAmp: profile.rigPatch.ampModel ?? settings.ampRig.ampModel,
        createdAt: Date.now(),
      };
      setCustomSongs((prev) => [newSong, ...prev]);
    }
    setSettings((prev) => {
      const nextRig = { ...prev.ampRig, ...profile.rigPatch };
      guitarEngine.applyRigSettings(nextRig, true);
      void guitarEngine.prepareRigAndSoundfont(nextRig, { includeMuted: true });
      return { ...prev, ampRig: nextRig };
    });
    setActiveSongId(songId);
    setActiveTab('player');
  };

  const handleSaveRecording = async (
    blob: Blob,
    durationSec: number,
    name: string,
    songTitle?: string,
    bpm?: number
  ) => {
    const id = `rec-${Date.now()}`;
    await saveAudioBlob(id, blob);
    const meta: RecordingMeta = {
      id,
      name,
      createdAt: Date.now(),
      durationSec,
      sizeBytes: blob.size,
      mimeType: blob.type || 'audio/webm',
      songTitle,
      bpm,
      ampUsed: settings.ampRig.ampModel,
    };
    setRecordings((prev) => [meta, ...prev]);
    handleLogPractice(Math.max(1, Math.round(durationSec / 60)), 'recorder', bpm, songTitle);
  };

  const handleDeleteRecording = async (id: string) => {
    await deleteAudioBlob(id);
    setRecordings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRenameRecording = (id: string, name: string) => {
    setRecordings((prev) => prev.map((r) => (r.id === id ? { ...r, name } : r)));
  };

  const handleJumpToLearningStep = (step: LearningStep) => {
    if (step.songId) {
      setActiveSongId(step.songId);
      setActiveTab('player');
      return;
    }
    if (step.targetTab) setActiveTab(step.targetTab);
  };

  const updateAmpRig = (nextRig: AmpRigSettings) => {
    setSettings((prev) => ({ ...prev, ampRig: nextRig }));
  };

  const navigate = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseWelcome = (
    dontShowAgain: boolean,
    level: 'Iniciante' | 'Intermediário' | 'Avançado',
    startTour: boolean
  ) => {
    try {
      if (dontShowAgain) localStorage.setItem(WELCOME_SEEN_KEY, '1');
      localStorage.setItem('lrs_user_level_v1', level);
    } catch {
      // ignore
    }
    setShowWelcome(false);
    if (startTour) {
      setActiveTab(APP_TOUR_STEPS[0].tab);
      setTourStep(0);
    } else if (level === 'Iniciante') {
      setActiveTab('rig');
    } else if (level === 'Intermediário') {
      setActiveTab('exercises');
    } else {
      setActiveTab('player');
    }
  };

  const goTourStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(APP_TOUR_STEPS.length - 1, nextIdx));
    setTourStep(clamped);
    setActiveTab(APP_TOUR_STEPS[clamped].tab);
  };

  const currentMeta = TAB_TITLES[activeTab];

  const SidebarContent = (
    <div className="studio-sidebar flex h-full flex-col justify-between overflow-y-auto overscroll-contain">
      <div>
        {/* Brand */}
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] px-4">
          <button
            type="button"
            onClick={() => navigate('rig')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt="JL Guitar Studio"
              className="h-8 w-8 rounded-xl shrink-0 ring-1 ring-[var(--border-hairline)] shadow-sm"
            />
            <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              JL Guitar Studio
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-xl p-1.5 text-[var(--text-muted)] lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex flex-col gap-5 p-3">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="mb-1.5 px-3 text-[11px] font-medium text-[var(--text-muted)]">
                {group.label}
              </div>
              <div className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-tour-id={`nav-${item.id}`}
                      onClick={() => navigate(item.id)}
                      className={`relative flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-xs font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-fg)] font-semibold shadow-sm ring-1 ring-inset ring-[var(--accent)]/25'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--accent-fg)]' : ''}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Pinned Global Active Tone Card */}
      <div className="border-t border-[var(--border-hairline)] p-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 shadow-inner">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Timbre Global Ativo
          </div>
          <div className="mt-1.5 flex items-center gap-2.5">
            <img
              src={activeGuitar.image}
              alt={activeGuitar.name}
              referrerPolicy="no-referrer"
              className="h-9 w-11 rounded-md bg-[#0b0e14] object-contain object-center shrink-0 border border-[var(--border-hairline)]"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {activeGuitar.name}
              </div>
              <div className="truncate text-[11px] text-[var(--text-secondary)]">
                {activeAmp.name}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleQuickAudition}
              className="accent-btn-glow inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-all hover:opacity-95"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              <Volume2 className="h-3 w-3" />
              Ouvir
            </button>
            <button
              type="button"
              onClick={() => navigate('rig')}
              className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
            >
              Trocar
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleToggleLeftHanded}
              className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                settings.leftHanded
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Alternar braço entre destro e canhoto"
            >
              <FlipHorizontal2 className="h-3 w-3" />
              {settings.leftHanded ? 'Canhoto' : 'Destro'}
            </button>
            <button
              type="button"
              onClick={() => handleToggleSevenString(!settings.sevenString)}
              className={`inline-flex items-center justify-center rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                settings.sevenString
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Ativar ou desativar modo Guitarra 7 Cordas (B–E–A–D–G–B–e)"
            >
              {settings.sevenString ? '7 Cordas ON' : '6 Cordas'}
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2 border-t border-[var(--border-hairline)] pt-2.5 lg:hidden">
            <span className="text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap">
              Vol. Geral
            </span>
            <input
              type="range"
              min={0}
              max={150}
              step={1}
              value={settings.globalMuted ? 0 : settings.globalVolume}
              onChange={(e) => handleGlobalVolumeChange(Number(e.target.value))}
              className="studio-slider flex-1"
              aria-label="Volume geral do aplicativo"
            />
            <span className="min-w-[2.2rem] text-right font-mono-tab text-[11px] font-semibold text-[var(--text-primary)]">
              {settings.globalMuted ? '0%' : `${settings.globalVolume}%`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <StudioPrefsProvider
      value={{
        leftHanded: settings.leftHanded,
        sevenString: settings.sevenString,
        useRealSoundfonts: settings.useRealSoundfonts,
      }}
    >
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Desktop Fixed Studio Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block lg:w-60 lg:border-r lg:border-[var(--border-hairline)]">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-[var(--border-hairline)] shadow-2xl"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Top Studio Toolbar */}
        <header className="studio-header sticky top-0 z-30 flex min-h-[3.5rem] items-center justify-between gap-2 border-b px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:hidden"
              aria-label="Abrir menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-[var(--text-muted)] sm:inline whitespace-nowrap">
                {currentMeta.group}
              </span>
              <span className="hidden text-[var(--text-muted)] sm:inline" aria-hidden="true">/</span>
              <span className="truncate font-display font-semibold text-[var(--text-primary)]">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <div className="relative flex items-center gap-1.5 shrink-0 sm:gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
              title="Busca rápida (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Buscar</span>
            </button>
            {/* Global App Master Volume Control */}
            <div
              className="flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 shrink-0"
              title="Volume geral do aplicativo (guitarra, metrônomo, afinador e backing track)"
            >
              <button
                type="button"
                onClick={handleToggleGlobalMute}
                className={`inline-flex h-6 w-6 items-center justify-center rounded transition-colors ${
                  settings.globalMuted || settings.globalVolume === 0
                    ? 'text-red-500 hover:bg-red-500/10'
                    : 'text-[var(--accent-fg)] hover:bg-[var(--bg-surface-2)]'
                }`}
                aria-label={settings.globalMuted ? 'Ativar som geral' : 'Silenciar som geral'}
                title={settings.globalMuted ? 'Ativar som' : 'Silenciar'}
              >
                {settings.globalMuted || settings.globalVolume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : settings.globalVolume < 60 ? (
                  <Volume1 className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={150}
                step={1}
                value={settings.globalMuted ? 0 : settings.globalVolume}
                onChange={(e) => handleGlobalVolumeChange(Number(e.target.value))}
                className="studio-slider hidden w-20 sm:block xl:w-24"
                aria-label="Volume geral do aplicativo"
              />
              <span className="hidden min-w-[2.4rem] text-right font-mono-tab text-[11px] font-semibold text-[var(--text-primary)] sm:inline whitespace-nowrap">
                {settings.globalMuted ? 'Mudo' : `${settings.globalVolume}%`}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleLeftHanded}
              className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                settings.leftHanded
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]'
              }`}
              title="Espelhar braço da guitarra para modo canhoto"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {settings.leftHanded ? 'Canhoto' : 'Destro'}
            </button>
            <button
              type="button"
              onClick={() => goTourStep(0)}
              className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              title="Iniciar tour guiado no app"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
              Tour
            </button>
            <button
              type="button"
              onClick={handleQuickAudition}
              className="hidden xl:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              title="Ouvir timbre global atual"
            >
              <Volume2 className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
              Testar Timbre
            </button>
            <button
              type="button"
              onClick={() => setShowThemePicker((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
              title="Temas customizáveis"
              aria-label="Temas customizáveis"
            >
              <Palette className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettings((s) => ({ ...s, darkMode: !s.darkMode }))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]"
              title={settings.darkMode ? 'Modo claro' : 'Modo escuro'}
              aria-label="Alternar modo claro e escuro"
            >
              {settings.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <PWAInstallButton />

            {showThemePicker && (
              <div
                className="absolute right-0 top-12 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-strong)] p-3 shadow-2xl"
                style={{
                  backgroundColor: settings.darkMode ? '#0d121d' : '#ffffff',
                  backdropFilter: 'none',
                }}
              >
                <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                  Tema de Destaque
                </div>
                <div className="flex flex-col gap-1">
                  {ACCENT_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSettings((s) => ({ ...s, accent: t.id }));
                        setShowThemePicker(false);
                      }}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        settings.accent === t.id
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-fg)]'
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Aurora Glassmorphic Canvas Content */}
        <main className="studio-canvas flex-1 p-3 pb-24 sm:p-6 lg:pb-8">
          <div className="mx-auto max-w-[1360px]">
            {activeTab === 'rig' && (
              <>
                <div className="aurora-curtain relative mb-4 overflow-hidden rounded-2xl border border-white/70 dark:border-blue-500/20 shadow-[0_22px_50px_-24px_rgba(124,72,196,0.34)] dark:shadow-[0_22px_50px_-24px_rgba(15,35,86,0.68)] sm:mb-6 sm:rounded-[28px]">
                  <img
                    src={STUDIO_HERO_IMG}
                    alt="Estúdio de guitarra com amplificador valvulado"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.14] mix-blend-multiply dark:opacity-[0.22] dark:mix-blend-screen"
                  />
                  <div className="relative z-10 flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-8">
                    <div className="min-w-0 max-w-4xl flex-1">
                      <div className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                        JL Guitar Studio · Áudio NAM & SoundFonts Offline
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-bold leading-tight tracking-tight text-[var(--text-primary)] [text-wrap:balance] sm:text-2xl lg:text-[26px] xl:text-[28px]">
                        Seu estúdio para entender e aprender guitarra
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        Configure seu timbre uma vez e toque com qualidade de estúdio em todas as tablaturas, exercícios, acordes, escalas e percepção musical.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickAudition}
                      className="accent-btn-glow inline-flex h-12 w-12 shrink-0 items-center justify-center self-start rounded-full text-[var(--accent-text)] transition-transform hover:scale-105 active:scale-95 sm:h-14 sm:w-14 sm:self-center"
                      title="Ouvir timbre atual"
                      aria-label="Ouvir timbre atual"
                    >
                      <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                  </div>
                </div>
                <RigStudioView
                  ampRig={settings.ampRig}
                  onChangeAmpRig={updateAmpRig}
                  selectedGuitarId={selectedGuitarId}
                  onSelectGuitarStyle={handleApplyGuitarStyle}
                  onNavigate={navigate}
                  useRealSoundfonts={settings.useRealSoundfonts}
                  onToggleSoundfonts={handleToggleSoundfonts}
                  sevenString={settings.sevenString}
                  onToggleSevenString={handleToggleSevenString}
                />
              </>
            )}

            {activeTab === 'player' && (
              <TabPlayerView
                songs={allSongs}
                activeSongId={activeSongId}
                onSelectSong={setActiveSongId}
                onAddSong={handleAddSong}
                onUpdateSong={handleUpdateSong}
                onDeleteSong={handleDeleteSong}
                progressMap={progressMap}
                onUpdateProgress={handleUpdateProgress}
                onLogPractice={handleLogPractice}
                onSavePerformanceRecording={(blob, dur, title, bpm) =>
                  handleSaveRecording(blob, dur, `Performance · ${title}`, title, bpm)
                }
                ampRig={settings.ampRig}
                onChangeAmpRig={updateAmpRig}
                metronomeSound={settings.metronomeSound}
                globalVolume={settings.globalVolume}
                globalMuted={settings.globalMuted}
                useRealSoundfonts={settings.useRealSoundfonts}
                onToggleSoundfonts={handleToggleSoundfonts}
                sevenString={settings.sevenString}
                onToggleSevenString={handleToggleSevenString}
              />
            )}

            {activeTab === 'exercises' && (
              <ExercisesView
                completedIds={completedExercises}
                onToggleComplete={(id) =>
                  setCompletedExercises((prev) =>
                    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                  )
                }
                onOpenInPlayer={handleOpenExerciseInPlayer}
              />
            )}

            {activeTab === 'harmony' && <HarmonyView />}

            {activeTab === 'ear' && <EarTrainerView />}

            {activeTab === 'guitars' && (
              <GuitarsView
                selectedGuitarId={selectedGuitarId}
                ampRig={settings.ampRig}
                onApplyGuitarRig={handleApplyGuitarStyle}
              />
            )}

            {activeTab === 'guitarists' && (
              <GuitaristLogicsView
                ampRig={settings.ampRig}
                onApplyRigPatch={handleApplyRigPatch}
                onOpenLickInPlayer={handleOpenLickInPlayer}
              />
            )}

            {activeTab === 'genres' && (
              <GenreLogicsView
                ampRig={settings.ampRig}
                onApplyRigPatch={handleApplyRigPatch}
              />
            )}

            {activeTab === 'tools' && (
              <ToolsView
                metronomeSound={settings.metronomeSound}
                onChangeMetronomeSound={(s) => setSettings((prev) => ({ ...prev, metronomeSound: s }))}
                a4Freq={settings.a4Freq}
                onChangeA4={(hz) => setSettings((prev) => ({ ...prev, a4Freq: hz }))}
                tunerPresetId={settings.tunerPreset}
                onChangeTunerPreset={(id) => setSettings((prev) => ({ ...prev, tunerPreset: id }))}
                onLogPractice={handleLogPractice}
              />
            )}

            {activeTab === 'recorder' && (
              <RecorderView
                recordings={recordings}
                onSaveRecording={(blob, dur, name) => handleSaveRecording(blob, dur, name)}
                onDeleteRecording={handleDeleteRecording}
                onRenameRecording={handleRenameRecording}
              />
            )}

            {activeTab === 'stats' && (
              <StatsView
                songs={allSongs}
                progressMap={progressMap}
                completedExercises={completedExercises}
                completedLearning={completedLearning}
                sessions={sessions}
                dailyGoalMinutes={settings.dailyGoalMinutes}
                onChangeDailyGoal={(mins) => setSettings((prev) => ({ ...prev, dailyGoalMinutes: mins }))}
                onToggleLearning={(id) =>
                  setCompletedLearning((prev) =>
                    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                  )
                }
                onJumpToLearningStep={handleJumpToLearningStep}
              />
            )}

            {activeTab === 'about' && <AboutView onNavigate={navigate} />}
          </div>
        </main>

        <footer className="studio-sidebar flex flex-wrap items-center justify-center gap-3 border-t border-[var(--border-hairline)] pb-24 pt-4 px-4 text-center text-xs text-[var(--text-muted)] lg:pb-4">
          <span>JL Guitar Studio · Julio e Luciano</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-fg)] hover:underline"
          >
            Sobre
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-fg)] hover:underline"
          >
            Boas-vindas
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => goTourStep(0)}
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-fg)] hover:underline"
          >
            Refazer Tour
          </button>
        </footer>
      </div>

      {showWelcome && (
        <WelcomeScreen
          onStartStudio={(dontShow, level) => handleCloseWelcome(dontShow, level, false)}
          onStartTour={(dontShow, level) => handleCloseWelcome(dontShow, level, true)}
        />
      )}

      {tourStep !== null && (
        <AppTourOverlay
          stepIndex={tourStep}
          onNext={() => goTourStep(tourStep + 1)}
          onPrev={() => goTourStep(tourStep - 1)}
          onClose={() => setTourStep(null)}
        />
      )}

      {/* Floating Aurora Glass Mobile Dock (inspired by reference 3-button glass dock) */}
      <nav
        aria-label="Navegação rápida mobile"
        className="fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/75 dark:border-white/15 bg-[var(--bg-header)] px-2.5 py-2 shadow-[0_18px_42px_-12px_rgba(116,74,186,0.34)] backdrop-blur-2xl lg:hidden"
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={() => navigate('rig')}
          className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
            activeTab === 'rig'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-fg)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
          }`}
          aria-label="Timbre e Amp"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={handleQuickAudition}
          className="accent-btn-glow flex h-12 w-12 items-center justify-center rounded-full text-[var(--accent-text)] transition-transform active:scale-95"
          aria-label="Ouvir timbre atual"
        >
          <Volume2 className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => navigate('player')}
          className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
            activeTab === 'player'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-fg)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
          }`}
          aria-label="Player de Tablatura"
        >
          <Music className="h-5 w-5" />
        </button>
      </nav>

      <OfflineIndicator />
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        songs={allSongs}
        chords={allSearchChords}
        onSelectSong={(id) => setActiveSongId(id)}
        onNavigate={navigate}
        leftHanded={settings.leftHanded}
        onToggleLeftHanded={handleToggleLeftHanded}
      />
      </div>
    </StudioPrefsProvider>
  );
}
