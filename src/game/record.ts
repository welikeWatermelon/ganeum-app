/**
 * 하루치 기록. 언제 몇 번 만에 맞혔는지가 모두 들어 있어, 나중에 로그인을 붙이면 그대로 서버로 옮길 수 있다.
 * 항목을 더할 때는 없어도 되게(?) 둔다. 모양을 바꾸면 version을 올리고 parseRecord에서 옛 기록을 바꿔 줘야 달력이 비지 않는다.
 */
export type Guess = { word: string; score: number; rank: number | null; correct: boolean; at: string };

export type DayRecord = {
  version: 1;
  puzzleNo: number;
  date: string;
  startedAt: string;
  finishedAt: string | null;
  result: 'playing' | 'solved';
  answer: string | null;
  /** 적은 순서. 시도 횟수는 길이로 구한다. */
  guesses: Guess[];
  /** 공유하고 받은 힌트. 보통 10위지만 정답과 글자가 겹치면 그다음 순위가 온다. */
  hint?: string;
  hintRank?: number;
};

const HINT_RANK = 10;

/** 이미 10위 안의 단어를 찾았으면 힌트가 도움이 되지 않아 권하지 않는다. 받은 힌트는 계속 볼 수 있다. */
export const canSeeHint = (record: DayRecord) =>
  record.hint !== undefined || !record.guesses.some((g) => g.rank !== null && g.rank <= HINT_RANK);

export const normalizeWord = (raw: string) => raw.trim().normalize('NFC');

/** 로마자, 그리스·키릴 문자, 일본어 가나, 한자. */
const FOREIGN = /[A-Za-z\u00C0-\u052F\u3040-\u30FF\u3400-\u9FFF]/;

/** 서버에 묻지 않아도 알 수 있는 문제. 고칠 방법이 달라서 나눈다. 없으면 null. */
export function wordProblem(word: string): 'notKorean' | 'notWord' | 'spaced' | 'unknown' | null {
  if (FOREIGN.test(word)) return 'notKorean';
  if (/[^가-힣\s]/.test(word)) return 'notWord'; // ㅋㅋ, 숫자, 기호, 이모지
  if (/\s/.test(word)) return 'spaced';
  return word.length > 20 ? 'unknown' : null;
}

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

/** 화면의 정수가 같아도 순서가 맞도록 서버가 준 원래 점수로 정렬한다. */
export const sortByScore = (guesses: Guess[]) => [...guesses].sort((a, b) => b.score - a.score);

export function parseRecord(raw: string | null): DayRecord | null {
  try {
    const r = JSON.parse(raw ?? '') as DayRecord;
    const ok =
      r.version === 1 &&
      Number.isInteger(r.puzzleNo) &&
      ['playing', 'solved'].includes(r.result) &&
      Array.isArray(r.guesses) &&
      r.guesses.every((g) => typeof g.word === 'string' && typeof g.score === 'number');
    return ok ? r : null;
  } catch {
    return null;
  }
}
