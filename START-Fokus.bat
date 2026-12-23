@echo off
rem Fokus: opens Fokus.html in the default browser.
if not exist "%~dp0Fokus.html" (
  echo Fokus.html not found. Unpack the whole archive first.
  pause
  exit /b 1
)
start "" "%~dp0Fokus.html"
