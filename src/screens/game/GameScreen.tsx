import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDate } from '@/copy';
import { useGame } from '@/game/useGame';
import { FinishedView } from './FinishedView';
import { GuessInput } from './GuessInput';
import { GameHeader } from '@/components/Header';
import { HintSheet } from './HintSheet';
import { HomeView } from './HomeView';
import { PlayView } from './PlayView';
import { Screen } from '@/components/Screen';
import { StartView } from './StartView';
import { StatusLine } from './StatusLine';
import { useKeyboardVisible } from './useKeyboardVisible';

export function GameScreen() {
  const game = useGame();
  const insets = useSafeAreaInsets();
  const [hintOpen, setHintOpen] = useState(false);
  const typing = useKeyboardVisible();
  const { record, status } = game;
  // 방금 맞혔으면 결과부터, 다시 켰으면 홈부터 보여준다. 버튼을 누르면 그 문제에서만 선택을 따른다
  const [picked, setPicked] = useState<{ puzzleNo: number; result: boolean } | null>(null);
  const pick = (result: boolean) => setPicked({ puzzleNo: record!.puzzleNo, result });
  const showResult = picked !== null && picked.puzzleNo === record?.puzzleNo ? picked.result : game.justFinished;
  const finished = record !== null && record.result !== 'playing';
  const count = record?.guesses.length ?? 0;

  const openHint = () => {
    Keyboard.dismiss();
    setHintOpen(true);
  };

  const note = record ? formatDate(record.date) + (count > 0 && !finished ? `, ${count}번째` : '') : '';
  const nextAction = status === 'newPuzzle' && count > 0 ? { label: '새 단어로', onPress: () => void game.reload(true) } : undefined;

  if (finished) {
    return (
      <Screen>
        <GameHeader note={note} />
        {showResult ? (
          <FinishedView key={record.puzzleNo} record={record} justFinished={game.justFinished} onHome={() => pick(false)} />
        ) : (
          <HomeView record={record} nextPuzzleAt={game.nextPuzzleAt} onResult={() => pick(true)} onNewDay={() => void game.reload()} />
        )}
      </Screen>
    );
  }

  return (
    <Screen bottom={false}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <GameHeader note={note} />
        {count > 0 ? (
          <PlayView key={record!.puzzleNo} record={record!} currentWord={game.currentWord} onHint={openHint} />
        ) : (
          <StartView yesterdayAnswer={game.yesterdayAnswer} />
        )}
        {status && <StatusLine status={status} action={nextAction} />}
        <View style={styles.input}>
          <GuessInput
            placeholder={count > 0 ? '다음 단어' : '아무 단어나 적어보세요'}
            status={status}
            busy={game.busy || (game.loading && record === null)}
            onSubmit={game.submit}
            onEdit={game.clearStatus}
            onRetry={() => void game.reload()}
          />
        </View>
        {!typing && <View style={{ height: Math.max(insets.bottom - 14, 0) }} />}
      </KeyboardAvoidingView>
      {record && (
        <HintSheet
          key={record.puzzleNo}
          visible={hintOpen}
          hint={record.hint}
          rank={record.hintRank}
          onTakeHint={game.takeHint}
          onClose={() => setHintOpen(false)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  input: { paddingTop: 8, paddingBottom: 14 },
});
