import { useCallback, useEffect, useState } from 'react';
import { ProgressState } from '../types/imrithi';

const STORAGE_KEY = 'imrithi_learning_progress_v1';

const DEFAULT_PROGRESS: ProgressState = {
  memorizedVerses: [],
  gameScore: 0,
  gameStreak: 0,
  irabScore: 0,
  irabCompletedIds: [],
};

function readInitialProgress(): ProgressState {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      memorizedVerses: Array.isArray(parsed.memorizedVerses)
        ? parsed.memorizedVerses.filter((n): n is number => typeof n === 'number')
        : [],
      gameScore: typeof parsed.gameScore === 'number' ? parsed.gameScore : 0,
      gameStreak: typeof parsed.gameStreak === 'number' ? parsed.gameStreak : 0,
      irabScore: typeof parsed.irabScore === 'number' ? parsed.irabScore : 0,
      irabCompletedIds: Array.isArray(parsed.irabCompletedIds)
        ? parsed.irabCompletedIds.filter((s): s is string => typeof s === 'string')
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useLocalProgress() {
  const [progress, setProgress] = useState<ProgressState>(readInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted mobile browsers
    }
  }, [progress]);

  const toggleMemorized = useCallback((verseNumber: number) => {
    setProgress((prev) => {
      const exists = prev.memorizedVerses.includes(verseNumber);
      const memorizedVerses = exists
        ? prev.memorizedVerses.filter((v) => v !== verseNumber)
        : [...prev.memorizedVerses, verseNumber].sort((a, b) => a - b);
      return { ...prev, memorizedVerses };
    });
  }, []);

  const recordGameAnswer = useCallback((isCorrect: boolean, points: number) => {
    setProgress((prev) => ({
      ...prev,
      gameScore: isCorrect ? prev.gameScore + points : prev.gameScore,
      gameStreak: isCorrect ? prev.gameStreak + 1 : 0,
    }));
  }, []);

  const recordIrabCompletion = useCallback((challengeId: string, earnedPoints: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.irabCompletedIds.includes(challengeId);
      return {
        ...prev,
        irabScore: prev.irabScore + earnedPoints,
        irabCompletedIds: alreadyDone
          ? prev.irabCompletedIds
          : [...prev.irabCompletedIds, challengeId],
      };
    });
  }, []);

  return {
    progress,
    toggleMemorized,
    recordGameAnswer,
    recordIrabCompletion,
  };
}
