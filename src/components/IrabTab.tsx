import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { IrabChallenge } from '../types/imrithi';
import { buildIrabOptions } from '../utils/quizHelpers';

interface IrabTabProps {
  allChallenges: IrabChallenge[];
  selectedChapterId: number | 'all';
  onSelectChapter: (chapterId: number | 'all') => void;
  irabScore: number;
  completedIds: string[];
  onRecordCompletion: (challengeId: string, earnedPoints: number) => void;
}

interface StepAnswers {
  wordType: string | null;
  irabState: string | null;
  irabSign: string | null;
}

export function IrabTab({
  allChallenges,
  selectedChapterId,
  onSelectChapter,
  irabScore,
  completedIds,
  onRecordCompletion,
}: IrabTabProps) {
  const [practiceAll, setPracticeAll] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [answers, setAnswers] = useState<StepAnswers>({
    wordType: null,
    irabState: null,
    irabSign: null,
  });

  const activeChallenges = useMemo(() => {
    if (practiceAll || selectedChapterId === 'all') {
      return allChallenges;
    }
    return allChallenges.filter((c) => c.chapter_id === selectedChapterId);
  }, [allChallenges, selectedChapterId, practiceAll]);

  useEffect(() => {
    setCurrentIndex(0);
    setShowClue(false);
    setAnswers({ wordType: null, irabState: null, irabSign: null });
  }, [selectedChapterId, practiceAll]);

  const currentChallenge =
    activeChallenges.length > 0
      ? activeChallenges[currentIndex % activeChallenges.length]
      : null;

  const stepOptions = useMemo(() => {
    if (!currentChallenge) return null;
    return buildIrabOptions(currentChallenge, allChallenges);
  }, [currentChallenge, allChallenges]);

  const activeStep: 1 | 2 | 3 | 4 =
    answers.wordType === null
      ? 1
      : answers.irabState === null
        ? 2
        : answers.irabSign === null
          ? 3
          : 4;

  const handleSelectStep1 = (choice: string) => {
    if (answers.wordType !== null) return;
    setAnswers((prev) => ({ ...prev, wordType: choice }));
  };

  const handleSelectStep2 = (choice: string) => {
    if (answers.irabState !== null) return;
    setAnswers((prev) => ({ ...prev, irabState: choice }));
  };

  const handleSelectStep3 = (choice: string) => {
    if (!currentChallenge || answers.irabSign !== null) return;
    const nextAnswers = { ...answers, irabSign: choice };
    setAnswers(nextAnswers);

    let earned = 0;
    if (nextAnswers.wordType === currentChallenge.word_type) earned += 5;
    if (nextAnswers.irabState === currentChallenge.irab_state) earned += 5;
    if (nextAnswers.irabSign === currentChallenge.irab_sign) earned += 5;
    onRecordCompletion(currentChallenge.id, earned);
  };

  const handleNextChallenge = () => {
    setCurrentIndex((prev) => (prev + 1) % activeChallenges.length);
    setShowClue(false);
    setAnswers({ wordType: null, irabState: null, irabSign: null });
  };

  const renderHighlightedSentence = (sentence: string, targetWord: string) => {
    const words = sentence.trim().split(/\s+/);
    let highlightedOnce = false;
    return (
      <p
        dir="rtl"
        className="font-arabic text-[26px] sm:text-[28px] leading-[2.45] text-slate-950 text-center flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
      >
        {words.map((word, idx) => {
          const isTarget = !highlightedOnce && word === targetWord;
          if (isTarget) highlightedOnce = true;
          return (
            <span
              key={`${word}-${idx}`}
              className={
                isTarget
                  ? 'bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-0.5 rounded-xl font-bold'
                  : undefined
              }
            >
              {word}
            </span>
          );
        })}
      </p>
    );
  };

  return (
    <section aria-label="Latihan I'rab Bertahap" className="space-y-4">
      {/* Top Score & Scope Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Skor Latihan I'rab</p>
          <p className="text-2xl font-bold text-emerald-900 tabular-nums mt-0.5">
            {irabScore} <span className="text-sm font-semibold text-slate-500">poin</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <p className="text-xs text-slate-500 tabular-nums">
            {completedIds.length}/{allChallenges.length} soal dikerjakan
          </p>
          {selectedChapterId !== 'all' && (
            <button
              type="button"
              onClick={() => setPracticeAll((prev) => !prev)}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              {practiceAll ? 'Filter Bab Terpilih' : 'Latih Semua Bab'}
            </button>
          )}
        </div>
      </div>

      {/* Empty state for chapters without I'rab questions (e.g., Muqaddimah) */}
      {!currentChallenge || !stepOptions ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 text-center space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">
              Belum Ada Soal I'rab di Bab Ini
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Bab Muqaddimah berisi bait pengantar tanpa soal I'rab. Anda dapat
              berlatih dengan seluruh soal tersedia atau pindah ke Bab al-Kalam.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => setPracticeAll(true)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Buka Semua Soal I'rab
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(1)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
            >
              Pindah ke Bab al-Kalam
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-4">
          {/* Question Counter & Clue */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <span className="text-xs font-semibold text-slate-800 tabular-nums">
              Soal {(currentIndex % activeChallenges.length) + 1} dari{' '}
              {activeChallenges.length}
            </span>

            <button
              type="button"
              onClick={() => setShowClue((prev) => !prev)}
              aria-expanded={showClue}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-xs font-semibold text-amber-900 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showClue ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
            </button>
          </div>

          {/* Arabic Sentence */}
          <div className="py-2 space-y-2">
            <p className="text-xs font-medium text-slate-500 text-center">
              Tentukan kedudukan kata yang disorot:
            </p>
            {renderHighlightedSentence(
              currentChallenge.sentence,
              currentChallenge.target_word
            )}
          </div>

          {showClue && (
            <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs sm:text-sm leading-relaxed text-amber-950">
              <span className="font-semibold">Petunjuk: </span>
              {currentChallenge.clue}
            </div>
          )}

          {/* Step Progress Strip */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            {[
              { step: 1, label: '1. Jenis Kata' },
              { step: 2, label: "2. Hukum I'rab" },
              { step: 3, label: "3. Tanda I'rab" },
            ].map((item) => {
              const isDone = activeStep > item.step;
              const isCurrent = activeStep === item.step;
              return (
                <div
                  key={item.step}
                  className={`py-2 px-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap truncate ${
                    isCurrent
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : isDone
                        ? 'bg-slate-50 border-slate-300 text-slate-800'
                        : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {item.label}
                </div>
              );
            })}
          </div>

          {/* Step 1 Summary or Question */}
          {answers.wordType !== null ? (
            <StepResultRow
              stepLabel="1. Jenis Kata"
              chosen={answers.wordType}
              correct={currentChallenge.word_type}
            />
          ) : (
            <StepQuestionBlock
              title="Langkah 1: Apa jenis kata tersebut?"
              options={stepOptions.wordTypeOptions}
              onSelect={handleSelectStep1}
            />
          )}

          {/* Step 2 Summary or Question */}
          {activeStep >= 2 &&
            (answers.irabState !== null ? (
              <StepResultRow
                stepLabel="2. Hukum I'rab"
                chosen={answers.irabState}
                correct={currentChallenge.irab_state}
              />
            ) : (
              <StepQuestionBlock
                title="Langkah 2: Apa hukum i'rabnya?"
                options={stepOptions.irabStateOptions}
                onSelect={handleSelectStep2}
              />
            ))}

          {/* Step 3 Summary or Question */}
          {activeStep >= 3 &&
            (answers.irabSign !== null ? (
              <StepResultRow
                stepLabel="3. Tanda I'rab"
                chosen={answers.irabSign}
                correct={currentChallenge.irab_sign}
              />
            ) : (
              <StepQuestionBlock
                title="Langkah 3: Apa tanda i'rabnya?"
                options={stepOptions.irabSignOptions}
                onSelect={handleSelectStep3}
              />
            ))}

          {/* Final Full Explanation + Next Button */}
          {activeStep === 4 && (
            <div className="pt-2 space-y-3">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
                <p className="text-xs font-bold text-emerald-900">
                  Pembahasan Lengkap
                </p>
                <p className="text-sm leading-relaxed text-slate-800">
                  {currentChallenge.full_explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextChallenge}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Soal Berikutnya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function StepQuestionBlock({
  title,
  options,
  onSelect,
}: {
  title: string;
  options: string[];
  onSelect: (choice: string) => void;
}) {
  return (
    <div className="space-y-2 pt-1">
      <p className="text-xs font-semibold text-slate-700">{title}</p>
      <div className="grid grid-cols-1 gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left text-sm font-medium text-slate-900 transition-colors cursor-pointer"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepResultRow({
  stepLabel,
  chosen,
  correct,
}: {
  stepLabel: string;
  chosen: string;
  correct: string;
}) {
  const isCorrect = chosen === correct;
  return (
    <div
      className={`rounded-xl px-3.5 py-2.5 border flex items-start justify-between gap-2 text-xs sm:text-sm ${
        isCorrect
          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
          : 'bg-rose-50/80 border-rose-200 text-rose-950'
      }`}
    >
      <div className="space-y-0.5 min-w-0">
        <p className="font-semibold">{stepLabel}</p>
        <p>
          Jawaban Anda: <span className="font-medium">{chosen}</span>
          {!isCorrect && (
            <span className="block text-emerald-900 font-semibold mt-0.5">
              Yang benar: {correct}
            </span>
          )}
        </p>
      </div>
      {isCorrect ? (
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
    </div>
  );
}
