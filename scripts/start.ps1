param([switch]$Shortcut)
# Открывает app\Fokus.html отдельным окном. Задачи хранятся в %LOCALAPPDATA%\Fokus\profile.
$ErrorActionPreference = "Stop"

$source = Join-Path (Split-Path $PSScriptRoot -Parent) "app\Fokus.html"
if (-not (Test-Path $source)) { Write-Host "File not found: $source"; exit 1 }

$dir = Join-Path $env:LOCALAPPDATA "Fokus"
New-Item -ItemType Directory -Force $dir | Out-Null
$page = Join-Path $dir "app.html"
Copy-Item $source $page -Force

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { Write-Host "Microsoft Edge or Google Chrome not found."; exit 1 }

$url = ([System.Uri]$page).AbsoluteUri
$arguments = "--app=`"$url`" --user-data-dir=`"$dir\profile`" --window-size=1280,860 --no-first-run --no-default-browser-check"

if ($Shortcut) {
  $shell = New-Object -ComObject WScript.Shell
  $link = $shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath("Desktop")) "Fokus.lnk"))
  $link.TargetPath = $browser
  $link.Arguments = $arguments
  $link.Save()
  Write-Host "Shortcut 'Fokus' created on the desktop."
}

Start-Process -FilePath $browser -ArgumentList $arguments
