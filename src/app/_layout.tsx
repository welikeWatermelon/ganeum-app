import { Gaegu_700Bold } from '@expo-google-fonts/gaegu/700Bold';
import { IBMPlexSansKR_400Regular } from '@expo-google-fonts/ibm-plex-sans-kr/400Regular';
import { IBMPlexSansKR_500Medium } from '@expo-google-fonts/ibm-plex-sans-kr/500Medium';
import { IBMPlexSansKR_600SemiBold } from '@expo-google-fonts/ibm-plex-sans-kr/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { loadMode, useScheme } from '@/theme/mode';
import { useColors } from '@/theme/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { bg } = useColors();
  const scheme = useScheme();
  const [modeLoaded, setModeLoaded] = useState(false);
  const [loaded, error] = useFonts({ Gaegu_700Bold, IBMPlexSansKR_400Regular, IBMPlexSansKR_500Medium, IBMPlexSansKR_600SemiBold });
  const ready = modeLoaded && (loaded || error !== null); // 글꼴을 못 읽어도 기본 글꼴로 게임은 할 수 있다

  useEffect(() => {
    void loadMode().finally(() => setModeLoaded(true));
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bg } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
      </Stack>
    </>
  );
}
