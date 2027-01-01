# desktop — Windows 설치판

- `package.json`의 `overrides.glob` `^15.0.14`: `@electron/asar`(4.3.4)가 고친 판이 없는 glob 14를 요구해 보안 경고(GHSA-w4g8-mp59-hhc3 · GHSA-ph72-6qx5-m2gq)를 없애려고 강제했다(2027-01-01). `@electron/asar`가 고친 glob(15.0.14 이상)을 쓰면 이 줄을 뺀다.
