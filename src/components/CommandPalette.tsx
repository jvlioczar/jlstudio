import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Music, Search, Volume2, X } from 'lucide-react';
import { ChordShape, Song, StudioTab } from '../types/studio';
import { guitarEngine } from '../lib/guitarAudioEngine';

const OPEN_MIDI_6 = [40, 45, 50, 55, 59, 64];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  songs: Song[];
  chords: ChordShape[];
  onSelectSong: (songId: string) => void;
  onNavigate: (tab: StudioTab) => void;
  leftHanded: boolean;
  onToggleLeftHanded: () => void;
}

const TAB_ITEMS: Array<{ tab: StudioTab; label: string; keywords: string }> = [
  { tab: 'rig', label: 'Timbre & Amplificadores', keywords: 'amp pedal nam ir som violao guitarra' },
  { tab: 'player', label: 'Tab Player', keywords: 'tablatura musica loop bateria partitura' },
  { tab: 'exercises', label: 'Exercícios de Técnica', keywords: 'palhetada escala arpejo riff treino' },
  { tab: 'harmony', label: 'Acordes, CAGED & Teoria', keywords: 'acorde caged circulo quintas identificador' },
  { tab: 'ear', label: 'Treinador de Ouvido', keywords: 'percepcao intervalo ouvido' },
  { tab: 'guitars', label: 'Guitarras & Anatomia', keywords: 'strat les paul tele violao 7 cordas' },
  { tab: 'guitarists', label: 'Guitarristas', keywords: 'hendrix gilmour slash srv vai' },
  { tab: 'genres', label: 'Gêneros Musicais', keywords: 'blues rock metal jazz funk' },
  { tab: 'tools', label: 'Bateria, Jam, Looper & Afinador', keywords: 'metronomo bateria afinador jam looper baixo' },
  { tab: 'recorder', label: 'Gravador MP3', keywords: 'gravar exportar wav mp3' },
  { tab: 'stats', label: 'Progresso & Backup', keywords: 'estatisticas meta json backup' },
  { tab: 'about', label: 'Sobre & Acervo Livre', keywords: 'imslp mutopia creative commons creditos' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  songs,
  chords,
  onSelectSong,
  onNavigate,
  leftHanded,
  onToggleLeftHanded,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const matchedTabs = useMemo(
    () =>
      q
        ? TAB_ITEMS.filter(
            (t) => t.label.toLowerCase().includes(q) || t.keywords.includes(q)
          ).slice(0, 5)
        : TAB_ITEMS.slice(0, 5),
    [q]
  );

  const matchedSongs = useMemo(
    () =>
      q
        ? songs
            .filter(
              (s) =>
                s.title.toLowerCase().includes(q) ||
                s.artist.toLowerCase().includes(q) ||
                s.style.toLowerCase().includes(q)
            )
            .slice(0, 6)
        : songs.slice(0, 5),
    [q, songs]
  );

  const matchedChords = useMemo(
    () =>
      q
        ? chords
            .filter(
              (c) =>
                c.symbol.toLowerCase().includes(q) ||
                c.name.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q)
            )
            .slice(0, 6)
        : [],
    [q, chords]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar músicas, acordes (ex: Am7), ferramentas..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
            aria-label="Fechar busca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 flex flex-col gap-3">
          {/* Quick action */}
          <button
            type="button"
            onClick={() => {
              onToggleLeftHanded();
              onClose();
            }}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
          >
            <span>Alternar modo de mão: <strong className="text-[var(--text-primary)]">{leftHanded ? 'Canhoto → Destro' : 'Destro → Canhoto'}</strong></span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {matchedTabs.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Seções do Estúdio
              </div>
              {matchedTabs.map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => {
                    onNavigate(item.tab);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-fg)]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          )}

          {matchedSongs.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Músicas &amp; Repertório
              </div>
              {matchedSongs.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectSong(s.id);
                    onNavigate('player');
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-[var(--accent-soft)]"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <Music className="h-3.5 w-3.5 shrink-0 text-[var(--accent-fg)]" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[var(--text-primary)]">{s.title}</div>
                      <div className="truncate text-[11px] text-[var(--text-muted)]">{s.artist} · {s.style}</div>
                    </div>
                  </div>
                  <span className="font-mono-tab text-[11px] text-[var(--text-secondary)]">{s.bpm} BPM</span>
                </button>
              ))}
            </div>
          )}

          {matchedChords.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Acordes (clique para ouvir)
              </div>
              <div className="grid grid-cols-2 gap-1.5 px-1 sm:grid-cols-3">
                {matchedChords.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      const midis = c.frets
                        .map((f, s) => (f >= 0 ? (OPEN_MIDI_6[s] ?? 40) + f : -1))
                        .filter((m) => m >= 0);
                      void guitarEngine.prepareRigAndSoundfont().then(() => {
                        guitarEngine.playChord(midis, true, 1.8, 0.8);
                      });
                    }}
                    className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-left hover:border-[var(--accent)]"
                  >
                    <div>
                      <div className="font-mono-tab text-xs font-bold text-[var(--text-primary)]">{c.symbol}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">{c.name}</div>
                    </div>
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
