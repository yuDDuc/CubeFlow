param([string]$Sdk=$env:ANDROID_HOME,[string]$Jdk=$env:JAVA_HOME)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$jdkPath=(Resolve-Path -LiteralPath $Jdk).Path
$tools=(Resolve-Path -LiteralPath (Join-Path $Sdk 'build-tools/36.0.0')).Path
$android=(Resolve-Path -LiteralPath (Join-Path $Sdk 'platforms/android-36/android.jar')).Path
$stage='.build/android'
$apk='dist/CubeFlow-Android.apk'
New-Item -Type Directory -Force -Path '.local',"$stage/classes","$stage/res/drawable-nodpi","$stage/dex" | Out-Null
function Invoke-Checked([string]$Tool) {
    & $Tool @args
    if ($LASTEXITCODE) { throw "Failed $Tool ($LASTEXITCODE)" }
}
Copy-Item -LiteralPath assets/icon-192.png -Destination "$stage/res/drawable-nodpi/icon.png"
Invoke-Checked "$tools/aapt2.exe" compile --dir "$stage/res" -o "$stage/res.zip"
Invoke-Checked "$tools/aapt2.exe" link -I $android --manifest platform/android/AndroidManifest.xml -A dist/native -o "$stage/base.apk" "$stage/res.zip"
Invoke-Checked "$jdkPath/bin/javac.exe" -encoding UTF-8 --release 8 -classpath $android -d "$stage/classes" platform/android/MainActivity.java
Invoke-Checked "$jdkPath/bin/jar.exe" cf "$stage/classes.jar" -C "$stage/classes" .
Invoke-Checked "$jdkPath/bin/java.exe" -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $android --output "$stage/dex" "$stage/classes.jar"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::Open((Resolve-Path "$stage/base.apk").Path,'Update')
try {
 [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Resolve-Path "$stage/dex/classes.dex").Path,'classes.dex') | Out-Null
} finally { $zip.Dispose() }
Invoke-Checked "$tools/zipalign.exe" -f 4 "$stage/base.apk" "$stage/aligned.apk"
$key='.local/cubeflow-debug.jks'
if (!(Test-Path -LiteralPath $key)) {
 Invoke-Checked "$jdkPath/bin/keytool.exe" -genkeypair -keystore $key -storetype JKS -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Android Debug,O=CubeFlow,C=VN'
}
Invoke-Checked "$jdkPath/bin/java.exe" -jar "$tools/lib/apksigner.jar" sign --ks $key --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --v4-signing-enabled false --out $apk "$stage/aligned.apk"
Invoke-Checked "$jdkPath/bin/java.exe" -jar "$tools/lib/apksigner.jar" verify --verbose $apk
Invoke-Checked "$tools/zipalign.exe" -c 4 $apk
Get-Item -LiteralPath $apk | Select-Object FullName, Length

