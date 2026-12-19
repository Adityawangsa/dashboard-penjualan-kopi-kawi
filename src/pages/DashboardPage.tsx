import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChartGrid } from '../components/ChartGrid.tsx';
import { DashboardFooter } from '../components/DashboardFooter.tsx';
import { DataTable } from '../components/DataTable.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { ErrorBanner } from '../components/ErrorBanner.tsx';
import { FileLoader } from '../components/FileLoader.tsx';
import { FilterBar } from '../components/FilterBar.tsx';
import { HighlightsCard } from '../components/HighlightsCard.tsx';
import { MixDonutCard } from '../components/MixDonutCard.tsx';
import { MonthlyCapsuleCard } from '../components/MonthlyCapsuleCard.tsx';
import { OutletMapStage } from '../components/OutletMapStage.tsx';
import { OverviewPanel } from '../components/OverviewPanel.tsx';
import { PerformanceStrip } from '../components/PerformanceStrip.tsx';
import { SidebarNav, type NavSectionId } from '../components/SidebarNav.tsx';
import { StoryCard } from '../components/StoryCard.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { agregat, dariKolom, labelNilai, rapikan, validasiConfig } from '../data/analytics.ts';
import { CONFIG, DIMENSI, SEMUA } from '../data/config.ts';
import type { ColumnarPayload, DataRow, DimensiKey, RawRow, TableConfig } from '../types/dashboard.ts';

function buatPilihanAwal(filterList: DimensiKey[]): Partial<Record<DimensiKey, string>> {
  const init: Partial<Record<DimensiKey, string>> = {};
  (filterList || []).forEach((d) => {
    if (d in DIMENSI) init[d] = SEMUA;
  });
  return init;
}

function applyChartDefaults() {
  if (window.Chart) {
    window.Chart.defaults.color = '#c7d3bd';
    window.Chart.defaults.borderColor = 'rgba(200, 244, 100, 0.08)';
    window.Chart.defaults.font.size = 13;
    window.Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  }
}

function loadInitialState(): { data: DataRow[] | null; errors: string[] } {
  const inline = document.getElementById('kopi-data');
  try {
    let rawRows: RawRow[] | null = null;
    if (window.KOPI_DATA) {
      rawRows = dariKolom(window.KOPI_DATA);
    } else if (inline) {
      const parsed = JSON.parse(inline.textContent || '{}') as ColumnarPayload;
      rawRows = dariKolom(parsed);
    }
    if (!rawRows) return { data: null, errors: [] };
    applyChartDefaults();
    return { data: rapikan(rawRows), errors: validasiConfig(CONFIG) };
  } catch (err) {
    return { data: null, errors: [err instanceof Error ? err.message : String(err)] };
  }
}

