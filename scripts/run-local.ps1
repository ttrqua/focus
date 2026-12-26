<#
.SYNOPSIS
  Локальная сборка и запуск «Фокуса» без GitHub Actions.

.DESCRIPTION
  Собирает фронтенд (vite) → dist/index.html → src-tauri/ui/index.html →
  cargo build --release → запускает Fokus.exe.

  Whisper-модель и CUDA не пересобираются: используются файлы из
  %LOCALAPPDATA%\dev.fokus.todo\whisper (их скачивает сам «Фокус» при
  первом запуске или после обновления).

.PARAMETER Debug
  Debug-сборка Rust (компиляция быстрее, приложение медленнее).
  Полезно при частых правках бэкенда.

.PARAMETER NoKill
  Не закрывать запущенный «Фокус» (тогда second-instance не даст
  запустить вторую копию).

.EXAMPLE
  ./scripts/run-local.ps1

.EXAMPLE
  ./scripts/run-local.ps1 -Debug

.EXAMPLE
  ./scripts/run-local.ps1 -NoKill
#>
param(
  [switch]$Debug,
  [switch]$NoKill
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "    $msg" -ForegroundColor Green }
function Warn($msg) { Write-Host "    $msg" -ForegroundColor Yellow }
function Fail($msg) { Write-Host "    $msg" -ForegroundColor Red; exit 1 }

$sw = [System.Diagnostics.Stopwatch]::StartNew()

# 1. Закрыть запущенную копию — single-instance плагин блокирует запуск второй.
if (-not $NoKill) {
  $procs = Get-Process -Name "Fokus" -ErrorAction SilentlyContinue
  if ($procs) {
    Step "Закрываю запущенный «Фокус» ($($procs.Count) проц.)"
    foreach ($p in $procs) { try { $p.Kill() } catch {} }
    Start-Sleep -Milliseconds 800
    Ok "Закрыто"
  }
}

# 2. Зависимости npm (только если их нет)
if (-not (Test-Path "node_modules")) {
  Step "node_modules нет — npm ci"
  npm ci
  if ($LASTEXITCODE -ne 0) { Fail "npm ci завершился с ошибкой" }
}

# 3. Фронтенд
Step "Сборка фронтенда (npm run build)"
npm run build
if ($LASTEXITCODE -ne 0) { Fail "npm run build завершился с ошибкой" }
New-Item -ItemType Directory -Force src-tauri\ui | Out-Null
Copy-Item dist\index.html src-tauri\ui\index.html -Force
Ok "dist/index.html → src-tauri/ui/index.html"

# 4. Проверка Whisper-ассетов
$whisperDir = Join-Path $env:LOCALAPPDATA "dev.fokus.todo\whisper"
$haveModel = Test-Path (Join-Path $whisperDir "ggml-base.bin")
$haveCli   = Test-Path (Join-Path $whisperDir "whisper-cli.exe")
if ($haveModel -and $haveCli) {
  Ok "Whisper найден в $whisperDir"
} else {
  Warn "Whisper-ассеты не найдены в $whisperDir"
  Warn "При запуске приложение попробует их скачать (~1.2 ГБ)."
  Warn "Либо скопируй папку whisper из установленной версии, если нужен офлайн."
}

# 5. Rust
$profileDir = if ($Debug) { "debug" } else { "release" }
Step "Сборка Rust ($profileDir). Первый раз — 5–15 минут, дальше быстрее"
Push-Location src-tauri
try {
  if ($Debug) {
    cargo build --features tauri/custom-protocol
  } else {
    cargo build --release --features tauri/custom-protocol
  }
  if ($LASTEXITCODE -ne 0) { Fail "cargo build завершился с ошибкой" }
} finally {
  Pop-Location
}

# 6. Запуск
$exe = "src-tauri\target\$profileDir\Fokus.exe"
if (-not (Test-Path $exe)) { Fail "Не найден $exe — проверь ошибки сборки выше" }

Step "Запуск $exe"
$full = (Resolve-Path $exe).Path
Start-Process -FilePath $full -WorkingDirectory (Split-Path $full -Parent)
Ok "Готово за $([math]::Round($sw.Elapsed.TotalSeconds)) сек."
Write-Host "    Закрыть окно: правый клик по иконке в трее → «Выход»." -ForegroundColor DarkGray