import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { AppState, Share, StyleSheet } from 'react-native';

import { GameScreen } from './GameScreen';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() } }));

// 알림은 휴대폰 기능이라 여기서는 꺼진 것으로 둔다. 알림 테스트는 reminder 폴더에 있다
jest.mock('@/reminder/reminder', () => ({ isReminderOn: async () => false, turnOnReminder: async () => true, turnOffReminder: async () => {} }));

const WORDS: Record<string, object> = {
  하늘: { word: '하늘', score: 46.44, rank: 13, correct: false },
  육지: { word: '육지', score: 54.07, rank: 1, correct: false },
  증오: { word: '증오', score: 18.85, rank: null, correct: false },
  바다: { word: '바다', score: 100, rank: null, correct: true },
};

/** 진짜 서버와 같은 규칙으로 답하는 가짜 서버. */
const server = { puzzleNo: 1, online: true, closed: false, nextPuzzleAt: '', calls: [] as string[] };

const reply = (status: number, body: object) => ({ ok: status < 400, status, json: async () => body }) as Response;

global.fetch = jest.fn(async (url: string, init: RequestInit) => {
  if (!server.online) throw new TypeError('Network request failed');
  const path = url.replace(/^.*\/v1/, '');
  server.calls.push(path);
  if (path === '/visits') return reply(204, {});
  if (path === '/puzzles/today') {
    const day = 25 + server.puzzleNo;
    return reply(200, { puzzleNo: server.puzzleNo, date: `2026-12-${day}`, nextPuzzleAt: server.nextPuzzleAt || `2099-12-${day}T00:00:00+09:00`, yesterdayAnswer: server.puzzleNo > 1 ? '바다' : null });
  }
  if (path.endsWith('/hint')) return reply(200, { rank: 11, word: '파도' });
  if (server.closed) return reply(410, { code: 'PUZZLE_CLOSED' });
  const found = WORDS[JSON.parse(init.body as string).word];
  return found ? reply(200, found) : reply(422, { code: 'UNKNOWN_WORD' });
}) as unknown as typeof fetch;

const guesses = () => server.calls.filter((c) => c.endsWith('/guesses')).length;

async function start() {
  await render(<GameScreen />);
  await waitFor(() => expect(screen.getByText(/^12월 \d+일/)).toBeTruthy());
}

async function type(word: string) {
  const input = screen.getByLabelText('추측할 단어');
  await fireEvent.changeText(input, word);
  await fireEvent(input, 'submitEditing');
}

beforeEach(async () => {
  Object.assign(server, { puzzleNo: 1, online: true, closed: false, nextPuzzleAt: '', calls: [] });
  await AsyncStorage.clear();
});

test('추측하면 점수가 나오고 높은 순으로 쌓인다', async () => {
  await start();
  await type('증오');
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 26일, 2번째')).toBeTruthy());
  expect(screen.getAllByLabelText(/, \d+%, /).slice(-2).map((n) => n.props.accessibilityLabel)).toEqual(['하늘, 46%, 13위', '증오, 18%, 1000위 밖']);
  expect(screen.getByLabelText('46%까지 그려진 고양이')).toBeTruthy();
});

test('고양이는 지금까지 가장 높은 점수만큼 그려져 있고, 낮은 점수에 지워지지 않는다', async () => {
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByLabelText('46%까지 그려진 고양이')).toBeTruthy());
  await type('증오');
  await waitFor(() => expect(screen.getByText('12월 26일, 2번째')).toBeTruthy());
  expect(screen.getAllByLabelText('증오, 18%, 1000위 밖').length).toBeGreaterThan(0);
  expect(screen.getByLabelText('46%까지 그려진 고양이')).toBeTruthy();
  await type('육지');
  await waitFor(() => expect(screen.getByLabelText('54%까지 그려진 고양이')).toBeTruthy());
});

test('최고 점수를 넘었을 때만 진동이 세진다', async () => {
  const tap = jest.mocked(Haptics.impactAsync);
  tap.mockClear();
  await start();
  for (const [i, word] of ['하늘', '증오', '육지'].entries()) {
    await type(word);
    await waitFor(() => expect(tap).toHaveBeenCalledTimes(i + 1));
  }
  expect(tap.mock.calls.flat()).toEqual(['light', 'light', 'medium']); // 첫 추측은 넘을 기록이 없다
});

test('정답 화면에서는 결과 자랑하기가 맨 위에 있다', async () => {
  await start();
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('결과 자랑하기')).toBeTruthy());
  const labels = screen.getAllByRole('button').map((b) => b.props.accessibilityLabel);
  expect(labels.slice(-3)).toEqual(['결과 자랑하기', '가까운 단어 1000개 보기', '홈으로']);
});

