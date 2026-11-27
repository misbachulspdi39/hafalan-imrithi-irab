import { useState } from 'react';
import { Check, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { Chapter, HideMode, Verse } from '../types/imrithi';

interface HafalanTabProps {
  verses: Verse[];
  currentChapter: Chapter | null;
  memorizedVerses: number[];
  onToggleMemorized: (verseNumber: number) => void;
}

export function HafalanTab({
  verses,
  currentChapter,
  memorizedVerses,
  onToggleMemorized,
}: HafalanTabProps) {
  const [hideMode, setHideMode] = useState<HideMode>('visible');
  const [expandedVerses, setExpandedVerses] = useState<Record<number, boolean>>({});
  const [peekedVerses, setPeekedVerses] = useState<Record<number, boolean>>({});

  const memorizedInView = verses.filter((v) =>
    memorizedVerses.includes(v.verse_number)
  ).length;
  const progressPercent =
    verses.length > 0 ? Math.round((memorizedInView / verses.length) * 100) : 0;

  const toggleExplanation = (verseNumber: number) => {
    setExpandedVerses((prev) => ({
      ...prev,
      [verseNumber]: !prev[verseNumber],
    }));
  };

  const togglePeek = (verseNumber: number) => {
    setPeekedVerses((prev) => ({
      ...prev,
      [verseNumber]: !prev[verseNumber],
    }));
  };

  const handleHideModeChange = (nextMode: HideMode) => {
    setHideMode(nextMode);
    setPeekedVerses({});
  };

  return (
    <section aria-label="Daftar Hafalan Nazhom" className="space-y-4">
      {/* Chapter Summary & Blind-Test Mode Controls */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-emerald-800">
              {currentChapter ? currentChapter.indonesian_title : 'Semua Bab Nazhom'}
            </p>
            {currentChapter && (
              <h2
                dir="rtl"
                className="font-arabic text-2xl leading-[1.9] text-slate-900 mt-0.5"
              >
                {currentChapter.arabic_title}
              </h2>
            )}
            {!currentChapter && (
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Daftar Lengkap Bait Sampel
              </h2>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold text-emerald-900 tabular-nums leading-none">
              {memorizedInView}/{verses.length}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {progressPercent}% hafal
            </p>
          </div>
        </div>

        <div
          className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progres hafalan bab ini"
        >
          <div
            className="h-full bg-emerald-700 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="pt-1 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              {hideMode === 'visible' ? (
                <Eye className="w-4 h-4 text-slate-500" aria-hidden="true" />
              ) : (
                <EyeOff className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              )}
              Mode Sembunyikan Teks
            </span>
            <button
              type="button"
              onClick={() =>
                handleHideModeChange(hideMode === 'visible' ? 'all' : 'visible')
              }
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                hideMode !== 'visible'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {hideMode === 'visible' ? 'Aktifkan Uji Hafalan' : 'Tampilkan Semua'}
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl"
            role="group"
            aria-label="Pilihan tampilan teks Arab"
          >
            <button
              type="button"
              onClick={() => handleHideModeChange('visible')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                hideMode === 'visible'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tampil Penuh
            </button>
            <button
              type="button"
              onClick={() => handleHideModeChange('ajuz')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                hideMode === 'ajuz'
                  ? 'bg-white text-emerald-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tutup Ajuz
            </button>
            <button
              type="button"
              onClick={() => handleHideModeChange('all')}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                hideMode === 'all'
                  ? 'bg-white text-emerald-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tutup Semua
            </button>
          </div>
        </div>
      </div>

      {/* Verse Cards */}
      <div className="space-y-3">
        {verses.map((verse) => {
          const isMemorized = memorizedVerses.includes(verse.verse_number);
          const isExpanded = !!expandedVerses[verse.verse_number];
          const isPeeked = !!peekedVerses[verse.verse_number];
          const hideShadr = hideMode === 'all' && !isPeeked;
          const hideAjuz = (hideMode === 'ajuz' || hideMode === 'all') && !isPeeked;

          return (
            <article
              key={verse.verse_number}
              className={`rounded-2xl border p-4 transition-colors ${
                isMemorized
                  ? 'bg-emerald-50/45 border-emerald-200'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              {/* Top Meta & Memorized Toggle */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                    Bait {verse.verse_number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{verse.chapter_title}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleMemorized(verse.verse_number)}
                  aria-pressed={isMemorized}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isMemorized
                      ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>{isMemorized ? 'Sudah Hafal' : 'Tandai Hafal'}</span>
                </button>
              </div>

              {/* Arabic Couplet (Shadr & Ajuz) */}
              <div className="py-3.5 space-y-2" dir="rtl">
                <div className="relative">
                  {hideShadr ? (
                    <button
                      type="button"
                      onClick={() => togglePeek(verse.verse_number)}
                      className="w-full min-h-[56px] rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 flex items-center justify-center gap-2 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors cursor-pointer"
                      dir="ltr"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>Shadr disembunyikan · Ketuk untuk intip</span>
                    </button>
                  ) : (
                    <p className="font-arabic text-[24px] sm:text-[26px] leading-[2.35] text-slate-950 text-right sm:text-center">
                      {verse.shadr}
                    </p>
                  )}
                </div>

                <div className="relative">
                  {hideAjuz ? (
                    <button
                      type="button"
                      onClick={() => togglePeek(verse.verse_number)}
                      className="w-full min-h-[56px] rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 flex items-center justify-center gap-2 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors cursor-pointer"
                      dir="ltr"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>Ajuz disembunyikan · Ketuk untuk intip</span>
                    </button>
                  ) : (
                    <p className="font-arabic text-[24px] sm:text-[26px] leading-[2.35] text-slate-950 text-left sm:text-center">
                      {verse.ajuz}
                    </p>
                  )}
                </div>

                {hideMode !== 'visible' && isPeeked && (
                  <div className="flex justify-center pt-1" dir="ltr">
                    <button
                      type="button"
                      onClick={() => togglePeek(verse.verse_number)}
                      className="text-xs font-medium text-emerald-800 hover:underline py-1 px-2 cursor-pointer"
                    >
                      Sembunyikan kembali
                    </button>
                  </div>
                )}
              </div>

              {/* Indonesian Translation */}
              <p className="text-[15px] leading-relaxed text-slate-700 pt-2 border-t border-slate-100">
                {verse.translation}
              </p>

              {/* Accordion: Penjelasan Kaidah Nahwu */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => toggleExplanation(verse.verse_number)}
                  aria-expanded={isExpanded}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <span>Penjelasan Kaidah Nahwu</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div className="mt-2 rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 text-sm leading-relaxed text-slate-700">
                    {verse.explanation}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
