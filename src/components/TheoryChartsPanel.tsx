import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { NOTE_NAMES } from '../data/guitarLibrary';
import { guitarEngine } from '../lib/guitarAudioEngine';

const INTERVALS = [
  { semi: 0, code: 'T', name: 'Tônica', dist: '0 ST', color: '#2563eb' },
  { semi: 1, code: 'b2', name: '2ª menor', dist: '½ T', color: '#64748b' },
  { semi: 2, code: '2M', name: '2ª Maior', dist: '1 T', color: '#0ea5e9' },
  { semi: 3, code: 'b3', name: '3ª menor', dist: '1½ T', color: '#f59e0b' },
  { semi: 4, code: '3M', name: '3ª Maior', dist: '2 T', color: '#10b981' },
  { semi: 5, code: '4J', name: '4ª Justa', dist: '2½ T', color: '#06b6d4' },
  { semi: 6, code: 'b5', name: 'Trítono', dist: '3 T', color: '#ef4444' },
  { semi: 7, code: '5J', name: '5ª Justa', dist: '3½ T', color: '#8b5cf6' },
  { semi: 8, code: 'b6', name: '6ª menor', dist: '4 T', color: '#ec4899' },
  { semi: 9, code: '6M', name: '6ª Maior', dist: '4½ T', color: '#14b8a6' },
  { semi: 10, code: 'b7', name: '7ª menor', dist: '5 T', color: '#f97316' },
  { semi: 11, code: '7M', name: '7ª Maior', dist: '5½ T', color: '#e11d48' },
  { semi: 12, code: '8J', name: 'Oitava', dist: '6 T', color: '#2563eb' },
];

const SCALE_FORMULAS = [
  { id: 'major', name: 'Escala Maior', steps: ['T', 'T', 'ST', 'T', 'T', 'T', 'ST'], semis: [0, 2, 4, 5, 7, 9, 11, 12] },
  { id: 'minor', name: 'Menor Natural', steps: ['T', 'ST', 'T', 'T', 'ST', 'T', 'T'], semis: [0, 2, 3, 5, 7, 8, 10, 12] },
  { id: 'penta-min', name: 'Pentatônica Menor', steps: ['1½T', 'T', 'T', '1½T', 'T'], semis: [0, 3, 5, 7, 10, 12] },
  { id: 'penta-maj', name: 'Pentatônica Maior', steps: ['T', 'T', '1½T', 'T', '1½T'], semis: [0, 2, 4, 7, 9, 12] },
];

const FIELD_MODES = {
  major: [
    { deg: 'I', semi: 0, qual: '', fn: 'Tônica', level: 18, desc: 'Repouso / Casa', color: '#10b981' },
    { deg: 'ii', semi: 2, qual: 'm', fn: 'Subdominante', level: 50, desc: 'Prepara V ou IV', color: '#3b82f6' },
    { deg: 'iii', semi: 4, qual: 'm', fn: 'Tônica rel.', level: 26, desc: 'Substitui I (suave)', color: '#10b981' },
    { deg: 'IV', semi: 5, qual: '', fn: 'Subdominante', level: 56, desc: 'Afastamento', color: '#3b82f6' },
    { deg: 'V', semi: 7, qual: '7', fn: 'Dominante', level: 88, desc: 'Alta tensão → I', color: '#f59e0b' },
    { deg: 'vi', semi: 9, qual: 'm', fn: 'Relativa Menor', level: 28, desc: 'Tônica nostálgica', color: '#10b981' },
    { deg: 'vii°', semi: 11, qual: 'm7(b5)', fn: 'Sensível', level: 94, desc: 'Tensão máx. → I', color: '#ef4444' },
  ],
  minor: [
    { deg: 'i', semi: 0, qual: 'm', fn: 'Tônica', level: 18, desc: 'Repouso menor', color: '#10b981' },
    { deg: 'ii°', semi: 2, qual: 'm7(b5)', fn: 'Subdominante', level: 68, desc: 'Tensão pré-V', color: '#f59e0b' },
    { deg: 'III', semi: 3, qual: '', fn: 'Relativa Maior', level: 26, desc: 'Brilho aberto', color: '#10b981' },
    { deg: 'iv', semi: 5, qual: 'm', fn: 'Subdominante', level: 54, desc: 'Afastamento', color: '#3b82f6' },
    { deg: 'v', semi: 7, qual: 'm', fn: 'Dominante suave', level: 74, desc: 'Tensão modal', color: '#f59e0b' },
    { deg: 'VI', semi: 8, qual: '', fn: 'Subdominante', level: 48, desc: 'Apoio dramático', color: '#3b82f6' },
    { deg: 'VII', semi: 10, qual: '', fn: 'Subtônica', level: 82, desc: 'Empurra p/ i ou III', color: '#ef4444' },
  ],
};

