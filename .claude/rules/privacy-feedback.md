---
paths:
  - "privacy.html"
  - "functions/index.js"
  - "functions/feedback-window.json"
  - "functions/test/**"
  - "src/PosterStudio.tsx"
  - "src/feedback.ts"
  - "src/studio/Feedback*"
  - "src/studio/feedback.css"
  - "scripts/ops/**"
  - "scripts/verify/privacy-justify-probe.mjs"
  - "test/feedback*"
---
# 데이터 · 개인정보 · 현장 의견

사진 · 입력 정보 · 방침 · Firestore · 현장 의견 · 카카오 알림을 다룰 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## 데이터
- 개인정보·미성년자 데이터: **있음.** 아동 얼굴 사진(웹캠 촬영)이 OpenAI(미국) 서버로 전송된다.
  영화 제목·홍보 문구도 프롬프트에 포함돼 함께 전송된다.
  **이름·단체명·출연진은 전송되지 않는다** — 브라우저 안에서 포스터 자막을 만드는 데만 쓰인다. 이 설계를 깨지 말 것.
- 서버 보관: **없음.** 업로드된 사진은 Functions 인스턴스 `/tmp`에 잠깐 썼다가 정상·오류·429 모든 경로에서 삭제된다
  (`denyWithCleanup`, 핸들러의 `finally`). Cloud Run의 `/tmp`는 메모리라 누수가 곧 가용성 문제이기도 하다.
- Firestore 보관: 정수 카운터 4종(`rateLimitBuckets`, `ipRateLimitBuckets`, `photoGenCounts`, `dailyBudgetBuckets`)과
  사진의 SHA-256 해시뿐. 사진 원본·이름은 없다. `cleanupOldCountersSchedule`(매일 04시 KST)이 30일 지난 것을 자동 삭제.
  - **예외 두 컬렉션(2026-11-05 Bumm님 9 ① · 10 A)** — 아래 «현장 의견 받기» 절. `feedback`(진행자가 적은 이름 · 의견 · 판 번호 · 화면 크기 · 기기 · 단계 · 받은 시각)과
    `kakaoAuth`(카카오톡 알림용 토큰 · 사용자 번호 · 연결 대기 state의 해시). 사진 · 아동 정보 · 영화 제목은 없다. 둘 다 서버 Admin SDK만 읽고 쓴다.
- 노트북에 남는 것: PC 화면(폭 761 이상)에는 저장 단추가 없다 — 10/2 결과 화면 재구성(d2a490f, 승인 Bumm 10/2)부터 PC는 인쇄만 한다(«PNG 저장» 단추는 그때 빠졌다).
  휴대폰 배치(폭 760 이하)의 «내 휴대폰에 저장»을 누른 경우에만 아동 얼굴+이름이 담긴 PNG가 그 기기에 남는다(노트북 창을 760 이하로 좁혀 누르면 노트북 다운로드 폴더).
  그렇게 남은 파일은 **2026-12-31까지 보관 후 삭제**하며, 앱이 자동화하지 않고 **교육청 장학사가 직접 처리**한다(2026-08-29 대표 결정 — 그때는 PC «PNG 저장» 단추였다).
- rules: `firestore.rules` **의도적 생략** — 클라이언트가 Firestore에 접근하는 경로가 전혀 없고 서버 Admin SDK
  전용이라 보안 규칙(클라이언트 접근 통제용)이 이 구조에선 무의미하다. Storage는 사용하지 않는다.
- 🟢 **개인정보처리방침 문구는 현행 유지**(2026-10-26 Bumm님 결정, 팀장 전달). 10/26 §5 대조에서 나온 차이(IP 암호값 하루 보관 · 휴대폰 저장 파일 · 공개 주소 이용 · Google Cloud 기재 등)는
  Bumm님이 확인하고 정한 것이라 **결함으로 다시 올리지 않는다**(`COMMON_STANDARDS.md` §4-4). 이용 방식도 2-A(지금 그대로 — 부스 코드 · 운영 시간창 꺼 둠)로 정했다.
