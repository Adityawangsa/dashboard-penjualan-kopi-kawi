export type FormatJenis = 'rp' | 'int' | 'pct' | 'dec';

export type UkuranKey =
  | 'pendapatan'
  | 'laba_kotor'
  | 'hpp'
  | 'transaksi'
  | 'qty'
  | 'aov'
  | 'margin'
  | 'item_per_transaksi';

export type KpiKhususKey =
  | 'produk_terlaris'
  | 'cabang_terbaik'
  | 'jam_tersibuk'
  | 'hari_tersibuk'
  | 'kategori_terbesar';

export type KpiKey = UkuranKey | KpiKhususKey;

export type DimensiKey =
  | 'bulan'
  | 'tanggal'
  | 'hari'
  | 'jam'
  | 'cabang'
  | 'tipe_cabang'
  | 'produk'
  | 'kategori'
  | 'kanal'
  | 'metode_bayar';

export type ChartTipe = 'line' | 'bar' | 'barh' | 'doughnut' | 'pie';

export interface UkuranDef {
  label: string;
  fmt: FormatJenis;
}

export interface KpiKhususDef {
  label: string;
  dimensi: DimensiKey;
  ukuran: UkuranKey;
}

export interface ChartConfig {
  judul?: string;
  dimensi: DimensiKey;
  ukuran: UkuranKey | UkuranKey[];
  tipe?: ChartTipe;
  seri?: DimensiKey;
  top?: number;
  top_seri?: number;
}

export interface TableConfig {
  judul?: string;
  dimensi: DimensiKey;
  kolom?: UkuranKey[];
  urut?: UkuranKey;
  top?: number;
}

export interface CeritaConfig {
  what?: string;
  so_what?: string;
  now_what?: string;
}

export interface DashboardConfig {
  judul: string;
  subjudul: string;
  kpi: KpiKey[];
  grafik: ChartConfig[];
  tabel: TableConfig | TableConfig[];
  filter: DimensiKey[];
  cerita: CeritaConfig | null;
}

export interface ColumnarPayload {
  columns: string[];
  rows: (string | number | null | undefined)[][];
}

export type RawRow = Record<string, string | number | null | undefined>;

export interface DataRow {
  id_transaksi: string;
  bulan: string;
  cabang: string;
  nama_produk: string;
  pendapatan: number;
  laba_kotor: number;
  hpp_total: number | null;
  qty: number;
  [key: string]: string | number | null | undefined;
}

export interface AgregatResult {
  pendapatan: number;
  laba_kotor: number;
  hpp: number;
  qty: number;
  transaksi: number;
  aov: number | null;
  margin: number | null;
  item_per_transaksi: number | null;
}

export interface KelompokRow extends AgregatResult {
  kunci: string | number;
}

export interface ChartInstance {
  destroy: () => void;
}

export interface ChartConstructor {
  defaults: {
    color: string;
    borderColor: string;
    font: {
      size: number;
      family: string;
    };
  };
  new (canvas: HTMLCanvasElement, config: Record<string, unknown>): ChartInstance;
}

declare global {
  interface Window {
    Chart?: ChartConstructor;
    KOPI_DATA?: ColumnarPayload;
  }
}
