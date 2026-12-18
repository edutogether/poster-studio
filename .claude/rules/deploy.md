---
paths:
  - "src/constants.ts"
  - "firebase.json"
  - ".firebaserc"
  - ".github/**"
  - "public/**"
  - "vite.config.ts"
  - "package.json"
  - "package-lock.json"
  - "functions/package.json"
  - "desktop/package.json"
  - "scripts/ci/**"
  - "scripts/verify/dist-vs-live.mjs"
  - "test/deploy-filter-step.test.js"
  - "test/smoke-step.test.js"
---
# 배포 · CI · 의존성 · 캐시

배포 설정 · 워크플로 · `public/` · 의존성을 고치거나 로컬 배포를 할 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## 배포 폴더
- `firebase.json` public = **`dist`**(2026-09-09 리액트+TS 전환 머지로 바뀜). 배포되는 것은
  소스가 아니라 **빌드 산출물**이다 — CI가 `npm run build`로 만든다. `dist/`는 커밋하지 않는다.
- **주의**: `public/`은 이제 소스가 아니라 **정적 자산 폴더**지만, Vite가 그 내용을 `dist/` 루트로
  **그대로 복사**하므로 **함정은 그대로 남아 있다.** `public/` 아래에 설정파일을 새로 만들면
  라이브에 그대로 서빙된다(`vitest.config.js`가 실제로 그랬음, 2026-09-07 발견).
  파일 추가 후 `curl https://poster.edutogether.kr/<파일명>`이 404인지 확인할 것.

## 이 앱에서 절대 하면 안 되는 것
- **`npm audit fix --force`를 `functions/`에서 돌리지 않는다.** firebase-functions 메이저 다운그레이드를 유발한다.
- 🟠 **배포 도구(firebase-tools)는 잠금 파일에 두지 않는다 — CI·로컬 배포 모두 `npx --yes firebase-tools@16.0.1`**(2026-11-01 Bumm님 결정, `_shared/CONVENTIONS.md` §3.7).
  🔴 **16부터 `--project`가 있으면 요청에 `x-goog-user-project` 헤더가 붙어, CI 배포 계정(`github-actions-deploy@inky-poster-studio`)에 `serviceusage.services.use`가 필요하다** — 2026-12-18 `roles/serviceusage.serviceUsageConsumer`를 더했다(대표님 결정, 팀장 처리). 이 역할을 걷으면 배포가 403(USER_PROJECT_DENIED)으로 멈춘다(RULES R-52).
  판은 `deploy.yml` 맨 위 `FIREBASE_TOOLS` 한 곳이다. 설치 스크립트는 끈다(`npm_config_ignore_scripts=true`). `tools/deploy/`(firebase-tools만 담은 잠금 파일)는 지웠다 —
  firebase-tools가 고친 판이 없는 옛 minimatch(3·5·6·9)를 끌고 와 Dependabot 알림 #88 · #90이 닫히지 않았기 때문이다. 대가: 하위 의존성은 실행할 때마다 정해지고 Dependabot이 추적하지 않는다.
  🔴 firebase-tools 아래에 minimatch 11을 `overrides`로 덮지 않는다 — `fsAsync`·`superstatic`이 «m is not a function»으로 깨져 배포가 멈춘다(§3.7).
