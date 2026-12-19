/* 이 PC 모니터의 위치 · 배율 읽기와 «125% 모니터 고르기»(창 크기 훑기 desktop-window-sweep.mjs ④가 쓴다, 12/19 팀장 전달).
   🔴 배율을 모르는 프로세스(DPI aware 0)에서 읽으면 Windows가 늘 96을 돌려준다 — 125% 모니터가 있어도 «못 잼»으로 넘어갔다.
   그래서 PowerShell이 먼저 SetThreadDpiAwarenessContext(-4, 모니터별 V2)를 부르고 읽는다(test-monitor.ps1의 Move와 같은 방식). 모니터 배율은 바꾸지 않는다.
   find125는 읽은 값만 받는 순수 함수라 값(dpi 120)을 넣어 시험한다(test/monitor-scale.test.js). */
import { spawnSync } from 'node:child_process';

const PS = `Add-Type -AssemblyName System.Windows.Forms
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public class Mn {
  [DllImport("shcore.dll")] public static extern int GetDpiForMonitor(IntPtr h, int t, out uint x, out uint y);
  [DllImport("user32.dll")] public static extern IntPtr MonitorFromPoint(System.Drawing.Point p, int f);
  [DllImport("user32.dll")] public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c);
}
'@
[void][Mn]::SetThreadDpiAwarenessContext([IntPtr](-4))
$out = foreach ($s in [System.Windows.Forms.Screen]::AllScreens) {
  $x = [uint32]0; $y = [uint32]0
  [void][Mn]::GetDpiForMonitor([Mn]::MonitorFromPoint($s.Bounds.Location, 2), 0, [ref]$x, [ref]$y)
  @{ x = $s.Bounds.X; y = $s.Bounds.Y; w = $s.Bounds.Width; h = $s.Bounds.Height; dpi = [int]$x }
}
ConvertTo-Json -Compress -InputObject @($out)`;

// [{x, y, w, h, dpi}] — dpi는 96이 100%, 120이 125%. 읽지 못하면 빈 목록(«못 잼»으로 이어진다)
export function readMonitors() {
  const r = spawnSync('powershell', ['-NoProfile', '-Command', PS], { encoding: 'utf8', windowsHide: true });
  try { return JSON.parse(r.stdout.trim() || '[]'); } catch { return []; }
}
// 125%(dpi 120) 모니터 하나 — 없으면 null
export const find125 = (monitors) => monitors.find((m) => m.dpi === 120) ?? null;
