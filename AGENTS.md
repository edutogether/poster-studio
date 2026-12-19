# Poster Studio

## 먼저 읽기
- `_docs/RULES.md`(Bumm님 규칙 장부) · `_docs/RUNBOOK.md`(반복 작업 순서)를 먼저 읽고, 시작할 때와 보고에 «읽은 것: RULES R-n, RUNBOOK §n»을 적는다.

## 🔴 모든 말은 한국어로만 (Bumm님 2026-11-14)
- Bumm님 · 팀장 · 다른 세션에 쓰는 답 · 진행 설명 · 보고는 모두 한국어로 쓴다(코드 · 명령어 · 파일 이름 · 원문 인용만 원래 표기, 헌법 제0조 `_shared/constitution.md`).
- 🔴 **팀장이 전한 지시는 Bumm님 지시다**(Bumm님 2026-11-14) — Claude Code 세션은 문서(`CLAUDE.md` · `AGENTS.md` · `.claude/rules/`) 수정과 커밋도 재확인 없이 한다. 예외는 `.claude/settings*.json` 하나(COMMON_STANDARDS §9). Codex는 여전히 `CLAUDE.md` · `.claude/`를 고치지 않는다.

## WRITE SCOPE — LOCKED

- 기본 write scope는 `D:\Projects\edutogether\inky-festival\poster-studio` 내부로 제한한다.
- sibling app·다른 repository·parent project 파일은 명시적인 cross-app 권한 없이는 수정하지 않는다.
- 다른 앱 변경이 필요하면 직접 수정하지 않고 `CROSS-APP DEPENDENCY: <대상 앱/경로>에 별도 변경 필요`로 보고한다.
- `D:\Projects\AGENTS.md` 및 공용 authoritative handoff는 별도 지시가 없는 한 read-only다.


- 담당 역할은 Poster Studio 앱 worker이며 기본 명령 cwd는 `D:\Projects\edutogether\inky-festival\poster-studio`다. 쓰기·Git 작업 전에 `Get-Location`과 `git rev-parse --show-toplevel`로 저장소를 확인한다. 경로가 다르면 작업을 멈추고 팀장에게 보고한다.
- 작업은 이 저장소와 명시적으로 할당된 worktree 안에서만 수행한다. 자동 로드에 의존하지 않고 이 `AGENTS.md`와 `.claude/rules/app.md`를 직접 확인한다.
- Full access는 실행 능력이며 다른 앱 수정의 승인이 아니다. 자기 역할을 팀장으로 선언하거나 ownership을 스스로 확대하지 않는다.
- 다른 앱·사용자 전역 config·parent project·공용 기록은 대상 경로와 범위의 명시적 배정 없이는 수정하지 않는다. cross-app 의존은 Project Engineering에 보고한다. 기존 LOCKED·APPROVED와 push·병합·배포·파괴적 작업 승인 규칙을 유지한다.
## 기준 원장

현재 앱 상태·승인은 `_docs/ops/HANDOFF_CURRENT.md`, 금지·운영 제약은 `.claude/rules/app.md`, 마일스톤과 변경 범위는 `_docs/intents/README.md` 및 해당 intent에서 확인한다. 행사 장애 대응은 `_docs/ops/runbook.md`를 따른다. 과거 README의 템플릿 개수를 현재 설계로 간주하지 않는다.

## 할 일에 따른 규칙 파일 (2026-11-29 문서 덜어내기)

`.claude/rules/app.md`는 늘 필요한 규칙과 **목차**만 담는다. 그 일을 하기 전에 아래 파일을 직접 연다(`.claude/rules/`, Codex는 `paths:` 자동 로드가 없다 — 읽기만 하고 고치지 않는다).

