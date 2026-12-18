---
paths:
  - "src/studio/DownloadLink.tsx"
  - "desktop/**"
  - "src/desktop.ts"
  - "src/desktop.css"
  - "src/desktopCrop.ts"
  - "src/vendor/**"
  - "src/PosterStudio.tsx"
  - "src/constants.ts"
  - "src/studioMode.ts"
  - "src/studio.css"
  - "src/studio/GenerationWait.tsx"
  - "src/downloads.ts"
  - "scripts/build/app-version.mjs"
  - "scripts/verify/desktop*"
  - "scripts/verify/installer*"
  - "scripts/verify/recording-*"
  - "scripts/verify/run-hidden.ps1"
  - "scripts/verify/test-monitor*"
  - "scripts/verify/win-*"
  - "scripts/verify/with-window-watch.ps1"
  - "test/desktop*"
---
# Windows 설치판

`desktop/` · 설치판 갈래 · 설치기 · 설치판 확인 도구를 고칠 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## Windows 설치판 · 첫 화면 다운로드 단추 (2026-10-27 Bumm님, 팀장 전달 — `_docs/intents/2026-10-27-desktop-installer`)
- 🔴 **설치판에는 AI가 없다.** 찍은 사진을 그대로 8종 틀에 넣는다(로컬 합성 — `buildPosters` 그대로).
  - 부스 토큰 0 · 서버 요청 0이다. 화면 정책은 `connect-src 'self'`이고, `desktop/main.mjs`가 http · https · ws를 전부 끊는다.
  - 🟠 **방어 판정은 `desktop/guards.mjs`에 있다**(11/2 종합감사 — 앱 주소 서빙의 web 밖 경로 404 · Range 206/416, 바깥 요청 차단, 권한 = 앱 화면의 카메라 영상만, 이동 · 새 창).
    Electron 없이 `test/desktop-guards.test.js`가 시험하고 `main.mjs`는 걸기만 한다. `main.mjs`가 불러오는 같은 폴더 파일은 `desktop/package.json`의 `build.files`에 있어야 한다
    (빠지면 설치판이 켜지지 않는다 — 같은 시험이 본다).
  - 🟠 **화면이 죽거나 · 멈추거나 · 첫 화면을 못 읽으면 다시 읽는다**(`desktop/recovery.mjs`, 11/2): 1초 뒤 첫 화면, «응답 없음»은 10초 더 기다린 뒤 끊고 다시(인쇄 창이 열려 있으면 계속 기다림).
    60초 안에 3번 다시 읽고도 또 실패하면 «화면을 열지 못했어요.» 창(«다시 시작» · «끝내기»). 원인은 `%APPDATA%\Poster Studio\logs\desktop.log`(제거할 때 함께 지워진다 · 사진 · 이름 없음).
  - 저장 · 인쇄가 실패하면 화면 알림(`.studio-status`)을 띄운다 — 사람이 저장 · 인쇄 창을 닫은 것은 알리지 않는다(11/2, `src/desktop.ts` `printFailed` · preload `onSaveDone`).
  - 머리글에 «설치판 · AI 없이 사진 그대로»를 늘 띄운다.
  - 2단계 빨간 단추는 카메라를 켜기 전 «샘플 포스터 보기», 켜면 «3초 뒤 사진 찍기»다(10/28 Bumm님, `studioMode.ts` 설치판 = «both»).
    샘플은 웹과 같은 샘플 사진(11/8 — 혼자 `sample-solo.webp` · 단체 `sample-group.webp`, 사람 둘레를 미리 자른 그림)을 같은 로컬 합성으로 8종에 넣는다 —
    설치판이 실제로 만드는 모습이어야 한다(AI 그림을 보이면 거짓 안내). 로딩은 아래 두 장면 그대로. «사진 불러오기»(파일 고르기)는 10/28에 걷었다.
  - «이 사진으로 포스터 만들기»는 웹과 같은 로딩 화면을 무작위 장면 둘(16초, `DESKTOP_WAIT_SCENES`) 보인 뒤 3단계로 간다(10/27 Bumm님 «토스트 말고 로딩 화면 · 최소 두 바퀴»).
    장면마다 웹과 같은 승인된 대기 영상(`waiting-v3`, 12편 11MB — 설치 파일에 넣는다)을 틀고, 재생 중인 영상은 끝까지 보여 준다(10/27 Bumm님 «승인된 영상과 디자인을 그대로»).
    «AI가 당신의 영화를 그리고 있어요» 장면 하나만 뺀다(`GenerationWait.tsx`의 `setsForBuild` — AI가 없으니 거짓 표시). 영상을 빼거나 장면을 0으로 줄이면 `test/desktop-and-download.test.tsx` 3건이 잡는다.
- 설치판 갈래는 `src/desktop.ts`의 `DESKTOP`(`--mode desktop`)으로 가른다. 웹 빌드에서는 거짓으로 접혀 번들에서 빠진다.
  - 웹 번들에 설치판 문구 0건, 설치판 번들에 토큰 0건이어야 한다. `desktop-app-probe.mjs`가 화면이 받은 스크립트를 직접 본다.
- 🔴 **`src/constants.ts`의 `export const BOOTH_TOKEN = '…';` 줄 모양을 바꾸지 않는다.** CI 배포 단계(`deploy.yml`)와 스크립트가 그 줄을 정규식으로 읽는다.
  - 10/27에 삼항식으로 바꿨더니 `test/smoke-step.test.js` 8건이 잡았다.
  - 설치판에서 토큰을 빼는 일은 쓰는 쪽(`PosterStudio.tsx`의 `boothToken`)에서 한다.