- 🟠 **개인정보처리방침 휴대폰 화면은 양쪽 맞춤**(2026-11-03 Bumm님 캡처 13 — 10/17의 왼쪽 맞춤을 되돌림). 한 줄이 짧아 낱말 사이가 벌어지던 것은 문구로 풀었다:
  `privacy.html`도 `/device-canvas.js`를 불러 휴대폰을 기준 폭 390으로 그리고(아이폰 SE · 13 · 15 Pro Max · 갤럭시 S9+ · 픽셀 7 흉내 모두 390), 글꼴은 `block`으로 기다린다
  (대체 글꼴로 그리면 줄이 다르게 나뉜다). 문구는 뜻을 바꾸지 않고 390에서 줄마다 «남는 폭 ÷ 띄어쓰기»가 5px 이하가 되게 다듬었다(WebKit · Chromium 같음).
  방침 문구를 고치면 `node scripts/verify/privacy-justify-probe.mjs <주소>/privacy.html`을 돌린다(5px 넘는 줄 · 양쪽 맞춤 아님 · 화면 폭 390 아님이면 실패).

## 현장 의견 받기 · 카카오톡 알림 (2026-11-05 Bumm님 9 ① · 10 A · 11 ②, 팀장 전달 — `_docs/intents/2026-11-05-field-feedback`)
- **자리**: 1단계 머리글, 개인정보처리방침과 같은 줄 · 같은 글자 «의견 보내기»(`src/studio/FeedbackLink.tsx` · `feedback.css`). PC · 태블릿은 다운로드 아이콘 왼쪽 16px,
  휴대폰은 방침 바로 왼쪽 14px. 1단계에만 있고 **설치판에는 없다**(서버 요청 0 원칙). 방침 링크 · 다운로드 아이콘은 한 화소도 옮기지 않는다.
  창 안 설명글은 휴대폰에서 세로 · 가로 모두 뺀다(11/7 Bumm님) — 가로로 든 휴대폰은 갈래 이름이 pc이므로 폭 조건이 아니라 `html[data-phone]`(`device-canvas.js`)으로 가른다. 화면에서만 숨기고 보내는 값은 그대로다.
- 🔴 **2026-11-14 00:00(한국 시간)에 저절로 닫힌다**(11/8 Bumm님, 팀장 전달 — `_docs/intents/2026-11-08-feedback-close`). 그날 배포하지 않는다.
  시각은 **`functions/feedback-window.json`의 `closesAt` 한 곳**이고, 서버(`functions/index.js`)와 화면(`src/feedback.ts`가 `../functions/feedback-window.json`을 가져옴)이 같은 파일을 읽는다 — 다른 곳에 시각을 적지 않는다(시험이 막는다).
  서버는 그 시각부터 **본문을 읽기 전에 410 `feedback_closed`**(카운터 · 저장 · 카카오 0). 화면은 그 뒤 연 페이지에 링크가 없고, 열어 둔 페이지는 0시 타이머 · 탭이 다시 보일 때 링크와 열린 창을 내린다.
  기기 시계가 틀려 보내면 410 → 창에 «의견은 이제 받지 않아요.». 경계(1ms 전 받음 · 그 시각부터 거절)는 `functions/test/index.test.js` · `test/feedback.test.tsx`가 고정한다.
- 🟠 **그 전에 끄는 스위치는 `src/feedback.ts`의 `FEEDBACK_OPEN` 한 줄**이다. `false`로 바꿔 배포하면 링크가 사라진다(`test/feedback.test.tsx`).
- Voice Cinema 의견은 이 서버로 받지 않는다(11/8 Bumm님 «받을 필요 없어» — 한때 만든 `/feedback/voice-cinema`는 배포 전에 거뒀다).
- **보내는 것은 여섯 칸뿐**: 이름(그 기기에 기억 — `localStorage`) · 의견(500자 — 11/5 Bumm님, 화면 `FEEDBACK_TEXT_MAX` · 서버 같은 이름 상수 두 곳) · 판 번호 · 화면 크기 · 기기 · 단계. 사진 · 영화 제목 · 출연진은 싣지 않고,
  서버 `validateFeedback`이 여섯 칸 밖 · 모양이 다른 값을 400으로 거절한다. 개인정보처리방침은 바꾸지 않는다(11 ②) — 창의 «함께 보내는 것» · «보내지 않는 것: 여러분이 찍은 사진»이 알림이다.
