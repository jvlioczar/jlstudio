import React, { useEffect, useRef, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { AmpRigSettings } from '../types/studio';
import { GUITAR_PARTS, GUITAR_STYLES, GuitarPartInfo } from '../data/guitarShowcase';
import { guitarEngine } from '../lib/guitarAudioEngine';

interface GuitarsViewProps {
  selectedGuitarId: string;
  ampRig: AmpRigSettings;
  onApplyGuitarRig: (id: string, patch: Partial<AmpRigSettings>) => void;
}

export const GuitarsView: React.FC<GuitarsViewProps> = ({
  selectedGuitarId,
  ampRig,
  onApplyGuitarRig,
}) => {
  const [subView, setSubView] = useState<'styles' | 'anatomy'>('styles');
  const [selectedPart, setSelectedPart] = useState<GuitarPartInfo>(GUITAR_PARTS[11]); // Neck Pickup default
  const [partGroupFilter, setPartGroupFilter] = useState<string>('Todas');

  const filteredParts =
    partGroupFilter === 'Todas'
      ? GUITAR_PARTS
      : GUITAR_PARTS.filter((p) => p.group === partGroupFilter);

  const sampleReqRef = useRef(0);
  const restoreTimerRef = useRef<number | null>(null);
  const toneSnapshotRef = useRef<ReturnType<typeof guitarEngine.captureToneSnapshot> | null>(null);

  useEffect(() => {
    return () => {
      sampleReqRef.current += 1;
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
      }
      if (toneSnapshotRef.current) {
        const snap = toneSnapshotRef.current;
        toneSnapshotRef.current = null;
        void guitarEngine.restoreToneSnapshot(snap);
      }
    };
  }, []);

  const playGuitarSample = async (
    notes: number[],
    patch: Partial<AmpRigSettings>,
    applyGlobally?: string
  ) => {
    const reqId = ++sampleReqRef.current;
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }

    const nextRig: AmpRigSettings = { ...ampRig, ...patch };
    if (applyGlobally) {
      toneSnapshotRef.current = null;
      guitarEngine.unlockAutoNamForPreset();
      onApplyGuitarRig(applyGlobally, patch);
    } else if (!toneSnapshotRef.current) {
      toneSnapshotRef.current = guitarEngine.captureToneSnapshot();
    }

    await guitarEngine.prepareRigAndSoundfont(nextRig, { isPreview: !applyGlobally });
    if (sampleReqRef.current !== reqId) return;

    guitarEngine.applyRigSettings(nextRig, true);
    notes.forEach((m, i) => {
      guitarEngine.playGuitarNote(m, {
        durationSec: i === notes.length - 1 ? 1.4 : 0.65,
        startTimeOffset: i * 0.14,
        velocity: 0.85,
      });
    });

    if (!applyGlobally) {
      const totalMs = Math.max(1800, Math.round((notes.length * 0.14 + 1.45) * 1000));
      restoreTimerRef.current = window.setTimeout(() => {
        if (sampleReqRef.current !== reqId) return;
        const snap = toneSnapshotRef.current;
        toneSnapshotRef.current = null;
        if (snap) {
          void guitarEngine.restoreToneSnapshot(snap);
        } else {
          guitarEngine.applyRigSettings(ampRig, true);
        }
        restoreTimerRef.current = null;
      }, totalMs);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <section className="studio-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Guitarras
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Conheça os principais modelos de guitarra, ouça suas características e explore cada parte e peça do instrumento.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => setSubView('styles')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'styles'
                ? 'text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            style={subView === 'styles' ? { backgroundColor: 'var(--accent)' } : undefined}
          >
            Estilos de Guitarra
          </button>
          <button
            type="button"
            onClick={() => setSubView('anatomy')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'anatomy'
                ? 'text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            style={subView === 'anatomy' ? { backgroundColor: 'var(--accent)' } : undefined}
          >
            Partes e Peças (20)
          </button>
        </div>
      </section>

      {/* GUITAR STYLES GALLERY */}
      {subView === 'styles' && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {GUITAR_STYLES.map((g) => {
            const isActive = g.id === selectedGuitarId;
            return (
              <article
                key={g.id}
                className={`studio-panel flex flex-col overflow-hidden transition-all ${
                  isActive ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'hover:border-[var(--accent)]/40'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0e14]">
                  <img
                    src={g.image}
                    alt={`Guitarra modelo ${g.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain object-center transition-transform duration-300 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">{g.name}</h2>
                      <p className="text-xs text-zinc-300">{g.nickname}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {g.description}
                    </p>

                    <dl className="mt-4 divide-y divide-[var(--border-hairline)] text-xs">
                      <div className="flex justify-between gap-2 py-2">
                        <dt className="text-[var(--text-muted)]">Captadores</dt>
                        <dd className="text-right font-medium text-[var(--text-primary)]">{g.pickups}</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-2">
                        <dt className="text-[var(--text-muted)]">Corpo</dt>
                        <dd className="text-right font-medium text-[var(--text-primary)]">{g.bodyWood}</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-2">
                        <dt className="text-[var(--text-muted)]">Escala</dt>
                        <dd className="text-right font-medium text-[var(--text-primary)]">{g.neckScale}</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-2">
                        <dt className="text-[var(--text-muted)]">Ponte</dt>
                        <dd className="text-right font-medium text-[var(--text-primary)]">{g.bridge}</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-2">
                        <dt className="text-[var(--text-muted)]">Gêneros</dt>
                        <dd className="text-right font-medium text-[var(--accent-fg)]">{g.genres}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 flex items-center gap-2 pt-3 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => playGuitarSample(g.sampleNotes, g.rigPatch)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Ouvir
                    </button>
                    <button
                      type="button"
                      onClick={() => playGuitarSample(g.sampleNotes, g.rigPatch, g.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                    >
                      {isActive && <Check className="h-3.5 w-3.5" />}
                      {isActive ? 'Ativa no Estúdio' : 'Aplicar Timbre'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* COMPLETE 20-PART INTERACTIVE ANATOMY */}
      {subView === 'anatomy' && (
        <div className="grid gap-5 xl:grid-cols-12">
          {/* Interactive Guitar SVG Diagram */}
          <section className="studio-panel p-5 xl:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Diagrama Interativo da Guitarra Elétrica
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Clique em qualquer ponto numerado para inspecionar a peça
              </span>
            </div>

            <div className="w-full overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[#131215] p-3">
              <svg viewBox="0 0 920 340" className="min-w-[740px] w-full h-auto select-none">
                <defs>
                  <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#9a5022" />
                    <stop offset="50%" stopColor="#6c3112" />
                    <stop offset="100%" stopColor="#261108" />
                  </linearGradient>
                  <linearGradient id="neckGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d9b785" />
                    <stop offset="100%" stopColor="#a77d49" />
                  </linearGradient>
                  <linearGradient id="boardGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#35271f" />
                    <stop offset="100%" stopColor="#1e1510" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                <rect x="0" y="0" width="920" height="340" fill="#131215" />

                {/* Strap buttons */}
                <rect x="556" y="72" width="14" height="10" rx="3" fill="#d4d4d8" />
                <rect x="858" y="162" width="10" height="14" rx="3" fill="#d4d4d8" />

                {/* Guitar Body (Double cutaway Strat/Modern silhouette) */}
                <path
                  d="M 550 86
                     C 572 64, 622 66, 650 88
                     C 685 114, 725 56, 795 62
                     C 850 67, 868 122, 862 168
                     C 868 214, 848 274, 790 284
                     C 722 295, 680 232, 636 258
                     C 605 276, 565 268, 550 236
                     C 538 210, 540 198, 550 186
                     L 550 150
                     C 540 136, 536 108, 550 86 Z"
                  fill="url(#bodyGrad)"
                  stroke="#c88d55"
                  strokeWidth="1.5"
                />

                {/* Pickguard */}
                <path
                  d="M 578 134
                     C 608 118, 692 122, 726 140
                     L 730 220
                     C 752 232, 766 256, 756 276
                     C 732 288, 672 286, 646 272
                     C 626 260, 610 238, 588 228
                     C 568 218, 562 198, 578 134 Z"
                  fill="#eceae4"
                  opacity="0.92"
                />

                {/* Headstock */}
                <path
                  d="M 46 130
                     C 52 104, 134 102, 166 138
                     L 186 148
                     L 186 188
                     L 150 192
                     C 110 196, 68 190, 48 176
                     C 38 168, 40 146, 46 130 Z"
                  fill="url(#neckGrad)"
                  stroke="#b58d58"
                  strokeWidth="1.5"
                />

                {/* Truss rod cover */}
                <path d="M 150 156 L 176 160 L 176 176 L 150 180 Z" fill="#18181b" />

                {/* Tuners */}
                {[66, 86, 106, 126, 146, 166].map((tx, idx) => (
                  <g key={tx}>
                    <rect x={tx - 5} y={100 + idx * 2} width="10" height="16" rx="3" fill="#d4d4d8" />
                    <circle cx={tx} cy={134 + idx * 2.5} r="5" fill="#e4e4e7" stroke="#52525b" />
                  </g>
                ))}

                {/* Neck & Fretboard */}
                <rect x="184" y="148" width="372" height="40" rx="2" fill="url(#boardGrad)" />
                {/* Nut */}
                <rect x="184" y="147" width="6" height="42" fill="#f4f4f5" />

                {/* Frets */}
                {Array.from({ length: 22 }, (_, i) => {
                  const fx = 198 + i * 16.5;
                  return (
                    <line
                      key={i}
                      x1={fx}
                      y1="148"
                      x2={fx}
                      y2="188"
                      stroke="#d4d4d8"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />
                  );
                })}

                {/* Inlays */}
                {[2, 4, 6, 8, 11, 14, 16, 18, 20].map((idx) => {
                  const ix = 198 + idx * 16.5 + 8;
                  if (idx === 11) {
                    return (
                      <g key={idx}>
                        <circle cx={ix} cy="160" r="3" fill="#f4f4f5" opacity="0.85" />
                        <circle cx={ix} cy="176" r="3" fill="#f4f4f5" opacity="0.85" />
                      </g>
                    );
                  }
                  return <circle key={idx} cx={ix} cy="168" r="3" fill="#f4f4f5" opacity="0.85" />;
                })}

                {/* Pickups */}
                {/* Neck pickup */}
                <rect x="578" y="140" width="22" height="56" rx="10" fill="#18181b" stroke="#a1a1aa" />
                {/* Middle pickup */}
                <rect x="630" y="140" width="22" height="56" rx="10" fill="#18181b" stroke="#a1a1aa" />
                {/* Bridge pickup (angled humbucker vibe) */}
                <rect x="680" y="138" width="28" height="60" rx="5" fill="#27272a" stroke="#d4d4d8" />

                {/* Pickup poles */}
                {[589, 641, 688, 700].map((px) =>
                  [148, 156, 164, 172, 180, 188].map((py) => (
                    <circle key={`${px}-${py}`} cx={px} cy={py} r="1.7" fill="#d4d4d8" />
                  ))
                )}

                {/* Bridge & Tremolo */}
                <rect x="728" y="136" width="32" height="64" rx="4" fill="#d4d4d8" stroke="#52525b" />
                {[146, 154, 162, 170, 178, 186].map((sy) => (
                  <rect key={sy} x="734" y={sy - 2.5} width="16" height="5" rx="1" fill="#71717a" />
                ))}

                {/* Whammy Bar */}
                <path d="M 754 196 L 774 232 L 792 228" fill="none" stroke="#e4e4e7" strokeWidth="4" strokeLinecap="round" />

                {/* Pickup Selector Switch */}
                <rect x="636" y="256" width="36" height="8" rx="4" fill="#27272a" />
                <circle cx="656" cy="260" r="5" fill="#18181b" stroke="#d4d4d8" />

                {/* Volume & Tone Knobs */}
                <circle cx="700" cy="254" r="12" fill="#f4f4f5" stroke="#52525b" strokeWidth="1.5" />
                <circle cx="732" cy="270" r="11" fill="#f4f4f5" stroke="#52525b" strokeWidth="1.5" />
                <circle cx="762" cy="252" r="11" fill="#f4f4f5" stroke="#52525b" strokeWidth="1.5" />

                {/* Output Jack boat */}
                <ellipse cx="806" cy="264" rx="16" ry="8" transform="rotate(-25 806 264)" fill="#d4d4d8" />
                <circle cx="806" cy="264" r="4.5" fill="#18181b" />

                {/* Strings (drawn over neck & pickups) */}
                {[152, 158.4, 164.8, 171.2, 177.6, 184].map((sy, idx) => (
                  <line
                    key={sy}
                    x1={66 + idx * 20}
                    y1={134 + idx * 2.5}
                    x2={186}
                    y2={sy}
                    stroke="#f4f4f5"
                    strokeWidth={0.7 + idx * 0.14}
                    opacity="0.72"
                  />
                ))}
                {[152, 158.4, 164.8, 171.2, 177.6, 184].map((sy, idx) => (
                  <line
                    key={`b-${sy}`}
                    x1="186"
                    y1={sy}
                    x2="740"
                    y2={sy}
                    stroke="#f4f4f5"
                    strokeWidth={0.75 + idx * 0.16}
                    opacity="0.82"
                  />
                ))}

                {/* Interactive Hotspot Number Pins */}
                {GUITAR_PARTS.map((part) => {
                  const active = part.id === selectedPart.id;
                  return (
                    <g
                      key={part.id}
                      onClick={() => setSelectedPart(part)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={part.x}
                        cy={part.y}
                        r={active ? 13 : 10}
                        fill={active ? 'var(--accent)' : '#18181b'}
                        stroke={active ? '#ffffff' : 'var(--accent)'}
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <text
                        x={part.x}
                        y={part.y + 3.5}
                        textAnchor="middle"
                        fontSize={active ? '10' : '9'}
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill={active ? 'var(--accent-text)' : '#f4f4f5'}
                      >
                        {part.number}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Part Detail Card */}
            <div className="mt-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full font-mono-tab text-xs font-bold"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    {selectedPart.number}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {selectedPart.name}
                  </h3>
                </div>
                <span className="text-xs font-medium text-[var(--accent-fg)]">
                  {selectedPart.group}
                </span>
              </div>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{selectedPart.description}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-lg bg-[var(--bg-surface)] p-3 border border-[var(--border-hairline)]">
                  <span className="font-semibold text-[var(--text-primary)]">Impacto no timbre: </span>
                  <span className="text-[var(--text-secondary)]">{selectedPart.toneImpact}</span>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-3 border border-[var(--border-hairline)]">
                  <span className="font-semibold text-[var(--text-primary)]">Dica prática: </span>
                  <span className="text-[var(--text-secondary)]">{selectedPart.tip}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Complete Index List */}
          <aside className="studio-panel flex flex-col p-4 xl:col-span-4 max-h-[680px]">
            <div className="mb-3 flex flex-wrap gap-1 rounded-lg bg-[var(--bg-canvas)] p-1">
              {['Todas', 'Mão & Braço', 'Corpo & Eletrônica', 'Ferragens'].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setPartGroupFilter(grp)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    partGroupFilter === grp
                      ? 'text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  style={partGroupFilter === grp ? { backgroundColor: 'var(--accent)' } : undefined}
                >
                  {grp}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] pr-1">
              {filteredParts.map((part) => {
                const active = part.id === selectedPart.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSelectedPart(part)}
                    className={`flex w-full items-center gap-3 px-2.5 py-2.5 text-left transition-colors rounded-md ${
                      active
                        ? 'bg-[var(--accent-soft)]'
                        : 'hover:bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono-tab text-[11px] font-bold ${
                        active ? '' : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                      style={active ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' } : undefined}
                    >
                      {part.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className={`text-xs font-semibold truncate ${active ? 'text-[var(--accent-fg)]' : 'text-[var(--text-primary)]'}`}>
                        {part.name}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">{part.group}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
