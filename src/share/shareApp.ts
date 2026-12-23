import { Share } from 'react-native';

import { APP_NAME } from '@/copy';

/** 앱스토어 주소. 출시하면 채운다. 비어 있으면 문구만 보낸다. */
const APP_URL = '';

/**
 * 친구에게 앱을 추천한다. 보냈으면 true, 창을 닫았으면 false.
 * 지금은 아이폰 공유 창을 쓴다. 카카오 앱 키와 앱스토어 주소가 생기면 이 함수 안만 카카오톡 공유로 바꾼다.
 */
export async function shareApp(): Promise<boolean> {
  const message = [`${APP_NAME} - 하루에 한 단어, 뜻으로 맞히는 게임이에요. 같이 해봐요!`, APP_URL].filter(Boolean).join('\n');
  const { action } = await Share.share({ message });
  return action === Share.sharedAction;
}
