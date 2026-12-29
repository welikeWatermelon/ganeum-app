import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { markReminderOffered, wasReminderOffered } from '@/storage/storage';
import { isReminderOn, turnOnReminder } from './reminder';

const TEXT = {
  ask: '매일 아침 9시에 새 단어를 알려드릴까요?',
  on: '매일 아침 9시에 알려드릴게요',
  later: '마이페이지에서 언제든 켤 수 있어요',
};

/**
 * 정답을 맞힌 뒤 홈에서 한 번만 권한다.
 * 아이폰의 허락 창은 한 번 거절하면 다시 띄울 수 없어서, '알려주세요'를 누른 사람에게만 보여준다.
 */
export function ReminderOffer() {
  const [step, setStep] = useState<keyof typeof TEXT | null>(null);

  useEffect(() => {
    void Promise.all([wasReminderOffered(), isReminderOn().catch(() => false)]).then(([offered, on]) => {
      if (!offered && !on) setStep('ask');
    });
  }, []);

  if (!step) return null;

  const accept = async () => {
    void markReminderOffered();
    setStep((await turnOnReminder().catch(() => false)) ? 'on' : 'later');
  };
  const decline = () => {
    void markReminderOffered();
    setStep(null);
  };

  return (
    <View style={styles.offer}>
      <Txt size={16} line={24} weight={step === 'ask' ? 600 : 400} color={step === 'ask' ? 'ink' : 'sub'} center>{TEXT[step]}</Txt>
      {step === 'ask' && (
        <View style={styles.answers}>
          <Pressable accessibilityRole="button" onPress={decline} style={styles.answer}>
            <Txt size={16} line={24} weight={400} color="sub">괜찮아요</Txt>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void accept()} style={styles.answer}>
            <Txt size={16} line={24} weight={600}>알려주세요</Txt>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  offer: { alignSelf: 'stretch', marginTop: 8, marginBottom: 8 },
  answers: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  answer: { minWidth: 96, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
