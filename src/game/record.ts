/**
 * 하루치 기록. 언제 몇 번 만에 맞혔는지가 모두 들어 있어, 나중에 로그인을 붙이면 그대로 서버로 옮길 수 있다.
 * 형식을 바꾸면 version을 올린다.
 */
export type Guess = { word: string; score: number; rank: number | null; correct: boolean; at: string };

export type DayRecord = {
  version: 1;
  puzzleNo: number;
  date: string;
  startedAt: string;
  finishedAt: string | null;
  result: 'playing' | 'solved' | 'gaveUp';
  answer: string | null;
  /** 적은 순서. 시도 횟수는 길이로 구한다. */
  guesses: Guess[];
};

export const normalizeWord = (raw: string) => raw.trim().normalize('NFC');

export const isValidWord = (word: string) => /^[가-힣]{1,20}$/.test(word);

export function newRecord(puzzle: { puzzleNo: number; date: string }, now: string): DayRecord {
  return {
    version: 1,
    puzzleNo: puzzle.puzzleNo,
    date: puzzle.date,
    startedAt: now,
    finishedAt: null,
    result: 'playing',
    answer: null,
    guesses: [],
  };
}

export const findGuess = (record: DayRecord, word: string) => record.guesses.find((g) => g.word === word);

export function addGuess(record: DayRecord, guess: Guess): DayRecord {
  if (record.result !== 'playing' || findGuess(record, guess.word)) return record;
  const guesses = [...record.guesses, guess];
  return guess.correct
    ? { ...record, guesses, result: 'solved', answer: guess.word, finishedAt: guess.at }
    : { ...record, guesses };
}

export function giveUp(record: DayRecord, answer: string, now: string): DayRecord {
  if (record.result !== 'playing') return record;
  return { ...record, result: 'gaveUp', answer, finishedAt: now };
}

/** 화면의 정수가 같아도 순서가 맞도록 서버가 준 원래 점수로 정렬한다. */
export const sortByScore = (guesses: Guess[]) => [...guesses].sort((a, b) => b.score - a.score);

export function parseRecord(raw: string | null): DayRecord | null {
  try {
    const r = JSON.parse(raw ?? '') as DayRecord;
    const ok =
      r.version === 1 &&
      Number.isInteger(r.puzzleNo) &&
      ['playing', 'solved', 'gaveUp'].includes(r.result) &&
      Array.isArray(r.guesses) &&
      r.guesses.every((g) => typeof g.word === 'string' && typeof g.score === 'number');
    return ok ? r : null;
  } catch {
    return null;
  }
}
