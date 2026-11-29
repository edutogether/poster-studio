---
paths:
  - "src/studioMode.ts"
  - "src/studio/splash.css"
  - "public/splash-font-gate.js"
  - "public/boot-splash.js"
  - "index.html"
  - "src/boothCode.ts"
  - "functions/index.js"
  - "scripts/ci/booth-code-env.mjs"
  - ".github/workflows/**"
  - "public/fonts/**"
  - "scripts/fonts/**"
  - "src/PosterStudio.tsx"
  - "src/studio/StudioView.tsx"
  - "test/studio-mode.test.ts"
  - "test/boot-splash.test.ts"
  - "test/poster-fonts.test.js"
  - "test/csp.test.js"
  - "scripts/verify/splash*"
  - "scripts/verify/design-sample-flow.mjs"
---
# 라이브 동작 스위치 · 화면 글꼴 · 스플래시 · 부스 코드

동작 스위치 · 스플래시 · 글꼴 · 부스 코드를 고칠 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## 라이브 동작 스위치·화면 글꼴 (2026-10-09 팀장 지시, Bumm님 · 10/20 두 단추 · 10/20 밤 스위치를 코드로)
- 🔴 **`src/studioMode.ts`의 `LIVE_MODE` 한 값이 라이브 동작을 정한다**(10/20 밤 Bumm님 결정 — 예전 `.env.production`의 `VITE_SAMPLE_MODE`에서 옮겼다).
  - `"both"` = **두 단추(지금 라이브 · 행사 날 11/14도 이 값 — 10/20 Bumm님 «11/7에 바꾸지 않는다»)**. 2단계 카메라를 켜기 전 아래 단추는 «샘플 포스터 보기»
    (샘플 흐름 — 카메라 · 생성 요청 0), 카메라를 켜면 «3초 뒤 사진 찍기», 찍은 뒤 «이 사진으로 포스터 만들기»로 진짜 AI 생성
    (한도 그대로 · 열 때 `/health` 부름). 휴대폰은 칸 아래 원형 단추가 카메라를 켜고 찍는다(칸 안 «카메라 켜기»는 휴대폰에서 뺐다).
    10/20 저녁에 붙였던 «사진은 OpenAI(미국)로 전송돼요»는 10/20 밤 Bumm님 결정으로 뺐다(휴대폰 · PC) — 개인정보처리방침 링크만 그 자리.
  - `"sample"` = 샘플만(10/9~10/20 클로즈 베타): 카메라 권한을 묻지 않고(`startCamera` 첫 줄에서 막음) 서버에 아무것도 보내지 않는다(`/health`도 안 부름).
  - `"real"` = 진짜 생성만(샘플 단추 없음) — 지금 계획에는 쓰지 않는다.
  - 확인 도구가 다른 판을 볼 때만 `npx vite build --mode check-real|check-sample|check-both`. 배포 빌드(`npm run build`)는 언제나 `LIVE_MODE`이고 .env 파일로는 바꿀 수 없다.
  - 왜 코드로 옮겼나: 세션은 `.env*`를 읽지도 고치지도 못한다 — 사용자 전역 설정 `C:\Users\817be\.claude\settings.json`의 `permissions.deny`에
    `Read(.env)` · `Read(.env.*)`(10/20 두 단추를 넣을 때 그 한 줄을 고치려다 막혔다 — 이 규칙은 세션이 고치지 않는다). 아무 코드도 읽지 않게 된 `.env.production`은
    읽지 않고 지웠고 `.gitignore` 예외도 거뒀다.
  `test/studio-mode.test.ts`(라이브 값 «both» · 앱 코드의 `import.meta.env.VITE_` 읽기 0건), `test/poster-studio.test.tsx` «샘플 모드» · «두 단추»(모듈을 흉내 내 판을 바꿈)와
  `scripts/verify/design-sample-flow.mjs <주소>`(네트워크 기록 — sample 판 전용, `--mode check-sample` 빌드)로 고정했다.
- 🟠 **부스 코드는 쓰지 않는다**(10/23 Bumm님 확정 — 10/20의 «켤지 미정»을 닫음). 행사 날에도 링크만 있으면 누구나 진짜 생성을 할 수 있고, 막는 것은 서버 한도뿐이다
  (runbook §3 «부스 코드는 쓰지 않는다»). 결정 B(코드 창 문구 · «취소»)도 없어졌다. 장치(서버 `checkBoothCode` · 화면 코드 창 · 배포 단계)와 켜는 절차는 지우지 않고 남겨 둔다 —
  다시 켜면 거절을 받았을 때만 «부스 코드를 넣어 주세요» 창이 뜨고 «취소»는 탭을 닫거나 처음 화면으로 간다(10/17 결정).
  ⚠ 샘플 단추가 없는 빌드(`real`)에도 샘플 사진 두 장(무손실 WebP 약 0.5 · 1.0MB, 11/8 — 그 전 AI 원화 1.8MB)은 `dist/assets`에 남을 수 있다(빌드 도구가 그림을 먼저 내보낸다). 앱은 부르지 않는다.