- **서버** `POST /feedback`(부스 토큰): 검사 → IP당 10분 10건 · 하루 300건(숫자 카운터) → Firestore `feedback`에 저장 → 카카오톡 «나에게 보내기»(200자, 넘으면 «…»).
  카카오가 실패하거나 연결 전이어도 **저장은 된다**(로그에 «알림 실패»만). 저장이 실패하면 503. 로그에는 이름 · 의견 · 토큰을 남기지 않는다(문서 번호만).
  🟠 서버는 받은 순간부터 **10초 안에 답한다**(`FEEDBACK_REPLY_BUDGET_MS`, 11/8 종합감사) — 카카오는 남은 시간만 쓰고(한 번에 최대 8초), 다 쓰면 부르지 않는다. 화면이 15초를 기다리므로(`src/feedback.ts` `TIMEOUT_MS`)
  그보다 길면 저장해 놓고 «보낼 수 없어요»가 떠 다시 누른 의견이 두 번 저장 · 알림된다. 두 값을 바꾸면 «예산 + 5초 ≤ 화면 대기» 시험이 막는다.
- 🔴 **카카오 키 두 개는 Secret Manager**(`KAKAO_REST_API_KEY` · `KAKAO_CLIENT_SECRET`, 10 A)이고 **값은 Bumm님이 직접 넣는다** — 세션은 값을 보거나 다루지 않는다.
  `posterStudio`와 `cleanupOldCountersSchedule`이 이 비밀을 걸므로 **비밀이 없으면 functions 배포가 실패한다** — 비밀을 먼저 만들고 배포한다.
  🟠 **시크릿을 새로 만들면 배포 전에 실행 계정(`652638343764-compute@…`)의 `roles/secretmanager.secretAccessor`를 그 시크릿에 넣는다**(프로젝트 소유 계정, 값은 보지 않음 — 11/5). 항목이 없으면 firebase-tools가 직접 넣으려 하는데 CI 계정 `github-actions-deploy@…`에는 `setIamPolicy`가 없다.
  CI 계정에 `secretmanager.admin`을 주지 않는다(11/5 Bumm님 결정 — 시크릿별로 넣는다). 확인: `gcloud secrets get-iam-policy <이름>`이 기존 시크릿과 같은 모양인지.
- **연결**: 키를 넣고 배포한 뒤 `https://asia-northeast3-inky-poster-studio.cloudfunctions.net/posterStudio/kakao/start`를 열어 알림을 받을 카카오 계정으로 로그인 → «연결 완료»와 시험 메시지.
  카카오 개발자 콘솔의 Redirect URI는 같은 주소의 `/kakao/callback`이다. state는 해시로만 10분 · 한 번만 쓴다. **처음 연결한 계정만** 다시 연결할 수 있다(다른 계정은 403) —
  받는 계정을 바꾸려면 Firestore `kakaoAuth/owner` 문서를 콘솔에서 지운 뒤 다시 연결한다. 토큰은 `kakaoAuth/owner`(서버 전용)에 두고 매일 04시 작업이 새로 받는다.
- **보관**: 받은 지 90일 지난 의견은 매일 04시 작업이 지운다(`cleanupOldFeedback`). 모으기가 끝나면 `node scripts/ops/feedback-export.mjs export <폴더>`로 CSV · json을 내보내 넘기고,
  `delete <json> --confirm`으로 **내보낸 것만** 지운다(`test/feedback-export.test.js`). 권한은 프로젝트 소유 계정의 `gcloud auth application-default login`.
