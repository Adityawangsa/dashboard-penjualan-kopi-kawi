import { useMemo } from 'react';
import { fmt, kelompok, labelNilai, rp } from '../data/analytics.ts';
import type { AgregatResult, DataRow } from '../types/dashboard.ts';
import { IconArrowUpRight, IconBarChart, IconGauge, IconSwap, IconUsers } from './icons.tsx';

interface OverviewPanelProps {
  rows: DataRow[];
  total: AgregatResult;
  onExpand?: () => void;
}

function buildPolyline(values: number[], width: number, height: number, pad = 6): { line: string; area: string; lastX: number; lastY: number } {
  if (!values.length) {
    return { line: '', area: '', lastX: 0, lastY: height };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const stepX = values.length > 1 ? width / (values.length - 1) : width;

  const pts = values.map((v, i) => {
    const x = values.length > 1 ? i * stepX : width / 2;
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  return { line, area, lastX: last.x, lastY: last.y };
}

export function OverviewPanel({ rows, total, onExpand }: OverviewPanelProps) {
  const monthly = useMemo(() => kelompok(rows, 'bulan', 'pendapatan'), [rows]);
  const branches = useMemo(() => kelompok(rows, 'cabang', 'transaksi'), [rows]);

  const revSpark = useMemo(
    () => buildPolyline(monthly.map((m) => m.pendapatan), 180, 44, 5),
    [monthly]
  );

  const profitSpark = useMemo(
    () => buildPolyline(monthly.map((m) => m.laba_kotor), 180, 44, 6),
    [monthly]
  );

  const maxBranchTrx = useMemo(
    () => Math.max(...branches.map((b) => b.transaksi), 1),
    [branches]
  );

  const marginPct = Math.max(0, Math.min(100, (total.margin ?? 0) * 100));
  const peakMonth = useMemo(() => {
    if (!monthly.length) return null;
    return [...monthly].sort((a, b) => b.pendapatan - a.pendapatan)[0];
  }, [monthly]);

  // Semi-circle tick gauge math (echoing "91% Reached the center")
  const totalTicks = 28;
  const activeTicks = Math.round((marginPct / 100) * totalTicks);

  return (
    <section id="overview" className="glass-card overview-card">
      <div className="card-head">
        <div>
          <h2 className="card-title">Ringkasan Penjualan</h2>
          <p className="card-sub">Agregat aktual · clean_data.csv</p>
        </div>
        <button
          type="button"
          className="icon-circle-btn sm"
          onClick={onExpand}
          aria-label="Lihat grafik detail"
          title="Lihat grafik detail"
        >
          <IconArrowUpRight size={14} />
        </button>
      </div>

      <div className="overview-grid">
        {/* 1. Total Pendapatan */}
        <article className="mini-card">
          <div className="mini-head">
            <span>Total pendapatan</span>
            <IconBarChart size={14} className="mini-icon" />
          </div>
          <div className="mini-value-row">
            <strong className="mini-value">{fmt(total.pendapatan, 'rp', true)}</strong>
            <span className="status-pill lime">
              {peakMonth ? `Peak ${labelNilai('bulan', peakMonth.kunci).split(' ')[0]}` : 'Aktif'}
            </span>
          </div>
          <div className="mini-viz">
            <svg viewBox="0 0 180 44" className="spark-svg" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(200, 244, 100, 0.5)" />
                  <stop offset="100%" stopColor="rgba(200, 244, 100, 0)" />
                </linearGradient>
              </defs>
              {revSpark.area ? <path d={revSpark.area} fill="url(#revAreaGrad)" /> : null}
              {revSpark.line ? (
                <path d={revSpark.line} fill="none" stroke="#c8f464" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              ) : null}
            </svg>
          </div>
        </article>

        {/* 2. Jumlah Transaksi (lollipop dot chart per cabang) */}
        <article className="mini-card">
          <div className="mini-head">
            <span>Transaksi</span>
            <IconSwap size={14} className="mini-icon" />
          </div>
          <div className="mini-value-row">
            <strong className="mini-value">{rp.format(total.transaksi)}</strong>
            <span className="status-pill olive">{branches.length} cabang</span>
          </div>
          <div className="mini-viz lollipop-viz" aria-label="Distribusi transaksi per cabang">
            {branches.map((b, i) => {
              const hPct = Math.max(22, Math.round((b.transaksi / maxBranchTrx) * 100));
              const isPeak = i === 0;
              return (
                <div
                  key={String(b.kunci)}
                  className={`lollipop-col${isPeak ? ' is-peak' : ''}`}
                  title={`${String(b.kunci)}: ${rp.format(b.transaksi)} transaksi`}
                >
                  {isPeak ? <span className="lollipop-tag">Top</span> : null}
                  <div className="lollipop-stem" style={{ height: `${hPct}%` }}>
                    <span className="lollipop-dot" />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* 3. Laba Kotor */}
        <article className="mini-card">
          <div className="mini-head">
            <span>Laba kotor</span>
            <IconUsers size={14} className="mini-icon" />
          </div>
          <div className="mini-value-row">
            <strong className="mini-value">{fmt(total.laba_kotor, 'rp', true)}</strong>
            <span className="status-pill lime">AOV {fmt(total.aov, 'rp', true)}</span>
          </div>
          <div className="mini-viz">
            <svg viewBox="0 0 180 44" className="spark-svg" preserveAspectRatio="none" aria-hidden="true">
              {profitSpark.line ? (
                <>
                  <path
                    d={profitSpark.line}
                    fill="none"
                    stroke="rgba(232, 239, 226, 0.85)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={profitSpark.lastX} cy={profitSpark.lastY} r="3.5" fill="#c8f464" />
                </>
              ) : null}
            </svg>
          </div>
        </article>

        {/* 4. Margin Kotor (semi-circle radial tick gauge) */}
        <article className="mini-card">
          <div className="mini-head">
            <span>Margin kotor</span>
            <IconGauge size={14} className="mini-icon" />
          </div>
          <div className="gauge-wrap">
            <svg viewBox="0 0 160 88" className="gauge-svg" aria-hidden="true">
              {Array.from({ length: totalTicks }).map((_, i) => {
                const angleDeg = 180 + (i / (totalTicks - 1)) * 180;
                const rad = (angleDeg * Math.PI) / 180;
                const r1 = 56;
                const r2 = i <= activeTicks ? 65 : 62;
                const cx = 80;
                const cy = 78;
                const x1 = cx + r1 * Math.cos(rad);
                const y1 = cy + r1 * Math.sin(rad);
                const x2 = cx + r2 * Math.cos(rad);
                const y2 = cy + r2 * Math.sin(rad);
                const lit = i < activeTicks;
                return (
                  <line
                    key={i}
                    x1={x1.toFixed(1)}
                    y1={y1.toFixed(1)}
                    x2={x2.toFixed(1)}
                    y2={y2.toFixed(1)}
                    stroke={lit ? '#c8f464' : 'rgba(232, 239, 226, 0.16)'}
                    strokeWidth={lit ? '2.8' : '2'}
                    strokeLinecap="round"
                  />
                );
              })}
              <path
                d="M 32 78 A 48 48 0 0 1 128 78"
                fill="none"
                stroke="rgba(200, 244, 100, 0.18)"
                strokeWidth="3"
              />
            </svg>
            <div className="gauge-label">
              <strong>{fmt(total.margin, 'pct')}</strong>
              <span>SEMUA TRANSAKSI</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
