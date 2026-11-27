import { BookOpen, ListChecks, Puzzle } from 'lucide-react';
import { AppTab } from '../types/imrithi';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'hafalan', label: 'Hafalan', icon: BookOpen },
  { id: 'game', label: 'Game Nazhom', icon: Puzzle },
  { id: 'irab', label: "Latihan I'rab", icon: ListChecks },
];

export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
    >
      <div className="max-w-lg mx-auto bg-white/95 backdrop-blur-md border-t border-emerald-950/10 pb-safe pointer-events-auto">
        <div className="grid grid-cols-3 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700 ${
                  isActive
                    ? 'text-emerald-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-4 right-4 h-0.5 bg-emerald-700 rounded-b-full"
                  />
                )}
                <Icon
                  className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
