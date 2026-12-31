param([string]$Sdk=$env:WEBVIEW2_SDK)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if (!$Sdk) { $Sdk=(Join-Path (Get-Location) '.tools/webview2') }
if (!(Test-Path "$Sdk/lib/net462/Microsoft.Web.WebView2.Core.dll")) {
    New-Item -ItemType Directory -Force -Path $Sdk | Out-Null
    $version='1.0.4402.50'
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile "$Sdk/sdk.zip"
    Expand-Archive -LiteralPath "$Sdk/sdk.zip" -DestinationPath $Sdk -Force
}
$target='dist/Windows'
New-Item -Type Directory -Path "$target/app" -Force | Out-Null
Copy-Item -Path 'dist/native/*' -Destination "$target/app"
Copy-Item -LiteralPath "$Sdk/runtimes/win-x64/native/WebView2Loader.dll","$Sdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$Sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll" -Destination $target
Copy-Item -LiteralPath "$Sdk/LICENSE.txt" -Destination "$target/WebView2-LICENSE.txt"
$csc="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe"
& $csc /nologo /codepage:65001 /optimize+ /platform:x64 /target:winexe /win32icon:assets\CubeFlow.ico /win32manifest:platform\windows\app.manifest /out:dist\Windows\CubeFlow.exe /reference:dist\Windows\Microsoft.Web.WebView2.Core.dll /reference:dist\Windows\Microsoft.Web.WebView2.WinForms.dll platform\windows\CubeFlow.cs
if ($LASTEXITCODE) { throw 'Compilation failed' }
Compress-Archive -Path "$target/*" -DestinationPath dist/CubeFlow-Windows-x64.zip -Force

& $csc /nologo /codepage:65001 /optimize+ /platform:x64 /target:winexe /win32icon:assets\CubeFlow.ico /win32manifest:platform\windows\app.manifest /out:dist\CubeFlow.exe /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll /resource:dist\CubeFlow-Windows-x64.zip,CubeFlow.zip platform\windows\Portable.cs
if ($LASTEXITCODE) { throw 'Portable build failed' }
