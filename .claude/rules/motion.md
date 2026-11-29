---
paths:
  - "src/**"
  - "public/*.js"
  - "index.html"
  - "privacy.html"
  - "scripts/verify/**"
  - "test/reduced-motion.test.ts"
---
# 움직임 줄이기 신호

화면 코드 · 진입 HTML · 화면 확인 도구를 고칠 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## «움직임 줄이기» 신호를 읽지 않는다 (2026-11-11 Bumm님 «가. 늘 돌게 하기» → 같은 날 «여덟 앱 모두 같은 규칙: 움직임 줄이기 신호로 멈추는 것은 하나도 남기지 않는다», 팀장 전달)
- 🔴 **스플래시 막대 · 로고, 촬영 예시 영상(개인 · 단체 — 재생과 1단계 미리 받기), 로딩 화면(대기 영상 · 장면 넘김 · 점)은 «움직임 줄이기»(`prefers-reduced-motion: reduce`) 신호로 멈추지 않는다.**
  예시 영상은 장식이 아니라 «이렇게 서세요» 안내이고, 행사 노트북에도 모르게 이 신호가 켜져 있을 수 있다. Bumm님이 원격으로 이 PC의 크롬을 열자 Windows 애니메이션이 켜져 있는데도(콘솔 세션 SPI 1)
  크로미움이 reduce로 보고해 세 화면이 멈춰 있었다. 자동 재생 거부 · 오류 · 4초 정체 때 정지 그림으로 가는 처리는 그대로다.
- 🔴 **장식도 그 신호로 끄지 않는다 — 화면 코드(`src` 전체 · `public` · 진입 HTML) 어디서도 `prefers-reduced-motion`을 읽지 않는다**(CSS `@media` · JS `matchMedia` 모두).
  처음(«가»)에는 바뀜(transition) · 부드러운 스크롤 · 첫 화면 «아래로» 화살표 · 촬영 중 빨간 점 깜빡임 · 휴대폰 3단계 넘김 안내 · 장르 카드 · 단추 올림 효과를 남겼는데,
  여덟 앱을 같은 규칙으로 맞추며 모두 지웠다(`19299f6`). 다시 넣지 않는다 — `test/reduced-motion.test.ts`가 주석을 뺀 코드에서 그 신호 이름이 한 번이라도 나오면 걸린다.
- 🟠 **확인 도구는 «줄이지 않음»을 흉내 내 재지 않는다 — reduce와 no-preference 두 조건으로 잰다.** 11/10에 `camera-example-probe.mjs`가 원격 크롬의 reduce 때문에 «재생되지 않았다»로 걸리자
  «줄이지 않음» 흉내만 넣어 통과시켰고(8d52896), 실제 사용자 화면이 멈춘 것을 놓쳤다 — **흉내로 PC 설정을 지우고 재면 실제 사용자 화면을 놓친다.**
  `reduced-motion-probe.mjs <주소> <폴더> --playwright <playwright-core 부모 폴더>`(스플래시 · 개인 · 단체 · 로딩 · 단추 바뀜, 휴대폰은 «아래로» 화살표 · 3단계 넘김 안내까지, 기본 두 조건 ·
  `--force`는 크롬을 `--force-prefers-reduced-motion`으로 띄워 브라우저 설정 자체가 reduce인 상태), `camera-example-probe.mjs` · `waiting-videos-live.mjs` · `splash.mjs`도 두 조건이다.
  CI에서는 `test/reduced-motion.test.ts`가 소스를 본다(일부러 옛 코드로 되돌려 걸리는 것 확인 — 11/11 판 7개 파일이 걸렸다).
