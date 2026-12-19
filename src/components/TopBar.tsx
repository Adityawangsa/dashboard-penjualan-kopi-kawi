import { useState } from 'react';
import { rp } from '../data/analytics.ts';
import { IconBell, IconMazeMark, IconSearch } from './icons.tsx';

interface TopBarProps {
  judul: string;
  subjudul: string;
  search: string;
  onSearchChange: (value: string) => void;
  totalRows: number;
  filteredCount: number;
  activeMonthLabel: string;
}

export function TopBar({
  judul,
  subjudul,
  search,
  onSearchChange,
  totalRows,
  filteredCount,
  activeMonthLabel,
}: TopBarProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <a href="#top" className="brand-mark" title={judul}>
          <span className="brand-icon" aria-hidden="true">
            <IconMazeMark size={19} />
          </span>
          <span className="brand-text">
            Kopi Kawi<span className="brand-dot">.</span>
          </span>
        </a>

        <label className="search-pill" aria-label="Cari cabang, produk, atau kanal">
          <IconSearch size={16} className="search-icon" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari cabang, produk, kanal..."
            autoComplete="off"
          />
          {search ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
            >
              ×
            </button>
          ) : null}
        </label>
      </div>

      <div className="topbar-right">
        <div className="topbar-info-wrap">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => setShowInfo((v) => !v)}
            aria-label="Info dataset"
            title="Info dataset"
          >
            <IconBell size={17} />
            <span className="notif-dot" aria-hidden="true" />
          </button>
          {showInfo ? (
            <div className="info-popover glass-card">
              <div className="info-popover-title">Status Data</div>
              <div className="info-popover-row">
                <span>Sumber</span>
                <strong>clean_data.csv</strong>
              </div>
              <div className="info-popover-row">
                <span>Periode</span>
                <strong>{activeMonthLabel}</strong>
              </div>
              <div className="info-popover-row">
                <span>Baris aktif</span>
                <strong>
                  {rp.format(filteredCount)} / {rp.format(totalRows)}
                </strong>
              </div>
            </div>
          ) : null}
        </div>

        <div className="profile-chip" title={subjudul}>
          <span className="profile-avatar">KK</span>
          <div className="profile-meta">
            <span className="profile-name">Owner Kawi</span>
            <span className="profile-role">5 cabang · Malang</span>
          </div>
        </div>
      </div>
    </header>
  );
}
