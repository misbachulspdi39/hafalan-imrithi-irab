import { ChevronDown } from 'lucide-react';
import { Chapter } from '../types/imrithi';

interface HeaderProps {
  chapters: Chapter[];
  selectedChapterId: number | 'all';
  onSelectChapter: (chapterId: number | 'all') => void;
  memorizedCount: number;
  totalVersesCount: number;
}

export function Header({
  chapters,
  selectedChapterId,
  onSelectChapter,
  memorizedCount,
  totalVersesCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-emerald-950/10 px-4 flex items-center justify-between gap-3">
      <div className="min-w-0 shrink-0">
        <h1 className="text-base font-bold tracking-tight text-emerald-950 whitespace-nowrap leading-tight">
          Al-Imrithi
        </h1>
        <p className="text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
          {memorizedCount}/{totalVersesCount} bait hafal
        </p>
      </div>

      <div className="relative flex-1 max-w-[240px]">
        <label htmlFor="chapter-select" className="sr-only">
          Pilih Bab Nazhom
        </label>
        <select
          id="chapter-select"
          value={selectedChapterId === 'all' ? 'all' : String(selectedChapterId)}
          onChange={(e) => {
            const val = e.target.value;
            onSelectChapter(val === 'all' ? 'all' : Number(val));
          }}
          className="w-full min-h-[44px] appearance-none bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-900/15 rounded-xl pl-3 pr-9 text-xs sm:text-sm font-medium text-emerald-950 truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 transition-colors cursor-pointer"
        >
          {chapters.map((chapter) => (
            <option key={chapter.id} value={String(chapter.id)}>
              {chapter.id}. {chapter.indonesian_title}
            </option>
          ))}
          <option value="all">Semua Bab ({totalVersesCount} Bait)</option>
        </select>
        <ChevronDown
          className="pointer-events-none w-4 h-4 text-emerald-800 absolute right-3 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
    </header>
  );
}