test('없는 단어와 이미 적은 단어는 횟수에 넣지 않는다', async () => {
  await start();
  await type('사랑행');
  await waitFor(() => expect(screen.getByText('목록에 없는 단어예요. 다른 말로 적어보세요')).toBeTruthy());
  await type('하늘');
  await type('증오');
  await waitFor(() => expect(screen.getByText('12월 26일, 2번째')).toBeTruthy());
  const before = guesses();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('이미 적은 단어예요')).toBeTruthy());
  await type('love');
  await waitFor(() => expect(screen.getByText('한국어로 적어주세요')).toBeTruthy());
  await type('ㅋㅋ');
  await waitFor(() => expect(screen.getByText('단어로 적어주세요')).toBeTruthy());
  await type('밥 먹기');
  await waitFor(() => expect(screen.getByText('띄어쓰기 없이 한 단어만 적어주세요')).toBeTruthy());
  expect(guesses()).toBe(before);
  expect(screen.getByText('12월 26일, 2번째')).toBeTruthy();
});

test('정답을 맞히면 결과에서 홈으로 갈 수 있고, 다시 켜면 홈이 나온다', async () => {
  await start();
  await type('하늘');
  await type('바다');
  await waitFor(() => expect(screen.getByText('2번 만에 맞혔어요')).toBeTruthy());
  expect(screen.queryByLabelText('추측할 단어')).toBeNull();
  await fireEvent.press(screen.getByLabelText('홈으로'));
  expect(screen.getByText('오늘은 다 그렸어요')).toBeTruthy();
  expect(screen.getByText(/^다음 단어까지 /)).toBeTruthy();
  await screen.unmount();
  await start();
  await waitFor(() => expect(screen.getByText('오늘은 다 그렸어요')).toBeTruthy());
  await fireEvent.press(screen.getByLabelText('오늘 결과 보기'));
  expect(screen.getByText('바다')).toBeTruthy();
});

test('고양이의 제목과 한마디는 정답을 맞힌 뒤에만 나온다', async () => {
  const hidden = () => {
    expect(screen.queryByLabelText(/노래방 막곡|고음 올라가는/)).toBeNull();
    expect(screen.queryByText(/노래방 막곡|고음 올라가는/)).toBeNull();
  };
  await start();
  hidden();
  await type('하늘');
  await waitFor(() => expect(screen.getByLabelText('46%까지 그려진 고양이')).toBeTruthy());
  hidden();
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('100%까지 그려진 고양이, 노래방 막곡')).toBeTruthy());
  expect(screen.getByLabelText('고음 올라가는 중이에요')).toBeTruthy();
});

test('날짜가 바뀌면 고양이도 바뀐다', async () => {
  server.puzzleNo = 2;
  await start();
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('100%까지 그려진 고양이, 밥상 뒤집기')).toBeTruthy());
});

test('결과를 자랑할 때 정답을 보내지 않는다', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
  await start();
  await type('하늘');
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('결과 자랑하기')).toBeTruthy());
  await fireEvent.press(screen.getByLabelText('결과 자랑하기'));
  const { message } = share.mock.calls[0][0] as { message: string };
  expect(message).toContain('2번 만에 다 그렸어요');
  expect(message).not.toMatch(/바다|하늘/);
  share.mockRestore();
});

test('홈에서 연속 기록과 이번 달 기록을 보여준다', async () => {
  const solved = (puzzleNo: number) => ({ version: 1, puzzleNo, date: `2026-12-${25 + puzzleNo}`, startedAt: '', finishedAt: '', result: 'solved', answer: '강', guesses: [{ word: '강', score: 100, rank: null, correct: true, at: '' }] });
  await AsyncStorage.multiSet([1, 2].map((no) => [`record:${no}`, JSON.stringify(solved(no))]));
  server.puzzleNo = 3;
  await start();
  await type('하늘');
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('홈으로')).toBeTruthy());
  await fireEvent.press(screen.getByLabelText('홈으로'));
  await waitFor(() => expect(screen.getByLabelText('3일째 이어서 그렸어요')).toBeTruthy());
  expect(screen.getByLabelText('12월 28일, 2번 만에 맞힘')).toBeTruthy();
  expect(screen.getByLabelText('12월 26일, 1번 만에 맞힘')).toBeTruthy();
  expect(screen.getByLabelText('12월 25일')).toBeTruthy();
});

test('자정이 되면 홈에서 새 단어로 넘어가고, 새 단어를 맞히면 결과부터 나온다', async () => {
  server.nextPuzzleAt = new Date(Date.now() + 1500).toISOString();
  await start();
  await type('바다');
  await waitFor(() => expect(screen.getByLabelText('홈으로')).toBeTruthy());
  await fireEvent.press(screen.getByLabelText('홈으로'));
  Object.assign(server, { puzzleNo: 2, nextPuzzleAt: '' });
  await waitFor(() => expect(screen.getByText('오늘의 단어를 맞혀보세요')).toBeTruthy(), { timeout: 5000 });
  await type('바다');
  await waitFor(() => expect(screen.getByText('1번 만에 맞혔어요')).toBeTruthy());
});

test('정답을 맞히기 전에는 정답을 볼 방법이 없다', async () => {
  await start();
  await type('하늘');
  await type('증오');
  await waitFor(() => expect(screen.getByText('추측 2개')).toBeTruthy());
  expect(screen.queryByText(/포기|정답/)).toBeNull();
  expect(screen.queryByText('바다')).toBeNull();
});

