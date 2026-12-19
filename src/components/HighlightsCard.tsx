import { useMemo, useState } from 'react';
import { fmt, kelompok, rp } from '../data/analytics.ts';
import type { AgregatResult, DataRow, DimensiKey } from '../types/dashboard.ts';

interface HighlightsCardProps {
  rows: DataRow[];
  total: AgregatResult;
}

const MODES: { key: DimensiKey; label: string }[] = [
  { key: 'produk', label: 'Produk' },
  { key: 'cabang', label: 'Cabang' },
  { key: 'kanal', label: 'Kanal' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function HighlightsCard({ rows, total }: HighlightsCardProps) {
  const [mode, setMode] = useState<DimensiKey>('produk');

  const topItems = useMemo(() => kelompok(rows, mode, 'pendapatan', 3), [rows, mode]);

  const cycleMode = () => {
    setMode((prev) => (prev === 'produk' ? 'cabang' : prev === 'cabang' ? 'kanal' : 'produk'));
  };

  return (
    <section className="glass-card messages-card">
      <div className="card-head compact">
        <h2 className="card-title">
          Top {MODES.find((m) => m.key === mode)?.label}
        </h2>
        <button type="button" className="text-action-btn" onClick={cycleMode}>
          Ganti tampilan
        </button>
      </div>

      <ul className="messages-list">
        {topItems.map((item, idx) => {
          const name = String(item.kunci);
          const share = total.pendapatan ? (item.pendapatan / total.pendapatan) * 100 : 0;
          return (
            <li key={name} className="message-item">
              <span className={`message-avatar${idx === 0 ? ' is-lime' : ''}`}>
                {getInitials(name)}
              </span>
              <div className="message-body">
                <div className="message-title">{name}</div>
                <div className="message-sub">
                  {fmt(item.pendapatan, 'rp', true)} · {rp.format(item.qty)} item
                </div>
              </div>
              <span className="message-time">{share.toFixed(1)}%</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
