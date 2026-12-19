import { fmt, kelompok, labelNilai } from '../data/analytics.ts';
import { KPI_KHUSUS, UKURAN } from '../data/config.ts';
import type { AgregatResult, DataRow, KpiKey, KpiKhususKey, UkuranKey } from '../types/dashboard.ts';

interface KpiCardProps {
  label: string;
  value: string;
  note?: string;
  compact?: boolean;
}

function KpiCard({ label, value, note, compact }: KpiCardProps) {
  return (
    <div className="card kpi">
      <div className="label">{label}</div>
      <div className="value" style={compact ? { fontSize: '24px' } : undefined}>
        {value}
      </div>
      {note ? <div className="note">{note}</div> : null}
    </div>
  );
}

interface KpiGridProps {
  kpis: KpiKey[];
  rows: DataRow[];
  total: AgregatResult;
}

export function KpiGrid({ kpis, rows, total }: KpiGridProps) {
  return (
    <section className="grid-kpi">
      {(kpis || []).map((k) => {
        if (k in UKURAN) {
          const uk = k as UkuranKey;
          return (
            <KpiCard
              key={k}
              label={UKURAN[uk].label}
              value={fmt(total[uk], UKURAN[uk].fmt, true)}
            />
          );
        }
        const s = KPI_KHUSUS[k as KpiKhususKey];
        if (!s) return null;
        const g = kelompok(rows, s.dimensi, s.ukuran).sort(
          (a, b) => (b[s.ukuran] ?? 0) - (a[s.ukuran] ?? 0)
        )[0];
        const isi = g ? labelNilai(s.dimensi, g.kunci) : '–';
        const cat = g
          ? `${fmt(g[s.ukuran], UKURAN[s.ukuran].fmt)} ${UKURAN[s.ukuran].label.toLowerCase()}`
          : '';
        return <KpiCard key={k} label={s.label} value={isi} note={cat} compact />;
      })}
    </section>
  );
}
