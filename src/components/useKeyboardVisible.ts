import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export function useKeyboardVisible() {
  const [visible, setVisible] = useState(() => Keyboard.isVisible());
  useEffect(() => {
    const when = Platform.OS === 'ios' ? 'Will' : 'Did'; // Will은 iOS에만 있다
    const subscriptions = [
      Keyboard.addListener(`keyboard${when}Show`, () => setVisible(true)),
      Keyboard.addListener(`keyboard${when}Hide`, () => setVisible(false)),
    ];
    return () => subscriptions.forEach((s) => s.remove());
  }, []);
  return visible;
}