- 🟠 **루트·functions의 `overrides`는 2026-11-19 의존성 최신화로 걷었다**(§36). 위쪽 최신판(eslint 10.15 · firebase-admin 14.5 · express 5.3)이 고친 판을 직접 끌어와 uuid · glob 항목은 아예 사라졌고,
  qs 6.16.2 · minimatch 11.0.9가 그대로 깔린다(`npm ls`로 확인, 양쪽 `npm audit` 0건). 다시 알림이 생기면 그때 고친 판을 `overrides`로 끌어올린다.
  - 🟠 **설치판 `desktop/`의 `overrides`(2026-12-18, audit 14 → 0)**: `tar ^8.1.9` · `@electron/asar ^4.3.4` · `app-builder-lib`의 `semver ^7.8.6` · `temp`의 `rimraf ^6.1.5`. npm이 권하는 해법은 electron-builder를 낮추는 것이라 쓰지 않았다. `temp`(squirrel 대상 전용)의 rimraf 6은 옛 콜백 방식과 달라, squirrel 대상을 쓰게 되면 다시 본다(지금은 `nsis`만). electron-builder를 올리면 이 넷이 아직 필요한지 먼저 본다.
  - **설치판 `desktop/`도 `minimatch ^11.0.1`(11.0.4)**(2026-11-04, 알림 #92). 끌어오는 것은 빌드 도구뿐이다(electron-builder 26.18.0 최신판도 `@electron/asar` 3.4.1 → minimatch 3 · glob 7을 적는다).
    설치판에는 들어가지 않는다 — `package.json`에 `dependencies`가 없어 `app.asar`의 node_modules 0개. 덮은 판과 안 덮은 판으로 `--win dir` · `--win nsis`를 둘 다 만들어 `app.asar` 안 591개 파일이 `package.json` 하나 빼고 같았다.
    🟠 덮으면 깨지는 것이 하나 있다: `dir-compare`(minimatch 3의 기본 내보내기를 부름 — 11에는 없다)는 «not a function». `@electron/universal`(맥 universal 빌드)만 쓰므로 윈도 설치판 빌드는 닿지 않는다. 맥 빌드를 더하면 이 override부터 다시 본다.

## 자주 틀리는 것
- **`public/`에 파일을 추가하고 hosting `ignore` 갱신을 잊는다.** 6차 감사에서 세운 규약인데 vitest 이전 때 재발했다.
- **파일을 옮기고 CI 스크립트의 경로를 잊는다.** ES모듈 전환 때 `BOOTH_TOKEN`이 `app.js` → `constants.js`로
  옮겨졌는데 CI 스모크테스트 스크립트를 안 고쳐 배포가 한 번 실패했다.
- 🟢 **배포물(`dist/`)에 나가면 안 되는 것이 없는지 CI가 검사한다.** `public/`의 내용은
  Vite가 `dist/` 루트로 **그대로 복사**한다 — 전환 전에는 `public/`이 통째로 배포 폴더였고,
  전환 후에도 결과는 같다. 이 저장소는 이 함정을 **두 번** 겪었다: 8차 감사 때
  `public/vitest.config.js`가 라이브에서 200으로 응답하고 있었고, 2026-09-09 머지 직전에는
  옛 배치가 남긴 `public/node_modules`(vitest 캐시)가 `dist/`로 복사되고 있었다.
  **배치가 바뀌어도 함정은 남는다** — 그래서 사람의 주의가 아니라 검사로 고정했다
  (`.github/workflows/deploy.yml`의 "dist에 나가면 안 되는 것" 단계, `dist/package.json`을
  일부러 만들어 실패하는 것 확인함). 다른 앱도 배포 폴더가 소스 폴더와 겹치면 같은 검사가 필요하다.
- **Hosting 헤더의 `**/*.html`은 루트 `/`를 못 잡는다.** 글롭이 "`.html`로 끝나는 경로"만 매치하는데
  정작 사람이 여는 주소는 `/`다. 2026-09-09에 HTML 캐시를 끄면서 실제로 겪었다 — `privacy.html`만
  `no-cache`가 되고 `/`는 `max-age=3600`인 채로 남아, **배포 후 `curl -I`로 확인하지 않았으면
  "고쳤다"고 보고하고 넘어갔을 자리였다.** `"source": "/"` 규칙을 따로 둔다.
- **캐시 전제가 2026-09-09 머지로 바뀌었다.** 전환 전에는 번들러 없이 `public/`을 그대로 배포해
  js·css에 파일명 해시가 없었고, 그래서 `style.css`를 고쳐도 기본 `max-age=3600` 때문에 한 시간
  동안 옛 화면이 보였다(실제로 "안 바뀐다"는 지적을 받았다). 지금은 Vite가 `dist/assets/`에
  해시 붙인 이름을 내므로 **`/assets/**`는 1년 immutable**이다 — 내용이 바뀌면 이름이 바뀐다.
  **한시적이던 js·css `no-cache` 규칙은 머지와 함께 제거했다.**
  ⚠ 1년 immutable은 이름에 내용 해시가 붙은 `/assets/**`와 대기 영상(`/studio/waiting-v*/NN-<해시>.mp4` — 2026-10-26, 인코딩 도구가 내용 해시를 이름에 넣는다)에만 건다
  (촬영 예시 영상 `camera-v1/*-<해시>.mp4`도 해시 이름이지만 기본 1시간이다).
  그 밖에 `public/`에서 복사되는 것들(`boot-splash.js`, 폰트, 이미지, 대기 정지 그림 `NN.webp`)은 **이름이 고정**이라 여기에 긴 캐시를 걸면 갇힌다. 폰트만 30일로 잡아 뒀고
  `immutable`은 일부러 안 쓴다. HTML과 `/`는 계속 `no-cache`다.

## GitHub 정지 중 로컬 배포 (2026-10-15 Bumm님 승인, 팀장 전달)
- GitHub가 정지돼 push·CI가 안 될 때만, 매번 팀장을 거친 Bumm님 승인을 받고 이 컴퓨터에서 Firebase로 직접 배포한다.
  절차 전체는 [`_docs/ops/runbook.md`](../../_docs/ops/runbook.md) §9다. 2026-10-15에 master `8d752d4`를 hosting만 이렇게 냈다.
- 🔴 **이 컴퓨터의 체크아웃에서 바로 빌드·배포하지 않는다.** `core.autocrlf=true`라 CRLF로 빌드돼 CI와 다른 파일이 나간다.
  `git -c core.autocrlf=false worktree add --detach`로 LF 사본을 만들어 거기서 한다.
  10/15 실측: 마지막 push(a658d89)를 LF 사본에서 빌드하자 라이브 299개 파일과 SHA-256까지 모두 같았다.
- 🟠 **확인 기준은 CI 파일 한 곳에 둔다.** 배포 직후 확인은 `scripts/ci/run-workflow-step.mjs`가 `deploy.yml`의 단계 명령을 꺼내 그대로 실행한다(명령을 베껴 두지 않는다).
  바이트 대조는 `scripts/verify/dist-vs-live.mjs`, 대기 영상은 `waiting-videos-live.mjs --url <주소>`다.
  세 도구 모두 일부러 깨뜨려 실패하는 것을 확인했다(죽은 주소·없는 단계·`${{ }}` 식·빈 블록·다른 빌드·빈 폴더).
- 🟠 **되돌릴 자리는 배포 전에 만든다.** 지금 라이브 판을 `hosting:clone`으로 30일짜리 채널(`rollback-<날짜>`)에 복제한다.
  되돌리기는 그 채널을 `live`로 다시 복제하는 것이다. 10/15에 실제로 되돌렸다가 다시 냈다.
- 🔴 **부스 코드 스위치가 켜진 뒤에는 functions를 로컬에서 그냥 내지 않는다**(지금은 쓰지 않음 — 10/23 확정, 다시 켤 때를 위해 남겨 둠). CI의 «부스 코드 설정» 단계가 매 배포마다 환경 파일을 만든다.
  그 파일 없이 내면 켜 둔 스위치가 빠질 수 있다. 비공개 운영 문서 절차로 같은 파일을 먼저 만들거나, 멈추고 보고한다.
- 배포 도구는 CI와 같은 판 `npx --yes firebase-tools@16.0.1`(`deploy.yml`의 `FIREBASE_TOOLS`)을 쓴다. 이 컴퓨터 전역의 `firebase`를 쓰지 않는다(판이 따로 움직인다).

## CI — 문서만 고친 커밋은 배포를 건너뛴다 (2026-09-10, COMMON_STANDARDS §23)
- 워크플로가 **하나**라 테스트·배포가 같은 파일에 있다. 그래서 `on.push.paths-ignore`를
  **쓰지 않는다** — 그건 워크플로 단위라 **테스트까지 같이 꺼진다**(§21-6).
  대신 `changes` 잡이 바뀐 파일을 보고, **배포 잡 두 개만** 그 결과로 건너뛴다.
- **테스트는 문서 커밋에도 돈다.** 이 저장소의 테스트가 문서를 실제로 검사하기 때문이다 —
  `fonts:check`가 `index.html`·`privacy.html`을 훑고, 글자 집합 추출기가 `src`를 훑는다.
- 문서로 치는 것: `**/*.md` · `_docs/**` · `.claude/**`. **2026-11-19부터 시험(`test/**` · `functions/test/**`)과 워크플로(`.github/**`)도 배포 판정에서는 같은 취급이다**(팀장 결정 — 시험만 고쳤는데 함수 · 호스팅이 다시 나가던 것을 막음. 시험 · 린트는 `test` 잡이 늘 돈다. 워크플로 파일을 고치는 커밋 자신이 배포를 부르지 않게 `.github/**`를 함께 뺐다). **하나라도 그 밖이면 배포한다**
  (문서와 코드가 섞인 커밋도 배포).
- 🟠 **판정을 못 하면 배포하는 쪽으로 기운다.** 수동 실행·첫 푸시·이전 커밋을 못 찾는 경우·
  바뀐 파일 0개는 전부 배포다. **배포를 조용히 건너뛰는 것이 이 앱에서는 더 위험하다** —
  배포 상태가 곧 행사 준비 상태이고, 11/14 전에 "배포한 줄 알았는데 안 됐다"가 나면 안 된다.
- 🟠 **행사 당일(`EVENT_DAY` = 2026-11-14, 한국 시간)에는 바뀐 파일이 전부 `desktop/`(설치판)인 커밋도 배포를 건너뛴다**(2026-11-04 Bumm님 결정 3 ①, F-3-2).
  행사 중 설치판을 고쳐 올려도 부스 웹 화면 · 서버 함수가 다시 배포되지 않게(함수가 새로 뜨면 첫 요청이 느려진다). 하나라도 `desktop/` 밖이면 배포다 —
  **설치판 + 문서가 섞인 커밋도 배포**(카드 그대로)이므로, 그날 설치판만 낼 때는 문서를 따로 커밋한다. 날짜를 못 읽으면 배포, 11/15부터는 저절로 꺼진다.
  시간대는 `TZ=KST-9`(시간대 자료 없이도 한국 시간 — Git Bash의 `Asia/Seoul`은 자료가 없어 UTC로 읽혔다). 판정은 `test/deploy-filter-step.test.js`가
  워크플로의 «배포 여부 판정» 단계를 임시 git 저장소 · 가짜 날짜로 그대로 돌려 본다(일부러 깨뜨린 6가지 모두 걸림 — 11/4).
- 🟠 **배포 판정의 파일 목록은 `git -c core.quotepath=false`로 받는다**(2026-11-29). 기본값은 한글 이름을 따옴표 붙은 8진 표기로 내 문서 패턴에 안 맞아, `_docs/slim/판정표.md`가 든 문서 커밋이 배포를 불렀다. `test/deploy-filter-step.test.js`의 한글 이름 시험이 막는다.