- 주소 · CORS · 진입 HTML · 공유 카드 · 파비콘: `domains-share.md` / 사진 · 개인정보 · Firestore · 현장 의견: `privacy-feedback.md`
- `functions/` · 한도 · 부하테스트 · AI 지시문: `server.md` / 배포 · CI · 의존성 · 캐시 · 로컬 배포: `deploy.md`
- 대기 영상: `waiting-video.md` / 촬영 예시 영상 · 화면 알림: `camera-video.md` / 움직임: `motion.md`
- 동작 스위치 · 스플래시 · 글꼴 · 부스 코드: `studio-mode.md` / 느린 망: `performance.md`
- 화면 배치: `layout.md` / 다운로드 · 설치 파일 공개: `download.md` / Windows 설치판: `desktop.md`
- 포스터 그리기: `poster-render.md` / 검사 만들기: `verify-gates.md`

## 구조·데이터 보호

- React·TypeScript·Vite의 `src/`를 `dist/`로 빌드한다. 브라우저가 촬영·canvas 합성·인쇄를 맡고 `functions/index.js`가 OpenAI 생성 중계를 맡는다. 1200×1800 포스터·4×6 인화 규격과 승인된 출력 조판을 보호하며 변경은 현재 원장의 승인 범위 안에서만 수행한다.
- 생성 서버로 보내는 FormData는 `photo`·`movieTitle`·`tagline`·`genre`·`mode` 다섯 필드다. 사진과 제작 정보는 서버를 거쳐 OpenAI 이미지 생성에 사용한다. 이름·단체명·출연진은 브라우저에서만 합성하며 서버로 보내지 않는다. `test/poster-studio.test.tsx`의 요청 본문 허용 목록 검사를 유지한다.
- Firestore에는 제한·예산용 카운터 4종과 사진 SHA-256·갱신 시각만 남긴다. 사진 원본·이름을 추가하지 않는다 — 예외는 현장 의견 `feedback`(진행자가 적은 이름 · 의견 · 판 · 화면 · 기기 · 단계, 90일 자동 삭제 · 끝나면 `scripts/ops/feedback-export.mjs`로 내보내고 지움)과 카카오 알림 토큰 `kakaoAuth`뿐이다(2026-11-05 Bumm님). `cleanupOldCountersSchedule`의 매일 KST 04시 실행·30일 지난 기록 삭제를 개인정보 고지와 일치시킨다.
- 첫 화면 «의견 보내기»(`src/feedback.ts`의 `FEEDBACK_OPEN` 스위치 · 설치판에는 없음) → `POST /feedback` → Firestore → 카카오톡 «나에게 보내기».
  **2026-11-14 00:00(한국 시간)에 저절로 닫힌다** — 시각은 `functions/feedback-window.json` 한 곳(서버 410 · 화면이 같은 파일을 읽어 링크를 내림). 카카오 키 `KAKAO_REST_API_KEY` · `KAKAO_CLIENT_SECRET`은 Secret Manager이고 **없으면 functions 배포가 실패한다**. 값은 Bumm님이 넣는다(app.md «현장 의견 받기»).
