import { useMemo, useState } from 'react';
import { fmt, kelompok } from '../data/analytics.ts';
import type { DataRow, UkuranKey } from '../types/dashboard.ts';

type StageMetric = 'pendapatan' | 'laba_kotor' | 'transaksi' | 'margin';

interface OutletMapStageProps {
  rows: DataRow[];
}

const METRIC_OPTIONS: { key: StageMetric; label: string; fmtType: 'rp' | 'int' | 'pct' }[] = [
  { key: 'pendapatan', label: 'Pendapatan', fmtType: 'rp' },
  { key: 'laba_kotor', label: 'Laba', fmtType: 'rp' },
  { key: 'transaksi', label: 'Transaksi', fmtType: 'int' },
  { key: 'margin', label: 'Margin', fmtType: 'pct' },
];

// Clean relative coordinates (0..100) for the 5 Malang branches
const BRANCH_POSITIONS: Record<string, { x: number; y: number }> = {
  'Soekarno Hatta': { x: 40, y: 24 },
  Dinoyo: { x: 24, y: 50 },
  Araya: { x: 64, y: 31 },
  Kayutangan: { x: 44, y: 69 },
  Sawojajar: { x: 68, y: 62 },
};

const FALLBACK_POSITIONS = [
  { x: 30, y: 32 },
  { x: 58, y: 28 },
  { x: 26, y: 62 },
  { x: 52, y: 66 },
  { x: 69, y: 54 },
];

export function OutletMapStage({ rows }: OutletMapStageProps) {
  const [metric, setMetric] = useState<StageMetric>('pendapatan');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const branches = useMemo(() => kelompok(rows, 'cabang', metric as UkuranKey), [rows, metric]);
  const topBranch = branches[0] ?? null;
  const activeBranch = useMemo(() => {
    if (selectedName) {
      const found = branches.find((b) => String(b.kunci) === selectedName);
      if (found) return found;
    }
    return topBranch;
  }, [branches, selectedName, topBranch]);

  const activeMetricDef = METRIC_OPTIONS.find((m) => m.key === metric) ?? METRIC_OPTIONS[0];

  const maxVal = useMemo(() => {
    const vals = branches.map((b) => b[metric] ?? 0);
    return Math.max(...vals, 1);
  }, [branches, metric]);

  const nodes = useMemo(
    () =>
      branches.map((b, i) => {
        const name = String(b.kunci);
        const pos = BRANCH_POSITIONS[name] ?? FALLBACK_POSITIONS[i % FALLBACK_POSITIONS.length];
        const ratio = Math.max(0.25, (b[metric] ?? 0) / maxVal);
        return { branch: b, name, pos, ratio, rank: i + 1 };
      }),
    [branches, metric, maxVal]
  );

  const activeNode = nodes.find((n) => activeBranch && n.name === String(activeBranch.kunci)) ?? nodes[0];

  return (
    <section id="peta" className="map-stage">
      {/* Decorative topographic moss contour lines & glowing route curve */}
      <svg className="map-stage-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="stageGlow" cx="38%" cy="48%" r="58%">
            <stop offset="0%" stopColor="rgba(143, 212, 68, 0.24)" />
            <stop offset="55%" stopColor="rgba(48, 86, 30, 0.14)" />
            <stop offset="100%" stopColor="rgba(8, 15, 7, 0)" />
          </radialGradient>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(232, 239, 226, 0.18)" />
            <stop offset="48%" stopColor="#d2fb6e" />
            <stop offset="100%" stopColor="rgba(232, 239, 226, 0.45)" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#stageGlow)" />
        {/* Route connecting the 5 cabang */}
        {nodes.length > 1 ? (
          <path
            d={nodes
              .map((n, idx) => {
                const px = (n.pos.x / 100) * 800;
                const py = (n.pos.y / 100) * 420;
                return idx === 0 ? `M ${px} ${py}` : `L ${px} ${py}`;
              })
              .join(' ')}
            fill="none"
            stroke="url(#routeGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.65"
          />
        ) : null}
        {activeNode && nodes[0] && activeNode.name !== nodes[0].name ? (
          <path
            d={`M ${(nodes[0].pos.x / 100) * 800} ${(nodes[0].pos.y / 100) * 420} Q 400 210 ${(activeNode.pos.x / 100) * 800} ${(activeNode.pos.y / 100) * 420}`}
            fill="none"
            stroke="#c8f464"
            strokeWidth="3"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeOpacity="0.8"
          />
        ) : null}
      </svg>

      {/* Top subtle stage caption */}
      <div className="map-stage-caption">
        <span className="stage-eyebrow">Peta Performa Cabang</span>
        <span className="stage-sub">Malang · {branches.length} cabang aktif</span>
      </div>

      {/* Right floating metric pill toggle (mirrors Crowd / Routes / Gates / Lights) */}
      <div className="stage-pills" role="tablist" aria-label="Metrik peta cabang">
        {METRIC_OPTIONS.map((opt) => {
          const isActive = opt.key === metric;
          return (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`stage-pill${isActive ? ' is-active' : ''}`}
              onClick={() => setMetric(opt.key)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Interactive Branch Nodes */}
      <div className="stage-nodes">
        {nodes.map(({ branch, name, pos, rank }) => {
          const isSelected = activeBranch && String(activeBranch.kunci) === name;
          return (
            <button
              key={name}
              type="button"
              className={`branch-node${isSelected ? ' is-selected' : ''}${rank === 1 ? ' is-top' : ''}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onClick={() => setSelectedName(name)}
              aria-label={`${name}: ${fmt(branch[metric], activeMetricDef.fmtType)}`}
            >
              <span className="branch-node-label">
                <span className="branch-node-dot" />
                {name}
                <span className="branch-node-val">
                  {fmt(branch[metric], activeMetricDef.fmtType, activeMetricDef.fmtType === 'rp')}
                </span>
              </span>
              <span className="branch-node-pin" />
            </button>
          );
        })}
      </div>

      {/* Bottom floating active callout pill (mirrors "Party 07 · On route") */}
      {activeBranch ? (
        <div className="stage-callout">
          <div className="callout-badge">
            <span className="callout-check" aria-hidden="true">✓</span>
            <strong>{String(activeBranch.kunci)}</strong>
            <span className="callout-divider">·</span>
            <span className="callout-tag">
              {topBranch && String(topBranch.kunci) === String(activeBranch.kunci)
                ? 'Top cabang'
                : 'Dipilih'}
            </span>
          </div>
          <div className="callout-metrics">
            <span>
              <em>Pendapatan</em> {fmt(activeBranch.pendapatan, 'rp', true)}
            </span>
            <span>
              <em>Laba</em> {fmt(activeBranch.laba_kotor, 'rp', true)}
            </span>
            <span>
              <em>Margin</em> {fmt(activeBranch.margin, 'pct')}
            </span>
          </div>
        </div>
      ) : null}

      <div className="stage-scale" aria-hidden="true">
        <span className="stage-scale-line" />
        <span>5 outlet</span>
      </div>
    </section>
  );
}
