---
paths:
  - "src/poster.ts"
  - "src/layout.ts"
  - "src/fullFontCore.json"
  - "src/PosterStudio.tsx"
  - "public/fonts/**"
  - "scripts/fonts/**"
  - "src/studio/genre/**"
  - "scripts/verify/net-perf*"
  - "scripts/verify/serve-dist.mjs"
  - "scripts/verify/release-baseline.mjs"
  - "scripts/verify/sample-wait-probe.mjs"
---
# 느린 와이파이 최적화 · 포스터 글꼴 조각

포스터 글꼴 조각 · 미리 받기 · 장르 그림 · 망 측정을 고칠 때 읽는다. 원래 `app.md`에 있던 문장 그대로다(2026-11-29 문서 덜어내기).

## 느린 와이파이 최적화 — 포스터 글꼴 조각 · 미리 받기 · 장르 그림 (2026-10-26 Bumm님 1~5번 승인, 가지 `perf-port-20261026`)
- **미리 받기**: 생성 단추를 누르면 조판 글꼴 · 로고를 받기 시작한다(`PosterStudio.tsx` → `poster.ts` `preparePosterAssets`). 안전 차단으로 막힌 요청에서는 부르지 않는다.
  🟠 7ab4be0까지는 느린 망(1.6Mbps) 첫 방문에서 이 받기가 대기 화면 처음 두 장면의 영상과 망을 나눠 써 그 두 장면이 정지 그림으로 보였다.
  Bumm님(10/26): 영상이 멈추는 것을 대가로 보지 않는다 → 가지 `wait-video-20261026`에서 **받기 차례**로 바꿨다(아래 «대기 영상» 절).
- 🔴 **포스터 글꼴 PretendardFull = 핵심 조각(상용 2350자 + `src/fullFontCore.json` 범위, 굵기당 약 200KB) + 드문 글자 16구간 조각(PretendardFullRare)**.
  조각을 못 받은 굵기는 원본 통글꼴(`public/fonts/Pretendard-*.woff2`)을 같은 이름으로 더해 받는다(`src/layout.ts` `ensureFullFallback`, 0.5 · 1초 간격 세 번, 실패를 기억하지 않아
  조판 때 다시 받는다) — **원본 6굵기를 지우지 않는다**(시험이 막는다). 로고도 못 받으면 조판 때 다시 받는다.
  `fullFontCore.json`을 고치면 `python scripts/fonts/slice-full.py`(fontTools 필요)를 다시 돌린다 — CSS 머리말의 범위 지문을 시험이 대조한다.
  조각을 다시 만들면 화소 대조를 돌린다: `npx vite build --mode check-real` 빌드에서 `node scripts/verify/release-baseline.mjs [--rare] [--block <무늬>] --expect <기준 지문>`
  (기준 지문 = `scripts/verify/snapshots/release-20261026-windows.json`(5×8) · `--rare`면 `release-20261026-rare-windows.json`(4×8) — 라이브 `81a07b4`와 같은 출력, 저장소 루트 기준 절대 경로로 준다)
  (10/26: master ↔ 후보 기본 40 · 드문 32 같음, 드문 조각 · 핵심 조각 · 조각 전부를 막아도 같음, master에서 통글꼴을 막으면 32/32 다름).
- 🔴 **조판 준비는 30초 시한**(`src/poster.ts` `ASSET_LIMIT_MS`, 2026-11-03 Bumm님 휴대폰 «포스터 고르는 화면으로 안 넘어가고 무한 로딩»).
  글꼴 받기(`document.fonts.load` · `fonts.ready`)에는 끝나는 시한이 없어 요청 하나가 멈추면 로딩이 끝나지 않았다. 넘기면 실패로 끝낸다 — 진짜 생성은 «다시 만들기»,
  샘플은 «다시 눌러 주세요» 알림이다. 대체 글꼴로 그린 포스터는 내보내지 않는다. 화면용 그림은 `toBlob` 개체 주소(장마다 쉬어 감)이고, 바뀐 포스터는 `releasePosters`로 놓는다.
  샘플 흐름은 로딩 영상 두 편에서 멈춘다(`GenerationWait`의 `sceneLimit` = `SAMPLE_WAIT_SCENES`). 확인: `node scripts/verify/sample-wait-probe.mjs <주소>`(휴대폰 흉내 —
  글꼴 그대로 · 25초 늦춤 · 멈춤에서 장면 2개 이하 · 열림 · 시한 뒤 알림, 11/3 master는 장면 4개 · 12개 · 끝나지 않음으로 걸렸다).
- **장르 그림**은 `src/studio/genre/`(가져오기 → 해시 이름 · 1년 immutable). 판타지 · 뮤지컬은 무손실 WebP(화소 · 색 프로필 같음). **`public/studio`의 옛 파일 8장을 지우지 않는다**(이미 나간 옛 주소 200).
- **느린 망 측정**: `node scripts/verify/serve-dist.mjs <저장소> <포트> --h2 <인증서 폴더> --replay <응답 JSON>`(라이브처럼 HTTP/2, 실제 응답 그림 재생 — 응답 파일은 저장소 밖)
  → `node scripts/verify/net-perf.mjs https://127.0.0.1:<포트>/ <폴더-번호> --net slow4g|wifi --device pc|phone --real 30 --replay --repeat --cert <인증서 폴더>/cert.pem`
  → `node scripts/verify/net-perf-summary.mjs <상위 폴더> --videos slow4g`(p50 · p95 · 대기 영상 정상 재생 · 멈춤 · 영상별 표). `--prewarm`은 행사 전에 노트북 캐시를 채운 상태.
  🔴 **`--cert`를 빼지 않는다**: 없으면 크롬이 자체 서명 인증서를 «오류 무시»로 열어 **디스크 캐시를 쓰지 않는다** — 재방문 · 미리 받은 영상을
  매번 망에서 다시 받아 라이브(정식 인증서)와 다르다(10/26 탐침으로 확인). 10/26 오전까지의 측정은 이것 없이 잰 것이다.
  🟠 측정 서버 포트가 윈도에서 막혀 있으면(EACCES — 10/26 5680에서 실제로 막힘) 서버가 안 떠도 측정이 빈 결과로 15분씩 기다린다 — 서버 응답 200을 먼저 확인한다.
  라이브 생성 · 유료 호출 0건. HTTP/1.1로 재면 주소당 연결 6개 때문에 영상이 줄을 서 라이브에 없는 정체가 생긴다 — `--h2`로 잰다.
