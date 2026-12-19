import type { CeritaConfig } from '../types/dashboard.ts';

interface StoryCardProps {
  cerita: CeritaConfig | null;
}

export function StoryCard({ cerita }: StoryCardProps) {
  if (!cerita || !(cerita.what || cerita.so_what || cerita.now_what)) {
    return null;
  }

  return (
    <section className="card">
      <h2>Cerita data</h2>
      <div className="cerita">
        <div>
          <b>What — apa yang terjadi?</b>
          {cerita.what || ''}
        </div>
        <div>
          <b>So What — kenapa penting?</b>
          {cerita.so_what || ''}
        </div>
        <div>
          <b>Now What — apa tindakannya?</b>
          {cerita.now_what || ''}
        </div>
      </div>
    </section>
  );
}