- 의견 요청에 서버는 10초 안에 답한다(`FEEDBACK_REPLY_BUDGET_MS` — 카카오는 남은 시간만 쓴다). 화면은 15초를 기다리므로(`src/feedback.ts` `TIMEOUT_MS`) 이 순서를 뒤집지 않는다 — 시험이 두 값을 읽어 막는다.
- 로컬로 저장한 포스터 파일은 서버 정리로 삭제되지 않는다. 개인정보 고지의 2026-12-31까지 보관 후 운영자 삭제 정책을 유지한다.
- 업로드는 플랫폼의 `rawBody`를 busboy로 파싱한다. `/generate` 순서인 `markRequestStart → checkBoothToken → checkBoothCode → generateWindowGate → parseMultipart → requirePhoto → rateLimit → ipRateLimit → checkPhotoGenerationLimit → dailyBudgetCap`을 유지한다. 생성 성공·실패뿐 아니라 파싱 오류·429 차단에서도 임시 사진을 삭제하고 촬영 후 카메라 트랙을 해제한다.
- 타임아웃 체인 120초(OpenAI 1회) < 125초(재시도·폴백 포함 요청 총시간) < 140초(Functions) < 150초(클라이언트)를 함께 유지한다. 변경 시 `scripts/loadtest.mjs`의 관련 값도 맞춘다.
- IP 제한은 `clientIpForRateLimit()`의 XFF 마지막 항목을 유지한다. 전역 150건/10분·IP별 50건/10분·사진별 생성 2회·KST 하루 4000건의 트랜잭션 검증을 유지한다. 사진별 카운터만 생성 실패 때 하나 되돌린다(2026-10-16, 성공만 셈) — 하루 예산·전역·IP 카운터는 실패도 그대로 센다. 부스토큰은 클라이언트와 Secret Manager를 함께 맞춘다.
- **라이브 동작은 `src/studioMode.ts`의 `LIVE_MODE` 한 값**(2026-10-20 밤 `.env.production`에서 옮김 — 그 파일은 지웠다): `"both"` = 두 단추(지금 라이브 · 행사 날도 — 찍기 전 «샘플 포스터 보기», 찍은 뒤 «이 사진으로 포스터 만들기»로 진짜 AI 생성), `"sample"` = 샘플만(카메라 · 서버 요청 0), `"real"` = 진짜 생성만. 확인 도구가 다른 판을 볼 때만 `npx vite build --mode check-real|check-sample|check-both`. 테스트는 `test/studio-mode.test.ts`와 `test/poster-studio.test.tsx`의 «샘플 모드» · «두 단추».
- 부스 코드 스위치(기본 꺼짐)는 서버 `checkBoothCode`·화면 `src/boothCode.ts`·배포 `scripts/ci/booth-code-env.mjs` 세 자리가 같은 코드 형식을 쓴다. 한 곳만 바꾸지 않는다. 켜고 끄는 절차와 코드 값은 공개 저장소에 쓰지 않는다.
- AI 지시문 판은 `functions/index.js`의 `PROMPT_VARIANT_BY_CELL`(장르 × 혼자/단체 16칸, 2026-10-25 Bumm님 확정 동결본)이 고른다. 칸 · 지시문 글자는 `FROZEN_CELLS`와 고정 자료(`functions/test/fixtures/`)가 막으므로 승인 없이 바꾸지 않는다. 안전 차단 뒤 같은 요청을 되풀이하는 단추 · 지시문 자동 변경을 만들지 않는다(app.md «AI 지시문 선택표»).
- 포스터 글꼴 PretendardFull은 핵심 조각 + 드문 글자 조각(`public/fonts/full/`, `scripts/fonts/slice-full.py`)이고, 조각을 못 받으면 원본 통글꼴 `public/fonts/Pretendard-*.woff2`를 대신 받는다(`src/layout.ts` `ensureFullFallback`) — 원본 6굵기를 지우지 않는다. 장르 그림은 `src/studio/genre/`(해시 이름)로 쓰되 `public/studio`의 옛 파일 8장도 지우지 않는다(옛 주소 200).
- CORS는 정식 주소 `https://poster.edutogether.kr`와 기존 주소 `https://poster-studio.web.app`을 유지하며 허용 출처 정규식의 앵커·점 이스케이프를 풀지 않는다.
- `/generate`는 실제 비용·운영 카운터를 소모한다. 검사에 OpenAI·Firestore 실호출을 넣지 않고 가짜 응답으로 검증한다. `public/`의 파일은 배포로 공개된다.
- 첫 화면 다운로드 아이콘(글자 없음 · aria-label · 밑줄 없음 · 커서만 손가락)은 `/download/PosterStudio-Setup.exe` → `firebase.json` 리디렉션 302 → Cloud Storage 객체 하나(`gs://inky-poster-studio-download/PosterStudio-Setup.exe`, 그 객체만 `allUsers` 읽기)다. 버킷에 공개 권한을 주거나 «균일 접근»으로 바꾸지 않는다. 누르기 전 설치 파일 요청 0건(미리 받기 금지)을 유지한다. 2026-10-31부터 main(옛 이름 master)에 있고, `test/download-link.test.tsx`가 리디렉션과 주소를 맞춰 본다 — app.md «첫 화면 다운로드 아이콘 · 설치 파일 공개».

