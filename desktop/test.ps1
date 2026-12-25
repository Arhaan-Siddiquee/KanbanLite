$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Invoke-CheckedProcess($file, $arguments) {
  $process = Start-Process -FilePath $file -ArgumentList $arguments -WorkingDirectory $PSScriptRoot -PassThru
  if (!$process.WaitForExit(60000)) { $process.Kill(); throw "Timeout in $file" }
  if ($process.ExitCode -ne 0) {
    if (Test-Path desktop-error.txt) { Get-Content desktop-error.txt }
    throw "$file exited with $($process.ExitCode)"
  }
}
Invoke-CheckedProcess 'dist/KanbanLite-Setup-x64.exe' '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART'
$app = "$env:LOCALAPPDATA/Programs/KanbanLite/KanbanLite.exe"
Invoke-CheckedProcess $app '--test-write'
Invoke-CheckedProcess $app '--test-read'
Invoke-CheckedProcess "$env:LOCALAPPDATA/Programs/KanbanLite/unins000.exe" '/VERYSILENT /NORESTART'
if (Test-Path $app) { throw "Uninstall failed" }
