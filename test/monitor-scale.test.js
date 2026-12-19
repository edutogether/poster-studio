/* 창 크기 훑기 ④가 쓰는 «125% 모니터 고르기»(scripts/verify/monitor-scale.mjs) — 이 PC는 세 모니터가 모두 100%라 125%를 직접 잴 수 없어 값(dpi 120)을 넣어 확인한다.
   배율을 모르는 프로세스에서 읽으면 늘 96이 나와 125%가 있어도 «못 잼»이 됐다 — 읽는 PowerShell이 먼저 모니터별 DPI 방식(-4)을 켜는지도 고정한다. */
import fs from 'node:fs';
import { expect, test } from 'vitest';
import { find125 } from '../scripts/verify/monitor-scale.mjs';

const mon = (x, dpi) => ({ x, y: 0, w: 2560, h: 1440, dpi });

test('125%(dpi 120) 모니터가 있으면 그것을 고른다 — 다른 모니터가 100%여도', () => {
  expect(find125([mon(0, 96), mon(2560, 120), mon(5120, 96)])).toEqual(mon(2560, 120));
});
test('125% 모니터가 없으면 null(«못 잼») — 100% · 150%뿐인 PC', () => {
  expect(find125([mon(0, 96), mon(2560, 96)])).toBeNull();
  expect(find125([mon(0, 144)])).toBeNull();
  expect(find125([])).toBeNull();
});
test('읽는 PowerShell이 배율을 읽기 전에 모니터별 DPI 방식(-4)을 켠다', () => {
  const src = fs.readFileSync(new URL('../scripts/verify/monitor-scale.mjs', import.meta.url), 'utf8');
  expect(src.indexOf('SetThreadDpiAwarenessContext([IntPtr](-4))')).toBeGreaterThan(-1);
  expect(src.indexOf('SetThreadDpiAwarenessContext([IntPtr](-4))')).toBeLessThan(src.indexOf('GetDpiForMonitor([Mn]::MonitorFromPoint'));
});
