import Constants from 'expo-constants';

/**
 * 배포할 때는 EXPO_PUBLIC_API_URL을 쓴다.
 * 개발 중에는 아이폰이 이미 접속한 개발 PC의 주소를 그대로 써서, IP를 손으로 적지 않아도 된다.
 */
export function apiUrl(): string {
  const fixed = process.env.EXPO_PUBLIC_API_URL;
  if (fixed) return fixed.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:8080`;
}
