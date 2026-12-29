export const APP_NAME = '가늠';

/** 정답이나 단어 뒤에 조사를 붙이지 않는다. 받침에 따라 어색해질 수 있다. */
export const STATUS_TEXT = {
  unknown: '목록에 없는 단어예요. 다른 말로 적어보세요',
  notKorean: '한국어로 적어주세요',
  notWord: '단어로 적어주세요',
  spaced: '띄어쓰기 없이 한 단어만 적어주세요',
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

/** 다음 단어까지 남은 시간. 분은 올림해서 '0분'이 나오지 않게 한다. */
export function formatLeft(ms: number): string {
  if (ms <= 0) return '곧 새 단어가 나와요';
  const minutes = Math.ceil(ms / 60_000);
  const hours = Math.floor(minutes / 60);
  return `다음 단어까지 ${[hours > 0 && `${hours}시간`, minutes % 60 > 0 && `${minutes % 60}분`].filter(Boolean).join(' ')}`;
}

export const formatRank = (rank: number | null) => (rank === null ? '1000위 밖' : `${rank}위`);
