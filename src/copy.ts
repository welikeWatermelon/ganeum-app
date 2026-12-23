export const APP_NAME = '말모이';

/** 정답이나 단어 뒤에 조사를 붙이지 않는다. 받침에 따라 어색해질 수 있다. */
export const STATUS_TEXT = {
  unknown: '목록에 없는 단어예요. 다른 말로 적어보세요',
  repeated: '이미 적은 단어예요',
  offline: '인터넷이 끊겼어요. 기록은 그대로 있어요',
  tooFast: '조금만 쉬었다가 다시 적어주세요',
  newPuzzle: '새 단어가 나왔어요',
  notReady: '오늘의 단어를 준비하고 있어요',
  failed: '잠시 뒤에 다시 해주세요',
} as const;

export type Status = keyof typeof STATUS_TEXT;

export function formatDate(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${month}월 ${day}일`;
}

export const formatRank = (rank: number | null) => (rank === null ? '1000위 밖' : `${rank}위`);
