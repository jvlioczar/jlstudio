import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Ear,
  Mic,
  Music,
  SlidersHorizontal,
} from 'lucide-react';

interface WelcomeScreenProps {
  onStartStudio: (dontShowAgain: boolean, level: 'Iniciante' | 'Intermediário' | 'Avançado') => void;
  onStartTour: (dontShowAgain: boolean, level: 'Iniciante' | 'Intermediário' | 'Avançado') => void;
}

import studioHeroImg from '../assets/images/studio_hero_guitar_1798202080709.jpg';

const STUDIO_HERO_IMG = studioHeroImg;

const HIGHLIGHTS = [
  {
    icon: SlidersHorizontal,
    title: 'Timbre & Amp Global',
    desc: 'Escolha guitarra, amplificador, distorção e efeitos. O som escolhido vale em todo o app.',
  },
  {
    icon: Music,
    title: 'Tablatura em Tempo Real',
    desc: 'Braço animado, Loop A-B, velocidade ajustável, Guitar Pro, MIDI e áudio sincronizado.',
  },
  {
    icon: Ear,
    title: 'Estudo & Ouvido Musical',
    desc: 'Exercícios, acordes, escalas, 5 modos de ouvido e guia completo das peças da guitarra.',
  },
  {
    icon: Mic,
    title: 'Ferramentas & Gravação MP3',
    desc: 'Metrônomo de estúdio, afinador de alta precisão, gravador de solos e exportação em MP3/WAV.',
  },
];

const LEVELS: Array<{ id: 'Iniciante' | 'Intermediário' | 'Avançado'; desc: string }> = [
  { id: 'Iniciante', desc: 'Primeiros acordes, palhetada e ouvido' },
  { id: 'Intermediário', desc: 'Riffs, escalas e velocidade' },
  { id: 'Avançado', desc: 'Timbre, improvisação e solos' },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartStudio,
  onStartTour,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'Iniciante' | 'Intermediário' | 'Avançado'>('Iniciante');
  const [dontShowAgain, setDontShowAgain] = useState(true);

  return (
    <div
      className="studio-canvas fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain px-3 sm:px-6"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Main Aurora glass welcome card — my-auto centers on tall screens and never clips the top on mobile */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_28px_70px_-24px_rgba(116,74,186,0.34)] backdrop-blur-2xl sm:rounded-[28px]">
        {/* Top Aurora curtain hero strip */}
        <div className="aurora-curtain relative overflow-hidden border-b border-[var(--border-hairline)]">
          <img
            src={STUDIO_HERO_IMG}
            alt="Estúdio JL Guitar Studio"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.15] mix-blend-multiply dark:opacity-[0.22] dark:mix-blend-screen"
          />
          <div className="relative z-10 flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-8">
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt="Logo JL Guitar Studio"
              className="h-10 w-10 shrink-0 rounded-xl shadow-lg ring-2 ring-white/70 dark:ring-white/20 sm:h-12 sm:w-12 sm:rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl font-bold leading-tight tracking-tight text-[var(--text-primary)] [text-wrap:balance] sm:text-3xl">
                Bem-vindo ao JL Guitar Studio
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Seu estúdio luminoso de guitarra, timbres NAM, SoundFonts, estudo e gravação direto no navegador.
              </p>
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="p-4 sm:p-8">
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3 sm:gap-3.5 sm:rounded-2xl sm:p-4"
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-sm font-semibold leading-snug text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Level selector */}
          <div className="mt-5 border-t border-[var(--border-hairline)] pt-4 sm:mt-6 sm:pt-5">
            <div className="mb-2.5 text-xs font-medium text-[var(--text-secondary)]">
              Qual é o seu momento atual na guitarra?
            </div>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
              {LEVELS.map((lvl) => {
                const active = selectedLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelectedLevel(lvl.id)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left transition-colors sm:rounded-2xl sm:px-4 sm:py-3 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 hover:bg-[var(--bg-surface-2)]'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        active ? 'text-[var(--accent-fg)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {lvl.id}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                      {lvl.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-3.5 border-t border-[var(--border-hairline)] pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded accent-[var(--accent)]"
              />
              <span>Não mostrar novamente ao abrir o app</span>
            </label>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
              <button
                type="button"
                onClick={() => onStartTour(dontShowAgain, selectedLevel)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-2)] whitespace-nowrap sm:w-auto sm:shrink-0"
              >
                <Compass className="h-4 w-4" />
                Fazer Tour Guiado
              </button>
              <button
                type="button"
                onClick={() => onStartStudio(dontShowAgain, selectedLevel)}
                className="accent-btn-glow inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-95 whitespace-nowrap sm:w-auto sm:shrink-0"
              >
                Entrar no Estúdio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
