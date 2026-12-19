import type {
  DashboardConfig,
  DimensiKey,
  KpiKhususDef,
  KpiKhususKey,
  UkuranDef,
  UkuranKey,
} from '../types/dashboard.ts';

/* ======================= KONFIGURASI — UBAH HANYA BLOK INI ======================= */
export const CONFIG: DashboardConfig = {
  judul: 'Dashboard Penjualan — Kopi Kawi',
  subjudul: 'Jan–Nov 2026 · 5 cabang di Malang · Ringkasan pendapatan & laba',
  kpi: ['pendapatan', 'laba_kotor', 'margin'],
  grafik: [
    { judul: 'Tren pendapatan & laba kotor per bulan', dimensi: 'bulan', ukuran: ['pendapatan', 'laba_kotor'], tipe: 'line' },
    { judul: 'Pendapatan per cabang', dimensi: 'cabang', ukuran: 'pendapatan', tipe: 'bar' },
  ],
  tabel: { judul: 'Ringkasan performa per cabang', dimensi: 'cabang', kolom: ['pendapatan', 'laba_kotor', 'margin', 'transaksi', 'aov'] },
  filter: ['bulan'],
  cerita: null, // opsional: { what: "...", so_what: "...", now_what: "..." }
};
/* ================================================================================== */

export const UKURAN: Record<UkuranKey, UkuranDef> = {
  pendapatan: { label: 'Total pendapatan', fmt: 'rp' },
  laba_kotor: { label: 'Laba kotor', fmt: 'rp' },
  hpp: { label: 'Total HPP', fmt: 'rp' },
  transaksi: { label: 'Jumlah transaksi', fmt: 'int' },
  qty: { label: 'Item terjual', fmt: 'int' },
  aov: { label: 'AOV (rata-rata per transaksi)', fmt: 'rp' },
  margin: { label: 'Margin kotor', fmt: 'pct' },
  item_per_transaksi: { label: 'Item per transaksi', fmt: 'dec' },
};

export const KPI_KHUSUS: Record<KpiKhususKey, KpiKhususDef> = {
  produk_terlaris: { label: 'Produk terlaris (item)', dimensi: 'produk', ukuran: 'qty' },
  cabang_terbaik: { label: 'Cabang pendapatan tertinggi', dimensi: 'cabang', ukuran: 'pendapatan' },
  jam_tersibuk: { label: 'Jam tersibuk (transaksi)', dimensi: 'jam', ukuran: 'transaksi' },
  hari_tersibuk: { label: 'Hari tersibuk (transaksi)', dimensi: 'hari', ukuran: 'transaksi' },
  kategori_terbesar: { label: 'Kategori pendapatan terbesar', dimensi: 'kategori', ukuran: 'pendapatan' },
};

export const DIMENSI: Record<DimensiKey, string> = {
  bulan: 'bulan',
  tanggal: 'tanggal',
  hari: 'hari',
  jam: 'jam_ke',
  cabang: 'cabang',
  tipe_cabang: 'tipe_cabang',
  produk: 'nama_produk',
  kategori: 'kategori',
  kanal: 'kanal',
  metode_bayar: 'metode_bayar',
};

export const URUT_ALAMI: DimensiKey[] = ['bulan', 'tanggal', 'hari', 'jam'];
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const WARNA = ['#c8f464', '#e8efe2', '#7cb85a', '#4f7d47', '#9dd36b', '#d9f09f', '#649a68', '#a9c97a', '#809b72', '#d7e6c3'];
export const ANGKA = ['qty', 'harga_satuan', 'hpp_satuan', 'pendapatan', 'hpp_total', 'laba_kotor', 'jam_ke'];
export const SEMUA = '__semua__';