function triadMidis(rootIdx: number, qual: string): number[] {
  const base = 48 + rootIdx;
  if (qual === 'm') return [base, base + 3, base + 7];
  if (qual === '7') return [base, base + 4, base + 7, base + 10];
  if (qual === 'm7(b5)') return [base, base + 3, base + 6, base + 10];
  return [base, base + 4, base + 7];
}

export const TheoryChartsPanel: React.FC = () => {
  const [rootIdx, setRootIdx] = useState(0); // C
  const [formulaId, setFormulaId] = useState('major');
  const [fieldMode, setFieldMode] = useState<'major' | 'minor'>('major');

  const formula = SCALE_FORMULAS.find((f) => f.id === formulaId) ?? SCALE_FORMULAS[0];
  const activeSemiSet = useMemo(() => new Set(formula.semis), [formula]);
  const fieldDegrees = FIELD_MODES[fieldMode];

  const playInterval = (semi: number) => {
    const baseMidi = 52 + rootIdx;
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playGuitarNote(baseMidi, { durationSec: 0.75, velocity: 0.8 });
      window.setTimeout(() => {
        guitarEngine.playGuitarNote(baseMidi + semi, { durationSec: 1.0, velocity: 0.82 });
      }, 320);
    });
  };

  const playFieldChord = (semi: number, qual: string) => {
    const r = (rootIdx + semi) % 12;
    void guitarEngine.prepareRigAndSoundfont().then(() => {
      guitarEngine.playChord(triadMidis(r, qual), true, 1.6, 0.8);
    });
  };

  // Build SVG tension curve points
  const chartW = 700;
  const chartH = 190;
  const padX = 52;
  const stepX = (chartW - padX * 2) / (fieldDegrees.length - 1);
  const points = fieldDegrees.map((d, i) => ({
    x: padX + i * stepX,
    y: chartH - 36 - (d.level / 100) * (chartH - 68),
    ...d,
    symbol: `${NOTE_NAMES[(rootIdx + d.semi) % 12]}${d.qual}`,
  }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartH - 32} L ${points[0].x} ${chartH - 32} Z`;

  return (
    <div className="flex flex-col gap-5">
      {/* Shared root selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Tom de Referência para os Gráficos
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Escolha a tônica e clique nos blocos ou pontos para ouvir os intervalos e tensões reais.
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {NOTE_NAMES.map((n, idx) => (
            <button
              key={n}
              type="button"
              onClick={() => setRootIdx(idx)}
              className={`h-8 w-8 rounded-md font-mono-tab text-xs font-semibold transition-colors ${
                rootIdx === idx
                  ? 'text-[var(--accent-text)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={rootIdx === idx ? { backgroundColor: 'var(--accent)' } : undefined}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* 1. GRÁFICO DE INTERVALOS (TOM & SEMITOM) */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Gráfico de Intervalos (Tom &amp; Semitom)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Cada casa no braço da guitarra equivale a <strong>1 semitom (ST)</strong>. Duas casas = <strong>1 tom (T)</strong>.
            </p>
          </div>
          <select
            value={formulaId}
            onChange={(e) => setFormulaId(e.target.value)}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            {SCALE_FORMULAS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.steps.join(' - ')})
              </option>
            ))}
          </select>
        </div>

        {/* Formula step blocks */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {formula.semis.map((semi, i) => {
            const note = NOTE_NAMES[(rootIdx + semi) % 12];
            const step = formula.steps[i];
            return (
              <React.Fragment key={`${semi}-${i}`}>
                <button
                  type="button"
                  onClick={() => playInterval(semi)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent-fg)] hover:brightness-110"
                >
                  <span>{note}</span>
                  <span className="font-mono-tab text-[10px] opacity-80">
                    {INTERVALS[semi].code}
                  </span>
                </button>
                {step && (
                  <span className="rounded bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tab text-[10px] font-bold text-[var(--text-secondary)]">
                    +{step}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Visual 12-semitone ruler */}
        <div className="mt-5 overflow-x-auto pb-1">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1">
              {INTERVALS.map((iv) => {
                const inScale = activeSemiSet.has(iv.semi);
                const note = NOTE_NAMES[(rootIdx + iv.semi) % 12];
                return (
                  <button
                    key={iv.semi}
                    type="button"
                    onClick={() => playInterval(iv.semi)}
                    className={`flex flex-col items-center rounded-lg border p-2 transition-all hover:scale-[1.03] ${
                      inScale
                        ? 'border-transparent text-white shadow-sm'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-60 hover:opacity-100'
                    }`}
                    style={inScale ? { backgroundColor: iv.color } : undefined}
                    title={`Ouvir ${NOTE_NAMES[rootIdx]} → ${note} (${iv.name}, ${iv.dist})`}
                  >
                    <span className="font-mono-tab text-[10px] font-bold">
                      +{iv.semi}c
                    </span>
                    <span className="mt-1 font-display text-sm font-bold">{note}</span>
                    <span className="mt-0.5 font-mono-tab text-[10px] font-semibold">{iv.code}</span>
                    <span className="mt-0.5 text-[9px] leading-tight opacity-90">{iv.dist}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono-tab text-[10px] text-[var(--text-muted)]">
              <span>Casa 0 (Tônica)</span>
              <span>← 1 casa = ½ tom (ST) · 2 casas = 1 tom (T) →</span>
              <span>Casa 12 (Oitava)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GRÁFICO DE CAMPO HARMÔNICO (CURVA DE TENSÃO E FUNÇÕES) */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Gráfico de Campo Harmônico (Tensão &amp; Resolução)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Entenda visualmente quais acordes dão <strong>repouso</strong> (verde), <strong>movimento</strong> (azul) ou <strong>tensão que pede volta ao I</strong> (laranja/vermelho).
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
            <button
              type="button"
              onClick={() => setFieldMode('major')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                fieldMode === 'major'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {NOTE_NAMES[rootIdx]} Maior
            </button>
            <button
              type="button"
              onClick={() => setFieldMode('minor')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                fieldMode === 'minor'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {NOTE_NAMES[rootIdx]}m Natural
            </button>
          </div>
        </div>

        {/* SVG Tension Curve */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="min-w-[600px] w-full select-none" role="img" aria-label="Curva de tensão do campo harmônico">
            <defs>
              <linearGradient id="harmonicTensionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal guide lines */}
            {[
              { label: 'Tensão Alta', y: 32 },
              { label: 'Movimento', y: 92 },
              { label: 'Repouso', y: 146 },
            ].map((g) => (
              <g key={g.label}>
                <line x1={padX - 10} y1={g.y} x2={chartW - padX + 10} y2={g.y} stroke="var(--border-hairline)" strokeDasharray="4 4" />
                <text x="6" y={g.y + 3} fontSize="9" fill="var(--text-muted)">
                  {g.label}
                </text>
              </g>
            ))}

            {/* Area & tension curve */}
            <path d={areaPath} fill="url(#harmonicTensionFill)" />
            <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />

            {/* Curved resolution arrow from V back to I */}
            <path
              d={`M ${points[4].x} ${points[4].y - 16} Q ${(points[4].x + points[0].x) / 2} 2 ${points[0].x} ${points[0].y - 18}`}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeDasharray="5 3"
              opacity="0.85"
            />
            <text
              x={(points[4].x + points[0].x) / 2}
              y="14"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#f59e0b"
            >
              Cadência V → I (resolução clássica)
            </text>

            {/* Interactive degree nodes */}
            {points.map((p) => (
              <g
                key={p.deg}
                onClick={() => playFieldChord(p.semi, p.qual)}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.y} r="13" fill={p.color} stroke="var(--bg-canvas)" strokeWidth="2.5" />
                <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="JetBrains Mono, monospace">
                  {p.deg}
                </text>
                <text x={p.x} y={chartH - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" fontFamily="JetBrains Mono, monospace">
                  {p.symbol}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Function Legend + Clickable Cards */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
          {points.map((p) => (
            <button
              key={p.deg}
              type="button"
              onClick={() => playFieldChord(p.semi, p.qual)}
              className="flex flex-col items-start rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-left transition-colors hover:border-[var(--accent)]"
            >
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1 font-mono-tab text-[10px] font-bold" style={{ color: p.color }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.deg}
                </span>
                <Volume2 className="h-3 w-3 text-[var(--text-muted)]" />
              </div>
              <div className="mt-0.5 font-display text-base font-bold text-[var(--text-primary)]">{p.symbol}</div>
              <div className="text-[10px] font-semibold text-[var(--text-secondary)]">{p.fn}</div>
              <div className="text-[9px] text-[var(--text-muted)]">{p.desc}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
