import React from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Ear,
  ExternalLink,
  GitBranch,
  Guitar,
  Headphones,
  Lightbulb,
  Mic,
  Music,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { StudioTab } from '../types/studio';

interface AboutViewProps {
  onNavigate: (tab: StudioTab) => void;
}

const STUDIO_MODULES: Array<{
  tab: StudioTab;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { tab: 'rig', title: 'Timbre & Amplificadores', desc: 'Simulador global com 6 amps, pedais, bancos SoundFont, NAM (WebAssembly) e IRs reais.', icon: SlidersHorizontal },
  { tab: 'player', title: 'Tab Player em Tempo Real', desc: 'Importa Guitar Pro e MIDI, braço animado, Loop A-B, velocidade e backing track.', icon: Music },
  { tab: 'exercises', title: 'Biblioteca de Exercícios', desc: 'Palhetada alternada, técnicas, riffs, arpejos e levadas de diversos estilos.', icon: BookOpen },
  { tab: 'harmony', title: 'Acordes, Escalas & Harmonia', desc: 'Diagramas sonoros, escalas nos 12 tons e campos harmônicos completos.', icon: Headphones },
  { tab: 'ear', title: 'Treinador de Ouvido', desc: '5 modos práticos de percepção musical usando o timbre da sua guitarra.', icon: Ear },
  { tab: 'guitars', title: 'Guitarras', desc: 'Modelos clássicos com áudio comparativo e diagrama de 20 peças.', icon: Guitar },
  { tab: 'guitarists', title: 'Guitarristas', desc: 'Setup, escalas, técnicas e licks de grandes nomes e virtuosos do mundo.', icon: Users },
  { tab: 'genres', title: 'Gêneros', desc: 'Árvore evolutiva com raízes, progressões, BPM, afinações e timbres de cada estilo.', icon: GitBranch },
  { tab: 'tools', title: 'Metrônomo & Afinador', desc: 'Metrônomo com subdivisões e afinador cromático de alta precisão pelo microfone.', icon: Activity },
  { tab: 'recorder', title: 'Gravador & Exportador MP3', desc: 'Grave seus solos offline e exporte diretamente em MP3 ou WAV.', icon: Mic },
  { tab: 'stats', title: 'Progresso & Evolução', desc: 'Estatísticas de estudo, metas diárias e trilha do zero ao palco.', icon: BarChart3 },
];

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="JL Guitar Studio"
            className="h-12 w-12 rounded-2xl border border-[var(--border-hairline)]"
          />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Sobre o JL Guitar Studio
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Estúdio completo de prática, teoria, ouvido e timbre — <strong>JL</strong> vem de <strong>Julio e Luciano</strong>.
            </p>
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          O <span className="font-semibold text-[var(--text-primary)]">JL Guitar Studio</span> (de <strong className="text-[var(--text-primary)]">Julio e Luciano</strong>) nasceu para reunir, em um único ambiente profissional e acessível, tudo o que um guitarrista precisa para evoluir do primeiro acorde até solos virtuosos: prática de tablaturas em tempo real, percepção musical, teoria aplicada, história e lógica dos gêneros e dos grandes mestres da guitarra, além de um motor híbrido realista padrão que combina SoundFonts reais com física de captadores, amplificadores neurais NAM e gabinetes IR em todo o estúdio.
        </p>
      </div>

      {/* Creators / Ideas Credit Card */}
      <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-fg)]">
          <Lightbulb className="h-4 w-4" />
          Créditos & Idealização
        </div>
        <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
          Julio e Luciano (daí vem o JL)
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Um projeto colaborativo que une concepção de produto, engenharia de áudio/software e revisão musical criteriosa para oferecer um estúdio confiável e voltado à prática real de quem toca guitarra todos os dias.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-start gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                JP
              </div>
              <div>
                <div className="font-display text-base font-bold text-[var(--text-primary)]">
                  Julio Cesar Prava
                </div>
                <div className="text-xs font-medium text-[var(--accent-fg)]">
                  Idealização, Desenvolvimento & Curadoria
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Concepção do estúdio, arquitetura e programação das ferramentas interativas, motor de áudio e curadoria geral de recursos.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-start gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                LC
              </div>
              <div>
                <div className="font-display text-base font-bold text-[var(--text-primary)]">
                  Luciano Carlos Cunha
                </div>
                <div className="text-xs font-medium text-[var(--accent-fg)]">
                  Revisão Técnica & Curadoria de Teoria Musical e Guitarra
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Revisão de conteúdo e curadoria didática em teoria musical, harmonia, escalas e referências práticas de guitarra.
                </p>
                <a
                  href="https://lucianocarloscunha.com/teoria-musical/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-fg)] hover:underline"
                >
                  Teoria Musical — lucianocarloscunha.com
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modules Map */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          O que você encontra no estúdio
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STUDIO_MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.tab}
                type="button"
                onClick={() => onNavigate(m.tab)}
                className="flex flex-col items-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-surface-2)]"
              >
                <Icon className="h-4 w-4 text-[var(--accent-fg)]" />
                <div className="mt-2 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {m.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Audio & Offline References */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Tecnologias & Referências Abertas
        </h2>
        <ul className="mt-3 flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Bancos de Timbres (SoundFonts):</strong>{' '}
              FluidR3_GM, FatBoy e MusyngKite distribuídos via{' '}
              <a
                href="https://github.com/gleitz/midi-js-soundfonts"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                gleitz/midi-js-soundfonts
              </a>{' '}
              com cache local em IndexedDB e modelagem física em AudioWorklet como alternativa offline. Referência curada a partir do guia{' '}
              <a
                href="https://simplesoundbank.com/guides/best-free-soundfonts/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                SimpleSoundBank — Best Free SoundFonts
              </a>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Modelagem Neural de Amplificadores & IRs (NAM):</strong>{' '}
              Motor{' '}
              <a
                href="https://github.com/tone-3000/nam-wasm"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                tone-3000/nam-wasm
              </a>{' '}
              (licença MIT, baseado em{' '}
              <a
                href="https://github.com/sdatkinson/NeuralAmpModelerCore"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                Neural Amp Modeler
              </a>
              ) e biblioteca comunitária de capturas <span className="font-mono-tab">.nam</span> e Impulse Responses <span className="font-mono-tab">.wav</span> de{' '}
              <a
                href="https://www.tone3000.com/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                TONE3000
              </a>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Árvore de Gêneros:</strong> Referência taxonômica inspirada no projeto BiblioVerse — Types of Rock (typesofrock.biblioverse.org).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Referência Bibliográfica de Teoria:</strong>{' '}
              Conteúdo autoral inspirado em tópicos clássicos estudados em{' '}
              <a
                href="https://lucianocarloscunha.com/teoria-musical/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                lucianocarloscunha.com/teoria-musical
              </a>{' '}
              e na obra de referência <em>Compêndio de Teoria Elementar da Música</em> (Osvaldo Lacerda, Ricordi Brasileira, 1967).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Exercícios, Progressões MIDI &amp; Referências de Ferramentas Abertas:</strong>{' '}
              <a
                href="https://github.com/gbartolini/guitar-pro-exercises"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                gbartolini/guitar-pro-exercises
              </a>{' '}
              (CC0-1.0 · exercícios de técnica para Guitar Pro),{' '}
              <a
                href="https://github.com/ldrolez/free-midi-chords"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                ldrolez/free-midi-chords
              </a>{' '}
              (MIT · referência para nossa biblioteca de progressões modais e exportador <span className="font-mono-tab">.mid</span>),{' '}
              <a
                href="https://github.com/asigalov61/awesome-midi-repos"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                asigalov61/awesome-midi-repos
              </a>{' '}
              (diretório de acervos MIDI abertos),{' '}
              <a
                href="https://github.com/ejq17/tabscribe"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                ejq17/tabscribe
              </a>{' '}
              (PWA offline de transcrição para tablaturas) e{' '}
              <a
                href="https://github.com/Artemarius/PickHero"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-fg)] underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)]"
              >
                Artemarius/PickHero
              </a>{' '}
              (app desktop com detecção de afinação/notas em tempo real via microfone).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
            <span>
              <strong className="text-[var(--text-primary)]">Privacidade &amp; Dados Locais:</strong> Seus progressos, músicas, gravações MP3/WAV, bancos de samples e modelos NAM/IR ficam salvos localmente no seu navegador (com exportação/importação de backup em JSON na aba Progresso).
            </span>
          </li>
        </ul>
      </div>

      {/* Public Domain & Creative Commons Guide */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Acervo em Domínio Público &amp; Creative Commons
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          Todas as tablaturas clássicas, de blues, choro e folk incluídas no app são <strong>arranjos didáticos originais</strong> feitos para o JL Guitar Studio — sem cópia de transcrições modernas, edições comerciais ou gravações recentes. Para estudar partituras históricas completas e faixas livres:
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <a
            href="https://imslp.org/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <span>IMSLP (Partituras em Domínio Público)</span>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
          </a>
          <a
            href="https://www.mutopiaproject.org/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <span>Mutopia Project (Violão Clássico Livre)</span>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
          </a>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
          Dica de licenças Creative Commons: <strong>CC-BY</strong> (ex.: Scott Buckley, Jonathan Coulton) permite usar e adaptar dando crédito ao autor; <strong>CC BY-NC-SA</strong> (ex.: <em>Ghosts I–IV</em> e <em>V–VI</em> do Nine Inch Nails) permite uso não comercial mantendo a mesma licença.
        </p>
      </div>
    </div>
  );
};
