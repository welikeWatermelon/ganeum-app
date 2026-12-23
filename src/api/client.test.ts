import { ApiError, api } from './client';

const reply = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => { if (body === undefined) throw new Error('no body'); return body; } }) as Response;

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as typeof fetch;
});

test('추측은 문제 번호 주소로 단어와 기기 ID를 보낸다', async () => {
  fetchMock.mockResolvedValue(reply(200, { word: '하늘', score: 46.44, rank: 13, correct: false }));
  await expect(api.guess('id-1', 7, '하늘')).resolves.toMatchObject({ rank: 13 });
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toMatch(/\/v1\/puzzles\/7\/guesses$/);
  expect(init.headers['X-Install-Id']).toBe('id-1');
  expect(JSON.parse(init.body)).toEqual({ word: '하늘' });
});

test('서버 오류 코드를 그대로 전한다', async () => {
  fetchMock.mockResolvedValue(reply(422, { code: 'UNKNOWN_WORD' }));
  await expect(api.guess('id', 1, '없는말')).rejects.toEqual(new ApiError('UNKNOWN_WORD'));
});

test('모르는 오류와 본문 없는 오류는 SERVER다', async () => {
  fetchMock.mockResolvedValue(reply(500, undefined));
  await expect(api.today('id')).rejects.toMatchObject({ code: 'SERVER' });
  fetchMock.mockResolvedValue(reply(500, { code: 'WHAT' }));
  await expect(api.today('id')).rejects.toMatchObject({ code: 'SERVER' });
});

test('연결 실패는 NETWORK다', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await expect(api.today('id')).rejects.toMatchObject({ code: 'NETWORK' });
});

test('응답이 10초를 넘으면 끊고 NETWORK로 알린다', async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation((_url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))));
  const result = expect(api.today('id')).rejects.toMatchObject({ code: 'NETWORK' });
  await jest.advanceTimersByTimeAsync(10_000);
  await result;
  jest.useRealTimers();
});