/** iOS는 줄 높이 밖으로 나간 글자를 자른다. IBM Plex Sans KR은 줄 높이가 글자 크기의 1.2배보다 작으면 윗부분이 잘린다. */
function expectNoClippedText() {
  const styles = screen.getAllByText(/./).map((n) => StyleSheet.flatten(n.props.style));
  expect(styles.length).toBeGreaterThan(3);
  for (const { fontSize, lineHeight } of styles) {
    if (lineHeight !== undefined) expect(lineHeight / fontSize!).toBeGreaterThanOrEqual(1.2);
  }
}

test('점수와 정답이 iOS에서 잘리지 않는 줄 높이를 쓴다', async () => {
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
  expectNoClippedText();
  await type('바다');
  await waitFor(() => expect(screen.getByText('100%')).toBeTruthy());
  expectNoClippedText();
});

test('새 날 첫 화면에서 어제의 단어를 보여준다', async () => {
  server.puzzleNo = 2;
  await start();
  await waitFor(() => expect(screen.getByText('어제의 단어')).toBeTruthy());
  expect(screen.getByText('바다')).toBeTruthy();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 27일, 1번째')).toBeTruthy());
  expect(screen.queryByText('어제의 단어')).toBeNull();
});

test('친구에게 공유해야 10위 힌트를 보여준다', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.dismissedAction, activityType: undefined });
  const asked = () => server.calls.some((c) => c.endsWith('/hint'));
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('힌트 보기')).toBeTruthy());
  await fireEvent.press(screen.getByText('힌트 보기'));
  await fireEvent.press(screen.getByLabelText('친구에게 공유하기'));
  expect(share).toHaveBeenCalledTimes(1);
  expect(asked()).toBe(false); // 공유 창을 닫으면 힌트가 없다

  share.mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
  server.online = false;
  await fireEvent.press(screen.getByLabelText('친구에게 공유하기'));
  await waitFor(() => expect(screen.getByText('힌트를 가져오지 못했어요. 다시 눌러주세요')).toBeTruthy());
  server.online = true;
  await fireEvent.press(screen.getByLabelText('힌트 보기'));
  await waitFor(() => expect(screen.getByText('파도')).toBeTruthy());
  expect(screen.getByText('정답과 11번째로 가까운 단어')).toBeTruthy();
  expect(share).toHaveBeenCalledTimes(2); // 이미 공유했으면 다시 묻지 않는다

  await screen.unmount();
  await start();
  await waitFor(() => expect(screen.getByText('힌트 보기')).toBeTruthy());
  await fireEvent.press(screen.getByText('힌트 보기'));
  expect(screen.getByText('파도')).toBeTruthy();
  share.mockRestore();
});

test('이미 10위 안의 단어를 찾았으면 힌트를 권하지 않는다', async () => {
  await start();
  await type('육지');
  await waitFor(() => expect(screen.getByText('추측 1개')).toBeTruthy());
  expect(screen.queryByText('힌트 보기')).toBeNull();
});

test('첫날에는 어제의 단어가 없다', async () => {
  await start();
  expect(screen.queryByText('어제의 단어')).toBeNull();
});

test('인터넷이 끊기면 기록을 지키고 다시 시도할 수 있다', async () => {
  await start();
  await type('증오');
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
  server.online = false;
  await type('하늘');
  await waitFor(() => expect(screen.getByText('인터넷이 끊겼어요. 기록은 그대로 있어요')).toBeTruthy());
  server.online = true;
  await fireEvent.press(screen.getByLabelText('다시 시도'));
  await waitFor(() => expect(screen.getByText('12월 26일, 2번째')).toBeTruthy());
});

test('인터넷 없이 켜도 오늘 하던 기록이 열린다', async () => {
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
  await screen.unmount();
  server.online = false;
  await start();
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
});

test('풀던 문제가 닫히면 새 단어로 넘어간다', async () => {
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
  Object.assign(server, { puzzleNo: 2, closed: true });
  await type('증오');
  await waitFor(() => expect(screen.getByText('새 단어가 나왔어요')).toBeTruthy());
  expect(screen.getByText('12월 27일')).toBeTruthy();
  expect(screen.getByText('오늘의 단어를 맞혀보세요')).toBeTruthy();
});

test('자정을 넘겨 돌아오면 풀던 문제를 지키고 새 단어로 갈지 고르게 한다', async () => {
  const listen = jest.spyOn(AppState, 'addEventListener');
  await start();
  await type('하늘');
  await waitFor(() => expect(screen.getByText('12월 26일, 1번째')).toBeTruthy());
  server.puzzleNo = 2;
  const clock = jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2100-01-01T00:00:00Z'));
  await act(async () => listen.mock.calls.filter(([type]) => type === 'change').forEach(([, wake]) => wake('active')));
  clock.mockRestore();
  await waitFor(() => expect(screen.getByText('새 단어로')).toBeTruthy());
  expect(screen.getByText('12월 26일, 1번째')).toBeTruthy();
  await fireEvent.press(screen.getByText('새 단어로'));
  await waitFor(() => expect(screen.getByText('12월 27일')).toBeTruthy());
});