- 🔴 **서브셋 글꼴에는 띄어쓰기(U+0020)가 있어야 한다.** 없으면 화면의 모든 띄어쓰기를 다음 글꼴(PretendardFull — 10/26부터 핵심 조각
  굵기당 약 200KB, 그 전 통글꼴 약 780KB)에서 가져와 첫 방문마다 세 벌을 받고, 도착하는 순간 글자 폭이 바뀐다(2026-10-09 실측: 스플래시 제목
  331.8→334.2px). `charset.mjs`는 32 이상을 모으고, `fonts:check`가 빠진 띄어쓰기를 `U+0020(띄어쓰기)`로 잡는다.
  서브셋 주소(14곳)에는 내용 해시 판 `?v=`가 붙어 있고 `fonts:check`가 맞는지 본다(위 og 문구 절차 참고).
- 🟠 **화면 글꼴 Studio는 `font-display: block` + 스플래시 두 굵기(400·800) 미리 받기다.** 예전 `optional`은 느린 회선
  첫 방문에서 페이지 내내 맑은 고딕으로 그렸다(실측 6/6). 미리 받기 주소는 `@font-face` 주소와 글자 하나까지 같아야
  한 번만 받는다. 스플래시 정의는 `src/studio/splash.css` 한 곳뿐이다(어디서도 불러오지 않던 옛 `src/style.css`는 2026-10-09에 지웠다).
  실측 도구 `scripts/verify/splash-live.mjs`는 «실제로 그린 글꼴»(CSS.getPlatformFontsForNode)·제목 폭·합성 프레임 간격·
  «글꼴 없이 보인 프레임»을 잰다.
- 🟠 **스플래시 글꼴 게이트**: `public/splash-font-gate.js`가 Studio 800·400이 아직 없을 때만 `<html>`에 `.splash-fonts-wait`를
  붙여 스플래시 내용을 숨기고 유지·로고·막대 시계를 멈췄다가 글꼴이 오면 뗀다(상한 3초). 그래서 §27 두 바퀴는 **내용이 보인 뒤부터** 센다.
  🔴 **이 스크립트는 `<body>` 맨 앞, 스플래시 마크업보다 위에 둔다**(인라인 금지 — CSP `script-src 'self'`). 앞선 스타일시트가
  다 읽힐 때까지 실행을 기다리므로 글꼴 정의가 이미 있고, 이 스크립트가 끝나기 전에는 스플래시가 문서에 없어 먼저 그려질 수 없다.
  2026-10-09판은 게이트를 스플래시 **뒤**의 `boot-splash.js`에 두어, 그 파일이 첫 화면보다 늦게 오면 한두 프레임(15~84ms)
  막대 바탕선만 보였다가 흰 화면이 됐다(로컬 느린 회선 3조건 녹화, 2026-10-10에 옮김). 자리는 `test/boot-splash.test.ts`가 검사한다.
  `block`만으로는 느린 회선에서 글자 없는 반쪽 화면 → 글자 등장 + 줄 높이 차이로 로고·막대 들썩임이 남았다(라이브 녹화).
  스크립트가 안 돌면 클래스가 안 붙어 예전처럼 보인다 — **막히는 쪽으로 실패하지 않게** 유지한다.

## 부스 코드 스위치·포스터 글꼴 (2026-10-07 팀장 지시)
- 🟠 **부스 코드 스위치는 기본 꺼짐이고, 쓰지 않는다**(10/23 Bumm님 확정 — 장치 · 절차는 남겨 둠). 켜면 코드를 보관한 브라우저(행사 기기)에서만 생성된다.
  **켜고 끄는 절차와 코드 값은 비공개 운영 문서에만 둔다** — 이 저장소(공개)에 쓰지 않는다.
  세 자리가 같은 형식(영문·숫자·하이픈 4~64자)으로 물려 있다: 서버 `checkBoothCode`(`functions/index.js`),
  화면 `src/boothCode.ts`(입력칸 없음, 주소 조각으로만 받음), 배포 `scripts/ci/booth-code-env.mjs`
  (`deploy.yml` «부스 코드 설정»). **한 곳만 바꾸지 않는다.**
  켜졌는지는 생성 없이 라이브에서 본다 — 부스 토큰만 실은 사진 없는 요청이 **403이면 켜짐, 400이면 꺼짐.**
- 🟡 부스 코드 입력 창의 «취소»(와 Esc)는 탭을 닫고, 브라우저가 막으면 처음 화면으로 돌아간다(2026-10-17 Bumm님 «취소하면 페이지를 꺼 버림»).
  사람이 연 탭은 스크립트로 닫을 수 없는 것이 보통이라 실제로는 대부분 «처음 화면»이 된다 — 찍은 사진이 버려진다(설명서에 적음).
- 🟠 **글꼴은 전부 이 도메인에서 서빙한다**(`font-src 'self'`). 포스터 글꼴 `public/fonts/poster/`는
  `scripts/fonts/fetch-poster-fonts.mjs`가 구글 폰트에서 받은 파일·조각 규칙 그대로다(6.6MB, 브라우저는
  그리는 글자가 든 조각만 받는다). 옮길 때 포스터 40지문·결과 화면 5장·첫 화면(PC 2560·휴대폰 3배)이
  전부 화소 단위로 같았고, 글꼴을 빼면 40지문 중 15건이 달라지는 것으로 대조가 빈 검사가 아님을 확인했다.
  **다시 받으면 같은 대조를 돌리고, 출력이 바뀌었으면 승인 없이 커밋하지 않는다.**
  외부 글꼴 도메인을 CSP·HTML에 다시 넣지 않는다(`test/csp.test.js`·`test/poster-fonts.test.js`).
