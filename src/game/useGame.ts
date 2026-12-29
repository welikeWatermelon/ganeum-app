import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { api, ApiError, type Puzzle } from '@/api/client';
import type { Status } from '@/copy';
import { getInstallId, loadPuzzle, loadRecord, savePuzzle, saveRecord } from '@/storage/storage';
import { bestPercent } from './score';
import { addGuess, findGuess, newRecord, normalizeWord, wordProblem, type DayRecord } from './record';

const now = () => new Date().toISOString();
const isOver = (puzzle: Puzzle) => Date.now() >= Date.parse(puzzle.nextPuzzleAt);

function statusOf(error: unknown): Status {
  switch (error instanceof ApiError ? error.code : 'SERVER') {
    case 'UNKNOWN_WORD':
    case 'INVALID_WORD':
      return 'unknown';
    case 'RATE_LIMITED':
      return 'tooFast';
    case 'NETWORK':
      return 'offline';
    case 'PUZZLE_NOT_READY':
      return 'notReady';
    default:
      return 'failed';
  }
}

export function useGame() {
  const [record, setRecord] = useState<DayRecord | null>(null);
  const [yesterdayAnswer, setYesterdayAnswer] = useState<string | null>(null);
  const [nextPuzzleAt, setNextPuzzleAt] = useState('');
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  /** 이번 실행에서 방금 끝냈으면 그 직전까지 그려진 %부터 이어 그린다. */
  const [justFinished, setJustFinished] = useState(false);

  // 화면을 다시 그리지 않아도 되는 최신 값. 비동기 작업이 끝난 시점의 값이 필요할 때 읽는다.
  const latest = useRef<{ record: DayRecord | null; puzzle: Puzzle | null; busy: boolean }>({ record: null, puzzle: null, busy: false });

  const show = useCallback((next: DayRecord) => {
    latest.current.record = next;
    setRecord(next);
  }, []);

  const open = useCallback(
    async (puzzle: Puzzle) => {
      const saved = await loadRecord(puzzle.puzzleNo);
      const next = saved ?? newRecord(puzzle, now());
      latest.current.puzzle = puzzle;
      show(next);
      setYesterdayAnswer(puzzle.yesterdayAnswer ?? null);
      setNextPuzzleAt(puzzle.nextPuzzleAt);
      setCurrentWord(next.guesses.at(-1)?.word ?? null);
      setJustFinished(false);
    },
    [show],
  );

  /** 오늘의 문제를 연다. 자정을 넘겨 풀고 있던 문제가 있으면 그대로 두고 알려만 준다. */
  const load = useCallback(
    async (moveOn = false) => {
      setLoading(true);
      try {
        const id = await getInstallId();
        const puzzle = await api.today(id);
        const before = latest.current.record;
        const changed = before !== null && before.puzzleNo !== puzzle.puzzleNo;
        const playing = before?.result === 'playing' && before.guesses.length > 0;
        if (changed && playing && !moveOn) {
          setStatus('newPuzzle');
        } else {
          await savePuzzle(puzzle).catch(() => {});
          if (before === null || changed) await open(puzzle);
          setStatus(null);
        }
        api.visit(id).catch(() => {}); // 방문 기록이 실패해도 게임은 계속한다
      } catch (error) {
        const cached = latest.current.record ? null : await loadPuzzle();
        if (cached && !isOver(cached)) await open(cached);
        setStatus(statusOf(error));
      } finally {
        setLoading(false);
      }
    },
    [open],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 처음 켜질 때 서버에서 문제를 가져온다
    void load();
    const subscription = AppState.addEventListener('change', (state) => {
      const { puzzle } = latest.current;
      if (state === 'active' && (!puzzle || isOver(puzzle))) void load();
    });
    return () => subscription.remove();
  }, [load]);

  const warn = (next: Status) => {
    setStatus(next);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };

  const run = async (work: (id: string, record: DayRecord) => Promise<void>) => {
    const before = latest.current.record;
    if (!before || before.result !== 'playing' || latest.current.busy) return false;
    latest.current.busy = true;
    setBusy(true);
    try {
      await work(await getInstallId(), before);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.code === 'PUZZLE_CLOSED') {
        await load(true);
        warn('newPuzzle');
      } else {
        warn(statusOf(error));
      }
      return false;
    } finally {
      latest.current.busy = false;
      setBusy(false);
    }
  };

  const keep = (next: DayRecord) => {
    show(next);
    saveRecord(next).catch(() => {}); // 저장 공간이 없어도 이번 판은 계속할 수 있다
  };

  /** 추측이 기록됐으면 true. false면 입력한 글자를 지우지 않는다. */
  const submit = async (raw: string): Promise<boolean> => {
    const word = normalizeWord(raw);
    if (!word) return false;
    if (!latest.current.record) {
      await load();
      if (!latest.current.record) return false;
    }
    const problem = wordProblem(word);
    if (problem) {
      warn(problem);
      return false;
    }
    if (findGuess(latest.current.record, word)) {
      setCurrentWord(word);
      warn('repeated');
      return false;
    }
    return run(async (id, before) => {
      const result = await api.guess(id, before.puzzleNo, word);
      const next = addGuess(before, { ...result, at: now() });
      const newBest = before.guesses.length > 0 && bestPercent(next.guesses) > bestPercent(before.guesses);
      if (result.correct) setJustFinished(true);
      keep(next);
      setCurrentWord(result.word);
      setStatus(null);
      const feedback = result.correct
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(newBest ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
      feedback.catch(() => {});
    });
  };

  /** 공유한 사람에게 힌트를 준다. 받았으면 true. */
  const takeHint = () =>
    run(async (id, before) => {
      const { word, rank } = await api.hint(id, before.puzzleNo);
      keep({ ...before, hint: word, hintRank: rank });
      setStatus(null);
    });

  const clearStatus = () => setStatus((s) => (s === 'newPuzzle' ? s : null));

  return { record, yesterdayAnswer, nextPuzzleAt, currentWord, status, loading, busy, justFinished, submit, takeHint, clearStatus, reload: load };
}
