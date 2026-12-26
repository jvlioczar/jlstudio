import {
  PracticeSession,
  RecordingMeta,
  Song,
  SongProgress,
  StudioSettings,
} from '../types/studio';
import { DEFAULT_AMP_RIG } from './guitarAudioEngine';

const KEYS = {
  SETTINGS: 'lrs_settings_v2',
  LEGACY_SETTINGS: 'lrs_settings_v1',
  DARK_DEFAULT_FLAG: 'lrs_dark_default_v1',
  PROGRESS: 'lrs_progress_v1',
  EXERCISES: 'lrs_exercises_done_v1',
  LEARNING: 'lrs_learning_done_v1',
  SESSIONS: 'lrs_sessions_v1',
  CUSTOM_SONGS: 'lrs_custom_songs_v1',
  RECORDINGS_META: 'lrs_recordings_meta_v1',
  STUDY_PLAN: 'lgs_study_plan_v1',
};

export const DEFAULT_SETTINGS: StudioSettings = {
  darkMode: true,
  accent: 'aurora',
  metronomeSound: 'wood',
  countIn: false,
  a4Freq: 440,
  tunerPreset: 'standard',
  dailyGoalMinutes: 30,
  globalVolume: 100,
  globalMuted: false,
  leftHanded: false,
  sevenString: false,
  useRealSoundfonts: true,
  ampRig: DEFAULT_AMP_RIG,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage quota guard
  }
}

export const studioStorage = {
  loadSettings: (): StudioSettings => {
    let loaded = readJson<Partial<StudioSettings>>(KEYS.SETTINGS, {});
    if (Object.keys(loaded).length === 0) {
      const legacy = readJson<Partial<StudioSettings>>(KEYS.LEGACY_SETTINGS, {});
      if (Object.keys(legacy).length > 0) {
        // Carry over user's rig, volume & tuning preferences while switching to Aurora Glass default
        loaded = {
          ...legacy,
          darkMode: true,
          accent: 'aurora',
        };
      }
    }
    let forceDarkDefault = false;
    try {
      if (localStorage.getItem(KEYS.DARK_DEFAULT_FLAG) !== '1') {
        localStorage.setItem(KEYS.DARK_DEFAULT_FLAG, '1');
        forceDarkDefault = true;
      }
    } catch {
      // ignore storage errors
    }
    const rawVol = typeof loaded.globalVolume === 'number' ? loaded.globalVolume : DEFAULT_SETTINGS.globalVolume;
    return {
      ...DEFAULT_SETTINGS,
      ...loaded,
      darkMode: forceDarkDefault ? true : (loaded.darkMode ?? true),
      globalVolume: Math.max(0, Math.min(150, Number.isFinite(rawVol) ? rawVol : 100)),
      globalMuted: Boolean(loaded.globalMuted),
      leftHanded: Boolean(loaded.leftHanded),
      sevenString: Boolean(loaded.sevenString),
      useRealSoundfonts: loaded.useRealSoundfonts !== undefined ? Boolean(loaded.useRealSoundfonts) : true,
      ampRig: { ...DEFAULT_AMP_RIG, ...(loaded.ampRig ?? {}) },
    };
  },
  saveSettings: (settings: StudioSettings) => writeJson(KEYS.SETTINGS, settings),

  loadSongProgress: (): Record<string, SongProgress> =>
    readJson<Record<string, SongProgress>>(KEYS.PROGRESS, {}),
  saveSongProgress: (map: Record<string, SongProgress>) => writeJson(KEYS.PROGRESS, map),

  loadCompletedExercises: (): string[] => readJson<string[]>(KEYS.EXERCISES, []),
  saveCompletedExercises: (ids: string[]) => writeJson(KEYS.EXERCISES, ids),

  loadCompletedLearning: (): string[] => readJson<string[]>(KEYS.LEARNING, []),
  saveCompletedLearning: (ids: string[]) => writeJson(KEYS.LEARNING, ids),

  loadSessions: (): PracticeSession[] => readJson<PracticeSession[]>(KEYS.SESSIONS, []),
  saveSessions: (sessions: PracticeSession[]) => writeJson(KEYS.SESSIONS, sessions),

  loadCustomSongs: (): Song[] => readJson<Song[]>(KEYS.CUSTOM_SONGS, []),
  saveCustomSongs: (songs: Song[]) => writeJson(KEYS.CUSTOM_SONGS, songs),

  loadRecordingsMeta: (): RecordingMeta[] => readJson<RecordingMeta[]>(KEYS.RECORDINGS_META, []),
  saveRecordingsMeta: (list: RecordingMeta[]) => writeJson(KEYS.RECORDINGS_META, list),

  exportBackupJson: (): string => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      app: 'JL Guitar Studio',
      settings: studioStorage.loadSettings(),
      progress: studioStorage.loadSongProgress(),
      completedExercises: studioStorage.loadCompletedExercises(),
      completedLearning: studioStorage.loadCompletedLearning(),
      sessions: studioStorage.loadSessions(),
      customSongs: studioStorage.loadCustomSongs(),
      recordingsMeta: studioStorage.loadRecordingsMeta(),
      studyPlan: readJson<Record<string, unknown> | null>(KEYS.STUDY_PLAN, null),
    };
    return JSON.stringify(payload, null, 2);
  },

  importBackupJson: (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') return false;
      if (parsed.settings && typeof parsed.settings === 'object') {
        writeJson(KEYS.SETTINGS, parsed.settings);
      }
      if (parsed.progress && typeof parsed.progress === 'object') {
        writeJson(KEYS.PROGRESS, parsed.progress);
      }
      if (Array.isArray(parsed.completedExercises)) {
        writeJson(KEYS.EXERCISES, parsed.completedExercises);
      }
      if (Array.isArray(parsed.completedLearning)) {
        writeJson(KEYS.LEARNING, parsed.completedLearning);
      }
      if (Array.isArray(parsed.sessions)) {
        writeJson(KEYS.SESSIONS, parsed.sessions);
      }
      if (Array.isArray(parsed.customSongs)) {
        writeJson(KEYS.CUSTOM_SONGS, parsed.customSongs);
      }
      if (Array.isArray(parsed.recordingsMeta)) {
        writeJson(KEYS.RECORDINGS_META, parsed.recordingsMeta);
      }
      if (parsed.studyPlan && typeof parsed.studyPlan === 'object') {
        writeJson(KEYS.STUDY_PLAN, parsed.studyPlan);
      }
      return true;
    } catch {
      return false;
    }
  },
};

/* --- IndexedDB for large offline binary blobs (backing tracks + recorded solos) --- */
const DB_NAME = 'luciano_rock_studio_db';
const STORE_AUDIO = 'audio_blobs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAudioBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).put(blob, id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getAudioBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readonly');
    const req = tx.objectStore(STORE_AUDIO).get(id);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as Blob) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function deleteAudioBlob(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}
