type Scored = { score: number; correct: boolean };

/** 화면에 보이는 정수 %. 소수는 버리고 100%는 정답에만 쓴다. */
export function toPercent(score: number, correct: boolean): number {
  if (correct) return 100;
  return Math.min(99, Math.max(0, Math.floor(score)));
}

export function bestPercent(guesses: Scored[]): number {
  return guesses.reduce((best, g) => Math.max(best, toPercent(g.score, g.correct)), 0);
}
