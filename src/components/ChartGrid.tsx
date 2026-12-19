import { useEffect, useRef } from 'react';
import { buildChartConfig } from '../data/analytics.ts';
import type { ChartConfig, ChartInstance, DataRow } from '../types/dashboard.ts';

interface ChartCardProps {
  id: string;
  config: ChartConfig;
  rows: DataRow[];
  onError: (msg: string) => void;
}

function ChartCard({ id, config, rows, onError }: ChartCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<ChartInstance | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    if (!window.Chart) {
      onError(
        'Chart.js tidak termuat (offline & vendor/chart.umd.min.js tidak ditemukan). Grafik tidak tampil.'
      );
      return;
    }
    if (canvasRef.current) {
      chartRef.current = new window.Chart(canvasRef.current, buildChartConfig(config, rows));
    }
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [config, rows, onError]);

  return (
    <div className="glass-card detail-card">
      <div className="card-head compact">
        <h2 className="card-title">{config.judul || ''}</h2>
      </div>
      <div className="chart-box">
        <canvas ref={canvasRef} id={id} />
      </div>
    </div>
  );
}

interface ChartGridProps {
  charts: ChartConfig[];
  rows: DataRow[];
  onError: (msg: string) => void;
}

export function ChartGrid({ charts, rows, onError }: ChartGridProps) {
  return (
    <section id="detail" className="grid-chart">
      {(charts || []).map((g, i) => (
        <ChartCard key={i} id={`g${i}`} config={g} rows={rows} onError={onError} />
      ))}
    </section>
  );
}
