import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { StudioTab } from '../types/studio';

export interface TourStep {
  tab: StudioTab;
  targetSelector: string;
  title: string;
  description: string;
  tip: string;
}

export const APP_TOUR_STEPS: TourStep[] = [
  {
    tab: 'rig',
    targetSelector: '[data-tour-id="nav-rig"]',
    title: '1. Timbre & Amplificadores Globais',
    description:
      'Comece escolhendo sua guitarra, amplificador valvulado, pedal overdrive, EQ e efeitos. Tudo o que você aplicar aqui fica ativo no estúdio inteiro.',
    tip: 'Use a Bancada de Teste Rápido para ouvir power chords, blues e palm mute antes de praticar.',
  },
  {
    tab: 'player',
    targetSelector: '[data-tour-id="nav-player"]',
    title: '2. Player de Tablatura em Tempo Real',
    description:
      'Cole qualquer tablatura ou importe arquivos Guitar Pro (.gp/.gpx/.gp5) e MIDI (.mid). Acompanhe o braço animado, controle velocidade, Loop A-B (Opt In / Opt Out) e sincronize áudio.',
    tip: 'Clique em qualquer coluna da tablatura para pular direto ou marcar o trecho do loop.',
  },
  {
    tab: 'exercises',
    targetSelector: '[data-tour-id="nav-exercises"]',
    title: '3. Biblioteca de Exercícios',
    description:
      'Treine palhetada alternada, técnicas de expressão, riffs, arpejos e progressões. Cada exercício abre direto no Player com metrônomo e loop.',
    tip: 'Marque os exercícios concluídos para acompanhar sua evolução no painel de progresso.',
  },
  {
    tab: 'harmony',
    targetSelector: '[data-tour-id="nav-harmony"]',
    title: '4. Acordes, Escalas & Campos Harmônicos',
    description:
      'Consulte diagramas de acordes com som, visualize escalas completas no braço nos 12 tons e teste progressões prontas nos campos harmônicos maior e menor.',
    tip: 'Clique nas casas do braço da escala para ouvir cada nota com seu timbre atual.',
  },
  {
    tab: 'ear',
    targetSelector: '[data-tour-id="nav-ear"]',
    title: '5. Treinador de Ouvido Musical',
    description:
      'Desenvolva sua percepção com 5 modos: Notas, Subir ou Descer, Acordes, Distâncias de Intervalos e Escalas — tudo tocado com o timbre real da sua guitarra.',
    tip: 'Comece no modo Iniciante e avance para o Completo quando passar de 80% de precisão.',
  },
  {
    tab: 'guitars',
    targetSelector: '[data-tour-id="nav-guitars"]',
    title: '6. Guitarras & Anatomia',
    description:
      'Compare 6 modelos clássicos (Stratocaster, Les Paul, Telecaster, Superstrat, Semi-Acústica e SG) e inspecione todas as 20 partes e peças no diagrama interativo.',
    tip: 'Clique em "Ouvir" para comparar sem alterar seu timbre, ou em "Aplicar Timbre" para adotá-lo.',
  },
  {
    tab: 'guitarists',
    targetSelector: '[data-tour-id="nav-guitarists"]',
    title: '7. Guitarristas',
    description:
      'Decifre equipamento, escalas, técnicas, ritmo e a fórmula mental de grandes lendas e virtuosos da guitarra mundial e brasileira.',
    tip: 'Clique em "Ouvir Lick (Timbre Dele)" para escutar a frase característica com prévia de timbre.',
  },
  {
    tab: 'genres',
    targetSelector: '[data-tour-id="nav-genres"]',
    title: '8. Gêneros',
    description:
      'Explore a árvore evolutiva dos gêneros do rock e suas raízes, vendo progressões, afinações, BPM e ouvindo o som típico de cada estilo.',
    tip: 'Alterne entre "Linha do tempo" e "A–Z" ou filtre por família musical.',
  },
  {
    tab: 'tools',
    targetSelector: '[data-tour-id="nav-tools"]',
    title: '9. Metrônomo & Afinador de Precisão',
    description:
      'Use o metrônomo com subdivisões, acentuação clicável e Tap Tempo. Afine sua guitarra pelo microfone com detecção sub-Hz, calibração A4 e 6 afinações prontas.',
    tip: 'Toque em cada corda abaixo do afinador para ouvir o tom de referência de ouvido.',
  },
  {
    tab: 'recorder',
    targetSelector: '[data-tour-id="nav-recorder"]',
    title: '10. Gravador de Solos, MP3 & Progresso',
    description:
      'Grave suas performances e solos offline, exporte direto em MP3 (128/192/320 kbps) ou WAV e acompanhe suas metas, tempo de estudo e trilha de aprendizado em Progresso.',
    tip: 'Você pode rever este tour ou a tela de boas-vindas a qualquer momento clicando em "Tour" no topo.',
  },
];

