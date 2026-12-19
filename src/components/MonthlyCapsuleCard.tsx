import { useMemo, useState } from 'react';
import { fmt, kelompok, labelNilai } from '../data/analytics.ts';
import { SEMUA } from '../data/config.ts';
import type { DataRow, DimensiKey } from '../types/dashboard.ts';
import { IconArrowUpRight, IconSwap } from './icons.tsx';

type ForecastMetric = 'pendapatan' | 'laba_kotor' | 'transaksi';

interface MonthlyCapsuleCardProps {
  allRows: DataRow[];
  selectedMonth: string;
  onMonthChange: (dimensi: DimensiKey, value: string) => void;
  onExpand?: () => void;
}

const METRIC_LABELS: Record<ForecastMetric, { title: string; fmt: 'rp' | 'int' }> = {
  pendapatan: { title: 'Pendapatan', fmt: 'rp' },
  laba_kotor: { title: 'Laba kotor', fmt: 'rp' },
  transaksi: { title: 'Transaksi', fmt: 'int' },
};

export function MonthlyCapsuleCard({
  allRows,
  selectedMonth,
  onMonthChange,
  onExpand,
}: MonthlyCapsuleCardProps) {
  const [metric, setMetric] = useState<ForecastMetric>('pendapatan');
  const [hovered, setHovered] = useState<string | null>(null);

  const monthly = useMemo(() => kelompok(allRows, 'bulan', metric), [allRows, metric]);

  const maxVal = useMemo(
    () => Math.max(...monthly.map((m) => m[metric] ?? 0), 1),
    [monthly, metric]
  );

  const peakKey = useMemo(() => {
    if (!monthly.length) return '';
    return String([...monthly].sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0))[0].kunci);
  }, [monthly, metric]);

  const monthOptions = useMemo(() => monthly.map((m) => String(m.kunci)), [monthly]);

  const cycleMetric = () => {
    setMetric((prev) =>
      prev === 'pendapatan' ? 'laba_kotor' : prev === 'laba_kotor' ? 'transaksi' : 'pendapatan'
    );
  };

  return (
    <section id="tren" className="glass-card forecast-card">
      <div className="card-head compact">
        <div>
          <h2 className="card-title">Tren Bulanan</h2>
          <p className="card-sub">
            {METRIC_LABELS[metric].title} per bulan · {monthly.length} bulan
          </p>
        </div>
        <div className="forecast-actions">
          <select
            className="pill-select"
            aria-label="Filter bulan"
            value={selectedMonth}
            onChange={(e) => onMonthChange('bulan', e.target.value)}
          >
            <option value={SEMUA}>Semua bulan</option>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {labelNilai('bulan', m)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="icon-circle-btn sm"
            onClick={cycleMetric}
            title="Ganti metrik (Pendapatan / Laba / Transaksi)"
            aria-label="Ganti metrik"
          >
            <IconSwap size={14} />
          </button>
          <button
            type="button"
            className="icon-circle-btn sm"
            onClick={onExpand}
            title="Lihat grafik detail"
            aria-label="Lihat grafik detail"
          >
            <IconArrowUpRight size={14} />
          </button>
        </div>
      </div>

      <div className="capsule-chart" role="img" aria-label={`Grafik ${METRIC_LABELS[metric].title} per bulan`}>
        {monthly.map((m) => {
          const key = String(m.kunci);
          const val = m[metric] ?? 0;
          const pct = Math.max(10, Math.round((val / maxVal) * 100));
          const isPeak = key === peakKey;
          const isSelected = selectedMonth !== SEMUA && selectedMonth === key;
          const shortMonth = labelNilai('bulan', key).split(' ')[0];
          const isDimmed = selectedMonth !== SEMUA && selectedMonth !== key;

          return (
            <button
              key={key}
              type="button"
              className={`capsule-col${isPeak ? ' is-peak' : ''}${isSelected ? ' is-selected' : ''}${isDimmed ? ' is-dimmed' : ''}`}
              onClick={() => onMonthChange('bulan', selectedMonth === key ? SEMUA : key)}
              onMouseEnter={() => setHovered(key)}
              onMouseLeave={() => setHovered(null)}
              title={`${labelNilai('bulan', key)}: ${fmt(val, METRIC_LABELS[metric].fmt)}`}
            >
              {hovered === key ? (
                <span className="capsule-tooltip">
                  {fmt(val, METRIC_LABELS[metric].fmt, METRIC_LABELS[metric].fmt === 'rp')}
                </span>
              ) : null}
              <div className="capsule-track">
                <div className="capsule-bar" style={{ height: `${pct}%` }} />
              </div>
              <span className="capsule-label">{shortMonth}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
