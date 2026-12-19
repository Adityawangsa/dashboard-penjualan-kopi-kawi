import { IconBarChart, IconCompass, IconGrid, IconPie, IconStore, IconTable } from './icons.tsx';

export type NavSectionId = 'overview' | 'peta' | 'bauran' | 'tren' | 'detail' | 'tabel';

interface SidebarNavProps {
  active: NavSectionId;
  onSelect: (id: NavSectionId) => void;
}

const ITEMS: { id: NavSectionId; label: string; icon: typeof IconGrid }[] = [
  { id: 'overview', label: 'Ringkasan', icon: IconGrid },
  { id: 'peta', label: 'Peta Cabang', icon: IconCompass },
  { id: 'bauran', label: 'Bauran', icon: IconPie },
  { id: 'tren', label: 'Tren Bulanan', icon: IconBarChart },
  { id: 'detail', label: 'Grafik Detail', icon: IconStore },
  { id: 'tabel', label: 'Tabel Cabang', icon: IconTable },
];

export function SidebarNav({ active, onSelect }: SidebarNavProps) {
  return (
    <nav className="nav-rail" aria-label="Navigasi dashboard">
      <div className="nav-rail-inner">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-current={isActive ? 'true' : undefined}
              className={`nav-rail-btn${isActive ? ' is-active' : ''}`}
              onClick={() => onSelect(id)}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
