import type { ChangeEvent } from 'react';
import { parseCSV } from '../data/analytics.ts';
import type { RawRow } from '../types/dashboard.ts';

interface FileLoaderProps {
  onLoad: (rows: RawRow[]) => void;
  onError: (msg: string) => void;
}

export function FileLoader({ onLoad, onError }: FileLoaderProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onLoad(parseCSV(String(reader.result || '')));
      } catch (err) {
        onError(err instanceof Error ? err.message : String(err));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="glass-card" id="loader">
      <p>
        Data belum termuat. Simpan file ini di folder <b>dashboard/</b> repo workshop,
        <br />
        atau pilih file <b>src/data/clean_data.csv</b> secara manual:
      </p>
      <input type="file" id="pilih" accept=".csv" onChange={handleFileChange} />
    </div>
  );
}
