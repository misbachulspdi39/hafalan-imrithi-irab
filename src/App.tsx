/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import imrithiJson from '../data/imrithi.json';
import { BottomNav } from './components/BottomNav';
import { GameTab } from './components/GameTab';
import { HafalanTab } from './components/HafalanTab';
import { Header } from './components/Header';
import { IrabTab } from './components/IrabTab';
import { useLocalProgress } from './hooks/useLocalProgress';
import { AppTab, ImrithiDataset } from './types/imrithi';

const dataset = imrithiJson as ImrithiDataset;

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('hafalan');
  const [selectedChapterId, setSelectedChapterId] = useState<number | 'all'>(0);

  const {
    progress,
    toggleMemorized,
    recordGameAnswer,
    recordIrabCompletion,
  } = useLocalProgress();

  const currentChapter = useMemo(() => {
    if (selectedChapterId === 'all') return null;
    return dataset.chapters.find((c) => c.id === selectedChapterId) ?? null;
  }, [selectedChapterId]);

  const filteredVerses = useMemo(() => {
    if (selectedChapterId === 'all') {
      return dataset.verses;
    }
    return dataset.verses.filter((v) => v.chapter_id === selectedChapterId);
  }, [selectedChapterId]);

  return (
    <div className="min-h-dvh bg-[#eef2ef] flex justify-center">
      <div className="w-full max-w-lg min-h-dvh bg-[#f8faf9] sm:border-x sm:border-slate-200/80 sm:shadow-sm flex flex-col">
        <Header
          chapters={dataset.chapters}
          selectedChapterId={selectedChapterId}
          onSelectChapter={setSelectedChapterId}
          memorizedCount={progress.memorizedVerses.length}
          totalVersesCount={dataset.verses.length}
        />

        <main className="flex-1 px-4 pt-4 pb-24 flex flex-col">
          <div className="flex-1">
            {activeTab === 'hafalan' && (
              <HafalanTab
                verses={filteredVerses}
                currentChapter={currentChapter}
                memorizedVerses={progress.memorizedVerses}
                onToggleMemorized={toggleMemorized}
              />
            )}

            {activeTab === 'game' && (
              <GameTab
                verses={filteredVerses}
                allVerses={dataset.verses}
                selectedChapterId={selectedChapterId}
                gameScore={progress.gameScore}
                gameStreak={progress.gameStreak}
                onRecordAnswer={recordGameAnswer}
              />
            )}

            {activeTab === 'irab' && (
              <IrabTab
                allChallenges={dataset.irab_challenges}
                selectedChapterId={selectedChapterId}
                onSelectChapter={setSelectedChapterId}
                irabScore={progress.irabScore}
                completedIds={progress.irabCompletedIds}
                onRecordCompletion={recordIrabCompletion}
              />
            )}
          </div>

          <footer className="mt-10 pt-5 border-t border-slate-200/80 text-center">
            <p className="text-xs font-medium text-emerald-800/80 tracking-wide">
              Dibuat penuh cinta oleh Ayahnya Reinaya
            </p>
          </footer>
        </main>

        <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
      </div>
    </div>
  );
}