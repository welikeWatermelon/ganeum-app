import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDate } from '@/copy';
import { useGame } from '@/game/useGame';
import { FinishedView } from './FinishedView';
import { GuessInput } from './GuessInput';
import { GameHeader } from './Header';
import { PlayView, StartView } from './PlayView';
import { Screen } from './Screen';
import { StatusLine } from './StatusLine';
import { useKeyboardVisible } from './useKeyboardVisible';

export function GameScreen() {
  const game = useGame();
  const insets = useSafeAreaInsets();
  const typing = useKeyboardVisible();
  const { record, status } = game;
  const finished = record !== null && record.result !== 'playing';
  const count = record?.guesses.length ?? 0;

  const note = record ? formatDate(record.date) + (count > 0 && !finished ? `, ${count}번째` : '') : '';
  const nextAction = status === 'newPuzzle' && count > 0 ? { label: '새 단어로', onPress: () => void game.reload(true) } : undefined;

  if (finished) {
    return (
      <Screen>
        <GameHeader note={note} />
        <FinishedView key={record.puzzleNo} record={record} justFinished={game.justFinished} />
      </Screen>
    );
  }

  return (
    <Screen bottom={false}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <GameHeader note={note} />
        {count > 0 ? (
          <PlayView key={record!.puzzleNo} record={record!} currentWord={game.currentWord} />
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  input: { paddingTop: 8, paddingBottom: 14 },
});
