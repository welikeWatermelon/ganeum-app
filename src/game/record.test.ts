import { addGuess, findGuess, newRecord, normalizeWord, parseRecord, sortByScore, wordProblem, type Guess } from './record';

const puzzle = { puzzleNo: 3, date: '2026-12-26' };
const guess = (word: string, score: number, correct = false): Guess => ({ word, score, rank: null, correct, at: '2026-12-26T12:00:00.000Z' });

test('풀어쓴 한글과 공백을 정리한다', () => {
  expect(normalizeWord(' 사랑 '.normalize('NFD'))).toBe('사랑');
});

test.each([
  ['사랑', null], ['love', 'notKorean'], ['love you', 'notKorean'], ['사랑love', 'notKorean'], ['café', 'notKorean'], ['さくら', 'notKorean'], ['愛', 'notKorean'],
  ['ㅋㅋ', 'notWord'], ['사ㄹ', 'notWord'], ['123', 'notWord'], ['?!', 'notWord'], ['😀', 'notWord'], ['사랑!', 'notWord'],
  ['밥 먹기', 'spaced'], ['가'.repeat(21), 'unknown'],
])('%p를 적으면 안내는 %p', (word, problem) => {
  expect(wordProblem(word)).toBe(problem);
});

test('추측을 순서대로 쌓고 같은 단어는 다시 쌓지 않는다', () => {
  let r = newRecord(puzzle, 'T0');
  r = addGuess(r, guess('바다', 30));
  r = addGuess(r, guess('하늘', 40));
  r = addGuess(r, guess('바다', 30));
  expect(r.guesses.map((g) => g.word)).toEqual(['바다', '하늘']);
  expect(findGuess(r, '하늘')?.score).toBe(40);
  expect(r.result).toBe('playing');
});

test('정답을 맞히면 끝난 시각과 정답이 남는다', () => {
  const r = addGuess(newRecord(puzzle, 'T0'), guess('사랑', 100, true));
  expect(r).toMatchObject({ result: 'solved', answer: '사랑', finishedAt: '2026-12-26T12:00:00.000Z' });
});

test('끝난 뒤에는 추측을 더 쌓지 않는다', () => {
  const r = addGuess(newRecord(puzzle, 'T0'), guess('사랑', 100, true));
  expect(addGuess(r, guess('바다', 30))).toBe(r);
});

test('반올림 전 점수로 정렬하고 원본은 그대로 둔다', () => {
  const list = [guess('가', 51.2), guess('나', 51.9), guess('다', 60)];
  expect(sortByScore(list).map((g) => g.word)).toEqual(['다', '나', '가']);
  expect(list[0].word).toBe('가');
});

test('저장된 값이 깨졌으면 null이다', () => {
  const r = addGuess(newRecord(puzzle, 'T0'), guess('바다', 30));
  expect(parseRecord(JSON.stringify(r))).toEqual(r);
  for (const bad of [null, '', '{', '{}', '[]', JSON.stringify({ ...r, guesses: [{ word: 1 }] }), JSON.stringify({ ...r, version: 99 })]) {
    expect(parseRecord(bad)).toBeNull();
  }
});