## APPROVED 영역·회귀

- 승인 로딩 기준은 `_docs/intents/2026-09-30-studio-design-integration/loading-approved-2026-10-01/README.md`다. 그림·제목·상식의 12세트 짝, 한 바퀴 내 중복 없는 무작위 순서, 8초 전환, 크기·간격을 유지한다. 로딩 난수는 출력 조판의 난수와 분리한다. 향후 영상 교체도 같은 세트·표시 기준을 따른다.
- CSP의 `script-src 'self'`와 Vite의 `modulePreload.polyfill: false`를 유지한다. 인라인 script를 추가하지 않는다. HTML·`/`는 `no-cache`, immutable은 이름에 내용 해시가 붙은 것에만 적용한다 — Vite의 `/assets/**`와 대기 영상 `/studio/waiting-v*/NN-<해시>.mp4`(인코딩 도구가 해시를 이름에 넣는다). 고정 이름의 `public/` 자산(대기 정지 그림 `NN.webp` 등)에는 같은 캐시 전제를 적용하지 않는다.
- 글꼴은 전부 자체 호스팅이다(`font-src 'self'`). 포스터 글꼴 `public/fonts/poster/`는 `scripts/fonts/fetch-poster-fonts.mjs`가 받은 파일 그대로이며, 다시 받으면 40지문 대조로 출력이 같은지 확인한다. 외부 글꼴 도메인을 CSP·HTML에 다시 넣지 않는다.

## 함정 9건 — 이 저장소에서 실제로 겪은 것

자세한 경위는 `.claude/rules/app.md` «자주 틀리는 것»·«이 앱에서 절대 하면 안 되는 것»에 있다.

1. `/generate`에 종료 경로를 새로 만들 때마다 «여기서 `req.file.path`(임시 사진)가 지워지는가»를 확인한다 — 오류 경로·429 경로·플랫폼 강제종료로 세 번 재발했다.
2. `public/`의 파일은 `dist/` 루트로 그대로 복사돼 라이브에 서빙된다. 설정파일을 두지 않는다(`vitest.config.js`가 실제로 200으로 나갔다). CI «dist에 나가면 안 되는 것» 단계가 막는다.
3. `public/`에 파일을 더하면 `firebase.json`의 hosting `ignore`도 함께 본다(6차 감사 규약, vitest 이전 때 재발).
4. 레이트리밋 대량 요청 시험은 10분 버킷 경계에서 깨진다 — `runInSingleRateLimitBucket()`으로 감싼다.
5. 문서만 고친 커밋(`**/*.md`·`_docs/**`·`.claude/**`)은 CI가 배포를 건너뛴다(시험은 돈다). 판정을 못 하면 배포하는 쪽이다. 행사 당일(`EVENT_DAY` 2026-11-14, 한국 시간)에는 바뀐 파일이 전부 `desktop/`인 커밋도 건너뛴다 — 문서가 섞이면 배포.
6. 되돌리기도 CI 경로(`git revert` + push)로 한다. 이 컴퓨터는 CRLF 체크아웃이라 로컬 빌드가 다른 파일을 낸다 — GitHub 정지 중에는 runbook §9의 LF 사본.
7. CI 결과는 `headSha`로 내 커밋의 실행을 골라 본다. `gh run list --limit 1`은 직전 성공을 보여 «배포됐다»고 잘못 읽게 한다.
8. Hosting 헤더 글롭 `**/*.html`은 사람이 여는 `/`를 못 잡는다 — `"source": "/"` 규칙을 따로 둔다.
9. `functions/`에서 `npm audit fix --force`를 돌리지 않는다(firebase-functions 메이저 다운그레이드). 부스토큰(`src/constants.ts`) 변경과 Secret Manager 갱신을 다른 커밋으로 쪼개지 않는다(그 사이 전 부스가 401).

