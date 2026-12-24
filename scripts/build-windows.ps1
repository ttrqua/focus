# Собирает Fokus-Setup.exe (Tauri + офлайн-Whisper) на Windows x64.
# Нужны: Node.js, Rust (MSVC), Visual Studio Build Tools (C++), NSIS.
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

function Check($what) { if ($LASTEXITCODE -ne 0) { throw "$what failed" } }
function Get-File($url, $path) {
  if (Test-Path $path) { return }
  Invoke-WebRequest $url -OutFile "$path.part"
  Move-Item "$path.part" $path
}

$makensis = @("${env:ProgramFiles(x86)}\NSIS\makensis.exe", "$env:ProgramFiles\NSIS\makensis.exe") |
  Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $makensis) { throw "NSIS not found: winget install NSIS.NSIS" }

npm ci; Check "npm ci"
npm run build; Check "npm run build"
New-Item -ItemType Directory -Force src-tauri\ui, build, release | Out-Null
Copy-Item dist\index.html src-tauri\ui\index.html -Force
node scripts\make-icon.mjs; Check "icon"

Push-Location src-tauri
cargo build --release --features tauri/custom-protocol; Check "cargo build"
Pop-Location

Get-File "https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-cublas-12.4.0-bin-x64.zip" "build\whisper.zip"
Get-File "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin" "build\ggml-base.bin"
Expand-Archive build\whisper.zip build\whisper -Force

$stage = Join-Path $root "build\stage"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force "$stage\whisper" | Out-Null
Copy-Item src-tauri\target\release\Fokus.exe $stage
Get-ChildItem build\whisper -Recurse -File |
  Where-Object {
    $_.Name -eq "whisper-cli.exe" -or
    $_.Name -eq "whisper.dll" -or
    $_.Name -like "ggml*.dll" -or
    $_.Name -like "cudart*.dll" -or
    $_.Name -like "cublas*.dll"
  } |
  Copy-Item -Destination "$stage\whisper"
foreach ($dll in "msvcp140.dll", "vcruntime140.dll", "vcruntime140_1.dll", "vcomp140.dll") {
  Copy-Item "$env:SystemRoot\System32\$dll" "$stage\whisper"
}
Copy-Item build\ggml-base.bin "$stage\whisper"
if (-not (Test-Path "$stage\whisper\whisper-cli.exe")) { throw "whisper-cli.exe missing in archive" }

& $makensis /V2 /INPUTCHARSET UTF8 "/DSTAGE=$stage" "/DOUT=$root\release\Fokus-Setup.exe" "/DICON=$root\src-tauri\icons\icon.ico" installer\fokus.nsi
Check "makensis"
Write-Host "`nDone: release\Fokus-Setup.exe"
# --- Подпись установщика и генерация latest.json для автообновлений ---
npx --yes "@tauri-apps/cli@^2" signer sign "$root\release\Fokus-Setup.exe"
Check "tauri signer"

$conf = Get-Content "$root\src-tauri\tauri.conf.json" -Raw | ConvertFrom-Json
$version = $conf.version
$sig = (Get-Content "$root\release\Fokus-Setup.exe.sig" -Raw).Trim()

$latest = @{
  version = $version
  notes = "Fokus $version"
  pub_date = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
  platforms = @{
    "windows-x86_64" = @{
      signature = $sig
      url = "https://github.com/ttrqua/focus/releases/download/v$version/Fokus-Setup.exe"
    }
  }
}
$latest | ConvertTo-Json -Depth 5 | Set-Content "$root\release\latest.json" -Encoding utf8
