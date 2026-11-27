export interface Chapter {
  id: number;
  title: string;
  arabic_title: string;
  indonesian_title: string;
}

export interface Verse {
  chapter_id: number;
  chapter_title: string;
  verse_number: number;
  shadr: string;
  ajuz: string;
  translation: string;
  explanation: string;
}

export interface IrabChallenge {
  id: string;
  chapter_id: number;
  sentence: string;
  target_word: string;
  word_type: string;
  irab_state: string;
  irab_sign: string;
  clue: string;
  full_explanation: string;
}

export interface ImrithiDataset {
  chapters: Chapter[];
  verses: Verse[];
  irab_challenges: IrabChallenge[];
}

export type AppTab = 'hafalan' | 'game' | 'irab';

export type HideMode = 'visible' | 'ajuz' | 'all';

export type GameMode = 'complete' | 'arrange';

export interface ProgressState {
  memorizedVerses: number[];
  gameScore: number;
  gameStreak: number;
  irabScore: number;
  irabCompletedIds: string[];
}
