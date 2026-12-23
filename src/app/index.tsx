import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { GameScreen } from '@/screens/game/GameScreen';
import { hasSeenRules } from '@/storage/storage';

/** 처음 켠 사람은 규칙부터 본다. */
export default function Index() {
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => {
    void hasSeenRules().then(setSeen);
  }, []);
  if (seen === null) return null;
  return seen ? <GameScreen /> : <Redirect href="/rules" />;
}