- **빌드**: 아래 순서로 하면 `desktop/out/Poster Studio Setup.exe`가 나온다(약 159MB — 대기 영상 11MB 포함 · 커밋하지 않음).
  이름은 `desktop/package.json`의 `artifactName`이다(10/27 Bumm님 — 받는 파일 이름). 웹의 받는 주소 `/download/PosterStudio-Setup.exe`와 Storage 객체 이름은 그대로다.
  1. 루트에서 `npm run build:desktop` → `desktop/web`
  2. `cd desktop && npm ci`
  3. `node node_modules/electron/install.js` — npm 12는 설치 스크립트를 막아 Electron 실행 파일이 안 받아진다.
  4. `npx electron-builder --win nsis --x64 --publish never`
  - 판: electron 44.9.3(11/5 — 44.7.0의 «인증서 신뢰» 보안 알림 #91, 44.9.1부터 고침 · Bumm님 12 ①) · electron-builder 26.17.0.
  - 🟠 **설치판 판 번호는 `desktop/package.json`의 `version`(과 package-lock 맨 위 두 곳)이고, 커밋에서 센다**(11/3 Bumm님 F-5 «A» — 앱이 바뀐 커밋만 센다):
    `node scripts/build/app-version.mjs HEAD`가 큰 구조 변경(첫 판 · React 전환 · 설치판 세 커밋)은 첫째 자리, `feat`는 둘째 자리, 고침(`fix` · `perf` · `refactor` · `style` 등)은 셋째 자리에 하나씩 더하고
    10이면 윗자리로 올린 값을 낸다. 문서 · 시험 · CI · 잡일(`docs` · `test` · `ci` · `chore` · `verify` · `mock`)은 세지 않는다 — 판 번호를 올리는 커밋도 `chore`라 번호가 그대로다.
    🔴 12/18부터 `08950fa`(공개판 3.6.6) 뒤로는 설치판에 실리는 파일(`APP_PATHS`)을 바꾼 커밋만 센다 — 의존성 보안 수정으로 설치본 내용이 바뀌면 `fix(desktop): …`로 적어야 번호가 오른다(`chore`는 세지 않는다).
    모르는 종류가 나오면 멈춘다(표에 더한 뒤 센다). 11/4 합친 판이 17.4.0이다(그 전 1.0.0~1.6.0은 판마다 손으로 올렸다). 판마다의 표(커밋 · 크기 · SHA-256 · 근거)는 `_docs/CHANGELOG.md`에 잇는다.
    🔴 **11/5 Bumm님 «2.7.4 버전으로 써줘»(팀장 전달): 판 번호를 2.7.4에서 다시 센다.** 시작점은 `app-version.mjs`의 `START`(커밋 `4728a45` = 2.7.4, 예전 셈으로 17.4.0)이고,
    그 뒤 커밋만 위 규칙으로 더한다(고침 6 · 기능 1이면 2.9.0). 시작점에 닿지 않는 옛 커밋은 예전처럼 처음부터 센다(`--selftest`가 11/3 17.2.5와 시작점 2.7.4를 둘 다 본다).
    17.4.0보다 낮은 번호지만 덮어 설치는 막히지 않아야 한다 — 확인은 아래 «확인»의 설치기 탐침 `-Replace`.
    보이는 곳: 설치기 아래 상표 글 «Poster Studio 2.x.x» · «설치된 앱»(DisplayVersion) · 실행 파일 속성. 앱에는 메뉴 · «정보» 화면이 없다(`Menu.setApplicationMenu(null)`).
  - 서명은 없다. 그래서 인터넷에서 받은 설치 파일은 Windows SmartScreen이 «PC 보호» 창을 띄운다(«추가 정보» → «실행»).
    현장 주소는 poster.edutogether.kr 하나이고, USB 배포 · 파일 출처 표시를 지우는 방식은 쓰지 않는다(10/27 Bumm님 방침). 서명 · Store(MSIX)는 하지 않고 EXE 그대로 낸다(10/27 Bumm님 A안) — 진행요원 · 교사용 매뉴얼에 «경고가 떠도 정상»과 실제 창 두 장을 넣었다.
- 🟠 **설치 모양은 Bumm님 기준이다**(10/27 정정 · 11/3 Bumm님 직접 지시, 팀장 전달 — 바꾸지 않는다):
  - 🔴 **설치 위치의 기본값은 `C:\Program Files\InKY Film Festival\Poster Studio`이고, 위치 화면에서 바꿀 수 있다**(11/3 Bumm님 F-6 «위치는 바꿀 수 있어야 — 기본 위치만 Program Files»,
    11/4 합치며 — 1.6.0의 «위치 고정»을 바로잡았다). 모든 사용자 설치만 한다(`nsis.perMachine: true`) — «나만 / 모든 사용자» 화면은 없고 설치기는 처음부터 관리자 권한으로 뜬다(다른 PC에서는 승인 창이 한 번).
    기본값은 템플릿이 정한다(예전에 깐 위치가 HKLM에 있으면 그 위치, 없으면 위 기본값 · `/D`를 주면 그 위치). 고른 폴더의 마지막 이름이 정확히 `Poster Studio`이고 그 폴더가 없거나 · 비었거나 ·
    우리 설치일 때만 그대로 깔고, 아니면 그 아래 `Poster Studio`에 깐다(`psSafeInstDir` — 화면 설치는 진행 화면 직전, 조용한 설치(`/S`)는 시작할 때) — 제거기가 설치 폴더를 통째로 지우므로 남의 파일과 섞이지 않게(11/2 종합감사).
  - 예전 판(1.5.0 이하)을 «나만»(`%LOCALAPPDATA%\Programs\InKY Film Festival\Poster Studio` · HKCU)으로 깐 PC: 화면 설치는 «이미 설치되어 있습니다 · 지우고 새로 설치할까요?» → «확인»이면
    그 판의 파일 · 바로가기 · 등록을 지우고(«삭제: …» 줄, `psRemoveScope HKCU current`) 새 판을 Program Files에 깐다 · «취소»면 아무것도 바꾸지 않는다. 조용한 설치는 템플릿이 그 판의 제거기를 «/currentuser --updated»로 부른다.
    ⚠ 설치기를 돌리는 계정의 HKCU만 본다 — 표준 사용자가 다른 관리자 계정으로 승인하면 그 사람의 «나만» 판은 못 찾아 남는다(새 판만 깔린다).
  - 실행 파일은 `Poster Studio.exe`, 바탕화면 `Poster Studio`, 시작 메뉴 `InKY Film Festival` 폴더에 `Poster Studio`와 `Uninstall Poster Studio`.
  - «설정 › 앱 › 설치된 앱»(제어판 프로그램 추가/제거)에 `Poster Studio`로 나오고 거기서 지워진다. 시작 메뉴 `Uninstall Poster Studio`로도 지워진다.
  - 지우면 설치 폴더 · 바로가기 · 시작 메뉴 폴더 · 비게 된 `InKY Film Festival` 폴더 · 앱 데이터(`%APPDATA%\Poster Studio`)가 남지 않는다.
- 🟠 설치기 함정(10/27 실측):
  - `multiLanguageInstaller: false`는 언어 목록을 무시하고 영어로 고정한다. 그 줄을 두지 않는다(한국어 하나만).
  - 제거기는 `%APPDATA%\<앱 폴더 이름>`(electron-builder `APP_FILENAME` = «Poster Studio»)을 지운다. 그래서 `main.mjs`가 앱 데이터 폴더를 같은 이름으로 맞춘다. 어긋나면 제거 뒤에 남는다.
  - `installer.nsh`는 설치기 머리에 먼저 들어간다. LogicLib · 등록 키 이름을 그 파일에서 직접 불러야 하고(`!include LogicLib.nsh`, `!define /ifndef`), 경고가 곧 빌드 실패다.
    그 파일의 함수 안에서 `${isUpdated}`를 쓰면 StdUtils 플러그인을 못 찾아 빌드가 깨진다(매크로 `customUnInstall` 안은 된다).
  - 제거 단계(`customUnInstallSection`)를 더하면 «구성 요소 선택» 화면이 끼어 제거 흐름이 돈다. 빈 상위 폴더는 `un.onUninstSuccess`에서 지운다.
  - `$LOCALAPPDATA`는 `SetShellVarContext`를 따른다. «모든 사용자»에서 읽으면 `C:\ProgramData`가 나온다(10/27 «나만» 설치가 거기 깔렸다 — 11/3 «나만» 갈래와 함께 그 코드는 걷었다).
  - 리액트 `autoFocus`는 HTML 속성으로 나가지 않는다. `<dialog>.showModal()`이 첫 단추에 초점을 주므로, 열고 나서 직접 `focus()`한다.
  - `SetBrandingImage`를 쓰는 함수는 MUI 화면 정의 뒤에 컴파일돼야 한다(앞이면 «no branding image found»). 그래서 `customFinishPage` · `customUninstallPage` 매크로 안에 둔다.
  - 켜진 앱 확인은 nsProcess로 한다(닫기 5초 → 강제 종료 3초). 템플릿의 PowerShell 찾기(`getProcessInfo` · `$pid`)는 쓰지 않는다 — 진행 중 막대가 4초쯤 멈췄다.
  - 🟠 **진행 화면**(10/28 Bumm님 «막대는 한 방향 · 100%를 1초 · 상자는 처음부터 · 실제 파일 줄 · 깜빡임 0»):
    - 막대: 원래 막대(ID 1004)에 NSIS(지나간 명령 수)와 Nsis7z(풀기 0~30000)가 번갈아 써 50 → 5 → 80%로 튀고 100%에 닿지 않았다(녹화 실측).
      화면 스레드(`(un.)onGUIInit`)에서 막대를 하나 더 만들어 원래 막대 자리에 덮고(설치는 진행 화면 SHOW, 제거는 첫 단계) 이 파일(`psAt`)만 움직인다.
      ID는 맞바꾸지 않는다 — Nsis7z(`ExtractWithCallback`)도 ID 1004 막대를 움직여 뒤로 갔다(a63fa02). 범위는 한 번만 정한다(span = 30000000/(800−A), lo = −A·span/1000).
      `psAt`은 앞으로만 가고 **그 자리를 바로 그린다**(10/30 팀장 — Windows 막대는 늘어날 때 천천히 채워 «설치가 끝났습니다.»가 95% · «제거가 끝났습니다.»가 81%에서 떴다):
      한 칸 더 갔다가 되돌린다(줄어들 때는 바로 그린다). 끝은 한 칸 앞을 바로 그린 뒤 끝으로 — 100%에서 범위를 바꾸면 막대가 잠깐 사라진다(Voice Cinema). 끝에 1000‰을 1초 보인 뒤 완료 화면.
    - 상자: `ShowInstDetails show` — 처음부터 보인다(예전 nevershow + 나중 `SetDetailsView`가 중간에 상자를 띄웠다). NSIS 원래 기록은 끈다(`SetDetailsPrint none`).
      막대 위 한 줄과 상자 맨 위는 단계 문장(`psStage`), 그 아래 «설치: …» · «삭제: …» 실제 파일 줄(`psLine`, 줄마다 35ms), 바로가기 · 등록(`psNote`), 마지막 줄 «설치가 끝났습니다.» · «제거가 끝났습니다.».
      위치 줄 · 한 일은 상자에만 적는다 — 위 한 줄에도 적으면 몇 ms 만에 글이 연달아 바뀌었다(녹화).
    - 줄이 상자 칸보다 길면 경로 가운데를 «...»로 줄인다(`psFit` — 상자 글꼴로 폭을 재 `PathCompactPathW`). «나만» 위치는 줄마다 «…\Poster Stu…»에서 잘려 파일 이름이 안 보였다.
    - 🟡 상자 줄이 올라갈 때 맨 아래 줄에 앞 줄 반쪽이 한 장면(33ms) 남는 일이 설치 한 번에 0~1번 있다 — 목록 상자가 화면 조각을 먼저 밀고 새 줄을 나중에 그린다.
      이중 버퍼(`LVS_EX_DOUBLEBUFFER`)는 줄이지 못했고 그리기 멈춤(`WM_SETREDRAW`)은 5~7번으로 늘려 둘 다 넣지 않았다(10/28 녹화 · `installer-list-tear.mjs`).
  - 🟠 **묻는 창**(10/28 Bumm님): 설치 위치 화면을 떠날 때(«설치») 「이미 설치되어 있습니다 · 지우고 새로 설치할까요?」(위치 · 범위가 달라도) → 「켜져 있습니다 · 끄고 계속할까요?」.
    제거는 첫 화면 «다음»에서 켜진 앱만 묻는다. «취소»면 그 화면에 남고 아무것도 바꾸지 않는다. 안 꺼지면 «다시 시도».
    - 템플릿 위치 화면은 `allowToChangeInstallationDirectory: false`로 끄고 `customPageAfterChangeDir`에 위치 화면을 직접 넣는다(PRE/SHOW/LEAVE — 떠나는 순간 «설치»에 묻는 창을 건다).
      진행 화면 SHOW에서 «뒤로»는 설치 스레드가 그대로 돌아 못 쓴다(시제품 실측). 위치 화면은 그 «설치» 단추 · 묻는 창 자리이고 위치를 고르는 곳이다(11/3 잠갔다가 11/4 F-6으로 되살림).
    - «확인»이면 «예전 Poster Studio를 지우는 중입니다 …»와 «삭제: …» 줄 → «설치: …» 줄(막대는 한 방향). 두 범위(HKLM · 예전 «나만» HKCU) 모두 이 설치기가 폴더 이름 · 실행 파일을 확인하고 직접 지운다
      (설치기가 처음부터 관리자 권한이다 — 예전 일반 권한 설치기가 runas로 새 제거기를 부르던 `psRemoveAllElevated`는 11/3에 걷었다). 다 지우지 못하면 되돌리고 멈춘다(«다 지우지 못했습니다»).
      ⚠ 템플릿은 `/KEEP_APP_DATA`를 읽지 않는다 — 앱 데이터를 남기는 것은 `--updated`뿐이다(그 경로는 앱 데이터를 지운다, 같은 범위 덮어쓰기는 남긴다).
  - 🔴 **설치 · 제거에 PowerShell을 쓰지 않는다**(10/28 Bumm님 «관리자: Windows PowerShell 창이 뜬다»): 켜진 앱 확인은 nsProcess, 예전 판 지우기는 이 설치기가 직접.
    템플릿 검사(10/28 이전 판)는 nsExec로 PowerShell 프로세스를 만들지만 창은 0번이었다(e58b65c 창 기록). 보인 창은 확인 도구가 `Start-Process -Verb RunAs`로 띄운
    관리자 PowerShell이었다 — 이 PC는 기본 콘솔이 Windows 터미널이라 숨김 요청(SW_HIDE · -WindowStyle Hidden)도 터미널 창으로 위 모니터에 뜬다(10/28 자기검사).
    확인 도구는 `scripts/verify/run-hidden.ps1`(창 없는 실행 파일이 CREATE_NO_WINDOW로 PowerShell을 돌림, 관리자 권한)로 돌리고,
    `installer-window-watch.ps1`(0.1초 창 목록 + 창이 보이는 순간 알림)로 콘솔 창 0번을 잰다(일부러 띄운 cmd를 잡는 것 확인).
  - 🟠 **자동 검사 창은 아래 작은 모니터에만, 처음부터**(9/26 Bumm님 규칙, 10/28 팀장 «위 큰 모니터 두 대에는 한순간도»): 모니터는 `test-monitor.json`의 좌표(1601,1441)를
    품은 모니터다 — 모니터 이름(DISPLAYn)은 다시 연결하면 바뀐다. 그 모니터는 125%라 녹화는 모니터별 DPI 좌표로 찍는다(약 730×452). 뜬 뒤 옮기기(`Move-ToTestMonitor`)는 위 모니터에 잠깐 보였다.
    - 설치기 · 제거기: NSIS는 ShellExecuteEx 모니터 지정을 따르지 않았다(10/28 실측 — 첫 창이 위 모니터 쪽에 생김). 그래서 탐침이 `Start-TestWindowPlacement`(`test-monitor.ps1`)로
      Windows 이벤트(만들어짐 ~ 보임)를 받아 우리 프로세스의 #32770 창을 **보이기 전에** 그 모니터 가운데로 옮긴다(제거기가 임시 폴더에 복사해 다시 띄운 Un_A 창도). 설치기 스크립트에는
      시험용 자리를 넣지 않는다(팀장 결정). 보이는 순간 위 모니터면 숨기고 끈다 — 탐침 · 창 감시도 위 모니터에 뜬 우리 창을 바로 끈다(팀장 «잡히면 즉시 중단»).
    - 🟠 설치기는 화면을 넘길 때 바깥 창 그리기를 잠깐 멈춘다(WM_SETREDRAW — 아래 «화면 넘김»). 그동안 창은 «보이지 않음»으로 읽힌다 — 탐침(`Shown`) · 녹화는 1초 · 0.7초 안에 다시 보이면 같은 창으로 이어 본다.
    - 🟠 **녹화는 찍지 않고(-NoShots)** 돈다 — 탐침이 화면을 찍는 동작(PrintWindow)이 화면을 깜빡이게 해 빈 프레임 판정을 흐렸다(10/28). 화면마다 찍는 것은 녹화하지 않는 단계에서 따로 한다.
      덜 그려진 프레임은 `scripts/verify/recording-blank-frames.mjs <녹화.mkv>`로 센다 — 빈 화면(머리 선 아래 몸통 띠) · 머리 빈 · 단추 줄 빈 · 가운데 단추가 1~2장만 다른 모양(«닫음»)을
      시각과 프레임 번호로(녹화 장 간격이 흔들려 «번호 ÷ 30»과 다르다). ⚠ 몸통 띠를 위 17%부터 봤을 때는 머리 그림 끝이 띠에 걸려 위치 → 진행 빈 장을 0으로 셌다(10/30 고침).
      몸통이 반쯤만 그려진 장(10/28 05 프레임 44)은 못 잡는다 — 숫자와 함께 넘김 앞뒤 프레임을 눈으로 본다. «끝났습니다»가 뜬 장의 막대는 `recording-bar-end.mjs`.
    - 앱: 확인 도구가 환경 변수 `POSTER_STUDIO_TEST_WINDOW`(«x,y» = 그 모니터에서 최대화로 보임 · «hidden» = 보이지 않음)를 넘긴다(`desktop/main.mjs`, 변수가 없으면 지금과 같다 · 웹 코드에는 없다).
      설치기 «실행하기»로 켜진 앱은 탐색기를 거쳐 켜져 이 변수를 못 받는다 — 주 모니터에 뜬다.
    - 창 감시(`installer-window-watch.ps1` · `with-window-watch.ps1`)가 콘솔 창과 «검사 모니터 밖 우리 창»(Poster Studio 앱 · 설치기 · 제거기 · 시험용 electron)을 센다 — 둘 다 0이어야 한다.
      🟡 설치 파일 맨 앞의 «Please wait while Setup is loading...»(298×69, 스크립트가 돌기 전 NSIS 기본 대화상자)은 주 모니터 가운데에 뜬다 — 일반 권한 → «모든 사용자» 전환처럼 다시 뜰 때 보였다.
  - 완료 화면 «Poster Studio 실행하기»는 처음부터 체크돼 있고(템플릿 `StartApp` — «모든 사용자»에서도 `ExecShellAsUser`로 일반 권한), 풀면 켜지지 않는다.
    탐침이 켜진 앱의 TokenElevation(0)을 보고, `-NoRun`으로 체크를 풀어 10초 동안 앱이 안 켜지는지 본다(10/28 나만 · 모든 사용자).
  - 🟡 설치기만 빨리 묶는 시험 빌드(`--prepackaged`)는 지금 커밋의 앱 파일로만 — 10/28 낡은 `out/win-unpacked`(10/27 오전, «IN+PS» 아이콘)로 묶어 이 PC에 깔았다가
    바탕화면 아이콘이 예전 것으로 보였다(제품 icon.ico는 그대로였다 — 셸 아이콘 화소 대조).
    - `allowToChangeInstallationDirectory: false`면 템플릿이 `isTryToKeepShortcuts`를 참으로 읽는다 — `KeepShortcuts` 값을 잠깐 치워 두지 않으면 새 바로가기가 안 생긴다(`psStash`).
  - 🟠 **화면 안내문은 문장마다 새 줄, 줄은 칸 안에**(10/28 Bumm님): NSIS · electron-builder 한국어 기본 문구는 여러 문장이 한 덩어리로 흘러 낱말 중간에서 꺾였다(한국어는 글자 사이에서도 꺾인다).
    칸 글꼴은 굴림 9pt(-12px), 100%에서 칸 폭은 위치 안내 525 · 머리 설명 368 · 제거 시작 안내 341px다.
    고친 문구는 `installer.nsh`의 `customHeader`(언어 문구가 다 정해진 뒤)에서 같은 이름의 `LangString`으로 다시 정한다 — 같은 이름을 두 번 정하면 경고 6030이 빌드를 멈추므로
    그 몇 줄만 `!pragma warning disable 6030`으로 감싼다(나중 값이 이긴다 — 시험 스크립트로 확인). 위치 화면 안내만 MUI 설정 `MUI_DIRECTORYPAGE_TEXT_TOP`이다.
    칸보다 긴 한 문장은 문구를 그대로 두고 낱말 사이에서 나눈다. 위치 화면 머리는 «설치 위치 선택» · «Poster Studio를 설치할 폴더를 골라 주세요.», 안내는 «… 아래 폴더에 설치합니다. / 다른 폴더에 설치하려면 '찾아보기' … / 설치를 시작하려면 …»(11/4 F-6으로 11/2 문구를 되살림 — 11/3 1.6.0은 고르는 말을 뺐었다).
    문구를 바꾸면 탐침의 «화면 글» 검사(칸 넘침 · 한 줄 두 문장 · 조사 표기 · «\n» 글자 · 줄 간격)를 돌린다. 이 PC 100% 화면 기준이고, 다른 배율에서는 실측하지 않았다.
    - 🟠 **줄 간격**(10/28 오후 팀장 «윗줄과 아랫줄 글자가 거의 맞닿아 보인다»): 글 칸 하나 안의 줄은 굴림 9pt 줄 높이 그대로(글자 높이와 같다)다. 여러 줄 안내(위치 화면)는
      `psSpread`가 줄마다 칸을 나눠 글자 높이의 0.6배를 띄운다(줄 칸 ID 2101~). 탐침은 한 칸 안 붙은 줄과 이어지는 줄 간격 1.3배 미만을 잡는다(알림 창은 Windows 글꼴이라 빼고 잰다).
      (설치 · 제거 범위 화면의 줄 간격 · 단추 고를 때 다시 나누기 `psModeShow` · `psModeClick` · `psModeNote`는 11/3에 화면과 함께 걷었다.)
    - 문구: 단추는 «'…' 단추». 번역투(«~할 예정입니다 · ~하십시오 · ~하였습니다 · ~주시기 바랍니다 · ~됨 · 성공적으로»)를 쓰지 않는다(10/28 오후 팀장).
    - 🟠 띄운 줄 전체가 칸 아래를 넘으면 넘는 만큼 위에서 시작한다 — 예전 설치 범위 아래 안내 셋째 줄이 브랜드 줄에 가려졌다(10/28 저녁). 탐침 «화면 칸 아래로 넘침».
  - 🟠 **진행 상자 경로는 폴더 이름 단위로만 줄인다**(10/28 저녁 팀장 — PathCompactPathW는 «Poster St…» · «InKY Fil…»처럼 낱말 가운데를 잘랐다): 끝(앱 폴더 «Poster Studio»부터,
    없으면 마지막 두 칸)을 남기고 앞에서 가운데 폴더를 통째로 «…» 하나로(`psFitFolders`). 탐침 «경로 줄임이 폴더 이름 단위다». 위치 화면 폴더 칸은 선택 없이 맨 앞부터(EM_SETSEL 0,0).
  - 🟠 **화면 넘김 빈 화면**(10/28 저녁 Bumm님 «깜빡임 0»): 앞 화면을 지우면 Windows가 그 자리를 바로 바탕색으로 칠해, 새 화면이 다 차기 전 빈 화면이 녹화에 잡혔다.
    떠나기 전에 바깥 창 그리기를 멈추고(`psFreeze` — 위치 PRE · 완료 SHOW · 완료 LEAVE · 설치 · 제거 단계 끝(100% 1초 뒤)) 새 화면이 다 차면
    다시 켠다(`psThaw` · nsDialogs 화면은 첫 타이머). 다시 켤 때는 새 화면을 겹침 맨 위로 올리고 WS_EX_COMPOSITED로 창 전체를 한 장에 그린 뒤 **그리기를 멈춘 채로** 합성을 끈다 —
    그냥 끄면 Windows가 창을 보통 방식으로 다시 그려(바탕부터 칸마다) 바탕 · 단추만 보이는 장이 잡혔다(10/28 14d2583 05 · 09 프레임 43, 03 프레임 102).
    - 🟠 **바깥 창 칸의 겹침 순서**(`psZOrder`, 창이 뜰 때): 보통 그리기는 겹침 위 칸부터 칠해 아래 칸이 이기고, 합성은 아래 칸부터 칠해 위 칸이 이긴다. NSIS 화면 틀(modern_headerbmpr)은
      머리 바탕(1034)이 제목 · 부제 · 그림보다, 아래 줄 선(1035)이 상표 글보다 위라 합성으로 그리면 머리가 비고(978973e · 실험 C) 완료 화면 위가 흰 띠로 덮였다(a63fa02 — 새 화면은 겹침 맨 아래에 생긴다).
      그래서 보일 칸을 위에 두고(1034 · 1035를 맨 아래로, 상표 글 1028을 1256 위로, 새 화면은 맨 위로) 가려질 칸(1034 · 1035 · 1036 · 1256)은 WS_CLIPSIBLINGS — 두 방식 모두 지금 모습과 같다.
      칸 순서는 NSIS 화면 틀 파일(`nsis-3.0.4.1\Contrib\UIs\modern_headerbmpr.exe`)의 대화 상자 틀 105 순서다(맨 앞 칸이 겹침 맨 위 — 10/30 읽음).
    - 🟠 **진행 화면으로 넘어갈 때는 멈추지 않고 합성을 켜 둔다**(`psCompOn` — 위치 · 제거 첫 화면 LEAVE, 완료 화면 `psThaw`가 끈다): 진행 화면에는 SHOW 자리가 없고(제거기),
      MUI는 창 전체 화면(첫 화면 · 완료)을 열고 닫을 때 `LockWindow off`로 그리기를 다시 켠다(멈춤이 풀린다 — 그래서 `psFreeze`는 «이미 멈춤» 표시를 믿지 않고 창이 보이면 다시 멈춘다).
      진행 화면은 합성으로 그려도 상자 줄 · 막대가 그대로였다(실험 C 녹화). ⚠ 창에 합성을 내내 두지는 않는다 — 위치 화면 글 칸 커서 · 단추 움직임에 무엇이 달라지는지 재지 않았다.
    바깥 창이 아직 안 보이면(첫 화면) 멈추지 않는다 — 다시 켜기가 숨은 창을 보이게 만든다.
  - 🟠 **앱 파일 풀기는 템플릿 매크로 `extractUsing7za` 하나를 바꿔 끼운 것이다**(`desktop/build/ps-extract.nsh`, 10/28 밤 팀장 — Bumm님 «주르륵»).
    `customCheckAppRunning` 안의 `!include`가 바꾼다(그 자리가 템플릿 정의 뒤 · 쓰기 전). 설치 위치에 바로 `ExtractWithCallback`으로 풀며 빌드 때 실제 7z에서 만든 표(`ps-7z-list.mjs`)로
    다 풀린 파일만 «설치: …»를 적는다 — 파일 목록 · 크기를 손으로 적지 않는다. 7za는 electron-builder 캐시의 것(없으면 빌드가 멈춘다). electron-builder 판을 올리면 템플릿 원래 매크로부터 다시 본다.
    막대 ID를 맞바꾸지 않는다 — ExtractWithCallback도 ID 1004 막대를 제 기준으로 움직여 뒤로 갔다. 바로가기 · 셸 알림은 «바로가기를 만들고 …» 단계 문장과 930 → 945‰.
    탐침이 0.1초 표본마다 시각을 남겨 막대 선 구간 · 그때 뜬 단계 문장 · 막대가 움직이는데 줄이 1초 넘게 늘지 않는 구간을 잰다.
  - 🟠 **Bumm님께 드릴 화면별 캡처는 녹화에서 원본 크기로 뽑는다** — 찍는 도구(PrintWindow) 캡처는 비거나 안내 글 · 상자가 빠진 채 찍혔다(10/28 밤 팀장).
    «이미 설치» 묻는 창은 훅이 모니터 가운데로 옮겨 설치 창 녹화 밖에 뜬다 — 모니터 녹화에서 그 창만 잘라 쓴다(바탕화면이 들어가지 않게).
  - 🟠 **모든 사용자 설치는 electron-builder가 «나만» 설치를 먼저 지운다**(설계 — `installSection.nsh`의 `uninstallOldVersion HKEY_CURRENT_USER`, 인자 «/currentuser --updated»).
    화면 설치에서는 묻는 창 «확인» 뒤 이 설치기가 먼저 지워 그 단계는 할 일이 없고(`psStash`로 비켜 감), 조용한 설치에서는 이 단계가 예전 «나만» 판을 지운다.
    예전 «나만» 제거기를 부를 때도 «Uninstall Poster Studio» 바로가기를 남기지 않는다 — electron-builder와 같은 조건(`--keep-shortcuts` 없을 때)으로 지운다(10/28 실측 — 예전 `--updated` 조건은 남겼다).
  - 설치 끝(`customInstall`)에 예전 «나만» 판이 남긴 위치 메모(HKCU `Software\<앱 GUID>` InstallLocation)를 지운다 — 이 판은 HKLM에만 등록한다(탐침 «예전 «나만» 위치 메모가 남지 않는다»).
- 🟠 **설치기 그림은 화면 배율마다 따로 그린다**(10/27 Bumm님 «머리 로고가 가로로 늘어남 · 고화질»):
  - 한국어 Windows 100%에서 머리 칸은 175×53, 완료 · 첫 화면 옆 칸은 191×290이다(실측). 그 비율 그대로 100~300% 여덟 벌을 `desktop/build/installer-art/`에 굽는다.
  - 설치기가 뜰 때 칸 폭을 재어(`GetClientRect`) 가장 가까운 배율을 골라 넣는다(`installer.nsh`의 `psPickScale` · `psHeaderArt`). 칸과 그림 비율이 같아 늘어나지 않는다.
  - 완료 화면 그림은 웹 첫 화면의 극장 그림 · 제목(«이번 영화의 / 주인공은, 나.»)이다. 표 · «Poster Studio · CGV 인천» 줄은 넣지 않는다.
  - 설치기 머리 로고는 슬레이트다(아래 «아이콘»). 제거 첫 · 완료 화면 왼쪽 그림은 설치 완료 화면과 같은 극장 그림이다(10/28 — `uninstallerSidebar`도 `installerSidebar.bmp`, 칸 크기에 맞춰 `psSideArt`).
- **확인**(전부 실제 실행):
  - `node scripts/verify/desktop-app-probe.mjs <결과> --exe <설치한 exe>`(또는 `--dev`): 가짜 카메라로 한글 입력 → 촬영 → 8종 → PC 저장 → 인쇄 미리보기 → 4×6 PDF → «샘플 포스터 보기»(촬영 구도 예시 사진 · 로컬 합성) · 2단계 혼자 · 단체 촬영 예시 영상(목록의 주소로 재생 — 11/10) → 로고 → 종료.
  - `powershell -File scripts/verify/desktop-installer-probe.ps1 -Step install|uninstall -Mode all -Via startmenu|settings …`: 설치 창을 화면마다 찍으며 단추 누름 메시지로 넘긴다. 키보드 흉내는 없다.
    설치기가 관리자 권한으로 뜨므로 이 도구도 관리자 권한으로 돌린다(권한이 낮은 창의 단추 누름 메시지는 Windows가 막는다). 설치는 `-Mode all`만 받는다(11/3) — `-Mode user`는 예전 «나만» 판 제거 확인용.
    설치 범위 화면 없음 · 위치 화면의 기본 위치 · 폴더 칸에 쓸 수 있고 «찾아보기»가 눌림(11/4 F-6) · 판 번호(설치기 상표 글 · «설치된 앱» DisplayVersion · 실행 파일 속성 = `desktop/package.json` version)를 잰다.
    묻는 창 시험은 `-Replace`(같은 범위 예전 판) · `-Beside`(예전 «나만» 판) · `-AppOn` · `-Answers ok,cancel,…` · `-Decline`, 사람이 두 번 누른 흐름은 `-AsUser`(머리말에 설명).
    진행 화면 녹화는 `installer-screen-record.ps1` + 상자 줄 겹침 `installer-list-tear.mjs`(깜빡임 판정 `installer-flicker-scan.mjs`는 흐르는 줄도 세므로 상자 칸에는 쓰지 않는다).
  - `node scripts/verify/desktop-vs-web.mjs <결과> --exe <설치한 exe> --web-dist <웹 빌드>`: 첫 화면을 같은 엔진으로 찍어 «설치판» 표시 밖 화소 차이 0인지 본다.
    첫 화면 설명 한 줄은 `StudioCaption`(Medium · `font-display: optional`)이라 글꼴이 늦게 온 판은 Regular로 그린다(그 줄만 7,249화소 — 웹 · 설치판 같은 제품 동작).
    그래서 캐시를 지우지 않고 다시 열고(웹 쪽 작은 서버도 라이브처럼 글꼴에 30일 캐시를 준다), 크기마다 3번 찍어 «그린 글꼴이 같은 짝» 가운데서만 차이 0을 찾는다.
  - `node scripts/verify/desktop-print-shift.mjs <결과> --exe <설치한 exe>`: 창을 최대화하고 «인쇄하기»를 누른 뒤 12초를 0.15초마다 찍어(`win-capture.ps1`) 인쇄 전 3단계 화면과 화소로 견준다.
    웹 쪽 같은 결함은 `node scripts/verify/web-print-shift.mjs <dist> <결과>`(샘플 흐름 → «이 포스터로 출력하기» 전후 문서 폭 · 길이 — 10/27 웹은 걸림: 2560 → 2545).
  - 🟠 **설치판 창 크기**(10/28 오후 팀장 «창 크기에 맞게 자연스럽게 — 찌그러짐 · 잘림 · 겹침 없이, 기준은 같은 크기 웹»): 🔴 최소 창은 안쪽 1100×648이다(`desktop/main.mjs` — 안쪽 크기로 정한다 `useContentSize`, 11/4).
    11/3 Bumm님 «창을 끌어 너무 작게 만들면 많이 깨진다» → «1번: 1 · 2 · 3단계 · 인쇄 미리보기를 줄여 가며 재서 겹침 · 잘림 0인 가장 작은 크기로». 그 전 600×480(11/2 «반 화면 붙이기») 근처에서는
    2단계 주 단추(«샘플 포스터 보기» · «이전»)가 오른쪽 칸 스크롤 뒤로 숨었다 — 폭 1100 미만 · 높이 680 이하. 높이 648 미만은 3단계 아래 끝이 화면 밖이다. 반 화면 붙이기는 이제 안 된다(Bumm님 11/3 결정이 11/2 «반 화면»을 대신한다).
    현장 노트북의 최대화 안쪽(1366×768 → 1366×697 · 1920×1080 150% → 1280×649)은 최소보다 커서 최대화가 그대로 된다 — 🔴 최소를 이보다 키우지 않는다(최대화한 창이 화면보다 커진다).
    3단계 단추 줄은 좁은 칸에서 회색 두 단추를 글자 폭으로 · 그래도 넘치면 «출력하기»만 아랫줄, 낮은 창(높이 ~679)은 단추 줄을 칸 폭 전체로 펴 셋을 한 줄에 두고 8칸은 웹과 같은 «(창 높이 − 340) × 4/3»(11/13 ⑤ — 11/4의 «출력하기 늘 아랫줄 · 8칸 한 줄만큼 줄임»을 바꿈, 1100×648 한 장 73×109 → 93×139) · 높이 700~729는 웹의 최소 폭 536px 없이(`src/desktop.css`).
    확인: 숨긴 창 크기 · 배율 강제 150~300%(`desktop-window-sweep.mjs --force-scale`), 끌어 줄이기 녹화(`desktop-resize-record.mjs`) — 최소부터 3840×2160까지 겹침 · 잘림 · 넘침 · «보이는 칸 밖 단추» 0(11/4).
    - `node scripts/verify/desktop-window-sweep.mjs <결과> (--exe <설치한 exe> | --dev) --web-dist <웹 dist> [--quick]`: 숨긴 설치판 창의 크기를 Windows로 실제로 바꿔(`win-ctl.ps1`) 1 · 2 · 3단계 ·
      인쇄 미리보기를 568개 크기에서 잰다(같은 크기 웹과 자리 비교 — 설치판 전용 차이는 뺀다 · 최소보다 작은 52개는 «최소 창보다 작음»으로 뺀다). «보이는 칸 밖 단추»(화면 · 안쪽 스크롤 칸 밖으로 나간 단추, 11/4)도 잰다. 125% 모니터 자리로 옮겨 배율도 본다. 창은 보이지 않는다(위 모니터에 안 뜬다). 약 37분(`--quick` 5분).
    - `node scripts/verify/desktop-real-window.mjs <결과> (--exe … | --dev) [--w-step 20] [--h-step 8]`: 강제 크기 없이 Windows로 창 크기를 바꿔 1 · 2 · 3단계 · 인쇄 미리보기의 문서 크기 · 스크롤 · 잘림 · 안쪽 스크롤 칸을 잰다(아래 모니터, 11/7). `--break-cut`은 일부러 깨뜨린 시험이다. 125%에서 화소 하나하나로 재려면 `--h-step 0.8` 또는 `--w-step 0.8`. CSS 경계 사이 소수 높이(125%의 699.2 등)는 늘 더한다 — `max-height: 699px`와 `min-height: 700px` 사이 틈에 실제로 빠졌다(2.8.9 3단계).
    - `node scripts/verify/desktop-resize-record.mjs <결과> (--exe … | --dev)`: 아래 모니터에서 끌어 줄이기 · 늘리기(크기 바꾸기 시작 · 끝 알림 + 16ms 걸음 — 마우스는 쓰지 않는다) ·
      느린 걸음 · 최대화 ↔ 원래 크기를 녹화하며 그려지는 프레임마다 넘침 · 겹침을 잰다. 화면이 보이는 시험이라 화면 차례에만 돌린다.
    - 둘 다 `with-window-watch.ps1`로 감싸 콘솔 · 검사 모니터 밖 창 0을 함께 본다.
  - `node scripts/verify/desktop-layout-sweep.mjs <desktop/web> <dist> <결과> [--prev …]`: 2단계 오른쪽 칸을 528개 창 크기에서 구간별로 잰다 — 좁은 창(폭 1100 미만)은 웹과 자리 같음,
    바꾸지 않은 높이 구간은 직전 설치판(`--prev`)과 자리 같음, 낮은 창 · 높은 창은 세로형 티켓 모양 · 겹침 · 화면 밖 · 가로 넘침 · 티켓 글자 잘림 없음(포스터는 보이는 크기로 잰다).
  - 설치기 탐침 `-Replace`: 같은 범위에 예전 판이 깔린 PC에서 덮어쓰기를 잰다. 설치 중에는 0.5초마다 진행 화면을 찍고(`-진행-NN.png`), 진행 글(위 한 줄 · «자세히» 목록)은 0.1초마다 읽는다 — 0.5초 안에 끝나는 마지막 단계 줄을 놓치지 않게(10/27 «모든 사용자» 제거 실측).
    🟡 탐침의 창 캡처(PrintWindow)는 가끔 머리글 · 목록 없는 빈 회색 화면을 준다 — **찍는 동작이 만든 것이다**(10/27 화면 녹화로 가림).
    탐침이 찍으며 설치하면 실제 화면에도 33ms 빈 화면이 10번 생겼고, `-NoShots`(찍지 않음)로 설치하면 진행 중 0번이었다. 남은 한 번은 «범위 → 위치»로 화면이 넘어가는 순간의 한 장이다.
    녹화는 `installer-screen-record.ps1`(창을 맨 위로 · 초점 안 뺏음, 관리자 권한, 창이 닫히면 바로 멈춤 — 그 자리의 다른 창이 찍히지 않게, 제거 창은 `-Title '"Poster Studio 제거"'`) + `installer-blank-scan.mjs`
    (`video` 빈 화면 판정 · `changes` 진행 문구가 바뀌는 장면을 원본 해상도로 뽑기). 판정은 창의 글을 읽어서 하므로 영향이 없고,
    설명서 · 보고에 쓰는 설치 화면 그림은 눈으로 보고 다 그려진 것을 고른다.
- 🟠 **인쇄 미리보기 · 인쇄 때 화면 밀림**(10/27 Bumm님 지시, `src/desktop.css`):
  - «인쇄하기»를 누르면 화면이 왼쪽으로 밀리던 원인: 인쇄용 그림(`#printArea`, 1200×1800)이 화면에도 그려져 세로 스크롤바가 생겼다. `@media screen`에서 숨긴다.
    고치기 전에는 누른 뒤 모든 장면이 47만 화소 넘게 달랐고, 고친 뒤 0이다. ⚠ 웹에도 같은 결함이 있다(2560에서 문서 폭 2560 → 2545) — 웹에 넣을지는 Bumm님 결정이다.
  - «닫기»가 두꺼워 보이던 원인: 대화 상자 공통 `dialog .primary-button { margin-top: 20px }`가 «인쇄하기»를 내려 «닫기»가 72px로 늘었다. 두 단추를 52px · 같은 줄로 둔다.
  - 마우스로 열면 «인쇄하기» 초점 테두리를 숨기고(`data-pointer`), 키보드를 쓰면 다시 보인다.
- 큰 창(1100×821 이상)의 2단계 오른쪽 칸은 «오늘 촬영할 영화» 제목 · 포스터 · 표를 위아래로 고르게 편다. 1366×768에서는 넘치므로 그 크기 아래는 예전 배치 그대로다.
- 🟠 **2단계 «오늘 촬영할 영화» 창 높이 구간**(10/27 Bumm님 · 10/31 웹에도) — 폭 1100 이상에서. 규칙은 `src/studio.css` 끝 한 곳이다(10/31 `desktop.css`의 `body[data-desktop]` 범위를 걷어 옮김 —
  설치판과 웹이 같은 창 크기에서 같은 화면, `step2-geometry.mjs --build 설치판=<desktop/web> --build 웹=<dist>`가 542개 크기에서 자리 0.5px 안 같음을 본다):
  - 높이 680~869(1366×768 화면의 최대화 앱 1366×697 · 1536×864 → 1536×793 등): 포스터 왼쪽 · 세로형 티켓 오른쪽. 아낀 높이로 «나답게 …» 제목 · 안내에 여유를 준다.
  - 높이 1760 이상(3840×2160 → 3840×2089 등): 포스터 위 · 세로형 티켓 아래(둘 다 2:3).
  - 그 밖(680 미만 · 870~1759, 2560×1369 승인안 포함)은 직전 모습 그대로다. 869/870은 두 배치의 포스터가 같아지는 높이(864) 바로 위, 680 미만은 티켓이 좁아져 제목이 잘린다.
  - 세로형 티켓은 태블릿 세로 배치(studio.css)의 규칙을 그대로 옮긴 것이다 — 한쪽만 고치지 않는다(`test/step2-film-layout.test.ts`가 16개 규칙이 같은지 본다).
  - 🟠 **1536 폭(1920 화면 125% — 1536×864 · 최대화 1536×793)과 폭 1440(1440×900 화면의 최대화 1440×829)만** «나답게 …» 제목 글자 윗선을 카메라 사진 윗선(142.5)에 맞춘다
    (10/31 Bumm님, 제목 `margin-top` 14 → 35px — 폭 1500~1599 또는 폭이 정확히 1440 · 높이 780~869).
    🔴 **Bumm님 확정 10/31: 1366 · 1600의 20px 어긋남은 그대로** — 1366×768 · 1600×829와 그 밖의 크기는 지금 상태로 확정이다. 감사 · 점검에서 결함으로 다시 올리지 않는다. 바꾸면 `step2-geometry.mjs <결과> --build 전=<직전 빌드> --build 후=<새 빌드> --sizes sweep --changed <바꾼 크기> --align <바꾼 크기>`로
    바꾼 크기만 달라졌는지(나머지 0.5px 안 같음) · 제목 윗선 1px 안 · 겹침 · 화면 밖 · 글자 잘림 · 포스터 크기를 본다(제목 윗선은 화면을 찍어 첫 어두운 줄로 잰다).
  - 확인: `desktop-layout-sweep.mjs <desktop/web> <dist> <결과> --prev <직전 설치판 화면 빌드>` — 528개 크기, 바꾸지 않은 구간은 직전 판과 자리가 같은지까지 본다.
- 🟠 **아이콘 = Poster Studio 슬레이트**(10/27 Bumm님 «포스터 스튜디오 원래 아이콘 있잖아 ? 그 슬레이트 하자» — 그 전의 InKY 로고 + «PS»를 바꿨다).
  - 원본은 웹이 쓰는 `public/studio/clapperboard-apple.png`(160×160)다. 다시 그리거나 색을 바꾸지 않는다. InKY 로고 · «PS» 이름표는 넣지 않는다.
  - `desktop/build/make-assets.mjs`가 크기(16 · 20 · 24 · 32 · 40 · 48 · 64 · 128 · 256)마다 원본에서 따로 Lanczos3로 다시 뜬다(알파를 곱한 값으로).
    256만 원본보다 커서 1.6배 확대다(가장자리가 조금 부드럽다). 앱 · 바로가기 · 작업 표시줄 · 창 · 설치 파일 · 설치기 · 제거기가 같은 `icon.ico`다.
  - 웹 파비콘(InKY 노란 카메라)은 그대로다 — 설치판만 슬레이트다.
- **첫 화면 «↓ 다운로드»**(`src/studio/DownloadLink.tsx`): 1단계에만 있고, 설치판에서는 숨긴다. 메뉴는 «Poster Studio 설치» 하나다(Voice Cinema는 설치판을 만들지 않는다 — 10/27 정정).
  - 방침 링크 바로 왼쪽에 같은 글자 · 색으로 둔다. 방침 링크는 1화소도 옮기지 않는다.
  - 평범한 링크라 누르기 전 설치 파일 요청은 0건이다. prefetch · preload · 서비스워커를 쓰지 않는다.
  - `scripts/verify/download-button-probe.mjs`가 전/후 화소(단추 밖 0)와 네트워크 기록을 잰다.
  - 🔴 **설치 파일을 Hosting(`public/` · `dist/`)에 넣지 않는다.** 다음 CI 배포가 지우고, 100MB가 넘어 저장소에도 못 넣는다.
  - 올릴 자리(제안 · 별도 승인)는 intent «올릴 자리»에 있다. 주소는 `src/downloads.ts` 한 줄이다.

## 설치판 사진 자르기 — 사람 둘레 세로 2:3 (2026-11-08 Bumm님 ⭐ «고침», 팀장 전달 — `_docs/intents/2026-11-08-desktop-photo-crop`)
- 설치판(AI 없음)은 가로 카메라 사진을 8종에 그대로 넣어 위아래가 흐린 «배경 연장»으로 찼다. 이제 넣기 전에 기기 안에서 얼굴을 찾아(pico — `src/vendor/pico.ts` · 학습 파일 `facefinder.bin`, MIT · `LICENSE-pico.txt`)
  사람 둘레를 자른다(`src/desktopCrop.ts`). 혼자는 늘 세로 2:3(가장 뚜렷한 얼굴 가운데 · 머리 위 6% · 아래는 사진 끝까지), 단체는 찾은 얼굴 모두 + 양옆 어깨 몫(얼굴 크기 1.2배) —
  그 폭이 2:3보다 넓으면 그 폭 그대로(얼굴을 지키는 네 종은 그 얼굴 범위가 안전 영역에 막 들어오게 줄이고, 아치 · 필름스트립 · 폴라로이드 · 타이포그래피는 덮어 채워 양끝이 잘린다 — 아래 «사진 칸 배치는 «섞기»다»). 못 찾으면 혼자는 가운데 2:3, 단체는 자르지 않는다. 무엇이든 실패하면 원래 사진.
- 🔴 **`PosterStudio.tsx`의 두 자리는 `import.meta.env.MODE === "desktop" ? await (await import("./desktopCrop.js")).cropForPoster(…) : …`를 그 자리에 그대로 쓴다.**
  `DESKTOP` 상수(다른 모듈)나 도우미 함수를 거치면 Rollup이 첫 단계에서 동적 불러오기를 남겨 **웹 `dist`에 `desktopCrop-*.js` · `facefinder-*.bin` 조각이 생기고 이름 압축이 바뀌어 웹 번들 바이트가 달라진다**(11/8 실측).
  `test/desktop-crop.test.ts`가 모양을 고정한다. 바꾸면 웹 빌드 전 · 후 `dist` 전 파일 SHA-256을 대조한다(11/8: 621개 같음).
- 잘린 그림은 PNG data: 주소다(놓을 개체 주소가 없어 하루 내내 써도 쌓이지 않는다). 사진은 기기 밖으로 나가지 않고, 학습 파일은 `app://` 안에서 받는다(`connect-src 'self'`).
- 이 자르기는 넣는 그림과 단체 얼굴 범위(`subject` — 틀이 얼굴을 지키는 데 씀)만 넘긴다. 웹(AI · 샘플)은 자르지 않는다. 틀의 배치는 아래 «사진 칸 배치는 «섞기»다».
- 확인: 개발 서버를 띄우고 `node scripts/verify/desktop-crop-probe.mjs <개발 서버> <결과> 이름=사진=solo|group …` — 전 · 후 8종(1200×1800)과 «얼굴과 자른 자리» 그림 · 흐린 띠 측정(`측정.json`).
  자른 자리가 사진 밖 · 포스터가 8장 아님 · 흐린 띠가 전보다 넓음이면 종료코드 1. 실제 설치판은 `desktop-app-probe.mjs --dev`(45건 — 11/10부터 혼자 · 단체 촬영 예시 영상이 목록의 주소로 재생되는지, 11/11부터 스플래시 막대가 도는지까지 — `--motion reduce|no-preference`로 두 조건을 잰다).
