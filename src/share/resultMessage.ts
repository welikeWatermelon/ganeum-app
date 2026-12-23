import { APP_NAME, formatDate } from '@/copy';
import type { DayRecord } from '@/game/record';
import { toPercent } from '@/game/score';

const STEPS = 5;

/** 아직 못 푼 친구가 받아도 괜찮도록 정답과 추측한 단어는 넣지 않는다. */
export function resultMessage(record: DayRecord): string {
  const best: number[] = [];
  for (const g of record.guesses) {
    const percent = toPercent(g.score, g.correct);
    if (best.length === 0 || percent > best[best.length - 1]) best.push(percent);
  }
  const steps =
    best.length <= STEPS ? best : Array.from({ length: STEPS }, (_, i) => best[Math.round((i * (best.length - 1)) / (STEPS - 1))]);
  return [`${APP_NAME} ${formatDate(record.date)}`, `${record.guesses.length}번 만에 다 그렸어요`, steps.map((p) => `${p}%`).join(' → ')].join('\n');
}
