# 가늠

하루에 한 단어를 뜻으로 맞히는 iOS 게임이에요. 단어를 적으면 정답과 뜻이 얼마나 가까운지 %로 알려주고, 가까울수록 연필 고양이가 그려져요.
점수를 계산하는 서버는 [ganeum-server](https://github.com/welikeWatermelon/ganeum-server)에 있어요.

- Expo SDK 58, React Native 0.88, TypeScript
- 로그인 없이 바로 시작하고, 기록은 기기에 남아요

## 실행

아이폰에 앱스토어의 **Expo Go**를 설치하고, Windows PC와 같은 와이파이에 연결해요.

1. 서버 켜기: Windows PC의 PowerShell, `ganeum-server` 폴더에서 `.\run-local.cmd`
2. 앱 켜기: Windows PC에서 PowerShell을 하나 더 열고, `ganeum-app` 폴더에서

```powershell
npm install
npx expo start
```

3. 아이폰 카메라로 터미널의 QR 코드를 찍어요.

서버 주소는 적지 않아도 돼요. 개발 중에는 앱이 접속한 PC의 8080 포트를 그대로 써요. 연결이 안 되면 Windows 방화벽이 Java와 Node.js의 개인 네트워크 접속을 허용하는지 확인해 주세요.

```powershell
npm test             # 테스트
npm run typecheck
npm run lint
```

## 구조

```
src/
├─ app/           주소마다 파일 하나 (expo-router)
├─ screens/game/  첫 화면의 상태별 모습: 시작, 추측, 정답, 홈, 힌트
├─ components/    여러 화면이 같이 쓰는 부품: 글자, 버튼, 달력, 고양이
├─ game/          게임 규칙과 진행 상태. 화면 모양은 몰라요
├─ api/           서버 호출. 오류를 코드로 바꿔 전달
├─ storage/       기기 저장
├─ reminder/      매일 아침 9시 알림. 서버 없이 아이폰이 직접 울려요
├─ share/         앱 추천과 결과 공유
└─ theme/         색, 크기, 글꼴, 움직임, 밝게·어둡게
```

- `game`, `api`, `storage`는 화면(`app`, `screens`, `components`)을 가져다 쓰지 않아요. `components`는 `screens`를 몰라요. 어기면 `npm run lint`가 실패해요.
- PR을 올리면 타입, 린트, 테스트가 자동으로 돌아요.

| 바꿀 것 | 볼 곳 |
|---|---|
| 색, 글자 크기, 움직임 시간 | `theme/theme.ts` |
| 처음 화면 모드 | `theme/mode.ts`의 `DEFAULT` |
| 앱 이름, 안내 문구 | `copy.ts` |
| 점수 표시 규칙 | `game/score.ts` |
| 저장하는 기록의 모양 | `game/record.ts` 항목을 더하는 건 괜찮아요. 모양을 바꾸면 `version`을 올리고 `parseRecord`에서 옛 기록을 새 모양으로 바꿔 주세요. 안 그러면 사용자의 달력이 비어요 |
| 카카오톡 공유, 앱스토어 주소 | `share/share.ts` |
| 알림 시각과 문구 | `reminder/reminder.ts` |

## 설계

- **정답은 맞힌 뒤에만 앱에 와요.** 못 맞힌 단어는 다음 날 첫 화면에서 '어제의 단어'로 알려줘요. 점수는 모두 서버가 계산해요.
- **기록 하나에 날짜, 시작과 끝, 추측을 모두 담아요.** 나중에 로그인을 붙이면 그대로 서버로 옮길 수 있어요.
- **입력창은 값을 state로 되돌려 넣지 않아요.** 한글을 조합하는 중에 값을 바꾸면 글자가 깨지기 쉬워서, 기록된 뒤에만 비워요.
- **자정을 넘겨도 풀던 문제는 지켜요.** 새 단어가 나왔다고 알려주고 넘어갈지 고르게 해요.
- **추측이 수백 개여도 보이는 줄만 그려요.** 새로 적은 줄만 움직여요.

## 출처

- 단어 벡터: FastText cc.ko.300, CC BY-SA 3.0
- 단어 목록: 국립국어원 표준국어대사전, 한국어기초사전, CC BY-SA 2.0 KR
- 글꼴: IBM Plex Sans KR, Gaegu, SIL Open Font License 1.1