interface AppTourOverlayProps {
  stepIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const AppTourOverlay: React.FC<AppTourOverlayProps> = ({
  stepIndex,
  onNext,
  onPrev,
  onClose,
}) => {
  const step = APP_TOUR_STEPS[stepIndex];
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const measure = () => {
      const el = document.querySelector(step.targetSelector) as HTMLElement | null;
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setRect(r);
          return;
        }
      }
      setRect(null);
    };
    measure();
    const timer = window.setTimeout(measure, 120);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measure);
    };
  }, [step.targetSelector]);

  const isLast = stepIndex === APP_TOUR_STEPS.length - 1;
  const pct = Math.round(((stepIndex + 1) / APP_TOUR_STEPS.length) * 100);

  // Compute safe popover position next to highlighted nav item on desktop, centered bottom on mobile
  const popoverStyle: React.CSSProperties =
    rect && window.innerWidth >= 1024
      ? {
          position: 'fixed',
          left: Math.min(window.innerWidth - 380, rect.right + 18),
          top: Math.max(20, Math.min(window.innerHeight - 290, rect.top - 12)),
          width: 356,
        }
      : {
          position: 'fixed',
          left: '50%',
          bottom: 'max(16px, env(safe-area-inset-bottom))',
          transform: 'translateX(-50%)',
          width: 'min(92vw, 380px)',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
        };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Click-catcher without dark overlay or opacity */}
      <div
        className="absolute inset-0 pointer-events-auto"
        onClick={onClose}
      />

      {/* Neon pastel spotlight ring around sidebar item (desktop) */}
      {rect && window.innerWidth >= 1024 && (
        <div
          className="pointer-events-none fixed rounded-xl transition-all duration-200"
          style={{
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
            border: '2.5px solid var(--accent)',
            boxShadow: '0 0 0 3px var(--accent-soft), 0 0 22px var(--accent-glow)',
          }}
        />
      )}

      {/* Solid Pastel Neon Guided Tour Card (zero opacity) */}
      <div
        style={popoverStyle}
        className="pointer-events-auto z-10 rounded-2xl p-4 sm:p-5 tour-pastel-neon"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tab text-[11px] font-bold text-[var(--accent-fg)]">
            Tour · Passo {stepIndex + 1} de {APP_TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] dark:hover:bg-[#3a2259]"
            aria-label="Fechar tour"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Solid neon progress bar */}
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full tour-pastel-neon-btn">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundImage: 'var(--accent-gradient)' }}
          />
        </div>

        <h3 className="mt-3.5 font-display text-base font-bold text-[var(--text-primary)]">
          {step.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {step.description}
        </p>

        <div className="mt-3 rounded-xl px-3 py-2 text-[11px] text-[var(--text-secondary)] tour-pastel-neon-box">
          <span className="font-semibold text-[var(--text-primary)]">Dica: </span>
          {step.tip}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-[var(--accent)]/25">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Pular tour
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={stepIndex === 0}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-45 tour-pastel-neon-btn"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar
            </button>
            <button
              type="button"
              onClick={isLast ? onClose : onNext}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-3.5 text-xs font-semibold transition-transform hover:scale-[1.02]"
              style={{ backgroundImage: 'var(--accent-gradient)', color: 'var(--accent-text)' }}
            >
              {isLast ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Concluir
                </>
              ) : (
                <>
                  Próximo
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
