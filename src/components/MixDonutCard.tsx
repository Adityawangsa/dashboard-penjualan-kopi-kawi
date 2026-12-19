import { useMemo, useState } from 'react';
import { kelompok, rp } from '../data/analytics.ts';
import type { AgregatResult, DataRow, DimensiKey } from '../types/dashboard.ts';

interface MixDonutCardProps {
  rows: DataRow[];
  total: AgregatResult;
}

const MIX_MODES: { key: DimensiKey; label: string; subtitle: string }[] = [
  { key: 'kanal', label: 'Kanal', subtitle: 'Proporsi transaksi per kanal' },
  { key: 'kategori', label: 'Kategori', subtitle: 'Proporsi pendapatan per kategori' },
  { key: 'metode_bayar', label: 'Bayar', subtitle: 'Proporsi transaksi per metode' },
];

const RING_COLORS = ['#c8f464', '#86be63', '#e8efe2', '#4c7542'];

export function MixDonutCard({ rows, total }: MixDonutCardProps) {
  const [mode, setMode] = useState<DimensiKey>('kanal');
  const activeMode = MIX_MODES.find((m) => m.key === mode) ?? MIX_MODES[0];

  const items = useMemo(() => {
    const metric = mode === 'kategori' ? 'pendapatan' : 'transaksi';
    const raw = kelompok(rows, mode, metric, 4);
    const sum = raw.reduce((acc, g) => acc + (g[metric] ?? 0), 0) || 1;
    return raw.map((g, i) => ({
      name: String(g.kunci),
      value: g[metric] ?? 0,
      pct: Math.round(((g[metric] ?? 0) / sum) * 100),
      color: RING_COLORS[i % RING_COLORS.length],
    }));
  }, [rows, mode]);

  const radii = [56, 46, 36, 26];

  return (
    <section id="bauran" className="glass-card mix-card">
      <div className="card-head compact">
        <div>
          <h2 className="card-title">Bauran {activeMode.label}</h2>
          <p className="card-sub">{activeMode.subtitle}</p>
        </div>
        <div className="mini-toggle" role="tablist" aria-label="Pilih dimensi bauran">
          {MIX_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={mode === m.key}
              className={mode === m.key ? 'is-active' : ''}
              onClick={() => setMode(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mix-body">
        <div className="mix-ring-wrap">
          <svg viewBox="0 0 132 132" className="mix-ring-svg" aria-hidden="true">
            {items.map((item, idx) => {
              const r = radii[idx] ?? 22;
              const circ = 2 * Math.PI * r;
              const dash = (Math.max(4, item.pct) / 100) * circ * 0.85;
              return (
                <g key={item.name}>
                  <circle
                    cx="66"
                    cy="66"
                    r={r}
                    fill="none"
                    stroke="rgba(232, 239, 226, 0.08)"
                    strokeWidth="6.5"
                  />
                  <circle
                    cx="66"
                    cy="66"
                    r={r}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={`${dash.toFixed(1)} ${circ.toFixed(1)}`}
                    transform="rotate(-90 66 66)"
                  />
                </g>
              );
            })}
          </svg>
          <div className="mix-center">
            <strong>{rp.format(total.transaksi)}</strong>
            <span>TRANSAKSI</span>
          </div>
        </div>

        <ul className="mix-legend">
          {items.map((item) => (
            <li key={item.name} className="mix-legend-item">
              <div className="mix-legend-label">
                <span className="mix-dot" style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
              </div>
              <strong>{item.pct}%</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
