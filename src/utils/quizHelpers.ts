import { IrabChallenge, Verse } from '../types/imrithi';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function splitArabicWords(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

export interface CompleteWordQuestion {
  verse: Verse;
  shadrWords: string[];
  ajuzWords: string[];
  missingPart: 'shadr' | 'ajuz';
  missingIndex: number;
  correctWord: string;
  options: string[];
}

export function buildCompleteWordQuestion(
  candidateVerses: Verse[],
  allVerses: Verse[],
  previousVerseNumber?: number
): CompleteWordQuestion | null {
  if (candidateVerses.length === 0) return null;

  const pool =
    candidateVerses.length > 1 && previousVerseNumber !== undefined
      ? candidateVerses.filter((v) => v.verse_number !== previousVerseNumber)
      : candidateVerses;

  const verse = pool[Math.floor(Math.random() * pool.length)];
  const shadrWords = splitArabicWords(verse.shadr);
  const ajuzWords = splitArabicWords(verse.ajuz);

  const missingPart: 'shadr' | 'ajuz' =
    Math.random() < 0.5 && shadrWords.length > 0 ? 'shadr' : 'ajuz';
  const targetWords = missingPart === 'shadr' ? shadrWords : ajuzWords;
  const missingIndex = Math.floor(Math.random() * targetWords.length);
  const correctWord = targetWords[missingIndex];

  // Gather unique distractor words from other verses
  const otherWordsSet = new Set<string>();
  for (const v of allVerses) {
    if (v.verse_number === verse.verse_number) continue;
    for (const w of [...splitArabicWords(v.shadr), ...splitArabicWords(v.ajuz)]) {
      if (w !== correctWord && w.length >= 2) {
        otherWordsSet.add(w);
      }
    }
  }

  const distractors = shuffleArray(Array.from(otherWordsSet)).slice(0, 3);
  const options = shuffleArray([correctWord, ...distractors]);

  return {
    verse,
    shadrWords,
    ajuzWords,
    missingPart,
    missingIndex,
    correctWord,
    options,
  };
}

export interface WordToken {
  id: string;
  text: string;
}

export interface ArrangeBaitQuestion {
  verse: Verse;
  targetWords: string[];
  shuffledTokens: WordToken[];
}

export function buildArrangeBaitQuestion(
  candidateVerses: Verse[],
  previousVerseNumber?: number
): ArrangeBaitQuestion | null {
  if (candidateVerses.length === 0) return null;

  const pool =
    candidateVerses.length > 1 && previousVerseNumber !== undefined
      ? candidateVerses.filter((v) => v.verse_number !== previousVerseNumber)
      : candidateVerses;

  const verse = pool[Math.floor(Math.random() * pool.length)];
  const targetWords = [...splitArabicWords(verse.shadr), ...splitArabicWords(verse.ajuz)];

  const tokens: WordToken[] = targetWords.map((text, index) => ({
    id: `${verse.verse_number}-${index}-${text}`,
    text,
  }));

  let shuffledTokens = shuffleArray(tokens);
  if (tokens.length > 1) {
    const isSameOrder = shuffledTokens.every((t, idx) => t.text === targetWords[idx]);
    if (isSameOrder) {
      shuffledTokens = [...shuffledTokens.slice(1), shuffledTokens[0]];
    }
  }

  return {
    verse,
    targetWords,
    shuffledTokens,
  };
}

const WORD_TYPE_POOL = [
  'Isim',
  "Fi'il",
  'Harf',
  "Isim (Mu'rab)",
  'Isim (Mabni)',
  "Fi'il (Mudhari')",
  'Isim (Jamak Mudzakkar Salim)',
  "Isim (Jamak Mu'annats Salim)",
  "Isim (Asma'ul Khamsah)",
  'Isim (Mutsanna)',
  "Fi'il (Af'alul Khamsah)",
];

const IRAB_STATE_POOL = [
  "Rafa'",
  'Nashab',
  'Jar (Khafadh)',
  'Jazm',
  'Mabni (Fathah)',
  'Mabni (Sukun)',
];

const IRAB_SIGN_POOL = [
  'Dhammah',
  'Fathah',
  'Kasrah',
  'Sukun',
  'Wawu',
  'Alif',
  'Ya',
  'Tsubutun Nun (Tetapnya Nun)',
  'Hadzfun Nun (Membuang Nun)',
  'Fathah (pada huruf Mim)',
  'Tetap / Tidak Berubah',
];

function buildFourOptions(correct: string, pool: string[], extraCandidates: string[]): string[] {
  const combined = Array.from(new Set([...extraCandidates, ...pool])).filter(
    (item) => item !== correct
  );
  const distractors = shuffleArray(combined).slice(0, 3);
  return shuffleArray([correct, ...distractors]);
}

export interface IrabStepOptions {
  wordTypeOptions: string[];
  irabStateOptions: string[];
  irabSignOptions: string[];
}

export function buildIrabOptions(
  challenge: IrabChallenge,
  allChallenges: IrabChallenge[]
): IrabStepOptions {
  const datasetWordTypes = allChallenges.map((c) => c.word_type);
  const datasetStates = allChallenges.map((c) => c.irab_state);
  const datasetSigns = allChallenges.map((c) => c.irab_sign);

  return {
    wordTypeOptions: buildFourOptions(challenge.word_type, WORD_TYPE_POOL, datasetWordTypes),
    irabStateOptions: buildFourOptions(challenge.irab_state, IRAB_STATE_POOL, datasetStates),
    irabSignOptions: buildFourOptions(challenge.irab_sign, IRAB_SIGN_POOL, datasetSigns),
  };
}
