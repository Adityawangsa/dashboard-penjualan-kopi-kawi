import { useMemo } from 'react';
import { kelompok, labelNilai } from '../data/analytics.ts';
import { DIMENSI, SEMUA, URUT_ALAMI } from '../data/config.ts';
import type { DataRow, DimensiKey } from '../types/dashboard.ts';

interface FilterSelectProps {
  dimensi: DimensiKey;
  options: (string | number)[];
  value: string;
  onChange: (dimensi: DimensiKey, value: string) => void;
}

function FilterSelect({ dimensi, options, value, onChange }: FilterSelectProps) {
  return (
    <label>
      {dimensi.replace('_', ' ')}
      <select value={value} onChange={(e) => onChange(dimensi, e.target.value)}>
        <option value={SEMUA}>Semua</option>
        {options.map((v) => (
          <option key={String(v)} value={String(v)}>
            {labelNilai(dimensi, v)}
          </option>
        ))}
      </select>
    </label>
  );
}

interface FilterBarProps {
  filters: DimensiKey[];
  data: DataRow[];
  pilihan: Partial<Record<DimensiKey, string>>;
  onChange: (dimensi: DimensiKey, value: string) => void;
}

export function FilterBar({ filters, data, pilihan, onChange }: FilterBarProps) {
  const validFilters = useMemo(
    () => (filters || []).filter((d) => d in DIMENSI),
    [filters]
  );

  const optionMap = useMemo(() => {
    const map: Partial<Record<DimensiKey, (string | number)[]>> = {};
    validFilters.forEach((d) => {
      const nilai = kelompok(data, d, 'pendapatan').map((g) => g.kunci);
      if (!URUT_ALAMI.includes(d)) nilai.sort();
      map[d] = nilai;
    });
    return map;
  }, [data, validFilters]);

  return (
    <div id="filters">
      {validFilters.map((d) => (
        <FilterSelect
          key={d}
          dimensi={d}
          options={optionMap[d] || []}
          value={pilihan[d] ?? SEMUA}
          onChange={onChange}
        />
      ))}
    </div>
  );
}
