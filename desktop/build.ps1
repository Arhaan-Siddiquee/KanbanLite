$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -Force -ItemType Directory bin/ui | Out-Null
Copy-Item ../client/public/KanbanLite.html bin/ui/index.html
$png = [IO.File]::ReadAllBytes("$PSScriptRoot/../client/public/icon192.png")
$header = [byte[]](0,0,1,0,1,0,192,192,0,0,1,0,32,0)
[IO.File]::WriteAllBytes("$PSScriptRoot/app.ico", [byte[]]($header + [BitConverter]::GetBytes([int]$png.Length) + [BitConverter]::GetBytes([int]22) + $png))
nuget install Microsoft.Web.WebView2 -Version 1.0.2903.40 -OutputDirectory packages -ExcludeVersion -NonInteractive -Source https://api.nuget.org/v3/index.json
if ($LASTEXITCODE) { throw "NuGet failed" }
$pkg = 'packages/Microsoft.Web.WebView2'
Copy-Item "$pkg/lib/net462/Microsoft.Web.WebView2.Core.dll","$pkg/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$pkg/runtimes/win-x64/native/WebView2Loader.dll" bin
Copy-Item "$pkg/LICENSE.txt" bin -ErrorAction SilentlyContinue
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /win32icon:app.ico /win32manifest:app.manifest /out:bin/KanbanLite.exe /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:bin/Microsoft.Web.WebView2.Core.dll /reference:bin/Microsoft.Web.WebView2.WinForms.dll KanbanLite.cs
if ($LASTEXITCODE) { throw "Compilation failed" }
& "${env:ProgramFiles(x86)}/Inno Setup 6/ISCC.exe" setup.iss
if ($LASTEXITCODE) { throw "Installer failed" }
