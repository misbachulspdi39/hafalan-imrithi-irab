import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { GameMode, Verse } from '../types/imrithi';
import {
  ArrangeBaitQuestion,
  CompleteWordQuestion,
  WordToken,
  buildArrangeBaitQuestion,
  buildCompleteWordQuestion,
} from '../utils/quizHelpers';

interface GameTabProps {
  verses: Verse[];
  allVerses: Verse[];
  selectedChapterId: number | 'all';
  gameScore: number;
  gameStreak: number;
  onRecordAnswer: (isCorrect: boolean, points: number) => void;
}

export function GameTab({
  verses,
  allVerses,
  selectedChapterId,
  gameScore,
  gameStreak,
  onRecordAnswer,
}: GameTabProps) {
  const [mode, setMode] = useState<GameMode>('complete');
  const [showTranslation, setShowTranslation] = useState(false);

  // Mode 1: Lengkapi Kata state
  const [completeQ, setCompleteQ] = useState<CompleteWordQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Mode 2: Susun Bait state
  const [arrangeQ, setArrangeQ] = useState<ArrangeBaitQuestion | null>(null);
  const [placedTokens, setPlacedTokens] = useState<WordToken[]>([]);
  const [arrangeSubmitted, setArrangeSubmitted] = useState(false);
  const [arrangeCorrect, setArrangeCorrect] = useState(false);

  const loadNextComplete = useCallback(
    (prevVerseNum?: number) => {
      const next = buildCompleteWordQuestion(verses, allVerses, prevVerseNum);
      setCompleteQ(next);
      setSelectedOption(null);
      setShowTranslation(false);
    },
    [verses, allVerses]
  );

  const loadNextArrange = useCallback(
    (prevVerseNum?: number) => {
      const next = buildArrangeBaitQuestion(verses, prevVerseNum);
      setArrangeQ(next);
      setPlacedTokens([]);
      setArrangeSubmitted(false);
      setArrangeCorrect(false);
    },
    [verses]
  );

  useEffect(() => {
    if (mode === 'complete') {
      loadNextComplete();
    } else {
      loadNextArrange();
    }
  }, [mode, selectedChapterId, loadNextComplete, loadNextArrange]);

  const handleSelectCompleteOption = (option: string) => {
    if (!completeQ || selectedOption !== null) return;
    setSelectedOption(option);
    const isCorrect = option === completeQ.correctWord;
    onRecordAnswer(isCorrect, 10);
  };

  const handleTapBankToken = (token: WordToken) => {
    if (arrangeSubmitted) return;
    if (placedTokens.some((t) => t.id === token.id)) return;
    setPlacedTokens((prev) => [...prev, token]);
  };

  const handleTapPlacedToken = (tokenId: string) => {
    if (arrangeSubmitted) return;
    setPlacedTokens((prev) => prev.filter((t) => t.id !== tokenId));
  };

  const handleResetArrange = () => {
    if (arrangeSubmitted) return;
    setPlacedTokens([]);
  };

  const handleSubmitArrange = () => {
    if (!arrangeQ || arrangeSubmitted) return;
    if (placedTokens.length !== arrangeQ.targetWords.length) return;
    const isCorrect = placedTokens.every(
      (token, index) => token.text === arrangeQ.targetWords[index]
    );
    setArrangeSubmitted(true);
    setArrangeCorrect(isCorrect);
    onRecordAnswer(isCorrect, 15);
  };

  const renderLineWithBlank = (
    words: string[],
    isTargetLine: boolean,
    missingIndex: number,
    correctWord: string
  ) => {
    return (
      <div
        className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-arabic text-[24px] sm:text-[26px] leading-[2.35] text-slate-950"
        dir="rtl"
      >
        {words.map((word, idx) => {
          const isBlank = isTargetLine && idx === missingIndex;
          if (!isBlank) {
            return <span key={`${word}-${idx}`}>{word}</span>;
          }

          if (selectedOption === null) {
            return (
              <span
                key={`blank-${idx}`}
                className="inline-flex items-center justify-center min-w-[78px] px-3 py-0.5 rounded-xl border-2 border-dashed border-emerald-700 bg-emerald-50/70 text-emerald-800 text-lg font-sans font-semibold"
                dir="ltr"
              >
                .....
              </span>
            );
          }

          const isRight = selectedOption === correctWord;
          return (
            <span
              key={`filled-${idx}`}
              className={`inline-flex items-center px-2.5 py-0.5 rounded-xl border font-arabic ${
                isRight
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                  : 'bg-amber-100 border-amber-400 text-amber-950'
              }`}
            >
              {correctWord}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <section aria-label="Game Nazhom Al-Imrithi" className="space-y-4">
      {/* Score Strip & Mode Switcher */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Skor Game Nazhom</p>
            <p className="text-2xl font-bold text-emerald-900 tabular-nums mt-0.5">
              {gameScore} <span className="text-sm font-semibold text-slate-500">poin</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-slate-500">Benar Beruntun</p>
            <p className="text-2xl font-bold text-amber-700 tabular-nums mt-0.5">
              {gameStreak}x
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl"
          role="tablist"
          aria-label="Pilih mode permainan"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'complete'}
            onClick={() => setMode('complete')}
            className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'complete'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lengkapi Kata
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'arrange'}
            onClick={() => setMode('arrange')}
            className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'arrange'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Susun Bait
          </button>
        </div>
      </div>

      {/* Mode 1: Lengkapi Kata */}
      {mode === 'complete' && completeQ && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="text-xs text-slate-500 flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                Bait {completeQ.verse.verse_number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{completeQ.verse.chapter_title}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowTranslation((prev) => !prev)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showTranslation ? 'Tutup Arti' : 'Lihat Arti'}</span>
            </button>
          </div>

          <div className="py-2 space-y-2">
            {renderLineWithBlank(
              completeQ.shadrWords,
              completeQ.missingPart === 'shadr',
              completeQ.missingIndex,
              completeQ.correctWord
            )}
            {renderLineWithBlank(
              completeQ.ajuzWords,
              completeQ.missingPart === 'ajuz',
              completeQ.missingIndex,
              completeQ.correctWord
            )}
          </div>

          {(showTranslation || selectedOption !== null) && (
            <p className="text-sm leading-relaxed text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              {completeQ.verse.translation}
            </p>
          )}

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              Pilih kata yang tepat untuk melengkapi bait:
            </p>
            <div className="grid grid-cols-2 gap-2.5" dir="rtl">
              {completeQ.options.map((option) => {
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === option;
                const isCorrect = option === completeQ.correctWord;

                let btnStyle =
                  'bg-slate-50 hover:bg-emerald-50/70 border-slate-200 text-slate-900';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle =
                      'bg-emerald-50 border-emerald-600 text-emerald-950 ring-1 ring-emerald-600';
                  } else if (isSelected) {
                    btnStyle =
                      'bg-rose-50 border-rose-500 text-rose-900 ring-1 ring-rose-500';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectCompleteOption(option)}
                    className={`min-h-[56px] px-3 py-2 rounded-xl border font-arabic text-[22px] leading-[1.9] transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedOption !== null && (
            <div className="pt-2 space-y-3">
              <div
                className={`rounded-xl p-3.5 border flex items-start gap-2.5 ${
                  selectedOption === completeQ.correctWord
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                {selectedOption === completeQ.correctWord ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="w-5 h-5 text-rose-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="text-sm leading-relaxed">
                  {selectedOption === completeQ.correctWord ? (
                    <p className="font-semibold">Benar! +10 poin ditambahkan.</p>
                  ) : (
                    <p>
                      <span className="font-semibold">Kurang tepat.</span> Kata yang
                      benar adalah{' '}
                      <span className="font-arabic text-lg font-bold mx-1">
                        {completeQ.correctWord}
                      </span>
                      .
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => loadNextComplete(completeQ.verse.verse_number)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Bait Berikutnya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Susun Bait (Tap-to-place) */}
      {mode === 'arrange' && arrangeQ && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="text-xs text-slate-500 flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                Bait {arrangeQ.verse.verse_number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{arrangeQ.verse.chapter_title}</span>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
              {placedTokens.length}/{arrangeQ.targetWords.length} kata
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            {arrangeQ.verse.translation}
          </p>

          {/* Answer Box */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600">
              Kotak Susunan Jawaban (ketuk kata untuk menghapus):
            </p>
            <div
              dir="rtl"
              className={`min-h-[112px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-start content-start gap-2 transition-colors ${
                arrangeSubmitted
                  ? arrangeCorrect
                    ? 'bg-emerald-50/70 border-emerald-400'
                    : 'bg-rose-50/70 border-rose-400'
                  : 'bg-emerald-50/30 border-emerald-900/20'
              }`}
            >
              {placedTokens.length === 0 ? (
                <p
                  dir="ltr"
                  className="w-full text-center text-xs text-slate-400 py-7"
                >
                  Ketuk kata-kata di bawah secara berurutan dari kanan ke kiri
                </p>
              ) : (
                placedTokens.map((token) => (
                  <button
                    key={token.id}
                    type="button"
                    disabled={arrangeSubmitted}
                    onClick={() => handleTapPlacedToken(token.id)}
                    className="min-h-[44px] px-3.5 py-1 rounded-xl bg-white border border-emerald-700/30 text-slate-950 font-arabic text-[21px] leading-[1.9] shadow-2xs hover:bg-rose-50 hover:border-rose-300 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    {token.text}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Word Bank */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600">
              Pilihan Kata Acak:
            </p>
            <div dir="rtl" className="flex flex-wrap gap-2">
              {arrangeQ.shuffledTokens.map((token) => {
                const isPlaced = placedTokens.some((t) => t.id === token.id);
                return (
                  <button
                    key={token.id}
                    type="button"
                    disabled={isPlaced || arrangeSubmitted}
                    onClick={() => handleTapBankToken(token)}
                    className={`min-h-[46px] px-3.5 py-1 rounded-xl border font-arabic text-[21px] leading-[1.9] transition-all ${
                      isPlaced
                        ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                        : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-emerald-50 hover:border-emerald-300 active:scale-[0.98] cursor-pointer'
                    }`}
                  >
                    {token.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          {!arrangeSubmitted ? (
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleResetArrange}
                disabled={placedTokens.length === 0}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Ulangi</span>
              </button>
              <button
                type="button"
                onClick={handleSubmitArrange}
                disabled={placedTokens.length !== arrangeQ.targetWords.length}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default"
              >
                Periksa Susunan
              </button>
            </div>
          ) : (
            <div className="pt-1 space-y-3">
              <div
                className={`rounded-xl p-3.5 border space-y-2 ${
                  arrangeCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {arrangeCorrect ? (
                    <>
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-700 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Tepat sekali! +15 poin ditambahkan.</span>
                    </>
                  ) : (
                    <>
                      <XCircle
                        className="w-5 h-5 text-rose-700 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Susunan belum sesuai. Susunan yang benar:</span>
                    </>
                  )}
                </div>
                {!arrangeCorrect && (
                  <div
                    dir="rtl"
                    className="pt-1 font-arabic text-[22px] leading-[2.2] text-slate-950 text-center bg-white/80 rounded-xl p-2.5 border border-rose-200/70"
                  >
                    <p>{arrangeQ.verse.shadr}</p>
                    <p>{arrangeQ.verse.ajuz}</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => loadNextArrange(arrangeQ.verse.verse_number)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Bait Berikutnya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
