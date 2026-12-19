import { useMemo } from 'react';
import { fmt, kelompok, rp } from '../data/analytics.ts';
import type { AgregatResult, DataRow } from '../types/dashboard.ts';

interface PerformanceStripProps {
  rows: DataRow[];
  total: AgregatResult;
}

export function PerformanceStrip({ rows, total }: PerformanceStripProps) {
  const topBranch = useMemo(() => kelompok(rows, 'cabang', 'pendapatan')[0] ?? null, [rows]);
  const marginPct = Math.max(0, Math.min(100, (total.margin ?? 0) * 100));
  const filledSegments = Math.round((marginPct / 100) * 4);
  const initials = topBranch
    ? String(topBranch.kunci)
        .split(' ')
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'KK';

  return (
    <section className="glass-card strip-card">
      <div className="strip-top">
        <div className="strip-left">
          <span className="strip-eyebrow">Performa Terbaik</span>
          <div className="strip-title">
            {topBranch ? String(topBranch.kunci) : '–'}
            <span className="strip-sep">·</span>
            <span>{rp.format(total.qty)} item terjual</span>
          </div>
        </div>
        <div className="strip-right">
          <span className="strip-avatar">{initials}</span>
          <div className="strip-meta">
            <span className="strip-eyebrow">Rata-rata Item/Trx</span>
            <strong>{fmt(total.item_per_transaksi, 'dec')}</strong>
          </div>
        </div>
      </div>

      <div className="strip-progress-meta">
        <span>Margin kotor {filledSegments}/4 kuartil</span>
        <strong>{fmt(total.margin, 'pct')}</strong>
      </div>
      <div className="strip-segments" aria-label={`Margin kotor ${fmt(total.margin, 'pct')}`}>
        {[0, 1, 2, 3].map((idx) => {
          const segFill = Math.max(0, Math.min(100, (marginPct - idx * 25) * 4));
          return (
            <div key={idx} className="strip-seg">
              <div className="strip-seg-fill" style={{ width: `${segFill}%` }} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
