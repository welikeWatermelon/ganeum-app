import { apiUrl } from './config';

export type Puzzle = { puzzleNo: number; date: string; nextPuzzleAt: string; yesterdayAnswer: string | null };
export type GuessResult = { word: string; score: number; rank: number | null; correct: boolean };
export type Neighbor = { rank: number; word: string; score: number };

const SERVER_CODES = [
  'INVALID_REQUEST',
  'INVALID_WORD',
  'UNKNOWN_WORD',
  'ANSWER_MISMATCH',
  'PUZZLE_NOT_FOUND',
  'PUZZLE_CLOSED',
  'PUZZLE_NOT_READY',
  'RATE_LIMITED',
] as const;

export type ApiErrorCode = (typeof SERVER_CODES)[number] | 'NETWORK' | 'SERVER';

export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode) {
    super(code);
  }
}

const TIMEOUT_MS = 10_000;

async function request<T>(installId: string, method: 'GET' | 'POST', path: string, body?: object): Promise<T> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${apiUrl()}/v1${path}`, {
      method,
      headers: { 'X-Install-Id': installId, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
      signal: abort.signal,
    });
  } catch {
    throw new ApiError('NETWORK');
  } finally {
    clearTimeout(timer);
  }
  if (response.status === 204) return undefined as T;
  const json = await response.json().catch(() => null);
  if (response.ok && json) return json as T;
  throw new ApiError(SERVER_CODES.find((c) => c === json?.code) ?? 'SERVER');
}

export const api = {
  today: (id: string) => request<Puzzle>(id, 'GET', '/puzzles/today'),
  guess: (id: string, no: number, word: string) => request<GuessResult>(id, 'POST', `/puzzles/${no}/guesses`, { word }),
  hint: (id: string, no: number) => request<{ rank: number; word: string }>(id, 'POST', `/puzzles/${no}/hint`),
  neighbors: (id: string, no: number, answer: string) =>
    request<{ words: Neighbor[] }>(id, 'POST', `/puzzles/${no}/neighbors`, { answer }),
  visit: (id: string) => request<void>(id, 'POST', '/visits'),
};
