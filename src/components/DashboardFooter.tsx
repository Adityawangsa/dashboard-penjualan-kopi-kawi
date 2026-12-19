import { useMemo } from 'react';
import { labelNilai, rp } from '../data/analytics.ts';
import type { DataRow } from '../types/dashboard.ts';

interface DashboardFooterProps {
  data: DataRow[];
}

export function DashboardFooter({ data }: DashboardFooterProps) {
  const periode = useMemo(() => {
    const bulan = [...new Set(data.map((r) => r.bulan))].sort();
    return `${labelNilai('bulan', bulan[0])}–${labelNilai('bulan', bulan[bulan.length - 1])}`;
  }, [data]);

  return (
    <footer id="footer" className="dashboard-footer">
      Sumber: <span>src/data/clean_data.csv</span> · {rp.format(data.length)} baris · periode{' '}
      {periode} · Definisi: AOV = total pendapatan ÷ jumlah transaksi unik (id_transaksi); margin
      kotor = laba kotor ÷ pendapatan.
    </footer>
  );
}