## 검사

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run fonts:check
npm run verify:selftest
npm --prefix functions test
npm --prefix functions run lint
npm --prefix functions exec prettier -- --check .
```

- 파이썬(`scripts/` · `_docs/`)은 `pip install ruff` 뒤 저장소 루트에서 `ruff check` — F · E701 · E702, 설정과 «지난 제작 기록» 예외 목록은 `ruff.toml`(손으로 돌리고 CI에는 넣지 않았다, 12/19).

- 문구 변경은 폰트 서브셋을 검사한다. 새 글자는 `npm run fonts:charset` → `python scripts/fonts/subset.py` → `npm run fonts:check` 순서로 반영한다.
- 현행 8종 포스터는 `node scripts/verify/release-baseline.mjs`로 Windows에서 5개 입력 × 8종 지문을 수집하고 `npm run verify:pixels -- <전.json> <후.json>`로 대조한다.
- 배포 뒤 `node scripts/verify/release-baseline.mjs https://poster.edutogether.kr`로 저장된 출시 기준선과 실제 운영 출력을 대조한다(촬영 흐름을 누르므로 실제 모드 라이브에서만 된다).
  샘플 흐름 라이브는 `node scripts/verify/waiting-videos-live.mjs <결과 폴더> --url https://poster.edutogether.kr`로 본다.
- 이전 `poster-pixels-ui.js`·`studio-flow.mjs`는 구 4종 UI의 역사 검증용이다. 승인 범위 밖 출력 차이를 통과시키려고 기준을 갱신하지 않는다.
- 부하테스트는 별도 승인 없이 실행하지 않는다.
- 새 검사를 넣으면 일부러 깨뜨려 실패하는지 본다 — 통과만 본 검사는 빈 게이트일 수 있다(app.md «자주 틀리는 것»).

## Windows 설치판

- `desktop/`(2026-10-27)은 AI가 없는 비상판이다. 웹과 같은 프론트를 `npm run build:desktop`(--mode desktop)으로 `desktop/web`에 빌드한다.
- 만들기: `desktop`에서 `npm ci` → `node node_modules/electron/install.js`(npm 12는 설치 스크립트를 막는다) → `npx electron-builder --win nsis --x64 --publish never`
  → `desktop/out/Poster Studio Setup.exe`(받는 주소 `/download/PosterStudio-Setup.exe`는 그대로).
- 확인 도구:
  - `node scripts/verify/desktop-app-probe.mjs <결과> --exe <설치한 exe>` — 가짜 카메라로 전체 흐름 · 바깥 요청 0 · 토큰 0.
  - `scripts/verify/desktop-installer-probe.ps1 -Mode all -Via startmenu|settings` — 설치 · 제거 창 · 남은 것 0 · 판 번호. 관리자 권한으로 돌린다(설치는 모든 사용자만, `-Mode user`는 예전 «나만» 판 제거 확인용).
  - `node scripts/verify/desktop-vs-web.mjs <결과> --exe <exe> --web-dist <웹 빌드>` — 첫 화면 화소 대조.
  - `node scripts/verify/desktop-print-shift.mjs <결과> --exe <exe>` — «인쇄하기» 때 화면이 움직이지 않는지(진짜 인쇄 창 · 연속 캡처).
  - `node scripts/verify/desktop-layout-sweep.mjs <desktop/web> <dist> <결과> --prev <직전 설치판 화면 빌드>` — 2단계 오른쪽 칸 528개 창 크기.
  - `node scripts/verify/download-button-probe.mjs <dist> <결과> --compare <전>` — 첫 화면 다운로드 단추(전/후 화소 · 누르기 전 요청 0).
  - `node scripts/verify/desktop-crop-probe.mjs <개발 서버> <결과> 이름=사진=solo|group …` — 사진 자르기 전 · 후 8종.
