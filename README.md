# 가늠

하루에 한 단어를 뜻으로 맞히는 iOS·안드로이드 게임이에요. 단어를 적으면 정답과 뜻이 얼마나 가까운지 %로 알려주고, 가까울수록 오늘의 고양이가 그려져요.
점수를 계산하는 서버는 [ganeum-server](https://github.com/welikeWatermelon/ganeum-server)에 있어요.

- Expo SDK 58, React Native 0.88, TypeScript
- 로그인 없이 바로 시작하고, 기록은 기기에 남아요

## 실행

휴대폰에 **Expo Go**를 설치하고(아이폰은 앱스토어, 안드로이드는 Play 스토어), Windows PC와 같은 와이파이에 연결해요.

1. 서버 켜기: Windows PC의 PowerShell, `ganeum-server` 폴더에서 `.\run-local.cmd`
2. 앱 켜기: Windows PC에서 PowerShell을 하나 더 열고, `ganeum-app` 폴더에서

```powershell
npm install
npx expo start
```

3. 터미널의 QR 코드를 찍어요. 아이폰은 카메라로, 안드로이드는 Expo Go 안의 QR 스캐너로 찍어요.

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
├─ cats/          하루 한 장씩 보여주는 고양이 그림과 고르는 규칙
├─ game/          게임 규칙과 진행 상태. 화면 모양은 몰라요
├─ api/           서버 호출. 오류를 코드로 바꿔 전달
├─ storage/       기기 저장
├─ reminder/      매일 아침 9시 알림. 서버 없이 휴대폰이 직접 울려요
├─ share/         앱 추천과 결과 공유
└─ theme/         색, 크기, 글꼴, 움직임, 밝게·어둡게
```

- `game`, `api`, `storage`, `cats`는 화면(`app`, `screens`, `components`)을 가져다 쓰지 않아요. `components`는 `screens`를 몰라요. 어기면 `npm run lint`가 실패해요.
- 아이폰과 안드로이드는 코드가 같아요. 다르게 움직여야 하는 곳만 `Platform.OS`로 나눠요. `npm test`는 같은 테스트를 두 기기 기준으로 한 번씩 돌려요.
- `ios`, `android` 폴더는 빌드할 때 `app.json`으로 만들어지는 결과물이라 git에 없어요. 직접 고치지 말고 `app.json`을 고쳐 주세요.
- PR을 올리면 타입, 린트, 테스트가 자동으로 돌아요.

| 바꿀 것 | 볼 곳 |
|---|---|
| 색, 글자 크기, 움직임 시간 | `theme/theme.ts` |
| 처음 화면 모드 | `theme/mode.ts`의 `DEFAULT` |
| 고양이 그림, 제목, 한마디 | `cats/cats.json` 디자인팀이 준 파일 그대로예요. 순서를 바꾸면 날짜별 고양이도 바뀌어요 |
| 특별한 날 고양이 | `cats/special.json`의 `cats`에 `cats.json`과 같은 모양으로 넣고 `"dates": ["2027-02-07"]`처럼 날짜를 더해요. 앱을 업데이트한 사람에게만 보여요 |
| 앱 이름, 안내 문구 | `copy.ts` |
| 점수 표시 규칙 | `game/score.ts` |
| 저장하는 기록의 모양 | `game/record.ts` 항목을 더하는 건 괜찮아요. 모양을 바꾸면 `version`을 올리고 `parseRecord`에서 옛 기록을 새 모양으로 바꿔 주세요. 안 그러면 사용자의 달력이 비어요 |
| 카카오톡 공유, 앱스토어 주소 | `share/share.ts` |
| 알림 시각과 문구 | `reminder/reminder.ts`, 홈에서 권하는 문구는 `reminder/ReminderOffer.tsx` |

## 설계

- **정답은 맞힌 뒤에만 앱에 와요.** 못 맞힌 단어는 다음 날 첫 화면에서 '어제의 단어'로 알려줘요. 점수는 모두 서버가 계산해요.
- **기록 하나에 날짜, 시작과 끝, 추측을 모두 담아요.** 나중에 로그인을 붙이면 그대로 서버로 옮길 수 있어요.
- **입력창은 값을 state로 되돌려 넣지 않아요.** 한글을 조합하는 중에 값을 바꾸면 글자가 깨지기 쉬워서, 기록된 뒤에만 비워요.
- **자정을 넘겨도 풀던 문제는 지켜요.** 새 단어가 나왔다고 알려주고 넘어갈지 고르게 해요.
- **모두가 같은 날 같은 고양이를 봐요.** 문제 번호를 30으로 나눈 나머지로 고르니 서버에 물어볼 필요가 없어요. 제목과 한마디는 정답을 맞힌 뒤에만 보여줘요.
- **고양이는 지금까지 가장 높은 점수만큼 그려져 있어요.** 낮은 점수가 나와도 지워지지 않고, 최고 점수를 넘으면 이어서 그려요.
- **고양이는 그 점수에 닿는 선만 만들어요.** 그림 한 장에 선이 최대 118개라, 아직 안 그려진 선은 빼고 이미 그려진 선은 움직이지 않아요.
- **추측이 수백 개여도 보이는 줄만 그려요.** 새로 적은 줄만 움직여요.

## 출처

- 단어 벡터: FastText cc.ko.300, CC BY-SA 3.0
- 단어 목록: 국립국어원 표준국어대사전, 한국어기초사전, CC BY-SA 2.0 KR
- 글꼴: IBM Plex Sans KR, Gaegu, SIL Open Font License 1.1
