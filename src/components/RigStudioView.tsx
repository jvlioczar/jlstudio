import React, { useState } from 'react';
import { ArrowRight, Check, Play, Volume2, Zap } from 'lucide-react';
import { AmpRigSettings, StudioTab } from '../types/studio';
import { AMP_PRESETS, guitarEngine } from '../lib/guitarAudioEngine';
import { GUITAR_STYLES } from '../data/guitarShowcase';
import { AmpRigPanel } from './AmpRigPanel';

interface RigStudioViewProps {
  ampRig: AmpRigSettings;
  onChangeAmpRig: (next: AmpRigSettings) => void;
  selectedGuitarId: string;
  onSelectGuitarStyle: (id: string, patch: Partial<AmpRigSettings>) => void;
  onNavigate: (tab: StudioTab) => void;
  useRealSoundfonts?: boolean;
  onToggleSoundfonts?: (real: boolean) => void;
  sevenString?: boolean;
  onToggleSevenString?: (enabled: boolean) => void;
}

export const RigStudioView: React.FC<RigStudioViewProps> = ({
  ampRig,
  onChangeAmpRig,
  selectedGuitarId,
  onSelectGuitarStyle,
  onNavigate,
  useRealSoundfonts,
  onToggleSoundfonts,
  sevenString,
  onToggleSevenString,
}) => {
  const [lastTest, setLastTest] = useState<string>('Riff Rock');

  const activeAmpName =
    AMP_PRESETS.find((p) => p.id === ampRig.ampModel)?.name ?? ampRig.ampModel;
  const activeGuitar =
    GUITAR_STYLES.find((g) => g.id === selectedGuitarId) ?? GUITAR_STYLES[0];

  const audition = async (type: 'power' | 'clean' | 'blues' | 'metal' | 'solo') => {
    setLastTest(
      type === 'power'
        ? 'Power Chords'
        : type === 'clean'
          ? 'Arpejo Limpo'
          : type === 'blues'
            ? 'Frase Blues'
            : type === 'metal'
              ? 'Palm Mute Metal'
              : 'Solo Pentatônico'
    );
    await guitarEngine.prepareRigAndSoundfont(ampRig, { includeMuted: type === 'metal' });
    guitarEngine.applyRigSettings(ampRig, true);

    if (type === 'power') {
      guitarEngine.playChord([40, 47, 52], true, 0.62, 0.86);
      setTimeout(() => guitarEngine.playChord([43, 50, 55], true, 0.62, 0.86), 440);
      setTimeout(() => guitarEngine.playChord([45, 52, 57], true, 0.62, 0.88), 880);
      setTimeout(() => guitarEngine.playChord([38, 45, 50], true, 1.05, 0.9), 1320);
    } else if (type === 'clean') {
      [45, 52, 57, 60, 64, 60, 57].forEach((m, i) => {
        guitarEngine.playGuitarNote(m, {
          durationSec: 1.4,
          startTimeOffset: i * 0.19,
          velocity: 0.78,
        });
      });
    } else if (type === 'blues') {
      // Longer expressive A minor blues phrase with blue note (Eb), bends, pull-off & vibrato
      const lick: Array<{ midi: number; off: number; dur: number; tech?: 'normal' | 'bend' | 'vibrato' | 'pull' | 'slide'; target?: number }> = [
        { midi: 57, off: 0, dur: 0.34 },
        { midi: 60, off: 0.22, dur: 0.34, tech: 'bend', target: 61 },
        { midi: 62, off: 0.48, dur: 0.32 },
        { midi: 63, off: 0.68, dur: 0.3, tech: 'slide', target: 64 },
        { midi: 64, off: 0.90, dur: 0.38 },
        { midi: 63, off: 1.15, dur: 0.24, tech: 'pull' },
        { midi: 60, off: 1.34, dur: 0.36, tech: 'bend', target: 62 },
        { midi: 57, off: 1.62, dur: 0.32 },
        { midi: 55, off: 1.84, dur: 0.28 },
        { midi: 57, off: 2.06, dur: 1.05, tech: 'vibrato' },
      ];
      lick.forEach((n) => {
        guitarEngine.playGuitarNote(n.midi, {
          durationSec: n.dur,
          startTimeOffset: n.off,
          technique: n.tech,
          targetMidi: n.target,
          velocity: 0.88,
        });
      });
    } else if (type === 'metal') {
      // Extended tight palm-mute metal chug pattern + accented power chord stabs
      const chugs = [
        { midi: 40, off: 0.00, palm: true },
        { midi: 40, off: 0.13, palm: true },
        { midi: 40, off: 0.26, palm: true },
        { midi: 40, off: 0.39, palm: true },
        { midi: 43, off: 0.52, palm: false },
        { midi: 40, off: 0.68, palm: true },
        { midi: 40, off: 0.81, palm: true },
        { midi: 40, off: 0.94, palm: true },
        { midi: 41, off: 1.07, palm: true },
        { midi: 40, off: 1.20, palm: true },
        { midi: 40, off: 1.33, palm: true },
        { midi: 40, off: 1.46, palm: true },
        { midi: 40, off: 1.59, palm: true },
        { midi: 43, off: 1.72, palm: false },
      ];
      chugs.forEach((c) => {
        guitarEngine.playGuitarNote(c.midi, {
          durationSec: c.palm ? 0.2 : 0.4,
          startTimeOffset: c.off,
          technique: c.palm ? 'palm' : 'normal',
          velocity: 0.95,
        });
      });
      setTimeout(() => guitarEngine.playChord([43, 50, 55], true, 0.52, 0.9), 520);
      setTimeout(() => guitarEngine.playChord([41, 48, 53], true, 0.42, 0.88), 1070);
      setTimeout(() => guitarEngine.playChord([40, 47, 52], true, 0.85, 0.92), 1860);
    } else {
      // Longer melodic soaring rock solo phrase in A minor pentatonic
      const solo: Array<{ midi: number; off: number; dur: number; tech?: 'normal' | 'bend' | 'vibrato' | 'slide'; target?: number }> = [
        { midi: 57, off: 0.00, dur: 0.3 },
        { midi: 60, off: 0.17, dur: 0.3 },
        { midi: 62, off: 0.34, dur: 0.32, tech: 'slide', target: 64 },
        { midi: 64, off: 0.52, dur: 0.34 },
        { midi: 67, off: 0.70, dur: 0.36 },
        { midi: 69, off: 0.88, dur: 0.48, tech: 'bend', target: 71 },
        { midi: 67, off: 1.20, dur: 0.28 },
        { midi: 69, off: 1.38, dur: 0.3 },
        { midi: 72, off: 1.56, dur: 0.42, tech: 'bend', target: 74 },
        { midi: 71, off: 1.88, dur: 0.28 },
        { midi: 69, off: 2.08, dur: 1.3, tech: 'vibrato' },
      ];
      solo.forEach((n) => {
        guitarEngine.playGuitarNote(n.midi, {
          durationSec: n.dur,
          startTimeOffset: n.off,
          technique: n.tech,
          targetMidi: n.target,
          velocity: 0.9,
        });
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Global Tone Header */}
      <section className="studio-panel overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="text-[11px] font-medium text-[var(--accent-fg)] sm:text-xs">
              Estação Global de Timbre · Ativo em todo o estúdio
            </div>
            <h1 className="mt-1 font-display text-xl font-bold leading-tight tracking-tight text-[var(--text-primary)] [text-wrap:balance] sm:text-3xl">
              Monte e teste seu timbre antes de tocar
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Qualquer guitarra, amplificador, distorção ou efeito configurado aqui é aplicado automaticamente no Player, Exercícios, Acordes, Escalas, Treinador de Ouvido e Afinador.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onNavigate('player')}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap sm:h-10 sm:shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              Ir para Player <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('exercises')}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap sm:h-10 sm:shrink-0"
            >
              Ir para Exercícios
            </button>
          </div>
        </div>

        {/* Visual Signal Chain Strip (Figma/Neural DSP Style) */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:gap-2">
            {[
              { label: 'Guitarra', val: activeGuitar.name, on: true },
              { label: 'Captador', val: ampRig.pickup === 'humbucker' ? 'Humbucker' : ampRig.pickup === 'single-coil' ? 'Single Coil' : 'Acústico', on: true },
              { label: 'Overdrive', val: ampRig.drivePedal ? `${ampRig.driveAmount}%` : 'Bypass', on: ampRig.drivePedal },
              { label: 'Amplificador', val: activeAmpName, on: true },
              { label: 'Caixa', val: ampRig.cab === '4x12-closed' ? '4x12' : ampRig.cab === '1x12-open' ? '1x12' : 'Direta', on: true },
              { label: 'Chorus', val: ampRig.chorusOn ? `${ampRig.chorusMix}%` : 'Off', on: ampRig.chorusOn },
              { label: 'Delay', val: ampRig.delayOn ? `${ampRig.delayTimeMs}ms` : 'Off', on: ampRig.delayOn },
              { label: 'Reverb', val: `${ampRig.reverbMix}%`, on: ampRig.reverbMix > 0 },
            ].map((node, i, arr) => (
              <React.Fragment key={node.label}>
                <div
                  className={`flex max-w-full min-w-0 items-center gap-1.5 rounded-md border px-2 py-1 sm:gap-2 sm:px-2.5 sm:py-1.5 ${
                    node.on
                      ? 'border-[var(--accent)]/40 bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 text-[var(--text-muted)]'
                  }`}
                >
                  <span className="shrink-0 text-[10px] text-[var(--text-muted)]">{node.label}</span>
                  <span className="truncate font-mono-tab text-[11px] font-semibold">{node.val}</span>
                </div>
                {i < arr.length - 1 && (
                  <span className="text-[var(--text-muted)]" aria-hidden="true">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Instant Sound Test Console */}
      <section className="studio-panel p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Bancada de Teste Rápido de Timbre
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Clique para ouvir o timbre atual em diferentes técnicas · Último teste: <strong className="text-[var(--text-primary)]">{lastTest}</strong>
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[var(--accent-fg)]">
            <Zap className="h-3.5 w-3.5" />
            Aplicado globalmente
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 md:grid-cols-5">
          {[
            { id: 'power', title: 'Power Chords', desc: 'E5 · G5 · A5 · D5', bg: 'var(--pastel-rose)' },
            { id: 'clean', title: 'Arpejo Limpo', desc: 'Am9 dedilhado', bg: 'var(--pastel-sky)' },
            { id: 'blues', title: 'Frase Blues', desc: 'Blue note, bend & vibrato', bg: 'var(--pastel-lavender)' },
            { id: 'metal', title: 'Palm Mute', desc: 'Sequência pesada estendida', bg: 'var(--pastel-peach)' },
            { id: 'solo', title: 'Solo Rock', desc: 'Pentatônica longa aguda', bg: 'var(--pastel-sage)' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => audition(btn.id as Parameters<typeof audition>[0])}
              style={{ backgroundImage: btn.bg }}
              className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/65 dark:border-white/10 px-4 py-3.5 text-left shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:rounded-[22px] sm:py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="font-display text-sm font-bold leading-snug text-[var(--text-primary)]">
                  {btn.title}
                </div>
                <div className="mt-0.5 text-[11px] font-medium leading-snug text-[var(--text-secondary)]">
                  {btn.desc}
                </div>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/75 dark:bg-white/15 text-[var(--text-primary)] shadow-sm transition-transform group-hover:scale-105">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Guitar Quick Picker (changes pickup/EQ signature) */}
      <section className="studio-panel p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Escolha sua Guitarra Base
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('guitars')}
            className="text-xs font-medium text-[var(--accent-fg)] hover:underline"
          >
            Ver detalhes e anatomia →
          </button>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8">
          {GUITAR_STYLES.map((g) => {
            const active = g.id === selectedGuitarId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  const clickId = Date.now();
                  (window as unknown as { __jlLastGuitarClick?: number }).__jlLastGuitarClick = clickId;
                  onSelectGuitarStyle(g.id, g.rigPatch);
                  const nextRig = { ...ampRig, ...g.rigPatch };
                  guitarEngine.unlockAutoNamForPreset();
                  void guitarEngine.prepareRigAndSoundfont(nextRig).then(() => {
                    if ((window as unknown as { __jlLastGuitarClick?: number }).__jlLastGuitarClick !== clickId) return;
                    guitarEngine.applyRigSettings(nextRig, true);
                    guitarEngine.playChord(g.sampleNotes.slice(0, 4), true, 1.3, 0.76);
                  });
                }}
                className={`group overflow-hidden rounded-lg border text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--accent)]/50'
                } bg-[var(--bg-canvas)]`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0e14]">
                  <img
                    src={g.image}
                    alt={g.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
                  />
                  {active && (
                    <div
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full shadow"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                    >
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {g.name}
                    </span>
                    <Volume2 className="h-3 w-3 text-[var(--text-muted)] shrink-0" />
                  </div>
                  <div className="mt-0.5 text-[10px] text-[var(--text-muted)] truncate">
                    {g.rigPatch.pickup === 'humbucker'
                      ? 'Humbucker'
                      : g.rigPatch.pickup === 'acoustic'
                        ? 'Acústico / Piezo'
                        : 'Single Coil'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full Amp & Distortion Rack */}
      <AmpRigPanel
        rig={ampRig}
        onChange={onChangeAmpRig}
        compact
        useRealSoundfonts={useRealSoundfonts}
        onToggleSoundfonts={onToggleSoundfonts}
        sevenString={sevenString}
        onToggleSevenString={onToggleSevenString}
      />
    </div>
  );
};