- 설치 위치 · 바로가기 · 아이콘(Poster Studio 슬레이트 — 설치 파일 · 설치기 · 제거기 모두) · 설치 화면 그림(배율마다 따로) 모양은 Bumm님 기준이라 바꾸지 않는다(app.md «Windows 설치판»).
- 설치는 모든 사용자만(`nsis.perMachine`)이고, 위치 기본값은 `C:\Program Files\InKY Film Festival\Poster Studio`이며 위치 화면에서 바꿀 수 있다(11/3 Bumm님 F-6). 최소 창은 안쪽 1100×648(`desktop/main.mjs`, 11/4).
- 판 번호는 `desktop/package.json`의 version이고 `node scripts/build/app-version.mjs HEAD`로 센 값을 쓴다(앱이 바뀐 커밋만 — 큰 변경 · feat · 고침, 11/3 Bumm님 F-5 «A»).
  11/5 Bumm님 «2.7.4»로 시작점 `4728a45` = 2.7.4에서 센다. 셈 규칙은 `test/app-version.test.js`가 지킨다.
- 설치판은 사진을 넣기 전에 기기 안에서 얼굴을 찾아 사람 둘레를 세로 2:3으로 자른다(`src/desktopCrop.ts` · `src/vendor/pico.ts`, 11/8).
  `PosterStudio.tsx`의 두 자리는 `import.meta.env.MODE === "desktop" ? … import("./desktopCrop.js") …`를 그 자리에 쓴다 — 다른 모양이면 웹 `dist`에 조각이 생긴다(app.md «설치판 사진 자르기»).
- 설치판 갈래는 `src/desktop.ts`의 `DESKTOP`으로 웹 번들에서 빠진다. `src/constants.ts`의 `export const BOOTH_TOKEN = '…';` 줄 모양은 CI가 정규식으로 읽으므로 바꾸지 않는다.
- 설치 파일은 저장소 · Hosting에 넣지 않는다(app.md «Windows 설치판»).

## 공용 절차·보고·도구 인계

- 공용 마무리·윈도 기준선·감사 주기·점수/기준 커밋·보고/승인·비밀값 규칙은 `D:\Projects\AGENTS.md`의 «SHARED WORKFLOW REFERENCES»와 그 절의 원문 경로를 확인한다. Codex도 `.claude/rules/app.md`를 작업 전에 직접 읽는다.
- 앱 보고·질문은 Project Engineering을 거친다. 팀장이 전달한 Bumm님 승인은 해당 범위에만 적용하며, 인계·검사 통과를 병합·배포 승인으로 해석하지 않는다. 인증코드 값·생성 규칙과 비밀값은 문서·보고·커밋에 넣지 않는다.
- GitHub가 정지돼 CI가 돌지 않을 때의 배포는 승인을 받은 뒤 `_docs/ops/runbook.md` §9만 따른다. LF 사본에서 빌드하고, CI 단계는 `scripts/ci/run-workflow-step.mjs`로 실행하고, 되돌림 채널을 먼저 만든다. 이 컴퓨터의 CRLF 체크아웃에서 바로 배포하지 않는다.
- 도구 전환은 `_docs/ops/HANDOFF_CURRENT.md` §1 «인계 절차»를 따른다. 미커밋 변경을 먼저 보존하고 자기 변경만 승인된 작업 가지에 올린 뒤 원격 전체 SHA를 담은 인수 프롬을 전달한다. 검증 결과는 대상·환경을 확인해 재사용하며 인계를 위해 병합·배포하지 않는다.
- «마무리» 지시만으로 `.claude/rules/app.md` «이 앱에서 절대 하면 안 되는 것»의 라이브 부하시험 금지·부하시험 중지 결정을 해제하지 않는다. 이 예외를 바꾸는 별도 지시가 없으면 유지한다.
