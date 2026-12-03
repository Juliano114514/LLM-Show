Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class LlmShowAwake {
  [DllImport("kernel32.dll", SetLastError=true)]
  public static extern uint SetThreadExecutionState(uint flags);
}
"@
$taskAwakeMarker = 'D:\LLM-show\LLM-chan-asset\.keep-awake'
[IO.File]::WriteAllText($taskAwakeMarker, 'Remove this file to release the task wake request.')
try {
  while (Test-Path -LiteralPath $taskAwakeMarker) {
    [void][LlmShowAwake]::SetThreadExecutionState([uint32]2147483651)
    Start-Sleep -Seconds 30
  }
} finally {
  [void][LlmShowAwake]::SetThreadExecutionState([uint32]2147483648)
}

