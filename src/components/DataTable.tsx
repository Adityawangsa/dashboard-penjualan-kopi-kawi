import { useMemo } from 'react';
import { fmt, kelompok, labelNilai } from '../data/analytics.ts';
import { UKURAN } from '../data/config.ts';
import type { AgregatResult, DataRow, TableConfig, UkuranKey } from '../types/dashboard.ts';

interface DataTableProps {
  config: TableConfig;
  rows: DataRow[];
  total: AgregatResult;
}

const DEFAULT_KOLOM: UkuranKey[] = ['pendapatan', 'transaksi', 'aov'];

export function DataTable({ config, rows, total }: DataTableProps) {
  const kolom = config.kolom || DEFAULT_KOLOM;
  const grup = useMemo(
    () => kelompok(rows, config.dimensi, config.urut || kolom[0], config.top),
    [rows, config.dimensi, config.urut, config.top, kolom]
  );

  return (
    <section id="tabel" className="glass-card detail-card table-card">
      <div className="card-head compact">
        <div>
          <h2 className="card-title">{config.judul || ''}</h2>
          <p className="card-sub">Performa lengkap berdasarkan filter aktif</p>
        </div>
        <span className="status-pill olive">{grup.length} baris</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{config.dimensi.replace('_', ' ')}</th>
              {kolom.map((k) => (
                <th key={k}>{UKURAN[k].label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grup.map((g) => (
              <tr key={String(g.kunci)}>
                <td>{labelNilai(config.dimensi, g.kunci)}</td>
                {kolom.map((k) => (
                  <td key={k}>{fmt(g[k], UKURAN[k].fmt)}</td>
                ))}
              </tr>
            ))}
            {config.top ? null : (
              <tr className="total">
                <td>Total</td>
                {kolom.map((k) => (
                  <td key={k}>{fmt(total[k], UKURAN[k].fmt)}</td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