export function DashboardPage() {
  const [initialState] = useState(loadInitialState);
  const [data, setData] = useState<DataRow[] | null>(initialState.data);
  const [pilihan, setPilihan] = useState<Partial<Record<DimensiKey, string>>>(() =>
    buatPilihanAwal(CONFIG.filter)
  );
  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState<NavSectionId>('peta');
  const [errors, setErrors] = useState<string[]>(initialState.errors);

  const tampilkanError = useCallback((msg: string) => {
    setErrors((prev) => (prev.includes(msg) ? prev : [...prev, msg]));
  }, []);

  const mulai = useCallback(
    (rawRows: RawRow[]) => {
      try {
        const cleaned = rapikan(rawRows);
        applyChartDefaults();
        validasiConfig(CONFIG).forEach(tampilkanError);
        setPilihan(buatPilihanAwal(CONFIG.filter));
        setSearch('');
        setData(cleaned);
      } catch (err) {
        tampilkanError(err instanceof Error ? err.message : String(err));
      }
    },
    [tampilkanError]
  );

  useEffect(() => {
    document.title = CONFIG.judul || document.title;
    const onWinError = (e: ErrorEvent) => tampilkanError(e.message);
    window.addEventListener('error', onWinError);
    return () => window.removeEventListener('error', onWinError);
  }, [tampilkanError]);

  const handleFilterChange = (dimensi: DimensiKey, value: string) => {
    setPilihan((prev) => ({ ...prev, [dimensi]: value }));
  };

  const handleNavSelect = (id: NavSectionId) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredRows = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const matchDimensi = (Object.entries(pilihan) as [DimensiKey, string][]).every(
        ([d, v]) => v === SEMUA || String(r[DIMENSI[d]]) === v
      );
      if (!matchDimensi) return false;
      if (!q) return true;
      return (
        String(r.cabang ?? '').toLowerCase().includes(q) ||
        String(r.nama_produk ?? '').toLowerCase().includes(q) ||
        String(r.kategori ?? '').toLowerCase().includes(q) ||
        String(r.kanal ?? '').toLowerCase().includes(q) ||
        String(r.metode_bayar ?? '').toLowerCase().includes(q) ||
        String(r.tipe_cabang ?? '').toLowerCase().includes(q)
      );
    });
  }, [data, pilihan, search]);

  const total = useMemo(() => agregat(filteredRows), [filteredRows]);
  const tables: TableConfig[] = useMemo(
    () => (Array.isArray(CONFIG.tabel) ? CONFIG.tabel : CONFIG.tabel ? [CONFIG.tabel] : []),
    []
  );

  const selectedMonth = pilihan.bulan ?? SEMUA;
  const activeMonthLabel = useMemo(() => {
    if (selectedMonth !== SEMUA) return labelNilai('bulan', selectedMonth);
    if (!data || !data.length) return 'Semua';
    const months = [...new Set(data.map((r) => r.bulan))].sort();
    return `${labelNilai('bulan', months[0])}–${labelNilai('bulan', months[months.length - 1])}`;
  }, [data, selectedMonth]);

  return (
    <div id="top" className="app-shell">
      {/* Lush mossy labyrinth-inspired ambient background layer */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
        <div className="ambient-orb orb-3" />
        <svg className="ambient-contours" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mossStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(148, 212, 72, 0.22)" />
              <stop offset="50%" stopColor="rgba(68, 118, 42, 0.14)" />
              <stop offset="100%" stopColor="rgba(22, 42, 16, 0.04)" />
            </linearGradient>
          </defs>
          <path d="M-80 260 C 120 120, 260 400, 420 220 S 700 80, 740 360 S 480 620, 240 520 S -20 680, -80 780" fill="none" stroke="url(#mossStroke)" strokeWidth="44" strokeLinecap="round" />
          <path d="M60 -40 C 180 180, 120 340, 320 420 S 660 280, 860 520 S 1180 420, 1500 220" fill="none" stroke="rgba(96, 156, 52, 0.14)" strokeWidth="28" strokeLinecap="round" />
          <path d="M220 -20 C 310 140, 480 60, 560 280 S 420 560, 680 640 S 1060 700, 1340 480" fill="none" stroke="rgba(182, 232, 92, 0.09)" strokeWidth="18" strokeLinecap="round" />
          <path d="M-40 580 C 180 460, 340 760, 620 720 S 940 380, 1240 620" fill="none" stroke="rgba(64, 108, 38, 0.16)" strokeWidth="36" strokeLinecap="round" />
        </svg>
      </div>

      <ErrorBanner errors={errors} />

      <div className="dashboard-frame">
        <SidebarNav active={activeNav} onSelect={handleNavSelect} />

        <div className="dashboard-content">
          <TopBar
            judul={CONFIG.judul || 'Dashboard Kopi Kawi'}
            subjudul={CONFIG.subjudul || ''}
            search={search}
            onSearchChange={setSearch}
            totalRows={data?.length ?? 0}
            filteredCount={filteredRows.length}
            activeMonthLabel={activeMonthLabel}
          />

          <main id="main" className="dashboard-main">
            {!data ? (
              <FileLoader onLoad={mulai} onError={tampilkanError} />
            ) : !filteredRows.length ? (
              <>
                <div className="filter-row">
                  <FilterBar
                    filters={CONFIG.filter}
                    data={data}
                    pilihan={pilihan}
                    onChange={handleFilterChange}
                  />
                  {search ? (
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => setSearch('')}
                    >
                      Reset pencarian
                    </button>
                  ) : null}
                </div>
                <EmptyState />
              </>
            ) : (
              <>
                {/* Main Bento Grid matching the Mazea reference layout */}
                <div className="bento-layout">
                  {/* Left/Center Main Column */}
                  <div className="bento-main-col">
                    <OutletMapStage rows={filteredRows} />

                    <div className="bento-bottom-pair">
                      <MixDonutCard rows={filteredRows} total={total} />
                      <MonthlyCapsuleCard
                        allRows={data}
                        selectedMonth={selectedMonth}
                        onMonthChange={handleFilterChange}
                        onExpand={() => handleNavSelect('detail')}
                      />
                    </div>
                  </div>

                  {/* Right Side Stack */}
                  <div className="bento-side-col">
                    <OverviewPanel
                      rows={filteredRows}
                      total={total}
                      onExpand={() => handleNavSelect('detail')}
                    />
                    <PerformanceStrip rows={filteredRows} total={total} />
                    <HighlightsCard rows={filteredRows} total={total} />
                  </div>
                </div>

                {/* Below-the-fold Detail Section: Full Filter Bar + Chart.js Charts + DataTable */}
                <div className="detail-section-header">
                  <div>
                    <h2 className="detail-heading">Analisis Detail</h2>
                    <p className="card-sub">
                      {CONFIG.subjudul} · Filter aktif: {activeMonthLabel}
                    </p>
                  </div>
                  <FilterBar
                    filters={CONFIG.filter}
                    data={data}
                    pilihan={pilihan}
                    onChange={handleFilterChange}
                  />
                </div>

                <ChartGrid charts={CONFIG.grafik} rows={filteredRows} onError={tampilkanError} />

                {tables.map((t, i) => (
                  <DataTable key={i} config={t} rows={filteredRows} total={total} />
                ))}

                <StoryCard cerita={CONFIG.cerita} />
              </>
            )}
          </main>

          {data ? <DashboardFooter data={data} /> : <footer id="footer" />}
        </div>
      </div>
    </div>
  );
}
