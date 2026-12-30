import { Share } from 'react-native';

import { APP_NAME } from '@/copy';
import type { DayRecord } from '@/game/record';
import { resultMessage } from './resultMessage';

/** 앱스토어 주소. 출시하면 채운다. 비어 있으면 문구만 보낸다. */
const APP_URL = '';

/**
 * 보냈으면 true, 창을 닫았으면 false.
 * 안드로이드는 창을 그냥 닫아도 알려주지 않아서 늘 true다. 공유 창을 열기만 해도 힌트가 열린다.
 * 지금은 휴대폰의 기본 공유 창을 쓴다. 카카오 앱 키와 앱스토어 주소가 생기면 이 함수 안만 카카오톡 공유로 바꾼다.
 */
async function send(text: string): Promise<boolean> {
  const { action } = await Share.share({ message: [text, APP_URL].filter(Boolean).join('\n') });
  return action === Share.sharedAction;
}

/** 친구에게 앱을 추천한다. */
export const shareApp = () => send(`${APP_NAME} - 하루에 한 단어, 뜻으로 맞히는 게임이에요. 같이 해봐요!`);

/** 오늘 결과를 자랑한다. */
export const shareResult = (record: DayRecord) => send(resultMessage(record));
