import {
  ANGKA,
  BULAN,
  DIMENSI,
  HARI,
  KPI_KHUSUS,
  UKURAN,
  URUT_ALAMI,
  WARNA,
} from './config.ts';
import type {
  AgregatResult,
  ChartConfig,
  ColumnarPayload,
  DashboardConfig,
  DataRow,
  DimensiKey,
  FormatJenis,
  KelompokRow,
  RawRow,
  UkuranKey,
} from '../types/dashboard.ts';

export const rp = new Intl.NumberFormat('id-ID');

export function fmt(v: number | null | undefined, jenis: FormatJenis, ringkas?: boolean): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  if (jenis === 'pct') return (v * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';
  if (jenis === 'dec') return v.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  if (jenis === 'int') return rp.format(Math.round(v));
  if (ringkas && Math.abs(v) >= 1e9) return 'Rp ' + (v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
  if (ringkas && Math.abs(v) >= 1e6) return 'Rp ' + (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  return 'Rp ' + rp.format(Math.round(v));
}

export function labelNilai(dim: DimensiKey, k: string | number): string {
  const s = String(k);
  if (dim === 'bulan' && /^\d{4}-\d{2}$/.test(s)) return BULAN[+s.slice(5) - 1] + ' ' + s.slice(2, 4);
  if (dim === 'jam') return s.padStart(2, '0') + ':00';
  return s;
}

export function dariKolom(p: ColumnarPayload): RawRow[] {
  return p.rows.map((r) => {
    const o: RawRow = {};
    p.columns.forEach((c, i) => {
      o[c] = r[i];
    });
    return o;
  });
}

export function parseCSV(teks: string): RawRow[] {
  const baris: string[][] = [];
  let f = '';
  let row: string[] = [];
  let q = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (q) {
      if (c === '"' && teks[i + 1] === '"') {
        f += '"';
        i++;
      } else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(f);
      f = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++;
      row.push(f);
      baris.push(row);
      row = [];
      f = '';
    } else f += c;
  }
  if (f || row.length) {
    row.push(f);
    baris.push(row);
  }
  const kol = baris.shift() || [];
  return dariKolom({ columns: kol, rows: baris.filter((r) => r.length === kol.length) });
}

export function rapikan(rows: RawRow[]): DataRow[] {
  rows.forEach((r) => {
    ANGKA.forEach((k) => {
      if (r[k] === '' || r[k] === undefined) r[k] = null;
      else r[k] = Number(r[k]);
    });
  });
  const wajib = ['id_transaksi', 'bulan', 'cabang', 'nama_produk', 'pendapatan', 'laba_kotor', 'qty'];
  const kurang = wajib.filter((k) => !(k in (rows[0] || {})));
  if (kurang.length) {
    throw new Error('Kolom tidak ditemukan: ' + kurang.join(', ') + '. Pakai checkpoints/clean_data.csv.');
  }
  return rows as DataRow[];
}

export function agregat(rows: DataRow[]): AgregatResult {
  let pendapatan = 0;
  let laba = 0;
  let hpp = 0;
  let qty = 0;
  const trx = new Set<string>();
  for (const r of rows) {
    pendapatan += r.pendapatan;
    laba += r.laba_kotor;
    hpp += r.hpp_total || 0;
    qty += r.qty;
    trx.add(r.id_transaksi);
  }
  const n = trx.size;
  return {
    pendapatan,
    laba_kotor: laba,
    hpp,
    qty,
    transaksi: n,
    aov: n ? pendapatan / n : null,
    margin: pendapatan ? laba / pendapatan : null,
    item_per_transaksi: n ? qty / n : null,
  };
}

export function kelompok(
  rows: DataRow[],
  dim: DimensiKey,
  urutUkuran: UkuranKey,
  top?: number
): KelompokRow[] {
  const kol = DIMENSI[dim];
  const peta = new Map<string | number, DataRow[]>();
  for (const r of rows) {
    const k = r[kol];
    if (k === null || k === '' || k === undefined) continue;
    if (!peta.has(k)) peta.set(k, []);
    peta.get(k)!.push(r);
  }
  let hasil: KelompokRow[] = [...peta].map(([k, rs]) => ({ kunci: k, ...agregat(rs) }));
  if (URUT_ALAMI.includes(dim)) {
    hasil.sort((a, b) =>
      dim === 'hari'
        ? HARI.indexOf(String(a.kunci)) - HARI.indexOf(String(b.kunci))
        : a.kunci > b.kunci
          ? 1
          : -1
    );
  } else {
    hasil.sort((a, b) => (b[urutUkuran] ?? 0) - (a[urutUkuran] ?? 0));
  }
  if (top) hasil = hasil.slice(0, top);
  return hasil;
}

export function validasiConfig(cfg: DashboardConfig): string[] {
  const salah: string[] = [];
  const cekU = (u: string | string[], d: string) => {
    ([] as string[]).concat(u).forEach((x) => {
      if (!(x in UKURAN)) {
        salah.push(`ukuran "${x}" (${d}) tidak dikenal. Pilihan: ${Object.keys(UKURAN).join(', ')}`);
      }
    });
  };
  const cekD = (x: string, d: string) => {
    if (!(x in DIMENSI)) {
      salah.push(`dimensi "${x}" (${d}) tidak dikenal. Pilihan: ${Object.keys(DIMENSI).join(', ')}`);
    }
  };
  (cfg.kpi || []).forEach((k) => {
    if (!(k in UKURAN) && !(k in KPI_KHUSUS)) {
      salah.push(
        `kpi "${k}" tidak dikenal. Pilihan: ${[...Object.keys(UKURAN), ...Object.keys(KPI_KHUSUS)].join(', ')}`
      );
    }
  });
  (cfg.grafik || []).forEach((g, i) => {
    cekD(g.dimensi, 'grafik ' + (i + 1));
    cekU(g.ukuran, 'grafik ' + (i + 1));
    if (g.seri) cekD(g.seri, 'seri grafik ' + (i + 1));
  });
  ([] as DashboardConfig['tabel'][])
    .concat(cfg.tabel || [])
    .flat()
    .forEach((t, i) => {
      cekD(t.dimensi, 'tabel ' + (i + 1));
      cekU(t.kolom || [], 'tabel ' + (i + 1));
    });
  (cfg.filter || []).forEach((f) => cekD(f, 'filter'));
  return salah;
}

interface DatasetSpec {
  label: string;
  data: (number | null)[];
  _fmt: FormatJenis;
  yAxisID?: string;
  backgroundColor: string | string[];
  borderColor: string | string[];
  tension: number;
}

export function buildChartConfig(g: ChartConfig, rows: DataRow[]): Record<string, unknown> {
  const tipe = g.tipe || 'bar';
  const ukuran: UkuranKey[] = ([] as UkuranKey[]).concat(g.ukuran);
  let labels: string[];
  let datasets: DatasetSpec[];

  if (g.seri) {
    const u = ukuran[0];
    const sumbu = kelompok(rows, g.dimensi, u, g.top).map((x) => x.kunci);
    const seri = kelompok(rows, g.seri, u, g.top_seri || 6).map((x) => x.kunci);
    labels = sumbu.map((k) => labelNilai(g.dimensi, k));
    const kosong = ['aov', 'margin', 'item_per_transaksi'].includes(u) ? null : 0;
    datasets = seri.map((s, i) => {
      const peta = new Map(
        kelompok(
          rows.filter((r) => r[DIMENSI[g.seri!]] === s),
          g.dimensi,
          u
        ).map((x) => [x.kunci, x[u]])
      );
      return {
        label: labelNilai(g.seri!, s),
        data: sumbu.map((k) => peta.get(k) ?? kosong),
        _fmt: UKURAN[u].fmt,
        backgroundColor: WARNA[i % WARNA.length],
        borderColor: WARNA[i % WARNA.length],
        tension: 0.25,
      };
    });
  } else {
    const grup = kelompok(rows, g.dimensi, ukuran[0], g.top);
    labels = grup.map((x) => labelNilai(g.dimensi, x.kunci));
    const kanan = ukuran.length > 1 && new Set(ukuran.map((u) => UKURAN[u].fmt)).size > 1;
    datasets = ukuran.map((u, i) => {
      const bulat = tipe === 'doughnut' || tipe === 'pie';
      return {
        label: UKURAN[u].label,
        data: grup.map((x) => x[u]),
        _fmt: UKURAN[u].fmt,
        yAxisID: kanan && i > 0 ? 'y1' : 'y',
        backgroundColor: bulat ? grup.map((_, j) => WARNA[j % WARNA.length]) : WARNA[i % WARNA.length],
        borderColor: bulat ? '#10180e' : WARNA[i % WARNA.length],
        tension: 0.35,
      };
    });
  }

  const horizontal = tipe === 'barh';
  const bulat = tipe === 'doughnut' || tipe === 'pie';
  const fmtSumbu = (f: FormatJenis) => (v: number) => fmt(v, f, true);
  const scales: Record<string, unknown> = bulat
    ? {}
    : {
        [horizontal ? 'x' : 'y']: {
          beginAtZero: true,
          ticks: { callback: fmtSumbu(datasets[0]._fmt) },
        },
      };

  const rightDataset = datasets.find((d) => d.yAxisID === 'y1');
  if (!bulat && rightDataset) {
    scales.y1 = {
      position: 'right',
      beginAtZero: true,
      grid: { drawOnChartArea: false },
      ticks: { callback: fmtSumbu(rightDataset._fmt) },
    };
  }

  return {
    type: horizontal ? 'bar' : tipe,
    data: { labels, datasets },
    options: {
      indexAxis: horizontal ? 'y' : 'x',
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      scales,
      plugins: {
        legend: { display: datasets.length > 1 || bulat },
        tooltip: {
          callbacks: {
            label: (c: { dataset: DatasetSpec; raw: number }) =>
              `${c.dataset.label}: ${fmt(c.raw, c.dataset._fmt)}`,
          },
        },
      },
    },
  };
}
